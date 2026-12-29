-- Up Migration
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES users ON DELETE SET NULL,
  project_id uuid REFERENCES projects ON DELETE CASCADE,
  action text NOT NULL CHECK (char_length(action) BETWEEN 1 AND 80),
  target_id text,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_logs_project_created ON audit_logs(project_id, created_at DESC);
CREATE INDEX audit_logs_actor_created ON audit_logs(actor_id, created_at DESC);
-- Append-only permissions for the runtime role.
GRANT SELECT, INSERT ON audit_logs TO taskflow_app;
