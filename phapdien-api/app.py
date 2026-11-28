"""Public Phap dien API. Runs independently of MySQL, RAG, and authentication."""
import json
import logging
import os

import psycopg
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from database import query_one
from law_routes import router

app = FastAPI(title="VN Legal Phap dien API", version="1.0.0")
origins = json.loads(os.getenv("ALLOWED_ORIGINS", '["https://vn-legal-rag.vercel.app","http://localhost:3000"]'))
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False,
                   allow_methods=["GET"], allow_headers=["Content-Type"])


@app.middleware("http")
async def public_read_cache(request: Request, call_next):
    response = await call_next(request)
    if request.method == "GET" and response.status_code == 200 and request.url.path.startswith("/api/law/"):
        response.headers["Cache-Control"] = "public, max-age=60, s-maxage=300, stale-while-revalidate=3600"
    return response


@app.exception_handler(psycopg.Error)
async def database_unavailable(request: Request, exc: psycopg.Error):
    logging.error("Phap dien database request failed: %s", type(exc).__name__)
    return JSONResponse(status_code=503, content={"detail": "Kho Pháp điển tạm thời chưa khả dụng. Vui lòng thử lại."})


@app.get("/healthz")
def health():
    query_one("SELECT 1 AS ready")
    return {"status": "ok", "service": "phapdien", "ai_required": False}


app.include_router(router, prefix="/api")
