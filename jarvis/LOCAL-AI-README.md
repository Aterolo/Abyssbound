# JARVIS Local AI

A standalone single-file JARVIS-inspired assistant with an actual language model running locally in the browser.

## Launch

1. Open `JARVIS-Local-AI.html` in a recent Chrome or Edge browser.
2. Select **Qwen 0.5B** first. Try 1.5B only if your Chromebook has enough available graphics memory.
3. Press **Initialize Core** and allow the first model download to finish.
4. Start chatting. The browser caches model files for later sessions.

If opening the file directly blocks module loading or WebGPU, serve the file from a local web server or host it on HTTPS.

## Features

- In-browser local LLM inference through WebLLM + WebGPU; no API key, Ollama server, or paid AI service.
- Futuristic HUD interface with animated core, live clock, system status, and session telemetry.
- Chat history, personal memories, and tasks saved in browser local storage.
- Voice input where browser speech recognition is supported.
- Spoken responses using available browser/OS voices, with an en-GB preference.
- Export conversation to a text file.
- Quick actions for local time, browser web search, task management, and one-minute reminders.
- Local commands: `remember: ...`, `add task: ...`, `show tasks`, `what time is it`.
- Reminders are in-page timers and require the tab to remain open.

## Limitations — read before use

- The model weights are not embedded in the HTML because they are large. The first launch downloads them; after caching, model inference runs locally in the browser.
- WebGPU is required. Model compatibility and speed depend on the Chromebook's GPU, memory, browser and available resources. Start with 0.5B.
- This is a real local language model, but small models are not as capable as large cloud models or the fictional JARVIS.
- Browser speech recognition may rely on browser/vendor services. Speech output uses installed system/browser voices; it is not the original film voice.
- Web search opens Google results in a new tab; JARVIS does not read or summarize those results in this version.
- No unrestricted OS control, shell access, background notifications, email integration, or automatic file access is included.
- Memory, tasks and chat are stored in this browser profile. Clearing site data can erase them.

## Technology

- Single HTML file with embedded CSS and JavaScript.
- WebLLM loaded from esm.run.
- Qwen2.5 quantized model variants hosted by MLC AI.
