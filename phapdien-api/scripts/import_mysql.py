"""Copy only public Phap dien tables from local MySQL into an empty Neon branch.

Run with the existing backend venv (pymysql + psycopg installed).
Credentials are read from the process environment or phapdien-api/.env.import.
No users, messages, transactions, or AI/vector data are read or copied.
"""
import hashlib
import json
import os
import sys
from pathlib import Path

import psycopg
from psycopg import sql
import pymysql
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / ".env.import")
TABLES = ("pdchude", "pddemuc", "pdchuong", "pdmuc", "pddieu", "pdtable", "pdfile", "pdmuclienquan")


def digest_row(digest, row):
    digest.update(json.dumps(list(row), ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
    digest.update(b"\n")


def main():
    # Reuse the local source configuration without printing credentials.
    load_dotenv(ROOT.parent / "backend" / ".env")
    sys.path.insert(0, str(ROOT.parent / "backend"))
    from app.db.database import DB_CONFIG
    source = pymysql.connect(**{key: value for key, value in DB_CONFIG.items() if key != "cursorclass"})
    target = psycopg.connect(os.environ["NEON_IMPORT_URL"], connect_timeout=15)
    report = {}
    try:
        # A repeatable-read snapshot makes the streamed source stable during copying.
        with source.cursor() as cursor:
            cursor.execute("START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY")
        with target:
            for table in TABLES:
                with source.cursor() as cursor:
                    cursor.execute("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name=%s", (table,))
                    if cursor.fetchone()[0] == 0:
                        if table == "pdtable":
                            target.execute("CREATE TABLE pdtable (id bigint PRIMARY KEY, dieu_id text, html text)")
                            report[table] = {"rows": 0, "source_missing": True}
                            continue
                        raise RuntimeError(f"Required source table missing: {table}")
                    cursor.execute(f"SHOW COLUMNS FROM `{table}`")
                    metadata = cursor.fetchall()
                columns = [row[0] for row in metadata]
                primary = [row[0] for row in metadata if row[3] == "PRI"]
                if not primary:
                    raise RuntimeError(f"No primary key: {table}")
                definitions = []
                for name, kind, nullable, key, *_ in metadata:
                    pg_type = "bigint" if kind.startswith(("int", "bigint", "smallint", "tinyint")) else "text"
                    definitions.append(sql.SQL("{} {} {}").format(sql.Identifier(name), sql.SQL(pg_type), sql.SQL("NOT NULL" if nullable == "NO" else "")))
                definitions.append(sql.SQL("PRIMARY KEY ({})").format(sql.SQL(",").join(map(sql.Identifier, primary))))
                # Intentionally no IF NOT EXISTS/upsert: abort rather than replace existing data.
                target.execute(sql.SQL("CREATE TABLE {} ({})").format(sql.Identifier(table), sql.SQL(",").join(definitions)))
                source_hash = hashlib.sha256()
                count = 0
                with source.cursor(pymysql.cursors.SSCursor) as cursor:
                    cursor.execute(f"SELECT {','.join('`'+c+'`' for c in columns)} FROM `{table}` ORDER BY {','.join('`'+c+'`' for c in primary)}")
                    with target.cursor().copy(sql.SQL("COPY {} ({}) FROM STDIN").format(sql.Identifier(table), sql.SQL(",").join(map(sql.Identifier, columns)))) as copy:
                        for row in cursor:
                            digest_row(source_hash, row)
                            copy.write_row(row)
                            count += 1
                            if count % 10000 == 0:
                                print(f"{table}: copied {count}", flush=True)
                target_hash = hashlib.sha256()
                with target.cursor(name=f"verify_{table}") as cursor:
                    cursor.itersize = 2000
                    cursor.execute(sql.SQL("SELECT {} FROM {} ORDER BY {}").format(sql.SQL(",").join(map(sql.Identifier, columns)), sql.Identifier(table), sql.SQL(",").join(map(sql.Identifier, primary))))
                    for row in cursor:
                        digest_row(target_hash, row)
                if source_hash.digest() != target_hash.digest():
                    raise RuntimeError(f"Data checksum mismatch: {table}")
                report[table] = {"rows": count, "sha256": source_hash.hexdigest()}
                print(f"{table}: {count} rows, SHA-256 verified", flush=True)
            for table, columns in {"pddemuc": ["chude_id"], "pdchuong": ["demuc_id"], "pdmuc": ["chuong_id"],
                                   "pddieu": ["demuc_id", "chuong_id", "chude_id", "muc_id"],
                                   "pdfile": ["dieu_id"], "pdtable": ["dieu_id"], "pdmuclienquan": ["dieu_id1_id"]}.items():
                for column in columns:
                    target.execute(sql.SQL("CREATE INDEX {} ON {} ({})").format(sql.Identifier(f"idx_{table}_{column}"), sql.Identifier(table), sql.Identifier(column)))
            target.execute("ANALYZE")
        (ROOT / ".import-report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
        print("Migration committed. All source/target checksums match.", flush=True)
    finally:
        source.close()
        target.close()


if __name__ == "__main__":
    main()
