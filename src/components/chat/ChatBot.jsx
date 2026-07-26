import React, { useState, useRef, useEffect } from 'react'
import { CHATBOT_KB, CHATBOT_SUGGESTIONS } from '../../data/mockData'
import { IconMessageCircle, IconX, IconArrowRight, IconZap } from '../ui/Icons'

function SendIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  )
}

function MicIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  )
}

// Fuzzy match a user query against KB triggers
function findAnswer(query) {
  const q = query.toLowerCase().trim()
  for (const entry of CHATBOT_KB) {
    if (entry.triggers.some(t => q.includes(t))) {
      return entry.answer
    }
  }
  return null
}

const FALLBACK = `I don't have a specific answer for that yet, but I'm learning! 🤔

Try asking about one of these topics:
• **HS Codes** — what they are and how to find yours
• **Incoterms** — FOB, CIF, EXW explained simply
• **Export Documents** — what you need for a shipment
• **Getting Paid Safely** — LC, advance payment, ECGC
• **Market Selection** — where to sell your product
• **Government Schemes** — RoDTEP, APEDA, EPCH benefits

Or click **"Talk to Export Advisor"** on your Export Ready page to speak with a DGFT-trained specialist. 🇮🇳`

// Render markdown-lite: **bold**, newlines, bullet lists
function MessageText({ text }) {
  const lines = text.split('\n')
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />
        // Bold text
        const parts = line.split(/\*\*(.*?)\*\*/g)
        const rendered = parts.map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        )
        return <p key={i} className="leading-relaxed">{rendered}</p>
      })}
    </div>
  )
}

export default function ChatBot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 0,
      role: 'bot',
      text: `Namaste! 🙏 I'm **ExportPilot AI**, your export guide.\n\nI can help you understand HS codes, Incoterms, export documents, payment safety, market selection, and government schemes.\n\nWhat would you like to know?`,
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [hasUnread, setHasUnread] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setHasUnread(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const sendMessage = async (text) => {
    const trimmed = text.trim()
    if (!trimmed || typing) return

    const userMsg = { id: Date.now(), role: 'user', text: trimmed }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setTyping(true)

    const delay = 1000 + Math.random() * 800
    setTimeout(() => {
      const answer = findAnswer(trimmed) || FALLBACK
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'bot', text: answer }])
      setTyping(false)
      if (!open) setHasUnread(true)
    }, delay)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  return (
    <>
      {/* Floating button */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        {/* Unread badge pulse */}
        {!open && hasUnread && (
          <div className="w-3 h-3 rounded-full bg-saffron-500 absolute -top-1 -right-1 animate-ping" />
        )}
        <button
          onClick={() => setOpen(o => !o)}
          className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-semibold text-sm shadow-lg transition-all duration-200 active:scale-95 ${
            open
              ? 'bg-navy-800 text-white pr-3'
              : 'bg-navy-700 hover:bg-navy-800 text-white'
          }`}
          aria-label="Ask ExportPilot"
        >
          {open ? (
            <IconX className="w-4 h-4" />
          ) : (
            <>
              <IconZap className="w-4 h-4 text-saffron-300" />
              Ask ExportPilot
              {hasUnread && (
                <span className="w-2 h-2 rounded-full bg-saffron-400 flex-shrink-0" />
              )}
            </>
          )}
        </button>
      </div>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-20 right-6 z-50 w-[340px] sm:w-[380px] flex flex-col bg-white rounded-2xl shadow-[0_20px_60px_-10px_rgba(0,0,0,0.25)] border border-slate-200 overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="bg-navy-800 px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-saffron-500 flex items-center justify-center flex-shrink-0">
              <IconZap className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-sm">ExportPilot AI</p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <p className="text-emerald-400 text-xs font-medium">Online — Export Guide</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-white/60 hover:text-white transition-colors p-1"
            >
              <IconX className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[380px] min-h-[200px] bg-slate-50">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'bot' && (
                  <div className="w-7 h-7 rounded-lg bg-navy-700 flex items-center justify-center flex-shrink-0 mr-2 mt-0.5">
                    <IconZap className="w-3 h-3 text-saffron-300" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] px-3 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-navy-700 text-white rounded-tr-sm'
                      : 'bg-white text-slate-700 border border-slate-200 rounded-tl-sm shadow-sm'
                  }`}
                >
                  <MessageText text={msg.text} />
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {typing && (
              <div className="flex justify-start">
                <div className="w-7 h-7 rounded-lg bg-navy-700 flex items-center justify-center flex-shrink-0 mr-2 mt-0.5">
                  <IconZap className="w-3 h-3 text-saffron-300" />
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                  <div className="flex gap-1 items-center">
                    {[0, 1, 2].map(i => (
                      <span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                    <span className="text-xs text-slate-400 ml-1">Typing…</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestion chips — only show before first user message */}
          {messages.filter(m => m.role === 'user').length === 0 && (
            <div className="px-3 pt-2 pb-1 bg-slate-50 border-t border-slate-100">
              <p className="text-xs text-slate-400 mb-2 font-medium">Suggested questions</p>
              <div className="flex flex-wrap gap-1.5">
                {CHATBOT_SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="px-3 py-1.5 rounded-xl bg-navy-50 border border-navy-200 text-navy-700 text-xs font-medium hover:bg-navy-100 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="px-3 py-3 bg-white border-t border-slate-100 flex items-end gap-2">
            <textarea
              ref={inputRef}
              rows={1}
              className="flex-1 resize-none text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent placeholder-slate-400 text-slate-800 bg-slate-50"
              placeholder="Ask about exports, documents, payments…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              style={{ maxHeight: '80px' }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || typing}
              className="flex-shrink-0 w-9 h-9 rounded-xl bg-navy-700 hover:bg-navy-800 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors"
            >
              <SendIcon />
            </button>
          </div>

          {/* Footer */}
          <div className="px-4 py-2 bg-white border-t border-slate-50 text-center">
            <p className="text-xs text-slate-400">
              AI-generated guidance only · Not a substitute for professional advice
            </p>
          </div>
        </div>
      )}
    </>
  )
}
