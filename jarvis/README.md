# JARVIS — Personal AI Assistant

A standalone assistant application inside the `jarvis/` directory. This project is completely separate from Abyssbound's game: it does not import, modify, or depend on any game code.

## What works
- Text chat backed by a locally running Ollama model through the Python API.
- Persistent conversation history, editable memories, tasks, and reminders in SQLite.
- Browser speech recognition and spoken replies using the browser's speech engine (choose an English UK voice in Settings when available).
- Search requests open a real web search in a new tab.
- Interactive Three.js holographic orb, draggable/resizable panels, dashboard, memory and task views.
- Explicit confirmation before running supported local actions.

## Requirements
- Python 3.10+
- Node.js 18+
- Ollama (optional, for AI chat): install from https://ollama.com and pull a model, e.g. `ollama pull qwen2.5:3b`.

No commercial API key is required. Without Ollama, the interface reports that the local model is unavailable rather than pretending to be intelligent.

## Run on Chromebook
1. Enable the Chromebook Linux development environment.
2. Install Python 3.10+, Node.js 18+, and Ollama in Linux (Ollama availability depends on the Chromebook CPU/RAM).
3. From this directory:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r server/requirements.txt
   cd frontend && npm install && npm run build && cd ..
   uvicorn server.main:app --host 127.0.0.1 --port 8000
   ```
4. Open `http://127.0.0.1:8000`.

For frontend development, run `npm run dev` in `frontend/`; the Vite server proxies `/api` to port 8000.

## Local model configuration
Set `OLLAMA_URL` (default `http://127.0.0.1:11434`) and `OLLAMA_MODEL` (default `qwen2.5:3b`) before starting the API. Smaller models are more practical on low-memory Chromebooks.

## Privacy and safety
Data stays in the local SQLite database. Do not expose the API port to the public internet. The assistant does not run arbitrary shell commands. Browser navigation/search opens a tab; reminders and task changes are local. Voice recognition and speech synthesis are browser-provided services and may require an internet connection depending on the browser.

## Current boundaries
- The browser's built-in speech voice is not the original movie actor's voice. It selects the closest available English (UK) voice.
- Wake phrase listening is not guaranteed while the tab is backgrounded; use the microphone button.
- True image-to-3D generation needs a separate local model/runtime and substantial compute. The 3D panel currently provides a manipulable 3D workspace and exports a real starter OBJ mesh; it does not claim to infer a detailed model from arbitrary images.
- Browser automation and OS app launching are intentionally limited to supported, permission-gated actions.
