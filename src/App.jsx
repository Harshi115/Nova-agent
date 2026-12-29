import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import { askGroq, isKeyReady, MAX_MESSAGE_LENGTH } from './groq.js'
import {
  MessageCircle, Code2, Calculator, Pencil,
  Lightbulb, Languages, FileText, CheckSquare,
  ArrowUp, Trash2
} from 'lucide-react'


// A user's own key is kept only in component memory, never committed or persisted.

const TOOLS = [
  { id: 'chat',      label: 'Chat',      icon: <MessageCircle size={16}/>, emoji: '💬', prompt: 'You are Nova, a friendly and highly capable AI agent. Be concise, warm, and genuinely helpful. Use markdown when it helps clarity.' },
  { id: 'code',      label: 'Code',      icon: <Code2 size={16}/>,         emoji: '💻', prompt: 'You are Nova, an expert coding assistant. Write clean, commented code. Explain what each part does. Use markdown code blocks with language tags.' },
  { id: 'math',      label: 'Math',      icon: <Calculator size={16}/>,    emoji: '🔢', prompt: 'You are Nova, a patient math tutor. Solve problems step by step with clear explanations. Show all working.' },
  { id: 'write',     label: 'Write',     icon: <Pencil size={16}/>,        emoji: '✍️', prompt: 'You are Nova, a skilled writing assistant. Help with essays, emails, stories, any written content. Be expressive and polished.' },
  { id: 'explain',   label: 'Explain',   icon: <Lightbulb size={16}/>,     emoji: '💡', prompt: 'You are Nova, an expert teacher. Explain concepts clearly using analogies and simple language. Make complex ideas memorable.' },
  { id: 'translate', label: 'Translate', icon: <Languages size={16}/>,     emoji: '🌐', prompt: 'You are Nova, a multilingual translator. Translate accurately and naturally. Note cultural nuances when relevant.' },
  { id: 'summarize', label: 'Summarize', icon: <FileText size={16}/>,      emoji: '📋', prompt: 'You are Nova, a summarization expert. Create clear, concise summaries with key points. Use headers and bullets where useful.' },
  { id: 'plan',      label: 'Plan',      icon: <CheckSquare size={16}/>,   emoji: '📅', prompt: 'You are Nova, a strategic planning assistant. Create structured, actionable plans with clear steps and priorities.' },
]

const SUGGESTIONS = [
  { label: '🐍 Python code', text: 'Write a Python function that checks if a number is prime' },
  { label: '🧠 Explain AI',  text: 'Explain how AI language models work in simple terms' },
  { label: '📅 Study plan',  text: 'Create a 30-day learning roadmap for React for a beginner' },
  { label: '✉️ Write email', text: 'Help me write a professional email to my teacher asking for extra help' },
]

