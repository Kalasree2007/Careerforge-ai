import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useParams, useNavigate } from 'react-router-dom'
import {
  RiBookOpenLine, RiArrowLeftLine, RiRobotLine, RiCloseLine,
  RiLoader4Line, RiRefreshLine, RiCheckLine, RiArrowRightLine,
  RiQuestionLine, RiFlipHorizontalLine, RiArrowRightSLine,
} from 'react-icons/ri'
import api from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'

const SUBJECTS = [
  { name: 'Operating Systems',    icon: '💻', color: 'from-blue-500 to-cyan-500',      desc: 'Processes, memory, scheduling' },
  { name: 'DBMS',                 icon: '🗃️', color: 'from-indigo-500 to-violet-500',  desc: 'SQL, normalization, transactions' },
  { name: 'Computer Networks',    icon: '🌐', color: 'from-cyan-500 to-teal-500',      desc: 'TCP/IP, OSI, protocols' },
  { name: 'OOP',                  icon: '🧩', color: 'from-purple-500 to-pink-500',    desc: 'Classes, polymorphism, SOLID' },
  { name: 'Java',                 icon: '☕', color: 'from-orange-500 to-amber-500',   desc: 'Collections, multithreading, JVM' },
  { name: 'Python',               icon: '🐍', color: 'from-green-500 to-emerald-500',  desc: 'Decorators, generators, async' },
  { name: 'C++',                  icon: '⚙️', color: 'from-red-500 to-rose-500',       desc: 'Pointers, STL, templates' },
  { name: 'Web Development',      icon: '🌍', color: 'from-teal-500 to-cyan-500',      desc: 'HTML, CSS, JS, React, REST' },
  { name: 'System Design',        icon: '🏗️', color: 'from-violet-500 to-purple-500',  desc: 'Scalability, caching, load balancers' },
  { name: 'SQL',                  icon: '📋', color: 'from-blue-600 to-indigo-500',    desc: 'Queries, joins, indexes, views' },
]

const MOCK_NOTES = {
  'Operating Systems': `## Operating Systems\n\n### Process Management\n- **Process**: Program in execution with its own memory space\n- **Thread**: Lightweight process sharing memory with parent\n- **PCB (Process Control Block)**: Stores process state, PID, registers\n\n### CPU Scheduling\n- **FCFS**: First Come First Serve — non-preemptive\n- **SJF**: Shortest Job First — optimal avg wait time\n- **Round Robin**: Time quantum based — fair for interactive systems\n- **Priority**: Based on priority value, can cause starvation\n\n### Memory Management\n- **Paging**: Fixed-size pages, no external fragmentation\n- **Segmentation**: Variable-size segments, logical grouping\n- **Virtual Memory**: Extends RAM using disk swap space\n- **Page Replacement**: FIFO, LRU, Optimal\n\n### Deadlock\nConditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait\nPrevention vs Avoidance (Banker's Algorithm) vs Detection`,

  'DBMS': `## DBMS\n\n### Normalization\n- **1NF**: Atomic values, no repeating groups\n- **2NF**: 1NF + no partial dependency\n- **3NF**: 2NF + no transitive dependency\n- **BCNF**: Every determinant is a candidate key\n\n### SQL Joins\n- **INNER JOIN**: Matching rows in both tables\n- **LEFT JOIN**: All rows from left + matching from right\n- **RIGHT JOIN**: All rows from right + matching from left\n- **FULL JOIN**: All rows from both tables\n\n### Transactions (ACID)\n- **Atomicity**: All or nothing\n- **Consistency**: DB stays valid\n- **Isolation**: Concurrent transactions don't interfere\n- **Durability**: Committed changes persist\n\n### Indexes\n- B-Tree Index: Default, good for range queries\n- Hash Index: Good for equality checks only`,

  'Computer Networks': `## Computer Networks\n\n### OSI Model (7 Layers)\n1. Physical — bits, cables\n2. Data Link — MAC, frames\n3. Network — IP routing\n4. Transport — TCP/UDP\n5. Session — connection management\n6. Presentation — encryption, encoding\n7. Application — HTTP, FTP, DNS\n\n### TCP vs UDP\n- TCP: Connection-oriented, reliable, ordered, slower\n- UDP: Connectionless, unreliable, faster, used for streaming\n\n### HTTP Methods\nGET (read), POST (create), PUT (update), DELETE (remove), PATCH (partial update)\n\n### DNS Resolution\nBrowser → OS Cache → Resolver → Root NS → TLD NS → Authoritative NS → IP`,

  'OOP': `## Object-Oriented Programming\n\n### 4 Pillars\n1. **Encapsulation**: Bundling data + methods, access modifiers\n2. **Abstraction**: Hiding implementation details (interfaces, abstract classes)\n3. **Inheritance**: IS-A relationship, code reuse\n4. **Polymorphism**: One interface, many implementations\n\n### SOLID Principles\n- S: Single Responsibility\n- O: Open/Closed\n- L: Liskov Substitution\n- I: Interface Segregation\n- D: Dependency Inversion\n\n### Design Patterns\n- **Singleton**: One instance globally\n- **Factory**: Creates objects without specifying class\n- **Observer**: Publish-subscribe pattern\n- **Strategy**: Interchangeable algorithms`,

  'System Design': `## System Design\n\n### Scalability\n- **Vertical**: Add more power to existing machine\n- **Horizontal**: Add more machines (preferred)\n\n### Load Balancing\n- Round Robin, Least Connections, IP Hash\n- Tools: Nginx, AWS ALB, HAProxy\n\n### Caching\n- **Cache-aside**: App checks cache first\n- **Write-through**: Write to cache + DB simultaneously\n- **CDN**: Cache static assets geographically\n- Tools: Redis, Memcached\n\n### CAP Theorem\nConsistency + Availability + Partition Tolerance — pick 2\n\n### Database Design\n- SQL for ACID, NoSQL for scale\n- Sharding: horizontal partitioning\n- Replication: copies for fault tolerance`,
}

