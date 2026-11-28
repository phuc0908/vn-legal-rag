# Independent Phap dien API

This service serves public legal documents from Neon PostgreSQL. It has no dependency on the local AI server, MySQL, ChromaDB, authentication, or model downloads.

```text
React frontend on Vercel
  |-- public documents, keyword search --> this FastAPI service --> Neon
  `-- AI, accounts, saved items ---------> existing local FastAPI backend
```

## Configuration

Set `DATABASE_URL` to the Neon **pooled** connection string for `phapdien_reader` in the API project's Vercel environment variables. Keep this credential server-side. The role only has SELECT permissions on the Phap dien tables; each request also opens a read-only transaction.

The frontend uses `VITE_LAW_API_URL=https://vn-legal-phapdien.vercel.app/api` for public documents and continues to use `VITE_API_URL` for the local backend. In local development, omitting `VITE_LAW_API_URL` falls back to the existing backend.

`ALLOWED_ORIGINS` is a JSON array; by default it permits the production frontend and `http://localhost:3000`. Successful public document responses can be cached by the CDN for five minutes.

## Local development

Install `requirements.txt`, configure `.env.local`, then run:

```sh
uvicorn app:app --port 8002
python -m pytest tests -q
```

Integration tests require a populated Neon branch and its read-only credentials. `/healthz` checks database connectivity. Existing `/api/law/*` URLs and response fields are retained, including hierarchical browsing, article details, related provisions, attachments, and paginated keyword search.

## Initial data migration

Use a fresh Neon branch and a **direct** owner connection for importing. Store it in the ignored `.env.import` as `NEON_IMPORT_URL`. Run from the repository root using the backend virtual environment, with `psycopg[binary]` installed:

```sh
backend/venv/Scripts/python.exe phapdien-api/scripts/import_mysql.py
```

The importer reads the local backend's MySQL configuration. It copies only `pdchude`, `pddemuc`, `pdchuong`, `pdmuc`, `pddieu`, `pdtable`, `pdfile`, and `pdmuclienquan`. A missing optional `pdtable` becomes an empty table. Account, chat, payment, and vector data are excluded.

Importing takes a consistent read-only MySQL snapshot, verifies every row with SHA-256 against PostgreSQL, creates browsing indexes, then commits the PostgreSQL transaction. Existing destination tables cause an error instead of being overwritten. A local `.import-report.json` records the verification results. Grant the reader role SELECT on the imported tables after the import completes.

This is a snapshot; later MySQL content updates are not automatically synchronized. Attachment URLs are retained, but files stored only on the local machine must be published separately. Free hosting remains subject to the providers' storage, compute, and network quotas.
