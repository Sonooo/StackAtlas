"""Minimal zero-dependency Python REST API starter (SQLite + stdlib http.server)."""

from __future__ import annotations

import json
import os
import re
import signal
import sqlite3
import sys
import threading
import time
import uuid
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

UUID_RE = re.compile(r"^[0-9a-f-]{36}$", re.IGNORECASE)
VALID_STATUSES = {"open", "done"}
REDACTED_KEYS = {"password", "token", "secret", "authorization", "cookie", "api_key"}


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _redact(value: Any, depth: int = 0) -> Any:
    if depth > 4 or value is None or not isinstance(value, (dict, list)):
        return value
    if isinstance(value, list):
        return [_redact(v, depth + 1) for v in value]
    return {
        k: "[REDACTED]" if k.lower() in REDACTED_KEYS else _redact(v, depth + 1)
        for k, v in value.items()
    }


def log(level: str, event: str, **meta: Any) -> None:
    record = {"time": _now_iso(), "level": level, "event": event, **_redact(meta)}
    stream = sys.stderr if level == "error" else sys.stdout
    stream.write(json.dumps(record) + "\n")
    stream.flush()


class ItemStore:
    def __init__(self, db_path: str = "./data/items.sqlite") -> None:
        if db_path != ":memory:":
            Path(db_path).parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._conn = sqlite3.connect(db_path, check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        self._conn.execute("PRAGMA journal_mode = WAL")
        self._conn.execute(
            """
            CREATE TABLE IF NOT EXISTS items (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 160),
                notes TEXT NOT NULL DEFAULT '' CHECK(length(notes) <= 2000),
                status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'done')),
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        self._conn.commit()

    def ready(self) -> bool:
        with self._lock:
            self._conn.execute("SELECT 1").fetchone()
        return True

    @staticmethod
    def _row_to_item(row: sqlite3.Row) -> dict[str, str]:
        return {
            "id": row["id"],
            "title": row["title"],
            "notes": row["notes"],
            "status": row["status"],
            "createdAt": row["created_at"],
            "updatedAt": row["updated_at"],
        }

    def list(
        self, status: str | None = None, q: str | None = None, limit: int = 20
    ) -> list[dict[str, str]]:
        clauses: list[str] = []
        params: list[Any] = []
        if status:
            clauses.append("status = ?")
            params.append(status)
        if q:
            clauses.append("(lower(title) LIKE ? OR lower(notes) LIKE ?)")
            needle = f"%{q.lower()}%"
            params.extend([needle, needle])
        where = (" WHERE " + " AND ".join(clauses)) if clauses else ""
        params.append(limit)
        with self._lock:
            rows = self._conn.execute(
                f"SELECT * FROM items{where} ORDER BY created_at DESC, id ASC LIMIT ?",
                params,
            ).fetchall()
        return [self._row_to_item(r) for r in rows]

    def get(self, item_id: str) -> dict[str, str] | None:
        with self._lock:
            row = self._conn.execute(
                "SELECT * FROM items WHERE id = ?", (item_id,)
            ).fetchone()
        return self._row_to_item(row) if row else None

    def create(self, title: str, notes: str = "", status: str = "open") -> dict[str, str]:
        item_id = str(uuid.uuid4())
        now = _now_iso()
        with self._lock:
            self._conn.execute(
                "INSERT INTO items (id, title, notes, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
                (item_id, title, notes, status, now, now),
            )
            self._conn.commit()
        return {
            "id": item_id,
            "title": title,
            "notes": notes,
            "status": status,
            "createdAt": now,
            "updatedAt": now,
        }

    def update(self, item_id: str, patch: dict[str, str]) -> dict[str, str] | None:
        with self._lock:
            row = self._conn.execute(
                "SELECT * FROM items WHERE id = ?", (item_id,)
            ).fetchone()
            if not row:
                return None
            current = self._row_to_item(row)
            updated = {
                "title": patch.get("title", current["title"]),
                "notes": patch.get("notes", current["notes"]),
                "status": patch.get("status", current["status"]),
                "updatedAt": _now_iso(),
            }
            self._conn.execute(
                "UPDATE items SET title = ?, notes = ?, status = ?, updated_at = ? WHERE id = ?",
                (
                    updated["title"],
                    updated["notes"],
                    updated["status"],
                    updated["updatedAt"],
                    item_id,
                ),
            )
            self._conn.commit()
        return {**current, **updated}

    def remove(self, item_id: str) -> bool:
        with self._lock:
            cur = self._conn.execute("DELETE FROM items WHERE id = ?", (item_id,))
            self._conn.commit()
            return cur.rowcount > 0

    def close(self) -> None:
        with self._lock:
            self._conn.close()


class ApiError(Exception):
    def __init__(
        self,
        status: int,
        code: str,
        message: str,
        fields: dict[str, str] | None = None,
    ) -> None:
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.fields = fields or {}


def validate_item(body: dict[str, Any], partial: bool = False) -> dict[str, str]:
    allowed = {"title", "notes", "status"}
    unknown = [k for k in body if k not in allowed]
    if unknown:
        raise ApiError(422, "validation_error", "Unknown fields", {unknown[0]: "Unexpected field"})
    out: dict[str, str] = {}
    fields: dict[str, str] = {}
    if not partial or "title" in body:
        val = body.get("title")
        if not isinstance(val, str):
            fields["title"] = "Must be a string"
        else:
            trimmed = val.strip()
            if not trimmed or len(trimmed) > 160:
                fields["title"] = "Must be 1-160 characters"
            else:
                out["title"] = trimmed
    if "notes" in body:
        val = body["notes"]
        if not isinstance(val, str) or len(val) > 2000:
            fields["notes"] = "Must be at most 2000 characters"
        else:
            out["notes"] = val.strip()
    if "status" in body:
        val = body["status"]
        if val not in VALID_STATUSES:
            fields["status"] = "Must be open or done"
        else:
            out["status"] = val
    if fields:
        raise ApiError(422, "validation_error", "Invalid item fields", fields)
    if partial and not out:
        raise ApiError(422, "empty_patch", "Provide at least one field")
    return out


def make_server(
    store: ItemStore,
    host: str = "127.0.0.1",
    port: int = 8000,
    body_limit_bytes: int = 65536,
) -> ThreadingHTTPServer:
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
            return

        def _send_json(
            self,
            status: int,
            payload: Any,
            request_id: str,
            extra_headers: dict[str, str] | None = None,
        ) -> None:
            raw = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("X-Request-Id", request_id)
            self.send_header("Content-Length", str(len(raw)))
            if extra_headers:
                for k, v in extra_headers.items():
                    self.send_header(k, v)
            self.end_headers()
            self.wfile.write(raw)

        def _read_json(self) -> dict[str, Any]:
            ctype = self.headers.get("Content-Type", "")
            if not ctype.lower().startswith("application/json"):
                raise ApiError(415, "unsupported_media_type", "Expected JSON")
            length = int(self.headers.get("Content-Length", "0") or "0")
            if length > body_limit_bytes:
                raise ApiError(413, "payload_too_large", "Request body too large")
            raw = self.rfile.read(length) if length > 0 else b""
            try:
                parsed = json.loads(raw.decode("utf-8"))
            except (UnicodeDecodeError, json.JSONDecodeError) as exc:
                raise ApiError(400, "invalid_json", "Malformed JSON body") from exc
            if not isinstance(parsed, dict):
                raise ApiError(400, "invalid_body", "Expected JSON object")
            return parsed

        def _dispatch(self) -> None:
            request_id = str(uuid.uuid4())
            started = time.monotonic()
            parsed = urlparse(self.path)
            path = parsed.path
            status_code = 500
            try:
                if path == "/api/v1/health/live" and self.command == "GET":
                    status_code = 200
                    self._send_json(200, {"status": "ok"}, request_id)
                elif path == "/api/v1/health/ready" and self.command == "GET":
                    store.ready()
                    status_code = 200
                    self._send_json(200, {"status": "ready"}, request_id)
                elif path == "/api/v1/items" and self.command == "GET":
                    qs = parse_qs(parsed.query)
                    raw_status = qs.get("status", [None])[0]
                    if raw_status and raw_status not in VALID_STATUSES:
                        raise ApiError(422, "validation_error", "Invalid status filter")
                    raw_q = qs.get("q", [None])[0]
                    limit_str = qs.get("limit", ["20"])[0]
                    limit = int(limit_str) if limit_str.isdigit() else 20
                    limit = max(1, min(limit, 100))
                    data = store.list(
                        status=raw_status, q=raw_q.strip() if raw_q else None, limit=limit
                    )
                    status_code = 200
                    self._send_json(200, {"data": data, "meta": {"total": len(data)}}, request_id)
                elif path == "/api/v1/items" and self.command == "POST":
                    clean = validate_item(self._read_json(), partial=False)
                    item = store.create(
                        title=clean["title"],
                        notes=clean.get("notes", ""),
                        status=clean.get("status", "open"),
                    )
                    status_code = 201
                    self._send_json(
                        201,
                        {"data": item},
                        request_id,
                        extra_headers={"Location": f"/api/v1/items/{item['id']}"},
                    )
                elif path.startswith("/api/v1/items/"):
                    item_id = path[len("/api/v1/items/") :]
                    if not UUID_RE.match(item_id):
                        raise ApiError(404, "not_found", "Resource not found")
                    if self.command == "GET":
                        item = store.get(item_id)
                        if not item:
                            raise ApiError(404, "not_found", "Resource not found")
                        status_code = 200
                        self._send_json(200, {"data": item}, request_id)
                    elif self.command == "PATCH":
                        patch = validate_item(self._read_json(), partial=True)
                        item = store.update(item_id, patch)
                        if not item:
                            raise ApiError(404, "not_found", "Resource not found")
                        status_code = 200
                        self._send_json(200, {"data": item}, request_id)
                    elif self.command == "DELETE":
                        if not store.remove(item_id):
                            raise ApiError(404, "not_found", "Resource not found")
                        status_code = 204
                        self.send_response(204)
                        self.send_header("X-Request-Id", request_id)
                        self.end_headers()
                    else:
                        raise ApiError(405, "method_not_allowed", "Method not allowed")
                else:
                    raise ApiError(404, "not_found", "Resource not found")
            except ApiError as err:
                status_code = err.status
                self._send_json(
                    err.status,
                    {
                        "error": {
                            "code": err.code,
                            "message": err.message,
                            "fields": err.fields,
                            "requestId": request_id,
                        }
                    },
                    request_id,
                )
            except Exception:
                status_code = 500
                log("error", "unhandled_error", requestId=request_id, method=self.command, path=path)
                self._send_json(
                    500,
                    {
                        "error": {
                            "code": "internal_error",
                            "message": "Unexpected error",
                            "fields": {},
                            "requestId": request_id,
                        }
                    },
                    request_id,
                )
            finally:
                duration_ms = int((time.monotonic() - started) * 1000)
                log(
                    "info",
                    "http_request",
                    requestId=request_id,
                    method=self.command,
                    path=path,
                    status=status_code,
                    durationMs=duration_ms,
                )

        def do_GET(self) -> None:
            self._dispatch()

        def do_POST(self) -> None:
            self._dispatch()

        def do_PATCH(self) -> None:
            self._dispatch()

        def do_DELETE(self) -> None:
            self._dispatch()

    return ThreadingHTTPServer((host, port), Handler)


def main() -> None:
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8000"))
    db_path = os.environ.get("DATABASE_PATH", "./data/items.sqlite")
    store = ItemStore(db_path)
    server = make_server(store, host=host, port=port)

    def _stop(signum: int, _frame: Any) -> None:
        log("info", "server_stopping", signal=signum)
        threading.Thread(target=server.shutdown, daemon=True).start()

    signal.signal(signal.SIGTERM, _stop)
    signal.signal(signal.SIGINT, _stop)
    log("info", "server_started", host=host, port=port, dbPath=db_path)
    try:
        server.serve_forever()
    finally:
        store.close()
        server.server_close()


if __name__ == "__main__":
    main()
