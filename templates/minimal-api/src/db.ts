import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

export type ItemStatus = "open" | "done";
export type Item = {
  id: string;
  title: string;
  notes: string;
  status: ItemStatus;
  createdAt: string;
  updatedAt: string;
};

export interface ItemStore {
  ready(): boolean;
  list(opts: { status?: ItemStatus; q?: string; limit: number }): Item[];
  get(id: string): Item | null;
  create(input: { title: string; notes: string; status: ItemStatus }): Item;
  update(
    id: string,
    patch: Partial<{ title: string; notes: string; status: ItemStatus }>,
  ): Item | null;
  remove(id: string): boolean;
  close(): void;
}

export function createSqliteStore(dbPath: string): ItemStore {
  if (dbPath !== ":memory:") {
    mkdirSync(dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 160),
      notes TEXT NOT NULL DEFAULT '' CHECK(length(notes) <= 2000),
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'done')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const toItem = (row: Record<string, unknown>): Item => ({
    id: String(row.id),
    title: String(row.title),
    notes: String(row.notes),
    status: row.status === "done" ? "done" : "open",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  });

  return {
    ready() {
      db.prepare("SELECT 1").get();
      return true;
    },
    list({ status, q, limit }) {
      const clauses: string[] = [];
      const params: (string | number)[] = [];
      if (status) {
        clauses.push("status = ?");
        params.push(status);
      }
      if (q) {
        clauses.push("(lower(title) LIKE ? OR lower(notes) LIKE ?)");
        const needle = `%${q.toLowerCase()}%`;
        params.push(needle, needle);
      }
      const where = clauses.length ? " WHERE " + clauses.join(" AND ") : "";
      params.push(limit);
      const rows = db
        .prepare(
          `SELECT * FROM items${where} ORDER BY created_at DESC, id ASC LIMIT ?`,
        )
        .all(...params) as Record<string, unknown>[];
      return rows.map(toItem);
    },
    get(id) {
      const row = db.prepare("SELECT * FROM items WHERE id = ?").get(id) as
        Record<string, unknown> | undefined;
      return row ? toItem(row) : null;
    },
    create({ title, notes, status }) {
      const id = randomUUID();
      const now = new Date().toISOString();
      db.prepare(
        "INSERT INTO items (id, title, notes, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
      ).run(id, title, notes, status, now, now);
      return { id, title, notes, status, createdAt: now, updatedAt: now };
    },
    update(id, patch) {
      const current = this.get(id);
      if (!current) return null;
      const next = {
        title: patch.title ?? current.title,
        notes: patch.notes ?? current.notes,
        status: patch.status ?? current.status,
        updatedAt: new Date().toISOString(),
      };
      db.prepare(
        "UPDATE items SET title = ?, notes = ?, status = ?, updated_at = ? WHERE id = ?",
      ).run(next.title, next.notes, next.status, next.updatedAt, id);
      return { ...current, ...next };
    },
    remove(id) {
      const result = db.prepare("DELETE FROM items WHERE id = ?").run(id);
      return Number(result.changes) > 0;
    },
    close() {
      db.close();
    },
  };
}