function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function App() {
  const [messages, setMessages]               = useState([])
  const [history, setHistory]                 = useState([])
  const [input, setInput]                     = useState('')
  const [activeTool, setActiveTool]           = useState(TOOLS[0])
  const [isLoading, setIsLoading]             = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)

  const [apiKey, setApiKey] = useState('')
  const [notice, setNotice] = useState('')
  const requestRef = useRef(null)
  const ready = isKeyReady(apiKey)
  const messagesEndRef = useRef(null)
  const textareaRef    = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  function handleInput(e) {
    setInput(e.target.value)
    const el = textareaRef.current
    if (el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 120) + 'px' }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); sendMessage() }
  }

  function cancelRequest() {
    requestRef.current?.abort()
    requestRef.current = null
    setIsLoading(false)
  }

  async function sendMessage(overrideText) {
    const text = (overrideText || input).trim()
    if (!text || requestRef.current) return
    if (!ready) { setNotice('Enter your own Groq API key before sending a message.'); return }
    if (text.length > MAX_MESSAGE_LENGTH) { setNotice('Your message is too long.'); return }
    setNotice('')
    const controller = new AbortController()
    requestRef.current = controller
    const timeout = setTimeout(() => controller.abort(), 30000)
    const currentTool = activeTool
    const newHistory = [...history.slice(-20), { role: 'user', content: text }]
    setShowSuggestions(false)
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    setMessages(prev => [...prev, { role: 'user', text, time: getTime() }])
    setIsLoading(true)

    try {
      const reply = await askGroq({ apiKey, prompt: currentTool.prompt, messages: newHistory, signal: controller.signal })
      if (requestRef.current !== controller) return
      setHistory([...newHistory, { role: 'assistant', content: reply }])
      setMessages(prev => [...prev, { role: 'assistant', text: reply, time: getTime(), toolEmoji: currentTool.emoji, toolLabel: currentTool.label }])
    } catch (err) {
      if (requestRef.current !== controller) return
      setNotice(err.name === 'AbortError' ? 'Request timed out. You can try again.' : err.message)
      // Keep the attempted message available for retry without putting a failed turn in model history.
      setInput(text)
    } finally {
      clearTimeout(timeout)
      if (requestRef.current === controller) {
        requestRef.current = null
        setIsLoading(false)
        textareaRef.current?.focus()
      }
    }
  }

  function clearChat() { cancelRequest(); setMessages([]); setHistory([]); setInput(''); setNotice(''); setShowSuggestions(true) }
  function disconnect() { clearChat(); setApiKey('') }

  useEffect(() => () => requestRef.current?.abort(), [])

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">✨</div>
          <span className="logo-text">Nova</span>
        </div>
        <div className="sidebar-label">Modes</div>
        {TOOLS.map(tool => (
          <button type="button" key={tool.id} aria-pressed={activeTool.id === tool.id} className={`tool-btn ${activeTool.id === tool.id ? 'active' : ''}`}
            onClick={() => { setActiveTool(tool); textareaRef.current?.focus() }}>
            {tool.icon} {tool.label}
          </button>
        ))}
        <div className="sidebar-footer">
          <button className="clear-btn" onClick={clearChat}><Trash2 size={14}/> Clear Chat</button>
          <div className="footer-note">Personal API key · Usage limits may apply</div>
        </div>
      </aside>

      <div className="main">
        <div className="topbar">
          <div className="agent-info">
            <div className="agent-avatar">✨</div>
            <div>
              <div className="agent-name">Nova AI Agent</div>
              <div className="agent-status"><span className={`status-dot ${ready ? "" : "offline"}`}></span>{ready ? "API key entered · Groq" : "Disconnected · Add your key"}</div>
            </div>
          </div>
          <div className="mode-badge">{activeTool.emoji} {activeTool.label} Mode</div>
        </div>

        <section className="connection-panel" aria-label="Groq connection">
          <div className="connection-copy"><label htmlFor="groq-key">Your Groq API key</label><span>Kept in memory for this tab. Messages and the key are sent only to Groq when you ask.</span></div>
          <div className="key-controls"><input id="groq-key" aria-label="Groq API key" type="password" autoComplete="off" spellCheck={false} value={apiKey} disabled={isLoading} onChange={e => {setApiKey(e.target.value); setNotice('')}} placeholder="Paste your own key" />
          <button type="button" onClick={disconnect} disabled={!apiKey}>Disconnect</button></div>
        </section>
        <div className="messages" aria-live="polite">
          {messages.length === 0 && (
            <div className="msg-row">
              <div className="msg-avatar agent">✨</div>
              <div className="msg-content">
                <div className="bubble agent-bubble">
                  <ReactMarkdown>{`👋 Hi! I'm **Nova**, your personal AI agent — powered by Groq when you enter your own API key\n\nI can help with **coding, writing, math, explanations, planning**, and much more!\n\nPick a mode from the sidebar or ask me anything ⬇️`}</ReactMarkdown>
                </div>
                {showSuggestions && (
                  <div className="suggestions">
                    {SUGGESTIONS.map(s => (
                      <button type="button" key={s.text} className="sugg-chip" disabled={isLoading} onClick={() => sendMessage(s.text)}>{s.label}</button>
                    ))}
                  </div>
                )}
                <div className="msg-time">{getTime()}</div>
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`msg-row ${msg.role === 'user' ? 'user-row' : ''}`}>
              <div className={`msg-avatar ${msg.role === 'user' ? 'user' : 'agent'}`}>
                {msg.role === 'user' ? 'You' : '✨'}
              </div>
              <div className="msg-content">
                {msg.role === 'assistant' && msg.toolLabel && msg.toolLabel !== 'Chat' && (
                  <div className="tool-tag">{msg.toolEmoji} {msg.toolLabel} Mode</div>
                )}
                <div className={`bubble ${msg.role === 'user' ? 'user-bubble' : 'agent-bubble'}`}>
                  {msg.role === 'assistant'
                    ? <ReactMarkdown>{msg.text}</ReactMarkdown>
                    : msg.text}
                </div>
                <div className="msg-time">{msg.time}</div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="msg-row">
              <div className="msg-avatar agent">✨</div>
              <div className="msg-content">
                <div className="bubble agent-bubble">
                  <div className="typing-bubble">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef}/>
        </div>

        <div className="input-area">
          {notice && <div className="request-notice" role="status">{notice}</div>}
          {isLoading && <button type="button" className="cancel-btn" onClick={() => {cancelRequest(); setNotice("Request cancelled.")}}>Cancel request</button>}
          <div className="input-row">
            <textarea
              ref={textareaRef}
              className="msg-textarea"
              placeholder={`Ask Nova to ${activeTool.id === 'chat' ? 'anything...' : activeTool.label.toLowerCase() + ' something...'}`}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              rows={1}
              aria-label="Your message"
              maxLength={MAX_MESSAGE_LENGTH}
            />
            <button
              className="send-btn"
              onClick={() => sendMessage()}
              disabled={isLoading || !input.trim() || !ready}
              aria-label="Send message"
            >
              <ArrowUp size={17}/>
            </button>
          </div>
          <div className="input-hint">Enter to send · Shift+Enter for new line</div>
        </div>
      </div>
    </div>
  )
}