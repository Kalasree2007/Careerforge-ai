import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import {
  RiRobotLine, RiCloseLine, RiSendPlane2Line, RiLoader4Line,
  RiRefreshLine, RiDeleteBinLine, RiFileCopyLine, RiCheckLine,
  RiArrowDownLine, RiSparklingLine, RiStopLine,
} from 'react-icons/ri'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const PAGE_CONTEXTS = {
  '/dashboard':   'User is on the Dashboard. Help with overall prep strategy.',
  '/coding':      'User is on Coding Practice. Help with DSA, algorithms, complexity.',
  '/aptitude':    'User is on Aptitude. Help with math shortcuts, tricks, formulas.',
  '/technical':   'User is on Technical Knowledge. Help with CS fundamentals.',
  '/resume':      'User is on Resume Builder. Help with ATS, keywords, formatting.',
  '/interview':   'User is on Interview Prep. Help with answers, STAR method.',
  '/roadmap':     'User is on Roadmap. Help with study planning.',
  '/companies':   'User is on Company Hub. Help with company-specific prep.',
  '/leaderboard': 'User is on Leaderboard. Motivate and suggest improvement.',
  '/analytics':   'User is on Analytics. Help interpret scores and charts.',
  '/profile':     'User is on Profile. Help with XP, badges, progress.',
  '/settings':    'User is on Settings page.',
  '/daily':       'User is on Daily Challenges. Help complete them.',
  '/library':     'User is on Study Library. Suggest relevant resources.',
}

const SUGGESTED_PROMPTS = [
  'What should I focus on today?',
  'How do I crack Google interviews?',
  'Review my preparation strategy',
  'Explain Dynamic Programming simply',
  'How to improve my ATS score?',
  'Give me a 30-day study plan',
]

