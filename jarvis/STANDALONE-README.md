# JARVIS Standalone

Open `JARVIS-Standalone.html` in Chrome or Edge. It is a single HTML file with all application markup, styling, and JavaScript embedded. No Node, Python server, npm install, or build step is needed.

## Connect an AI model

The HTML is the assistant application, not an LLM model itself. Connect a compatible model in **System settings**:

### Local Ollama (recommended)
1. Install Ollama and run `ollama pull qwen2.5:3b` (or another tool-calling model).
2. Start Ollama with browser access enabled. For a quick local-only test, set `OLLAMA_ORIGINS="*"` before starting `ollama serve`. A tighter origin allowlist is preferable when serving the page from a local web server.
3. In JARVIS settings, use:
   - Endpoint: `http://127.0.0.1:11434/v1/chat/completions`
   - Model: `qwen2.5:3b`
   - API key: blank
4. Save & test.

A model that supports OpenAI-compatible tool/function calling is needed for JARVIS to invoke the built-in task, reminder, memory and search tools. If the model does not support tools, normal chat may work but actions may not.

### Other compatible APIs
Use the provider's chat-completions endpoint, model name, and API key. Browser requests require the provider to allow CORS. API keys stored in this page are stored in browser local storage; do not use this on a shared computer.

## Included capabilities
- Text chat with a configured LLM and multi-turn context.
- Voice input using browser SpeechRecognition where available.
- Spoken responses using browser speech synthesis; an English (UK) voice is preferred if installed.
- Tool calls for creating/listing/completing tasks, saving explicitly requested memories, setting reminders, reading the current time, and opening web searches.
- Persistent chats, tasks, reminders, and memories in local browser storage.
- Futuristic JARVIS-themed responsive interface.

## Important limitations
- This is a single-file browser assistant, not a self-hosted AI model. It needs a compatible model endpoint for intelligent responses.
- Browser speech is not the original movie actor's voice; the available system voice is selected.
- Reminders can only notify while the page remains open. Background/sleep behavior depends on the browser and operating system.
- It cannot freely control the operating system, run shell commands, send messages, or operate arbitrary apps. Browser security intentionally prevents a plain HTML page from having unrestricted computer access.
- Web search opens a search-results tab; it does not scrape or autonomously browse pages.
- Chat history and settings are stored locally in the browser profile. Clearing browser site data can erase them.
- When using Ollama directly from a local HTML file, CORS settings may be needed. Do not expose an unauthenticated local model server to the public internet.