function getMockQuestions(subject, type) {
  const pools = {
    quiz: [
      { id:1, question:`In ${subject}, which scheduling algorithm gives minimum average waiting time?`, options:['SJF','FCFS','Round Robin','Priority'], explanation:'SJF (Shortest Job First) gives optimal average waiting time.' },
      { id:2, question:`Which normal form removes transitive dependencies?`, options:['3NF','1NF','2NF','BCNF'], explanation:'Third Normal Form (3NF) removes transitive dependencies.' },
      { id:3, question:`TCP handshake uses how many steps?`, options:['3','2','4','1'], explanation:'TCP uses a 3-way handshake: SYN, SYN-ACK, ACK.' },
    ],
    flashcard: [
      { id:1, question:`What is Deadlock?`, explanation:`A situation where processes wait for each other's resources indefinitely, causing a standstill. Requires 4 conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.` },
      { id:2, question:`What is Normalization?`, explanation:`Process of organizing a DB to reduce redundancy and dependency. Normal forms (1NF → BCNF) progressively remove anomalies.` },
      { id:3, question:`What is Polymorphism?`, explanation:`The ability of one interface to be used for a general class of actions. Runtime polymorphism via method overriding; compile-time via overloading.` },
    ],
    interview: [
      { id:1, question:`Explain the difference between Process and Thread.`, explanation:`A process is an independent program in execution with its own memory. A thread is a lightweight unit within a process, sharing its memory. Context switching between threads is faster.` },
      { id:2, question:`What is the difference between SQL and NoSQL?`, explanation:`SQL databases are relational, structured, ACID-compliant (MySQL, PostgreSQL). NoSQL databases are schema-flexible, horizontally scalable, eventually consistent (MongoDB, Redis, Cassandra).` },
      { id:3, question:`Explain REST vs GraphQL.`, explanation:`REST uses fixed endpoints per resource; GraphQL uses a single endpoint where client specifies exact data needed. GraphQL reduces over/under-fetching.` },
    ],
  }
  return (pools[type] || []).map(q => ({ ...q, type, subject }))
}