function formatMessage(text) {
  // Very basic markdown-ish rendering
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.*?)`/g, '<code class="bg-white/10 px-1 rounded text-sm font-mono">$1</code>')
    .replace(/^### (.*)/gm, '<p class="font-semibold text-white mt-3 mb-1">$1</p>')
    .replace(/^## (.*)/gm,  '<p class="font-bold text-white mt-4 mb-1 text-sm">$1</p>')
    .replace(/^- (.*)/gm,   '<p class="flex gap-1.5 my-0.5"><span class="text-blue-400 shrink-0">•</span><span>$1</span></p>')
    .replace(/\n/g, '<br/>')
}

export default function ChatWidget() {
  const { user } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(null)
  const [unread, setUnread] = useState(0)
  const [showScrollBtn, setShowScrollBtn] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const scrollRef = useRef(null)

  // Load chat history from localStorage
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cf_chat') || '[]')
      if (saved.length) setMessages(saved)
    } catch {}
  }, [])

  // Persist chat to localStorage
  useEffect(() => {
    if (messages.length) localStorage.setItem('cf_chat', JSON.stringify(messages.slice(-40)))
  }, [messages])

  // Scroll to bottom on new messages
  useEffect(() => {
    if (open) scrollToBottom()
  }, [messages, open])

  // Count unread when closed
  useEffect(() => {
    if (!open && messages.length) {
      const lastMsg = messages[messages.length - 1]
      if (lastMsg?.role === 'assistant') setUnread(u => u + 1)
    }
  }, [messages])

  useEffect(() => {
    if (open) { setUnread(0); setTimeout(() => inputRef.current?.focus(), 200) }
  }, [open])

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })

  const handleScroll = (e) => {
    const el = e.target
    setShowScrollBtn(el.scrollHeight - el.scrollTop - el.clientHeight > 100)
  }

  const getPageContext = () => {
    const path = '/' + location.pathname.split('/')[1]
    return PAGE_CONTEXTS[path] || 'User is on CareerForge AI platform.'
  }

  const sendMessage = async (text) => {
    const content = (text || input).trim()
    if (!content || loading) return
    setInput('')

    const userMsg = { role: 'user', content, id: Date.now() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    const apiMessages = [...messages, userMsg]
      .slice(-12)
      .map(({ role, content }) => ({ role, content }))

    try {
      const res = await api.post('/ai/chat', {
        messages: apiMessages,
        page_context: { context: getPageContext(), page: location.pathname }
      })
      setMessages(prev => [...prev, {
        role: 'assistant', content: res.data.message, id: Date.now() + 1
      }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm temporarily unavailable. Please check your connection or try again in a moment.",
        id: Date.now() + 1, error: true
      }])
    } finally { setLoading(false) }
  }

  const copyMessage = (id, text) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const clearChat = () => {
    setMessages([])
    localStorage.removeItem('cf_chat')
  }

  const regenerate = async () => {
    if (messages.length < 2) return
    const lastUser = [...messages].reverse().find(m => m.role === 'user')
    if (!lastUser) return
    setMessages(prev => prev.filter(m => m.id !== prev[prev.length - 1].id))
    await sendMessage(lastUser.content)
  }

  return (
    <>
      {/* Floating button */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl shadow-2xl
                    flex items-center justify-center transition-all`}
        style={open
          ? { background:'rgba(10,22,40,0.9)', border:'1px solid rgba(59,130,246,0.3)' }
          : { background:'linear-gradient(135deg,#1d4ed8,#2563eb,#0ea5e9)', boxShadow:'0 0 32px rgba(37,99,235,0.6), 0 8px 24px rgba(0,0,0,0.4)', border:'1px solid rgba(147,197,253,0.2)' }
        }
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.span key="close" initial={{rotate:-90,opacity:0}} animate={{rotate:0,opacity:1}} exit={{rotate:90,opacity:0}} transition={{duration:0.18}}><RiCloseLine className="text-white text-2xl"/></motion.span>
            : <motion.span key="open"  initial={{scale:0.7,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.7,opacity:0}} transition={{duration:0.18}}><RiRobotLine className="text-white text-2xl"/></motion.span>
          }
        </AnimatePresence>
        {/* Unread badge */}
        {!open && unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unread}
          </span>
        )}
        {/* Gradient ring */}
        {!open && (
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-400 opacity-0 hover:opacity-20 transition-opacity pointer-events-none"/>
        )}
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20, transformOrigin: 'bottom right' }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ duration: 0.22, ease: [0.34, 1.2, 0.64, 1] }}
          className="fixed flex flex-col overflow-hidden"
            style={{
              bottom:'88px', right:'24px', zIndex:50, width:'380px',
              maxWidth:'calc(100vw - 20px)',
              height:'min(580px, calc(100vh - 120px))',
              background:'linear-gradient(160deg, #050d20 0%, #03060f 100%)',
              border:'1px solid rgba(59,130,246,0.22)',
              borderRadius:'20px',
              boxShadow:'0 32px 80px rgba(0,0,0,0.7), 0 0 60px rgba(29,78,216,0.12)'
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 shrink-0"
              style={{ borderBottom:'1px solid rgba(59,130,246,0.15)', background:'linear-gradient(90deg, rgba(29,78,216,0.12), rgba(14,165,233,0.06))' }}>
              <div className="flex items-center gap-2.5">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', boxShadow:'0 0 16px rgba(37,99,235,0.4)' }}>
                  <RiRobotLine className="text-white text-sm" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white leading-none">CareerForge AI</p>
                  <p className="text-[10px] mt-0.5 flex items-center gap-1" style={{ color:'#3b82f6' }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"/>
                    {loading ? 'Thinking...' : 'Online · Powered by Groq'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={clearChat} title="Clear"
                  className="p-1.5 rounded-lg transition-colors hover:bg-red-500/10"
                  style={{ color:'#2a4060' }}>
                  <RiDeleteBinLine />
                </button>
                <button onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
                  style={{ color:'#2a4060' }}>
                  <RiCloseLine />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} onScroll={handleScroll}
              className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scroll-smooth">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center pb-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-blue-500/20 flex items-center justify-center mb-3">
                    <RiSparklingLine className="text-blue-400 text-2xl" />
                  </div>
                  <p className="text-sm font-semibold text-white mb-1">Hey {user?.name?.split(' ')[0] || 'there'}! 👋</p>
                  <p className="text-xs text-[#4a6080] mb-4 max-w-[220px] leading-relaxed">I'm your AI placement mentor. Ask me anything about prep, DSA, interviews, or your progress.</p>
                  <div className="flex flex-col gap-1.5 w-full">
                    {SUGGESTED_PROMPTS.slice(0, 4).map(p => (
                      <button key={p} onClick={() => sendMessage(p)}
                        className="text-left px-3 py-2 rounded-xl bg-[#0a1628] border border-blue-500/[0.12] hover:bg-blue-600/10 hover:border-blue-500/25 transition-all text-xs text-[#5a7a9a] hover:text-blue-300">
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <motion.div key={msg.id || i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group`}>
                    {msg.role === 'assistant' && (
                      <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-700 to-cyan-600 flex items-center justify-center shrink-0 mr-2 mt-1">
                        <RiRobotLine className="text-white text-[11px]" />
                      </div>
                    )}
                    <div className={`max-w-[82%] ${msg.role === 'user' ? 'order-1' : ''}`}>
                      <div className={`relative px-3 py-2.5 rounded-2xl text-[13px] leading-relaxed
                        ${msg.role === 'user' ? 'rounded-br-sm text-white' : msg.error ? 'rounded-bl-sm text-red-300' : 'rounded-bl-sm text-[#c0d8f0]'}`}
                        style={msg.role === 'user'
                          ? {background:'linear-gradient(135deg,#1d4ed8,#2563eb)',boxShadow:'0 2px 12px rgba(29,78,216,0.35)'}
                          : msg.error
                            ? {background:'rgba(244,63,94,0.1)',border:'1px solid rgba(244,63,94,0.2)'}
                            : {background:'rgba(10,22,40,0.9)',border:'1px solid rgba(59,130,246,0.15)'}
                        }>
                        {msg.role === 'assistant'
                          ? <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }} />
                          : <p>{msg.content}</p>
                        }
                      </div>
                      {/* Copy button for assistant messages */}
                      {msg.role === 'assistant' && !msg.error && (
                        <button onClick={() => copyMessage(msg.id, msg.content)}
                          className="mt-1 ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-[#3a5070] hover:text-[#5a7a9a] flex items-center gap-1">
                          {copied === msg.id ? <><RiCheckLine className="score-high"/> Copied</> : <><RiFileCopyLine/> Copy</>}
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))
              )}

              {/* Typing indicator */}
              {loading && (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-700 to-cyan-600 flex items-center justify-center shrink-0">
                    <RiRobotLine className="text-white text-[11px]" />
                  </div>
                  <div className="bg-[#0b1a30] border border-blue-500/[0.15] rounded-2xl rounded-bl-sm px-4 py-3">
                    <div className="flex gap-1 items-center">
                      {[0,1,2].map(i => (
                        <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-blue-500"
                          animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Scroll to bottom */}
            <AnimatePresence>
              {showScrollBtn && (
                <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onClick={scrollToBottom}
                  className="absolute bottom-20 right-4 w-7 h-7 rounded-full bg-blue-700 text-white flex items-center justify-center shadow-lg">
                  <RiArrowDownLine className="text-sm" />
                </motion.button>
              )}
            </AnimatePresence>

            {/* Suggested chips (when chat has messages) */}
            {messages.length > 0 && !loading && (
              <div className="px-4 py-1.5 flex gap-2 overflow-x-auto shrink-0 border-t border-blue-500/[0.08]">
                {SUGGESTED_PROMPTS.slice(0, 3).map(p => (
                  <button key={p} onClick={() => sendMessage(p)}
                    className="whitespace-nowrap text-[10px] px-2.5 py-1.5 rounded-full bg-[#0a1628] border border-blue-500/[0.12] hover:bg-blue-600/10 hover:border-blue-500/25 text-[#4a6080] hover:text-blue-300 transition-all shrink-0">
                    {p}
                  </button>
                ))}
              </div>
            )}

            {/* Regenerate + action row */}
            {messages.length >= 2 && !loading && (
              <div className="px-4 py-1 flex items-center gap-2 shrink-0">
                <button onClick={regenerate}
                  className="flex items-center gap-1 text-[10px] text-[#3a5070] hover:text-[#5a7a9a] transition-colors">
                  <RiRefreshLine /> Regenerate
                </button>
              </div>
            )}

            {/* Input */}
            <div className="px-3 pb-3 pt-2 shrink-0" style={{ borderTop:'1px solid rgba(59,130,246,0.12)' }}>
              <div className="flex items-end gap-2 rounded-xl px-3 py-2 transition-all"
                style={{ background:'rgba(10,22,40,0.8)', border:'1px solid rgba(59,130,246,0.2)' }}>
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
                  placeholder="Ask anything about placement prep..."
                  rows={1}
                  style={{ resize: 'none', maxHeight: 100, overflowY: 'auto' }}
                  className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 focus:outline-none leading-relaxed py-0.5"
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || loading}
                  className="p-2 rounded-lg transition-all shrink-0"
                  style={input.trim() && !loading
                    ? { background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', color:'white' }
                    : { color:'#1e3a5f' }
                  }
                >
                  {loading ? <RiLoader4Line className="animate-spin text-sm" /> : <RiSendPlane2Line className="text-sm" />}
                </button>
              </div>
              <p className="text-[9px] text-center mt-1.5" style={{ color:'#1a3050' }}>Enter to send · Shift+Enter for new line</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
