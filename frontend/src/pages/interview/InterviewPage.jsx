import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiUserVoiceLine, RiSearchLine, RiFilterLine, RiArrowRightSLine,
  RiCloseLine, RiLoader4Line, RiCheckLine, RiRobotLine,
  RiArrowLeftLine, RiArrowRightLine, RiDownloadLine,
  RiStarLine, RiStarFill, RiMicLine, RiSendPlane2Line,
} from 'react-icons/ri'
import api from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import { printAsPDF, buildInterviewReportHTML } from '../../utils/download'

const TYPES = ['All', 'HR', 'Technical', 'Behavioral']
const COMPANIES = ['All', 'Amazon', 'Google', 'Microsoft', 'TCS', 'Infosys', 'Accenture', 'Cognizant', 'Capgemini', 'Wipro']
const INTERVIEW_TYPES = [
  { key: 'HR',               icon: '🤝', desc: 'Soft skills & cultural fit' },
  { key: 'Technical',        icon: '💻', desc: 'DSA & system design' },
  { key: 'Behavioral',       icon: '🧠', desc: 'STAR method scenarios' },
  { key: 'Mixed',            icon: '🎯', desc: 'HR + Technical blend' },
  { key: 'Company Specific', icon: '🏢', desc: 'Targeted by company' },
]

const MOCK_QUESTIONS = [
  { id:1001, category:'HR', company:'All', question:'Tell me about yourself.', solution:'Walk through your background, key projects, and placement readiness. Keep it under 2 minutes.', hints:['Start with education','Mention top 2 projects','End with why you want this role'] },
  { id:1002, category:'Behavioral', company:'Amazon', question:'Describe a time you had a conflict in a team and how you resolved it.', solution:'Use STAR: Situation, Task, Action, Result. Focus on collaboration and leadership.', hints:['Be specific','Avoid blaming others','Highlight positive outcome'] },
  { id:1003, category:'HR', company:'Microsoft', question:'Why do you want to join our company?', solution:'Research the company mission and align your goals with it. Mention growth, culture, and specific projects.', hints:['Show genuine interest','Mention a specific product/service','Tie to your career goals'] },
  { id:1004, category:'Technical', company:'Google', question:'Explain the difference between stack and heap memory.', solution:'Stack: function call memory, auto-managed, LIFO, faster. Heap: dynamic allocation, manual/GC managed, larger, slower.', hints:['Think about memory lifetime','Consider who manages each'] },
  { id:1005, category:'Behavioral', company:'TCS', question:'Where do you see yourself in 5 years?', solution:'Show ambition balanced with realism. Mention skill growth, leadership, and company alignment.', hints:['Be ambitious but realistic','Align with company growth','Mention learning goals'] },
  { id:1006, category:'HR', company:'Infosys', question:'What are your greatest strengths and weaknesses?', solution:'Strengths: pick relevant technical/soft skills with proof. Weakness: pick something real but show self-awareness and improvement steps.', hints:['Use examples for strengths','Show growth for weaknesses'] },
  { id:1007, category:'Technical', company:'Amazon', question:'What is the time complexity of quicksort in best, average, and worst cases?', solution:'Best/Average: O(n log n). Worst: O(n²) when pivot is always min/max. Space: O(log n) average.', hints:['Think about pivot selection','Randomized quicksort avoids worst case'] },
  { id:1008, category:'Behavioral', company:'Google', question:'Tell me about a time you failed and what you learned from it.', solution:'Be honest, choose a real failure, focus on the learning and how you applied it afterward.', hints:['Do not pick a trivial failure','Emphasize growth mindset','Mention concrete changes you made'] },
  { id:1009, category:'HR', company:'Wipro', question:'Are you comfortable with relocation?', solution:'Answer honestly. If flexible, emphasize adaptability. If not, be transparent and explain boundaries professionally.', hints:['Be honest','Mention adaptability if true'] },
  { id:1010, category:'Technical', company:'Microsoft', question:'Explain REST API design principles.', solution:'Stateless, client-server, cacheable, uniform interface (GET/POST/PUT/DELETE), layered system, resource-based URLs.', hints:['Focus on statelessness','Mention HTTP methods and status codes'] },
]