/* ─── AI Tutor Drawer ─── */
function AITutor({ subject, open, onClose }) {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [level, setLevel] = useState('Intermediate')

  const ask = async () => {
    if (!input.trim()) return
    const userMsg = { role: 'user', content: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    try {
      const res = await api.post('/ai/chat', {
        messages: [...messages, userMsg],
        page_context: { page: 'technical', subject, level }
      })
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.message }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'AI temporarily unavailable.' }])
    } finally { setLoading(false) }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-40 bg-black/50" onClick={onClose} />
          <motion.div initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}}
            transition={{duration:0.28,ease:[0.32,0.72,0,1]}}
            className="fixed right-0 top-0 h-full w-full max-w-md z-50 ai-drawer flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-blue-500/[0.12]">
              <div className="flex items-center gap-2">
                <RiRobotLine className="text-cyan-400 text-lg" />
                <span className="font-semibold text-white text-sm">AI Tutor — {subject}</span>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#0b1a30] text-[#5a7a9a] hover:text-white transition-colors"><RiCloseLine /></button>
            </div>
            <div className="px-4 py-2 border-b border-blue-500/[0.12] flex gap-2">
              {['Simple','Intermediate','Interview Level'].map(l => (
                <button key={l} onClick={() => setLevel(l)}
                  className={`px-2.5 py-1 rounded-md text-xs transition-colors border
                    ${level===l ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300' : 'pill-inactive hover:text-white'}`}>{l}</button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {messages.length === 0 && (
                <div className="text-center py-8 text-[#3a5070]">
                  <RiRobotLine className="text-4xl mx-auto mb-3" />
                  <p className="text-sm">Ask anything about {subject}</p>
                  <div className="mt-3 space-y-4">
                    {[`Explain key concepts in ${subject}`, `Common interview questions on ${subject}`, `How to prepare ${subject} in 1 week`].map(s => (
                      <button key={s} onClick={() => { setInput(s) }}
                        className="w-full text-left px-3 py-2 glass rounded-lg text-xs text-blue-300 hover:bg-blue-600/10 transition-colors">{s}</button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role==='user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-xl px-4 py-3 text-sm ${m.role==='user' ? 'bg-blue-700/85 text-white' : 'glass text-[#94b4d4]'}`}>
                    <pre className="whitespace-pre-wrap font-sans leading-relaxed">{m.content}</pre>
                  </div>
                </div>
              ))}
              {loading && <div className="flex gap-2 items-center text-[#4a6080] text-sm"><RiLoader4Line className="animate-spin text-cyan-400" /> Thinking...</div>}
            </div>
            <div className="px-4 pb-4 pt-2 border-t border-blue-500/[0.12]">
              <div className="flex gap-2">
                <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key==='Enter' && ask()}
                  placeholder={`Ask about ${subject}...`}
                  className="flex-1 bg-[#0a1628] border border-blue-500/[0.15] rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/50" />
                <Button onClick={ask} loading={loading} size="md">Send</Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/* ─── Flashcard component with 3D flip ─── */
function Flashcard({ card, index, total, onNext, onPrev }) {
  const [flipped, setFlipped] = useState(false)

  useEffect(() => setFlipped(false), [index])

  return (
    <div className="flex flex-col items-center">
      <p className="text-sm text-[#4a6080] mb-4">{index + 1} / {total}</p>
      <div
        className="relative w-full max-w-md cursor-pointer"
        style={{ perspective: 1200, height: 220 }}
        onClick={() => setFlipped(f => !f)}
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d', position: 'relative', width: '100%', height: '100%' }}
        >
          {/* Front */}
          <div style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            className="absolute inset-0 glass rounded-2xl p-6 flex flex-col items-center justify-center text-center border border-blue-500/20">
            <RiQuestionLine className="text-blue-400 text-3xl mb-3" />
            <p className="text-white font-semibold text-lg leading-relaxed">{card.question}</p>
            <p className="text-xs text-[#3a5070] mt-4">Click to flip</p>
          </div>
          {/* Back */}
          <div style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-purple-900/40 rounded-2xl p-6 flex flex-col items-center justify-center text-center border border-purple-500/30">
            <RiCheckLine className="score-high text-2xl mb-3" />
            <p className="text-[#c0d8f0] text-sm leading-relaxed">{card.explanation}</p>
          </div>
        </motion.div>
      </div>
      <div className="flex items-center gap-7 mt-6">
        <Button variant="secondary" onClick={onPrev} disabled={index === 0} size="sm" leftIcon={<RiArrowLeftLine/>}>Prev</Button>
        <RiFlipHorizontalLine className="text-[#3a5070]" />
        <Button variant="secondary" onClick={onNext} disabled={index === total - 1} size="sm" rightIcon={<RiArrowRightLine/>}>Next</Button>
      </div>
    </div>
  )
}

/* ─── Quiz Tab ─── */
function QuizTab({ questions, subject }) {
  const toast = useToast()
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  // Normalize a question so options are always plain strings
  const normalizeQ = (q) => {
    if (!q) return q
    let opts = q.options || []
    // If options is a JSON string, parse it
    if (typeof opts === 'string') {
      try { opts = JSON.parse(opts) } catch { opts = [] }
    }
    // If options are objects like {id, text, is_correct}, extract text
    opts = opts.map(o => {
      if (typeof o === 'string') return o
      if (o && typeof o === 'object') return o.text || o.label || String(o)
      return String(o)
    })
    // Determine correct answer: first option with is_correct=true, or first option
    let correctIdx = 0
    if (q.options) {
      const rawOpts = typeof q.options === 'string' ? (() => { try { return JSON.parse(q.options) } catch { return [] } })() : q.options
      const ci = rawOpts.findIndex(o => typeof o === 'object' && o.is_correct)
      if (ci >= 0) correctIdx = ci
    }
    return { ...q, options: opts, _correctIdx: correctIdx }
  }

  const q = normalizeQ(questions[idx])
  const correct = q?.options?.[q?._correctIdx ?? 0]

  const handleSelect = (opt) => {
    if (revealed) return
    setSelected(opt)
    setRevealed(true)
    if (opt === correct) setScore(s => s + 1)
  }

  const handleNext = async () => {
    if (idx < questions.length - 1) {
      setIdx(i => i + 1); setSelected(null); setRevealed(false)
    } else {
      setDone(true)
      const pct = Math.round(((score + (selected === correct ? 1 : 0)) / questions.length) * 100)
      try {
        await api.post('/technical/quiz/complete', { subject, score: pct })
        toast.success('Quiz done!', `Score: ${pct}%`)
      } catch {}
    }
  }

  if (done) return (
    <div className="text-center py-16">
      <div className="text-6xl mb-5">🏆</div>
      <h3 className="text-2xl font-bold text-white mb-3">Quiz Complete!</h3>
      <p className="text-[#5a7a9a] mb-6">{score}/{questions.length} correct</p>
      <Button onClick={() => { setIdx(0); setSelected(null); setRevealed(false); setScore(0); setDone(false) }} leftIcon={<RiRefreshLine/>}>Retry</Button>
    </div>
  )

  if (!q) return <p className="text-[#4a6080] text-center py-8">No quiz questions found.</p>

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <p className="text-sm text-[#4a6080] mb-6">Question {idx+1} of {questions.length} · Score: {score}</p>
      <div className="glass rounded-2xl p-7 mb-6">
        <p className="text-white font-medium leading-relaxed text-base">{q.question}</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
        {q.options?.map((opt, oi) => {
          const isCorrect = oi === (q._correctIdx ?? 0)
          const isSelected = selected === opt
          let borderColor = 'rgba(59,130,246,0.18)'
          let bg = 'transparent'
          let textColor = '#94b4d4'
          if (revealed) {
            if (isCorrect) { borderColor = 'rgba(16,185,129,0.5)'; bg = 'rgba(16,185,129,0.08)'; textColor = '#34d399' }
            else if (isSelected) { borderColor = 'rgba(244,63,94,0.5)'; bg = 'rgba(244,63,94,0.08)'; textColor = '#fca5a5' }
            else { borderColor = 'rgba(59,130,246,0.08)'; textColor = '#3a5070' }
          } else if (isSelected) { borderColor = 'rgba(59,130,246,0.5)'; bg = 'rgba(37,99,235,0.1)'; textColor = '#60a5fa' }
          return (
            <button key={oi} onClick={() => handleSelect(opt)} disabled={revealed}
              style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 18px', borderRadius:12, border:`1px solid ${borderColor}`, background:bg, color:textColor, fontSize:15, textAlign:'left', cursor: revealed ? 'default' : 'pointer', transition:'all 0.15s ease', width:'100%' }}>
              <span style={{ width:28, height:28, borderRadius:'50%', border:`1.5px solid currentColor`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, flexShrink:0 }}>
                {revealed && isCorrect ? '✓' : revealed && isSelected ? '✗' : String.fromCharCode(65+oi)}
              </span>
              <span>{opt}</span>
            </button>
          )
        })}
      </div>
      {revealed && q.explanation && (
        <div style={{ padding:'16px 18px', background:'rgba(37,99,235,0.07)', border:'1px solid rgba(59,130,246,0.2)', borderRadius:12, marginBottom:20, fontSize:14, color:'#94b4d4', lineHeight:1.65 }}>
          <span style={{ color:'#60a5fa', fontWeight:700 }}>Explanation: </span>{q.explanation}
        </div>
      )}
      {revealed && <div className="flex justify-end"><Button onClick={handleNext} rightIcon={<RiArrowRightLine/>}>{idx<questions.length-1?'Next Question':'Finish Quiz'}</Button></div>}
    </div>
  )
}

/* ─── Subject Detail ─── */
function SubjectDetail({ subject, onBack }) {
  const [tab, setTab] = useState('notes')
  const [questions, setQuestions] = useState({ quiz: [], flashcard: [], interview: [] })
  const [fcIdx, setFcIdx] = useState(0)
  const [loadingQ, setLoadingQ] = useState(false)
  const [showAI, setShowAI] = useState(false)
  const [expandedIQ, setExpandedIQ] = useState(null)

  useEffect(() => {
    if (tab !== 'notes') loadQuestions(tab)
  }, [tab])

  const loadQuestions = async (type) => {
    if (questions[type]?.length > 0) return
    setLoadingQ(true)
    try {
      const res = await api.get('/technical/questions', { params: { subject: subject.name, type } })
      const data = res.data.length > 0 ? res.data : getMockQuestions(subject.name, type)
      setQuestions(prev => ({ ...prev, [type]: data }))
    } catch {
      setQuestions(prev => ({ ...prev, [type]: getMockQuestions(subject.name, type) }))
    } finally { setLoadingQ(false) }
  }

  const tabs = [
    { key: 'notes',     label: '📖 Notes' },
    { key: 'flashcard', label: '🃏 Flashcards' },
    { key: 'quiz',      label: '📝 Quiz' },
    { key: 'interview', label: '🎤 Interview Qs' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="back-btn">
          <RiArrowLeftLine /> Back to Subjects
        </button>
        <button onClick={() => setShowAI(true)}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-500/15 border border-cyan-500/25 text-cyan-300 text-sm rounded-xl hover:bg-cyan-500/25 transition-colors">
          <RiRobotLine /> AI Tutor
        </button>
      </div>

      {/* Subject header */}
      <div className="flex items-center gap-7 mb-6">
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${subject.color} flex items-center justify-center text-3xl shadow-lg`}>
          {subject.icon}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">{subject.name}</h2>
          <p className="text-[#5a7a9a] text-sm">{subject.desc}</p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border
              ${tab===t.key ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'glass border-blue-500/[0.15] text-[#5a7a9a] hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:0.18}}>
          {tab === 'notes' && (
            <div className="glass rounded-2xl p-6 max-w-3xl">
              <pre className="whitespace-pre-wrap text-sm text-[#94b4d4] leading-relaxed font-sans">
                {MOCK_NOTES[subject.name] || `Comprehensive notes for ${subject.name} coming soon.\n\nKey topics include: core concepts, data structures, algorithms, and interview patterns specific to ${subject.name}.`}
              </pre>
            </div>
          )}

          {tab === 'flashcard' && (
            <div>
              {loadingQ ? <div className="flex justify-center py-12"><RiLoader4Line className="animate-spin text-blue-400 text-2xl"/></div> :
                questions.flashcard.length > 0 ? (
                  <Flashcard card={questions.flashcard[fcIdx]} index={fcIdx} total={questions.flashcard.length}
                    onNext={() => setFcIdx(i => Math.min(i+1, questions.flashcard.length-1))}
                    onPrev={() => setFcIdx(i => Math.max(i-1, 0))} />
                ) : <p className="text-[#4a6080] text-center py-8">No flashcards yet.</p>}
            </div>
          )}

          {tab === 'quiz' && (
            loadingQ ? <div className="flex justify-center py-12"><RiLoader4Line className="animate-spin text-blue-400 text-2xl"/></div> :
            <QuizTab questions={questions.quiz.length > 0 ? questions.quiz : getMockQuestions(subject.name, 'quiz')} subject={subject.name} />
          )}

          {tab === 'interview' && (
            <div className="space-y-3 max-w-2xl">
              {loadingQ ? <div className="flex justify-center py-12"><RiLoader4Line className="animate-spin text-blue-400 text-2xl"/></div> :
                (questions.interview.length > 0 ? questions.interview : getMockQuestions(subject.name, 'interview')).map((q, i) => (
                  <div key={q.id} className="glass rounded-2xl overflow-hidden">
                    <button onClick={() => setExpandedIQ(expandedIQ === i ? null : i)}
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-[#081322] transition-colors">
                      <div className="flex items-center gap-7">
                        <span className="w-6 h-6 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center text-xs font-bold shrink-0">{i+1}</span>
                        <p className="text-sm font-medium text-white">{q.question}</p>
                      </div>
                      <RiArrowRightSLine className={`text-[#3a5070] shrink-0 transition-transform ${expandedIQ===i ? 'rotate-90' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {expandedIQ === i && (
                        <motion.div initial={{height:0}} animate={{height:'auto'}} exit={{height:0}} className="overflow-hidden">
                          <div className="px-4 pb-4 pt-0 border-t border-blue-500/[0.10]">
                            <p className="text-sm text-[#5a7a9a] leading-relaxed pt-3">{q.explanation}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))
              }
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <AITutor subject={subject.name} open={showAI} onClose={() => setShowAI(false)} />
    </div>
  )
}

/* ─── Main Export ─── */
export default function TechnicalPage() {
  const { sub } = useParams()
  const navigate = useNavigate()
  const [selectedSubject, setSelectedSubject] = useState(null)

  useEffect(() => {
    if (sub) {
      const found = SUBJECTS.find(s => s.name.toLowerCase().replace(/\s+/g,'-') === sub)
      if (found) setSelectedSubject(found)
    }
  }, [sub])

  const handleSelect = (subject) => {
    setSelectedSubject(subject)
    navigate(`/technical/${subject.name.toLowerCase().replace(/\s+/g,'-')}`)
  }

  const handleBack = () => {
    setSelectedSubject(null)
    navigate('/technical')
  }

  if (selectedSubject) return (
    <SubjectDetail subject={selectedSubject} onBack={handleBack} />
  )

  return (
    <div>
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="mb-14">
        <h1 className="page-title">Technical Knowledge</h1>
        <p className="text-[#5a7a9a] text-sm">10 subjects · Notes, Flashcards, Quiz, Interview Qs + AI Tutor</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {SUBJECTS.map((subject, i) => (
          <motion.div key={subject.name}
            initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
            transition={{delay: i * 0.05}}
            onClick={() => handleSelect(subject)}
            className="glass rounded-2xl p-5 cursor-pointer hover:border-blue-500/30 hover:bg-[#091525] transition-all group hover-lift">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${subject.color} flex items-center justify-center text-2xl shadow-lg mb-4`}>
              {subject.icon}
            </div>
            <h3 className="font-semibold text-white mb-1 group-hover:text-blue-300 transition-colors text-sm">{subject.name}</h3>
            <p className="text-xs text-[#4a6080] mb-4">{subject.desc}</p>
            <div className="flex gap-8 text-[11px] text-[#3a5070]">
              <span>📖 Notes</span>
              <span>🃏 Cards</span>
              <span>📝 Quiz</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
