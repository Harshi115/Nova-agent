# ✨ Nova — My Personal AI Agent
> Built with React + Vite · Powered by Claude API

---

## 🚀 How to Run on Your PC — Step by Step

### STEP 1 — Install Node.js
1. Go to 👉 https://nodejs.org
2. Click the big green **"LTS"** button to download
3. Install it (just click Next → Next → Finish)
4. To check it worked, open Terminal/Command Prompt and type:
   ```
   node --version
   ```
   You should see something like `v20.x.x` ✅

---

### STEP 2 — Get Your FREE API Key
1. Go to 👉 https://console.anthropic.com
2. Sign up for a free account
3. Click **"API Keys"** in the left menu
4. Click **"Create Key"** → copy the key (looks like `sk-ant-...`)
5. **Keep it safe! Don't share it with anyone.**

---

### STEP 3 — Set Up the Project

Open Terminal (Mac/Linux) or Command Prompt (Windows) and run these commands **one by one**:

```bash
# 1. Go into the project folder
cd nova-agent

# 2. Install all dependencies
npm install

# 3. Create your environment file
# On Mac/Linux:
echo 'VITE_ANTHROPIC_API_KEY=your-api-key-here' > .env

# On Windows Command Prompt:
echo VITE_ANTHROPIC_API_KEY=your-api-key-here > .env
```

> ✏️ Replace `your-api-key-here` with the actual key you copied in Step 2

---

### STEP 4 — Update the API Key in Code

Open the file `src/App.jsx` and find this line:

```js
headers: { 'Content-Type': 'application/json' },
```

Add your API key like this:

```js
headers: {
  'Content-Type': 'application/json',
  'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
  'anthropic-version': '2023-06-01',
  'anthropic-dangerous-direct-browser-access': 'true',
},
```

---

### STEP 5 — Run It! 🎉

```bash
npm run dev
```

Now open your browser and go to 👉 **http://localhost:5173**

Your AI agent is LIVE! 🚀

---

## 📁 Project Structure

```
nova-agent/
├── index.html          ← Entry point
├── package.json        ← Dependencies list
├── vite.config.js      ← Vite configuration
├── .env                ← Your secret API key (don't share!)
└── src/
    ├── main.jsx        ← React app starts here
    ├── App.jsx         ← All the agent logic & UI
    └── index.css       ← All the styles
```

---

## 🛠️ Features

- ✅ 8 AI modes: Chat, Code, Math, Write, Explain, Translate, Summarize, Plan
- ✅ Full conversation memory (remembers what you said earlier)
- ✅ Markdown rendering (bold, bullet points, code blocks)
- ✅ Dark mode design
- ✅ Typing animation
- ✅ Mobile friendly

---

## ❓ Common Issues

| Problem | Fix |
|---|---|
| `npm: command not found` | Install Node.js from nodejs.org |
| `401 Unauthorized` | Check your API key in `.env` |
| White screen | Check browser console (F12) for errors |
| `CORS error` | Make sure you added the `anthropic-dangerous-direct-browser-access` header |

---

## 🎓 What You Learned

- ✅ React components & JSX
- ✅ useState & useEffect hooks
- ✅ Calling an AI API with fetch()
- ✅ Managing conversation history
- ✅ CSS variables and modern dark UI
- ✅ Vite build tool

---

Made with ❤️ as a learning project
