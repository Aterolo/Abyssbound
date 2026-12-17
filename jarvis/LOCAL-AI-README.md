# JARVIS Local AI

This is the standalone, browser-based local-AI version of JARVIS.

## Start

1. Open `JARVIS-Local-AI.html` in a recent Chrome or Edge browser.
2. Select the smaller Qwen 0.5B model first. The 1.5B option needs more graphics memory and may not run on lower-powered Chromebooks.
3. Press **LOAD JARVIS AI** and wait for the model download and initialization to finish.
4. Start chatting. Model files are cached by the browser for later sessions.

## What is included

- Local language-model inference through WebLLM and WebGPU; no API key, Ollama server, or paid AI service.
- Chat history and manually saved memories stored in browser local storage.
- Basic task list commands (try `add task: finish my project`, `show tasks`, and `remember: I prefer concise answers`).
- Browser speech recognition where supported.
- Refined JARVIS-style interface.

## Important limitations

- The AI model is downloaded on first use; the model weights are not embedded in the HTML because they are large. After caching, inference can run locally without sending chat prompts to a cloud AI service.
- WebGPU is required. Performance and whether a model fits depend on the Chromebook's GPU, available memory, browser version, and thermal/power limits. Start with the 0.5B model.
- This is a real local language model, but a small browser model is not equivalent to the fictional JARVIS or a frontier cloud model.
- Voice input relies on the browser's SpeechRecognition implementation, which may use browser/vendor services depending on browser support. The app does not bundle a separate offline speech-recognition model.
- Tasks are stored locally. Background notifications, unrestricted computer control, web browsing/research, email, and file-system access are not implemented.
- Use a local web server or a hosted HTTPS page if opening the HTML directly prevents module loading or WebGPU initialization.

## Technology

- Single HTML application.
- WebLLM loaded from esm.run.
- Qwen2.5 quantized models hosted by MLC AI on Hugging Face.
