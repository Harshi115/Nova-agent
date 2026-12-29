# Nova AI Agent

Nova is a personal browser-based AI chat interface built with React and Vite. It offers Chat, Code, Math, Write, Explain, Translate, Summarize and Plan modes, with Markdown responses and conversation context.

## Run locally

```bash
npm ci
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

## Connect your own Groq account

Obtain your API key in your own Groq account at https://console.groq.com. Enter it into the password-style connection field in the app. **Never paste it into source code or commit it to Git.**

The key is held in browser memory for the current page only. It is not written to local storage or bundled into the Vite build. The interface sends your key and conversation directly to Groq only when you submit a message. Disconnect clears both the key and conversation. Do not enter confidential information, and use your own restricted API key; the provider's terms, model availability and rate limits apply.

For a shared production service that uses an owner's API key, implement a server-side authenticated and rate-limited proxy instead of shipping the key to the frontend.

## Build and test

```bash
node --test tests/groq.test.js
npm run build
```

Tests mock Groq responses and do not spend API credits. Actual AI responses require a valid key and network access.
