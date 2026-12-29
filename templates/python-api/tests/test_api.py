"""Integration tests for the zero-dependency Python API starter."""

from __future__ import annotations

import json
import threading
import unittest
import urllib.error
import urllib.request

from app import ItemStore, make_server


class PythonApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.store = ItemStore(":memory:")
        cls.server = make_server(cls.store, host="127.0.0.1", port=0)
        cls.port = cls.server.server_address[1]
        cls.base = f"http://127.0.0.1:{cls.port}"
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()
        cls.store.close()

    def _req(
        self, method: str, path: str, body: dict | None = None, content_type: str = "application/json"
    ) -> tuple[int, dict | None, dict[str, str]]:
        data = json.dumps(body).encode("utf-8") if body is not None else None
        headers = {"Content-Type": content_type} if body is not None else {}
        req = urllib.request.Request(self.base + path, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req) as resp:
                raw = resp.read()
                return resp.status, (json.loads(raw) if raw else None), dict(resp.headers)
        except urllib.error.HTTPError as err:
            raw = err.read()
            return err.code, (json.loads(raw) if raw else None), dict(err.headers)

    def test_health_probes(self) -> None:
        status, data, _ = self._req("GET", "/api/v1/health/live")
        self.assertEqual(status, 200)
        self.assertEqual(data, {"status": "ok"})
        status, data, _ = self._req("GET", "/api/v1/health/ready")
        self.assertEqual(status, 200)
        self.assertEqual(data, {"status": "ready"})

    def test_crud_and_validation_lifecycle(self) -> None:
        status, _, _ = self._req("POST", "/api/v1/items", {"title": "   "})
        self.assertEqual(status, 422)

        status, _, _ = self._req("POST", "/api/v1/items", {"title": "x", "admin": True})
        self.assertEqual(status, 422)

        status, created, headers = self._req(
            "POST", "/api/v1/items", {"title": "Verify Python API", "notes": "No Docker"}
        )
        self.assertEqual(status, 201)
        assert created is not None
        item_id = created["data"]["id"]
        self.assertEqual(headers.get("Location"), f"/api/v1/items/{item_id}")

        status, listed, _ = self._req("GET", "/api/v1/items?q=python&status=open")
        self.assertEqual(status, 200)
        assert listed is not None
        self.assertEqual(len(listed["data"]), 1)

        status, patched, _ = self._req("PATCH", f"/api/v1/items/{item_id}", {"status": "done"})
        self.assertEqual(status, 200)
        assert patched is not None
        self.assertEqual(patched["data"]["status"], "done")

        status, _, _ = self._req("DELETE", f"/api/v1/items/{item_id}")
        self.assertEqual(status, 204)

        status, _, _ = self._req("GET", f"/api/v1/items/{item_id}")
        self.assertEqual(status, 404)


if __name__ == "__main__":
    unittest.main()
