# J.A.R.V.I.S. — Personal Intelligence System

A feature-rich, single-file browser assistant with a cinematic holographic command center. This project is isolated in the `jarvis-personal-assistant` branch and does not use Abyssbound game code.

## Launch

1. Open `JARVIS-Local-AI.html` in a recent Chrome or Edge browser.
2. Use **INITIALIZE CORE** and wait for the first model download.
3. Start chatting. The local model is Qwen2.5 0.5B Instruct through WebLLM and WebGPU.
4. Use the left command deck to open the assistant's tools and settings.

If opening the file directly blocks JavaScript modules or WebGPU, serve it from localhost or a secure HTTPS origin. First model initialization needs internet access; browser caching may retain model files afterward.

## Features included

1. **Wake phrase** — optional “Hey JARVIS” listening using browser speech recognition. Keep the page open and microphone permission enabled.
2. **Task planner** — ask the model to break goals into steps; add and track tasks locally.
3. **Daily briefing** — date, local task summary, and links to current weather/news searches. It does not claim to fetch live data.
4. **Long-term memory** — save, review, delete, export and import local memories.
5. **Voice personality** — spoken responses, selectable available English voices, and speech-rate control.
6. **Command center** — animated 3D-style reactor, telemetry, session clock, activity log and priorities.
7. **Web research** — opens search results in a browser tab.
8. **File assistant** — reads user-selected text/code files locally (2 MB per file; common text formats) and includes their text as context for questions.
9. **Custom commands** — local commands include `remember: ...`, `add task: ...`, `show tasks`, `what time is it`, `daily briefing`, and `search ...`.
10. **Automation routines** — save repeatable routines and invoke a planning conversation; included focus, briefing and backup shortcuts.
11. **Personality settings** — refined, professional, friendly or dry-wit tone; response length and voice preferences.
12. **Holographic interface** — animated CSS 3D reactor, layered orbit rings, telemetry and responsive panels.

## Important limitations

- This is a real local language model, but it is a small model, not a frontier-scale model or the fictional JARVIS. Its reasoning quality and speed are limited by Chromebook hardware.
- Model weights are not embedded in the HTML. WebLLM downloads them separately. WebGPU must be supported and available in the browser context. The model ID/package compatibility and performance must be tested on the target Chromebook.
- Wake-word recognition is browser speech recognition, not an always-on native wake-word engine. It may depend on browser/vendor services, can stop in background tabs, and requires microphone permission.
- Speech output uses voices installed or exposed by the browser/OS. It is not the original film actor's voice.
- Web search opens Google result pages. The app cannot automatically read arbitrary pages, crawl sites, or summarize live search results.
- File assistant currently supports text-based formats only. It does not parse scanned PDFs, images, Word documents, or arbitrary binary files.
- Reminders use in-page timers. They only fire while this page remains open; notifications depend on browser permission.
- Automation routines are planning shortcuts within this app. There is no unrestricted OS control, shell execution, background agent, or autonomous browser clicking.
- No Gmail, calendar, smart-home, GitHub account, or other private account is connected.
- Conversations, tasks, memories, routines and preferences are stored in this browser's local storage. Clearing site data can erase them. Export backups periodically.
- Avoid storing passwords, API keys, or other secrets in local memory.

## Stack

- Single HTML file with embedded CSS and JavaScript.
- WebLLM loaded from `https://esm.run/@mlc-ai/web-llm`.
- Qwen2.5 0.5B Instruct quantized model via WebGPU.
- Browser Web Speech APIs, File API, localStorage, Notification API (where supported).


## Productivity upgrade

The command center now also includes:

- **Notes vault:** create, edit, and delete notes saved in local browser storage.
- **Focus chamber:** selectable 15, 25, 45, and 60-minute sessions, pause/reset controls, and spoken completion alert.
- **Task metadata:** set a priority and due date when creating tasks.
- **Conversation export:** export the current saved chat as a plain-text transcript.
- **Keyboard shortcuts:** `Ctrl/Cmd + /` focuses the chat input; `Escape` leaves the chat input; `Ctrl/Cmd + S` saves a note while the Notes view is open.

These are local browser features. Focus sessions require the page to stay open, and notes/tasks remain in this browser profile unless exported. The app still needs an end-to-end run in the target browser to verify WebGPU model loading, speech recognition, and all UI interactions.
