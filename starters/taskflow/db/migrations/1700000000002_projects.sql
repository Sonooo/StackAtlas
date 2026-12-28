-- Up Migration
CREATE TABLE projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES users ON DELETE RESTRICT,
  name text NOT NULL CHECK (name=trim(name) AND char_length(name) BETWEEN 1 AND 100),
  description text NOT NULL DEFAULT '' CHECK (char_length(description)<=2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX projects_owner ON projects(owner_id);
CREATE TABLE project_members (
  project_id uuid REFERENCES projects ON DELETE CASCADE,
  user_id uuid REFERENCES users ON DELETE CASCADE,
  added_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(project_id,user_id)
);
CREATE INDEX membership_user ON project_members(user_id,project_id);
CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES users ON DELETE RESTRICT,
  title text NOT NULL CHECK (title=trim(title) AND char_length(title) BETWEEN 1 AND 160),
  description text NOT NULL DEFAULT '' CHECK (char_length(description)<=5000),
  status text NOT NULL DEFAULT 'todo' CHECK(status IN ('todo','in_progress','done')),
  priority text NOT NULL DEFAULT 'medium' CHECK(priority IN ('low','medium','high')),
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tasks_project_date ON tasks(project_id,created_at DESC,id);
CREATE INDEX tasks_filters ON tasks(project_id,status,priority,due_date);
GRANT SELECT, INSERT, UPDATE, DELETE ON projects, project_members, tasks TO taskflow_app;