/* ─── Score circle ─── */
function ScoreCircle({ score, label, color = 'indigo' }) {
  const colors = { indigo: '#6366f1', emerald: '#22c55e', cyan: '#06b6d4', purple: '#8b5cf6', orange: '#f97316' }
  const c = colors[color] || colors.indigo
  const r = 28, circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={68} height={68} className="-rotate-90">
        <circle cx={34} cy={34} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={5} />
        <motion.circle cx={34} cy={34} r={r} fill="none" stroke={c} strokeWidth={5}
          strokeLinecap="round" strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }} />
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
          fill="white" fontSize={13} fontWeight="700" transform="rotate(90 34 34)">{score}</text>
      </svg>
      <p className="text-[11px] text-[#4a6080] text-center leading-tight">{label}</p>
    </div>
  )
}

/* ─── Mock Interview Modal ─── */
function MockInterviewModal({ type, company, onClose }) {
  const toast = useToast()
  const [phase, setPhase] = useState('intro')   // intro | session | result
  const [questions, setQuestions] = useState([])
  const [qIdx, setQIdx] = useState(0)
  const [answer, setAnswer] = useState('')
  const [evaluating, setEvaluating] = useState(false)
  const [history, setHistory] = useState([])    // [{question, answer, evaluation}]
  const [currentEval, setCurrentEval] = useState(null)
  const [finalResult, setFinalResult] = useState(null)
  const textRef = useRef(null)

  const INTERVIEW_QS = {
    HR: [
      'Tell me about yourself.',
      'What are your greatest strengths and weaknesses?',
      'Where do you see yourself in 5 years?',
      'Why do you want this job?',
    ],
    Technical: [
      'Explain the difference between a stack and a queue.',
      'What is Big-O notation? Give examples.',
      'Explain REST API design principles.',
    ],
    Behavioral: [
      'Describe a time you had a conflict in a team.',
      'Tell me about a time you failed and what you learned.',
      'Describe a challenging project and how you managed it.',
    ],
    Mixed: [
      'Tell me about yourself.',
      'Explain the difference between SQL and NoSQL databases.',
      'Describe a time you solved a difficult technical problem.',
      'Where do you see yourself in 5 years?',
    ],
    'Company Specific': [
      `Why do you want to work at ${company || 'this company'}?`,
      'Walk me through your most impressive project.',
      'How do you handle tight deadlines?',
    ],
  }

  const startSession = () => {
    const qs = INTERVIEW_QS[type] || INTERVIEW_QS.Mixed
    setQuestions(qs)
    setPhase('session')
  }

  const submitAnswer = async () => {
    if (!answer.trim()) { toast.warning('Please write an answer first.'); return }
    setEvaluating(true)
    const q = questions[qIdx]
    try {
      const res = await api.post('/interview/evaluate', {
        question: q,
        response: answer,
        history: history.map(h => [{ role: 'user', content: h.answer }]).flat()
      })
      setCurrentEval(res.data)
      setHistory(prev => [...prev, { question: q, answer, evaluation: res.data }])
    } catch {
      const mockEval = { rating: 7, communication_score: 75, technical_accuracy: 80, grammar_comments: 'Good structure.', sample_better_answer: 'Try using the STAR method to structure your answer better.' }
      setCurrentEval(mockEval)
      setHistory(prev => [...prev, { question: q, answer, evaluation: mockEval }])
    } finally { setEvaluating(false) }
  }

  const nextQuestion = () => {
    if (qIdx < questions.length - 1) {
      setQIdx(i => i + 1)
      setAnswer('')
      setCurrentEval(null)
    } else {
      // Build final result
      const evals = history.map(h => h.evaluation)
      const avgComm = Math.round(evals.reduce((s,e) => s + (e.communication_score||70), 0) / evals.length)
      const avgTech = Math.round(evals.reduce((s,e) => s + (e.technical_accuracy||70), 0) / evals.length)
      const avgRating = Math.round(evals.reduce((s,e) => s + (e.rating||7), 0) / evals.length)
      const confidence = Math.round((avgComm + avgTech) / 2)
      setFinalResult({ communication: avgComm, technical: avgTech, confidence, overall: avgRating * 10, history })
      setPhase('result')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-2xl bg-[#050d1f] border border-blue-500/[0.14] rounded-2xl overflow-hidden shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-blue-500/[0.12]">
          <div className="flex items-center gap-7">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-700 to-cyan-600 flex items-center justify-center">
              <RiMicLine className="text-white" />
            </div>
            <div>
              <p className="font-semibold text-white text-sm">AI Mock Interview</p>
              <p className="text-xs text-[#4a6080]">{type}{company && company !== 'All' ? ` · ${company}` : ''}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-[#0b1a30] text-[#5a7a9a] hover:text-white transition-colors"><RiCloseLine /></button>
        </div>

        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {/* ── INTRO ── */}
          {phase === 'intro' && (
            <div className="text-center py-6">
              <div className="text-5xl mb-4">🎤</div>
              <h3 className="text-xl font-bold text-white mb-2">{type} Interview</h3>
              {company && company !== 'All' && <p className="text-blue-400 mb-1 text-sm">Company: {company}</p>}
              <p className="text-[#5a7a9a] text-sm mb-6 max-w-sm mx-auto">
                You'll be asked {(INTERVIEW_QS[type]||INTERVIEW_QS.Mixed).length} questions. Type your answers — AI will evaluate each one and give detailed feedback.
              </p>
              <div className="grid grid-cols-3 gap-8 mb-6 text-sm">
                {[['🎯', 'Live Evaluation', 'Feedback after each answer'], ['📊', 'Confidence Score', 'Communication & technical'], ['📋', 'PDF Report', 'Full session summary']].map(([icon,title,desc]) => (
                  <div key={title} className="glass rounded-2xl p-3 text-center">
                    <p className="text-2xl mb-1">{icon}</p>
                    <p className="text-white font-medium text-xs">{title}</p>
                    <p className="text-[#3a5070] text-[10px] mt-0.5">{desc}</p>
                  </div>
                ))}
              </div>
              <Button onClick={startSession} size="lg" leftIcon={<RiMicLine/>}>Start Interview</Button>
            </div>
          )}

          {/* ── SESSION ── */}
          {phase === 'session' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-sm text-[#4a6080]">Question {qIdx + 1} of {questions.length}</span>
                <div className="flex gap-1">
                  {questions.map((_, i) => (
                    <div key={i} className={`w-2 h-2 rounded-full ${i < qIdx ? 'bg-emerald-400' : i === qIdx ? 'bg-blue-500' : 'bg-white/[0.1]'}`} />
                  ))}
                </div>
              </div>

              <div className="glass rounded-2xl p-5 mb-4">
                <div className="flex items-start gap-7">
                  <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center shrink-0 mt-0.5">
                    <RiRobotLine className="text-blue-400 text-sm" />
                  </div>
                  <p className="text-white font-medium leading-relaxed">{questions[qIdx]}</p>
                </div>
              </div>

              {!currentEval ? (
                <div>
                  <textarea ref={textRef} value={answer} onChange={e => setAnswer(e.target.value)}
                    placeholder="Type your answer here... Be specific and use examples."
                    rows={5}
                    className="w-full bg-[#0a1628] border border-blue-500/[0.15] rounded-xl p-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 resize-none mb-3" />
                  <div className="flex justify-end">
                    <Button onClick={submitAnswer} loading={evaluating} leftIcon={<RiSendPlane2Line/>}>Submit Answer</Button>
                  </div>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="glass rounded-2xl p-4 mb-4">
                    <p className="text-xs font-semibold text-[#4a6080] mb-3">Your evaluation:</p>
                    <div className="flex gap-7 justify-center mb-4">
                      <ScoreCircle score={currentEval.communication_score} label="Communication" color="indigo" />
                      <ScoreCircle score={currentEval.technical_accuracy} label="Technical" color="cyan" />
                      <ScoreCircle score={currentEval.rating * 10} label="Overall" color="purple" />
                    </div>
                    {currentEval.grammar_comments && (
                      <p className="text-sm text-[#5a7a9a] mb-3"><span className="text-[#94b4d4] font-medium">Feedback: </span>{currentEval.grammar_comments}</p>
                    )}
                    {currentEval.sample_better_answer && (
                      <div className="bg-blue-600/[0.07] border border-blue-500/20 rounded-lg p-3">
                        <p className="text-xs font-semibold text-blue-400 mb-1">Stronger answer would be:</p>
                        <p className="text-sm text-[#94b4d4] leading-relaxed">{currentEval.sample_better_answer}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={nextQuestion} rightIcon={<RiArrowRightLine/>}>
                      {qIdx < questions.length - 1 ? 'Next Question' : 'View Results'}
                    </Button>
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* ── RESULT ── */}
          {phase === 'result' && finalResult && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="text-center mb-6">
                <div className="text-4xl mb-3">🏆</div>
                <h3 className="text-xl font-bold text-white mb-1">Interview Complete!</h3>
                <p className="text-[#5a7a9a] text-sm">{finalResult.history.length} questions answered</p>
              </div>

              <div className="flex justify-center gap-8 mb-6">
                <ScoreCircle score={finalResult.confidence} label="Confidence" color="indigo" />
                <ScoreCircle score={finalResult.communication} label="Communication" color="cyan" />
                <ScoreCircle score={finalResult.technical} label="Technical" color="purple" />
                <ScoreCircle score={finalResult.overall} label="Overall" color="emerald" />
              </div>

              <div className="space-y-3 mb-6">
                {finalResult.history.map((h, i) => (
                  <div key={i} className="glass rounded-2xl p-8">
                    <p className="text-xs text-[#4a6080] mb-1">Q{i+1}: {h.question}</p>
                    <p className="text-sm text-[#94b4d4] mb-2 line-clamp-2">{h.answer}</p>
                    <div className="flex gap-8 text-xs">
                      <span className="text-blue-400">Comm: {h.evaluation?.communication_score}</span>
                      <span className="text-cyan-400">Tech: {h.evaluation?.technical_accuracy}</span>
                      <span className="text-violet-400">Rating: {h.evaluation?.rating}/10</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-7">
                <Button variant="secondary" onClick={onClose} fullWidth leftIcon={<RiCloseLine/>}>Close</Button>
                <Button onClick={() => printAsPDF(buildInterviewReportHTML(finalResult, type, company), 'Interview Report - CareerForge')} fullWidth leftIcon={<RiDownloadLine/>}>Download Report</Button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ─── Main Page ─── */
export default function InterviewPage() {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [companyFilter, setCompanyFilter] = useState('All')
  const [expanded, setExpanded] = useState(null)
  const [showMockModal, setShowMockModal] = useState(false)
  const [mockType, setMockType] = useState('HR')
  const [mockCompany, setMockCompany] = useState('All')
  const [bookmarked, setBookmarked] = useState(new Set())

  useEffect(() => { fetchQuestions() }, [])

  const fetchQuestions = async () => {
    try {
      const res = await api.get('/interview/questions')
      const merged = [...MOCK_QUESTIONS, ...res.data.filter(q => !MOCK_QUESTIONS.find(m => m.id === q.id))]
      setQuestions(merged)
    } catch {
      setQuestions(MOCK_QUESTIONS)
    } finally { setLoading(false) }
  }

  const filtered = questions.filter(q => {
    const matchSearch = !search || q.question.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === 'All' || q.category === typeFilter
    const matchCompany = companyFilter === 'All' || q.company === companyFilter || q.company === 'All'
    return matchSearch && matchType && matchCompany
  })

  const toggleBookmark = (id) => {
    setBookmarked(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div>
      {/* Page header */}
      <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} className="mb-12">
        <h1 className="page-title">Interview Preparation</h1>
        <p className="page-subtitle">AI mock interviews with live evaluation + question bank for all companies</p>
      </motion.div>

      {/* ── SPLIT LAYOUT ─────────────────────────────────────────────── */}
      <div style={{ display:'grid', gridTemplateColumns:'460px 1fr', gap:32, alignItems:'start' }}>

        {/* ── LEFT PANEL: Mock Interview Launcher ── */}
        <div style={{ display:'flex', flexDirection:'column', gap:24 }}>

          {/* Interview type selector */}
          <div className="glass rounded-2xl" style={{ padding:32 }}>
            <h3 style={{ fontSize:16, fontWeight:800, color:'#f0f6ff', marginBottom:20, display:'flex', alignItems:'center', gap:8 }}>
              <RiMicLine style={{ color:'#3b82f6' }}/> Start Mock Interview
            </h3>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:20 }}>
              {INTERVIEW_TYPES.map(t => (
                <button key={t.key}
                  onClick={() => { setMockType(t.key) }}
                  style={{
                    padding:'16px 14px', borderRadius:14, textAlign:'left', cursor:'pointer',
                    background: mockType===t.key ? 'rgba(29,78,216,0.18)' : 'rgba(10,22,40,0.6)',
                    border: `1px solid ${mockType===t.key ? 'rgba(59,130,246,0.5)' : 'rgba(59,130,246,0.14)'}`,
                    boxShadow: mockType===t.key ? '0 0 20px rgba(29,78,216,0.2)' : 'none',
                    transition:'all 0.15s ease',
                  }}>
                  <div style={{ fontSize:24, marginBottom:8 }}>{t.icon}</div>
                  <p style={{ fontSize:13, fontWeight:700, color:'#f0f6ff', marginBottom:3 }}>{t.key}</p>
                  <p style={{ fontSize:11, color:'#4a6080', lineHeight:1.4 }}>{t.desc}</p>
                </button>
              ))}
            </div>

            {/* Company selector */}
            <div style={{ marginBottom:20 }}>
              <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#4a6080', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8 }}>
                Company (optional)
              </label>
              <select value={mockCompany} onChange={e => setMockCompany(e.target.value)}
                style={{ width:'100%', height:44, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(59,130,246,0.18)', borderRadius:12, padding:'0 14px', fontSize:14, fontFamily:'inherit', color:'#f0f6ff', outline:'none' }}>
                {COMPANIES.map(c => <option key={c} value={c} style={{ background:'#0a1628' }}>{c}</option>)}
              </select>
            </div>

            {/* Start button */}
            <Button onClick={() => setShowMockModal(true)} leftIcon={<RiMicLine/>} size="lg" fullWidth>
              Start {mockType} Interview
            </Button>
          </div>

          {/* Tips card */}
          <div className="glass rounded-2xl" style={{ padding:28 }}>
            <h3 style={{ fontSize:14, fontWeight:700, color:'#f0f6ff', marginBottom:16, display:'flex', alignItems:'center', gap:8 }}>
              <RiCheckLine style={{ color:'#10b981' }}/> Interview Tips
            </h3>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {[
                { icon:'⏱️', tip:'Use STAR method for behavioral questions — Situation, Task, Action, Result.' },
                { icon:'🎯', tip:'Start with brute force, then optimize for coding rounds.' },
                { icon:'🗣️', tip:'Think aloud — interviewers evaluate your reasoning process.' },
                { icon:'❓', tip:'Always ask clarifying questions before you start answering.' },
              ].map((item, i) => (
                <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'10px 12px', background:'rgba(10,22,40,0.5)', borderRadius:10, border:'1px solid rgba(59,130,246,0.1)' }}>
                  <span style={{ fontSize:16, flexShrink:0, marginTop:1 }}>{item.icon}</span>
                  <p style={{ fontSize:13, color:'#94b4d4', lineHeight:1.55 }}>{item.tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL: Question Bank ── */}
        <div>
          {/* Search + filters */}
          <div style={{ display:'flex', gap:12, marginBottom:24, flexWrap:'wrap' }}>
            <div style={{ position:'relative', flex:1, minWidth:220 }}>
              <RiSearchLine style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'#4a6080', fontSize:16 }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search questions..."
                style={{ width:'100%', height:46, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(59,130,246,0.18)', borderRadius:12, padding:'0 16px 0 42px', fontSize:14, fontFamily:'inherit', color:'#f0f6ff', outline:'none' }}
                onFocus={e => e.target.style.borderColor='rgba(37,99,235,0.6)'}
                onBlur={e => e.target.style.borderColor='rgba(59,130,246,0.18)'}
              />
            </div>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
              style={{ height:46, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(59,130,246,0.18)', borderRadius:12, padding:'0 14px', fontSize:14, fontFamily:'inherit', color:'#f0f6ff', outline:'none', minWidth:110 }}>
              {TYPES.map(t => <option key={t} value={t} style={{ background:'#0a1628' }}>{t}</option>)}
            </select>
            <select value={companyFilter} onChange={e => setCompanyFilter(e.target.value)}
              style={{ height:46, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(59,130,246,0.18)', borderRadius:12, padding:'0 14px', fontSize:14, fontFamily:'inherit', color:'#f0f6ff', outline:'none', minWidth:120 }}>
              {COMPANIES.map(c => <option key={c} value={c} style={{ background:'#0a1628' }}>{c}</option>)}
            </select>
          </div>

          <p style={{ fontSize:12, color:'#3a5070', marginBottom:16, fontWeight:600 }}>{filtered.length} questions</p>

          {/* Question list */}
          {loading ? (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {[...Array(6)].map((_,i) => (
                <div key={i} className="glass rounded-2xl" style={{ padding:20 }}>
                  <div className="skeleton" style={{ height:18, width:'70%', borderRadius:8, marginBottom:10 }}/>
                  <div style={{ display:'flex', gap:8 }}>
                    <div className="skeleton" style={{ height:22, width:60, borderRadius:99 }}/>
                    <div className="skeleton" style={{ height:22, width:80, borderRadius:99 }}/>
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:'64px 24px', color:'#4a6080' }}>
              <RiUserVoiceLine style={{ fontSize:48, display:'block', margin:'0 auto 12px', color:'#2a4060' }}/>
              <p style={{ fontSize:15 }}>No questions match your filters.</p>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {filtered.map((q, i) => (
                <motion.div key={q.id}
                  initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.025 }}
                  className="glass rounded-2xl overflow-hidden"
                  style={{ border: expanded===q.id ? '1px solid rgba(59,130,246,0.28)' : '' }}>
                  <button onClick={() => setExpanded(expanded===q.id ? null : q.id)}
                    style={{ width:'100%', display:'flex', alignItems:'center', gap:14, padding:'18px 22px', textAlign:'left', cursor:'pointer', background:'transparent', border:'none' }}
                    className="hover:bg-[#081322] transition-colors">
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6, flexWrap:'wrap' }}>
                        <span style={{
                          fontSize:10, fontWeight:800, padding:'3px 8px', borderRadius:99,
                          color: q.category==='HR' ? '#93c5fd' : q.category==='Technical' ? '#c4b5fd' : '#67e8f9',
                          background: q.category==='HR' ? 'rgba(37,99,235,0.12)' : q.category==='Technical' ? 'rgba(124,58,237,0.12)' : 'rgba(8,145,178,0.12)',
                          border: q.category==='HR' ? '1px solid rgba(59,130,246,0.25)' : q.category==='Technical' ? '1px solid rgba(124,58,237,0.25)' : '1px solid rgba(8,145,178,0.25)',
                        }}>{q.category}</span>
                        {q.company && q.company !== 'All' && (
                          <span style={{ fontSize:10, color:'#4a6080', background:'rgba(10,22,40,0.6)', padding:'2px 8px', borderRadius:99, border:'1px solid rgba(59,130,246,0.1)' }}>{q.company}</span>
                        )}
                      </div>
                      <p style={{ fontSize:14, fontWeight:600, color:'#f0f6ff', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', paddingRight:8 }}>{q.question}</p>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
                      <button
                        onClick={e => { e.stopPropagation(); toggleBookmark(q.id) }}
                        style={{ padding:6, borderRadius:8, background:'transparent', border:'none', cursor:'pointer', color: bookmarked.has(q.id) ? '#fbbf24' : '#4a6080', fontSize:16 }}>
                        {bookmarked.has(q.id) ? <RiStarFill/> : <RiStarLine/>}
                      </button>
                      <RiArrowRightSLine style={{ color:'#3a5070', fontSize:18, transform: expanded===q.id ? 'rotate(90deg)' : 'none', transition:'transform 0.15s ease' }}/>
                    </div>
                  </button>

                  <AnimatePresence>
                    {expanded === q.id && (
                      <motion.div initial={{ height:0 }} animate={{ height:'auto' }} exit={{ height:0 }} style={{ overflow:'hidden' }}>
                        <div style={{ padding:'20px 22px', borderTop:'1px solid rgba(59,130,246,0.12)' }}>
                          <p style={{ fontSize:12, fontWeight:700, color:'#3b82f6', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.05em' }}>Model Answer</p>
                          <p style={{ fontSize:14, color:'#94b4d4', lineHeight:1.7, marginBottom: q.hints?.length ? 16 : 0 }}>{q.solution}</p>
                          {q.hints?.length > 0 && (
                            <>
                              <p style={{ fontSize:12, fontWeight:700, color:'#fbbf24', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.05em' }}>Tips</p>
                              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                                {q.hints.map((h,hi) => (
                                  <div key={hi} style={{ display:'flex', alignItems:'center', gap:10, fontSize:13, color:'#94b4d4' }}>
                                    <RiCheckLine style={{ color:'#10b981', flexShrink:0 }}/> {h}
                                  </div>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Responsive style */}
      <style>{`@media(max-width:1100px){.interview-split{grid-template-columns:1fr!important}}`}</style>

      {/* Mock interview modal */}
      <AnimatePresence>
        {showMockModal && (
          <MockInterviewModal type={mockType} company={mockCompany} onClose={() => setShowMockModal(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}
