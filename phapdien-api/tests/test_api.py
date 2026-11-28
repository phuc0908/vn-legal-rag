"""Integration checks against a populated Neon branch using its read-only role."""
import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app import app
from database import connection

pytestmark = pytest.mark.skipif(not os.getenv("DATABASE_URL"), reason="Configure a populated Neon test branch")
client = TestClient(app)


def test_public_browsing_without_ai_or_login():
    response = client.get("/api/law/stats")
    assert response.status_code == 200
    assert response.json()["dieu"] > 0
    assert "s-maxage=300" in response.headers["cache-control"]
    topics = client.get("/api/law/chude").json()
    sections = client.get("/api/law/demuc", params={"chude_id": topics[0]["id"]}).json()
    assert sections
    assert not any(name.startswith(("sentence_transformers", "chromadb", "app.rag")) for name in sys.modules)


def test_search_pagination_and_article_details():
    response = client.get("/api/law/search", params={"q": "lao động", "size": 2})
    assert response.status_code == 200
    data = response.json()
    assert data["total"] > 2
    assert len(data["results"]) == 2
    item = data["results"][0]
    detail = client.get("/api/law/dieu/" + item["mapc"])
    assert detail.status_code == 200
    assert detail.json()["noidung"]
    assert {"tables", "files", "related"} <= detail.json().keys()
    next_page = client.get("/api/law/search", params={"q": "lao động", "size": 2, "page": 2}).json()
    assert next_page["results"][0]["mapc"] != item["mapc"]


def test_read_only_and_validation():
    assert client.post("/api/law/chude", json={"ten": "test"}).status_code == 405
    assert client.get("/api/law/search", params={"q": "x", "size": 101}).status_code == 422
    assert client.get("/api/law/search", params={"q": "x" * 201}).status_code == 422
    assert client.get("/api/law/dieu/not-a-real-article").status_code == 404
    with connection() as conn:
        assert conn.execute("SHOW transaction_read_only").fetchone()["transaction_read_only"] == "on"
        permissions = conn.execute("SELECT has_table_privilege(current_user, 'pddieu', 'SELECT') AS can_read, has_table_privilege(current_user, 'pddieu', 'INSERT') AS can_write").fetchone()
        assert permissions == {"can_read": True, "can_write": False}


def test_frontend_origin_is_allowed():
    response = client.get("/healthz", headers={"Origin": "https://vn-legal-rag.vercel.app"})
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "https://vn-legal-rag.vercel.app"
