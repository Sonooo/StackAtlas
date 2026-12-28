\getenv runtime_password APP_DB_PASSWORD
CREATE ROLE taskflow_app LOGIN PASSWORD :'runtime_password';
REVOKE ALL ON DATABASE taskflow FROM PUBLIC;
GRANT CONNECT ON DATABASE taskflow TO taskflow_app;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
