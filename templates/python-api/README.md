# Python API (Zero-Dependency Stdlib Starter)

A minimal REST API built with Python 3 standard library (`http.server`, `sqlite3`, `unittest`) — zero `pip install`, zero Docker, zero external DB server.

Matches the same `/api/v1/health/live`, `/api/v1/health/ready`, and `/api/v1/items` contract as `minimal-api`.

## Quick start

```sh
python -m unittest discover -s tests
python app.py
```

On Linux/macOS, use `python3` if `python` is not aliased.

## Environment variables

| Variable | Default | Notes |
|---|---|---|
| `HOST` | `127.0.0.1` | Listen address |
| `PORT` | `8000` | Listen port |
| `DATABASE_PATH` | `./data/items.sqlite` | Use `:memory:` for tests |

See [ENHANCE.md](ENHANCE.md) for upgrading to FastAPI + PostgreSQL or adding observability and auth.
