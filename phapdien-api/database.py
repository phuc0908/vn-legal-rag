"""Small, read-only PostgreSQL adapter; no imports from the AI backend."""
import os
from contextlib import contextmanager
from pathlib import Path

import psycopg
from dotenv import load_dotenv
from psycopg.rows import dict_row

load_dotenv(Path(__file__).parent / ".env.local")


@contextmanager
def connection():
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise RuntimeError("DATABASE_URL is not configured")
    with psycopg.connect(url, row_factory=dict_row, connect_timeout=10) as conn:
        conn.execute("SET TRANSACTION READ ONLY")
        conn.execute("SET LOCAL statement_timeout = '12s'")
        yield conn


def query_all(sql, params=None):
    with connection() as conn:
        return conn.execute(sql, params).fetchall()


def query_one(sql, params=None):
    with connection() as conn:
        return conn.execute(sql, params).fetchone()
