from __future__ import annotations

import json
import os
import sqlite3
import time
import uuid
from pathlib import Path
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parents[1]
DB_PATH = Path(os.getenv("JARVIS_DB", str(ROOT / "jarvis.sqlite3")))
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5:3b")

app = FastAPI(title="JARVIS Local Assistant", version="0.1.0")


def db() -> sqlite3.Connection:
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    return con


def init_db() -> None:
    with db() as con:
        con.executescript("""
        CREATE TABLE IF NOT EXISTS messages (
          id TEXT PRIMARY KEY, role TEXT NOT NULL, content TEXT NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS memories (
          id TEXT PRIMARY KEY, content TEXT NOT NULL, created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS tasks (
          id TEXT PRIMARY KEY, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS reminders (
          id TEXT PRIMARY KEY, title TEXT NOT NULL, due_at INTEGER NOT NULL,
          fired INTEGER NOT NULL DEFAULT 0
        );
        """)


@app.on_event("startup")
def startup() -> None:
    init_db()


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=12000)


class TextRequest(BaseModel):
    content: str = Field(min_length=1, max_length=4000)


class TaskRequest(BaseModel):
    title: str = Field(min_length=1, max_length=300)


class ReminderRequest(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    due_at: int


@app.get("/api/health")
async def health() -> dict[str, Any]:
    available = False
    try:
        async with httpx.AsyncClient(timeout=2) as client:
            response = await client.get(f"{OLLAMA_URL}/api/tags")
            available = response.is_success
    except httpx.HTTPError:
        pass
    return {"ok": True, "model_available": available, "model": OLLAMA_MODEL}


@app.post("/api/chat")
async def chat(req: ChatRequest) -> dict[str, str]:
    now = int(time.time())
    user_id, assistant_id = str(uuid.uuid4()), str(uuid.uuid4())
    with db() as con:
        con.execute("INSERT INTO messages VALUES (?, 'user', ?, ?)", (user_id, req.message, now))
        history = con.execute("SELECT role, content FROM messages ORDER BY created_at DESC LIMIT 18").fetchall()
        memories = con.execute("SELECT content FROM memories ORDER BY created_at DESC LIMIT 30").fetchall()
    system = (
        "You are JARVIS, one personal AI assistant. Speak naturally, with composed, concise, "
        "polite British butler-like phrasing and occasional subtle wit. Be honest about capabilities. "
        "Never claim an action happened unless a tool/API result confirms it. Ask before consequential actions. "
        "You cannot access the user's files or operate their computer unless an explicit supported tool is provided. "
        "Use remembered context only when relevant.\n"
        "USER MEMORIES:\n" + "\n".join(f"- {m['content']}" for m in memories)
    )
    messages = [{"role": "system", "content": system}]
    messages += [{"role": row["role"], "content": row["content"]} for row in reversed(history)]
    try:
        async with httpx.AsyncClient(timeout=120) as client:
            response = await client.post(
                f"{OLLAMA_URL}/api/chat",
                json={"model": OLLAMA_MODEL, "messages": messages, "stream": False},
            )
            response.raise_for_status()
            answer = response.json()["message"]["content"].strip()
    except (httpx.HTTPError, KeyError, ValueError) as exc:
        raise HTTPException(503, "Local AI model unavailable. Start Ollama and pull the configured model.") from exc
    with db() as con:
        con.execute("INSERT INTO messages VALUES (?, 'assistant', ?, ?)",
                    (assistant_id, answer, int(time.time())))
    return {"reply": answer}


@app.get("/api/history")
def history() -> list[dict[str, Any]]:
    with db() as con:
        rows = con.execute("SELECT id, role, content, created_at FROM messages ORDER BY created_at DESC LIMIT 100").fetchall()
    return [dict(r) for r in reversed(rows)]


@app.delete("/api/history")
def clear_history() -> dict[str, bool]:
    with db() as con:
        con.execute("DELETE FROM messages")
    return {"ok": True}


@app.get("/api/memories")
def list_memories() -> list[dict[str, Any]]:
    with db() as con:
        rows = con.execute("SELECT * FROM memories ORDER BY created_at DESC").fetchall()
    return [dict(r) for r in rows]


@app.post("/api/memories")
def add_memory(req: TextRequest) -> dict[str, str]:
    mid = str(uuid.uuid4())
    with db() as con:
        con.execute("INSERT INTO memories VALUES (?, ?, ?)", (mid, req.content, int(time.time())))
    return {"id": mid, "content": req.content}


@app.delete("/api/memories/{memory_id}")
def delete_memory(memory_id: str) -> dict[str, bool]:
    with db() as con:
        con.execute("DELETE FROM memories WHERE id=?", (memory_id,))
    return {"ok": True}


@app.get("/api/tasks")
def list_tasks() -> list[dict[str, Any]]:
    with db() as con:
        rows = con.execute("SELECT * FROM tasks ORDER BY done, created_at DESC").fetchall()
    return [dict(r) for r in rows]


@app.post("/api/tasks")
def add_task(req: TaskRequest) -> dict[str, str]:
    tid = str(uuid.uuid4())
    with db() as con:
        con.execute("INSERT INTO tasks(id,title,created_at) VALUES(?,?,?)", (tid, req.title, int(time.time())))
    return {"id": tid, "title": req.title}


@app.patch("/api/tasks/{task_id}")
def toggle_task(task_id: str) -> dict[str, bool]:
    with db() as con:
        row = con.execute("SELECT done FROM tasks WHERE id=?", (task_id,)).fetchone()
        if not row:
            raise HTTPException(404, "Task not found")
        con.execute("UPDATE tasks SET done=? WHERE id=?", (0 if row["done"] else 1, task_id))
    return {"ok": True}


@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: str) -> dict[str, bool]:
    with db() as con:
        con.execute("DELETE FROM tasks WHERE id=?", (task_id,))
    return {"ok": True}


@app.get("/api/reminders")
def list_reminders() -> list[dict[str, Any]]:
    with db() as con:
        rows = con.execute("SELECT * FROM reminders ORDER BY due_at").fetchall()
    return [dict(r) for r in rows]


@app.post("/api/reminders")
def add_reminder(req: ReminderRequest) -> dict[str, str]:
    rid = str(uuid.uuid4())
    with db() as con:
        con.execute("INSERT INTO reminders VALUES (?, ?, ?, 0)", (rid, req.title, req.due_at))
    return {"id": rid, "title": req.title}


@app.post("/api/reminders/{reminder_id}/ack")
def acknowledge_reminder(reminder_id: str) -> dict[str, bool]:
    with db() as con:
        con.execute("UPDATE reminders SET fired=1 WHERE id=?", (reminder_id,))
    return {"ok": True}


FRONTEND_DIST = ROOT / "frontend" / "dist"
if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{path:path}")
    def serve_frontend(path: str):
        candidate = FRONTEND_DIST / path
        if path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(FRONTEND_DIST / "index.html")
