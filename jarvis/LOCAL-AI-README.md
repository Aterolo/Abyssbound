# J.A.R.V.I.S. — HUD Edition

A single-file browser assistant with a cinematic command-center interface based on the supplied visual reference.

## Interface

- Full-screen dark command-center layout with cyan outlines, gold accents, grid background and corner HUD marks.
- Animated central reactor with concentric rings, rotating segmented displays, a geometric core and ONLINE state.
- Left-side SYSTEM, INBOX and GITHUB panels.
- Right-side live TRANSCRIPT and terminal-style activity feed.
- Bottom command bar with keyboard and voice-input controls.
- Responsive layout for narrower screens.

## Start

1. Open `JARVIS-Local-AI.html` in a recent Chrome or Edge browser.
2. Use the **INITIALIZE CORE** control and allow the first model download to finish.
3. Start chatting in the command bar. Press Enter to send; press Tab or MIC to start voice input.
4. The selected Qwen2.5 0.5B quantized model runs locally through WebLLM + WebGPU after download.

If direct file opening blocks module loading or WebGPU, serve the file from a local web server or HTTPS origin. The first model initialization requires an internet connection; the model is then cached by the browser.

## Current capabilities

- Local language-model chat using WebLLM and WebGPU.
- Persistent conversation history, memories and task list in browser local storage.
- Spoken responses using available browser/OS voices (prefers en-GB).
- Browser speech recognition where supported.
- Local commands:
  - `remember: ...`
  - `add task: ...`
  - `show tasks`
  - `what time is it`
  - `search for ...`
- Live clock, session activity log and HUD status.
- GitHub panel opens this project's JARVIS folder.

## Important limitations

- The model weights are not embedded in the HTML. The first run downloads a large model. WebGPU support, memory and speed depend on the Chromebook and browser. This is a small local model, not a frontier-scale model or the fictional JARVIS.
- Voice recognition may use browser/vendor services. Spoken output uses an installed system/browser voice; it is not the original film actor's voice.
- Search opens Google results in a new tab. This build does not retrieve or summarize search result pages.
- INBOX is a visual placeholder; no Gmail or other email account is connected.
- The GitHub panel links to the project; it does not display live repository notifications or pull requests.
- No unrestricted operating-system control, shell execution, background service, autonomous browser control, or automatic access to local files is included.
- Reminders and background notifications are not implemented in this HUD edition.
- Chat, memories and tasks are stored in this browser profile. Clearing site data can erase them.

## Technology

- One standalone HTML file with embedded CSS and JavaScript.
- WebLLM loaded from `https://esm.run/@mlc-ai/web-llm`.
- Qwen2.5 0.5B Instruct quantized model, executed locally through WebGPU.
