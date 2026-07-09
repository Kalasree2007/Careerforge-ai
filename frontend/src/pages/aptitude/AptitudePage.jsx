import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiCalculatorLine, RiTimeLine, RiLightbulbLine, RiRobotLine,
  RiCheckLine, RiCloseLine, RiArrowRightLine, RiArrowLeftLine,
  RiLoader4Line, RiTrophyLine, RiRefreshLine, RiBookOpenLine,
} from 'react-icons/ri'
import api from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'

const TOPICS = [
  { name: 'Number System',     icon: '🔢', color: 'from-blue-500 to-cyan-400',   desc: 'HCF, LCM, divisibility rules' },
  { name: 'Speed & Distance',  icon: '🚀', color: 'from-cyan-500 to-teal-500',     desc: 'Trains, boats, relative speed' },
  { name: 'Probability',       icon: '🎲', color: 'from-purple-500 to-pink-500',   desc: 'Events, combinations, permutations' },
  { name: 'Percentages',       icon: '📊', color: 'from-orange-500 to-amber-500',  desc: 'Profit, loss, discounts' },
  { name: 'Logical Reasoning', icon: '🧩', color: 'from-emerald-500 to-green-500', desc: 'Sequences, analogies, patterns' },
]

const LECTURE_NOTES = {
  'Number System': `## Number System\n\n**HCF (Highest Common Factor)**\n- HCF of two numbers is the largest number that divides both exactly.\n- Methods: Prime factorization, Euclidean algorithm\n\n**LCM (Lowest Common Multiple)**\n- LCM × HCF = Product of two numbers\n\n**Divisibility Rules**\n- Div by 2: last digit even\n- Div by 3: sum of digits divisible by 3\n- Div by 9: sum of digits divisible by 9\n- Div by 11: alternating sum = 0 or multiple of 11\n\n**Shortcut:** For HCF of fractions = HCF of numerators / LCM of denominators`,
  'Speed & Distance': `## Speed & Distance\n\n**Basic Formula:** Distance = Speed × Time\n\n**Unit Conversion:** km/hr → m/s: multiply by 5/18\n\n**Relative Speed:**\n- Same direction: |S₁ - S₂|\n- Opposite direction: S₁ + S₂\n\n**Train Problems:**\n- Crossing a pole: Time = Length of train / Speed\n- Crossing a platform: Time = (L₁ + L₂) / Relative Speed\n\n**Shortcut:** If A is x times faster than B, A takes 1/x the time`,
  'Probability': `## Probability\n\n**Formula:** P(E) = Favourable outcomes / Total outcomes\n\n**Addition Rule:** P(A∪B) = P(A) + P(B) - P(A∩B)\n**Multiplication Rule:** P(A∩B) = P(A) × P(B|A)\n\n**Combinations:** nCr = n! / (r!(n-r)!)\n**Permutations:** nPr = n! / (n-r)!\n\n**Common:** P(at least one) = 1 - P(none)`,
  'Percentages': `## Percentages\n\n**Profit %** = (Profit / CP) × 100\n**Loss %** = (Loss / CP) × 100\n**Discount %** = (Discount / MP) × 100\n\n**Successive Discounts of a% and b%:**\nNet discount = a + b - ab/100\n\n**Population formula:**\nFinal = Initial × (1 + r/100)^n`,
  'Logical Reasoning': `## Logical Reasoning\n\n**Series Types:**\n- Arithmetic: constant difference\n- Geometric: constant ratio\n- Mixed: combined patterns\n\n**Analogies:** Identify the relationship pattern\n\n**Blood Relations:** Draw family trees\n\n**Directions:** Use compass N/S/E/W mental map\n\n**Coding-Decoding:** Shift patterns (A→Z, A+2=C etc.)`,
}


/* ─── Circular Progress Ring ─── */
function ProgressRing({ pct = 0, size = 56, stroke = 4, color = '#6366f1' }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
      <motion.circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
        strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        initial={{strokeDashoffset: circ}} animate={{strokeDashoffset: offset}}
        transition={{duration: 1, ease: 'easeOut'}} />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
        fill="white" fontSize={size/4.5} fontWeight="700"
        transform={`rotate(90 ${size/2} ${size/2})`}>{pct}%</text>
    </svg>
  )
}

/* ─── Timer Bar ─── */
function TimerBar({ seconds, total }) {
  const pct = (seconds / total) * 100
  const color = pct > 50 ? 'bg-emerald-500' : pct > 25 ? 'bg-yellow-500' : 'bg-red-500'
  return (
    <div className="h-1.5 bg-[#0b1a30] rounded-full overflow-hidden mb-4">
      <motion.div className={`h-full rounded-full transition-all ${color}`}
        style={{width: `${pct}%`}} />
    </div>
  )
}

/* ─── AI Trainer Panel ─── */
function AITrainer({ question, topic, open, onClose }) {
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState('')
  const [activeAction, setActiveAction] = useState(null)

  const actions = [
    { key: 'solve',    label: 'Solve It' },
    { key: 'trick',    label: 'Shortcut Trick' },
    { key: 'formula',  label: 'Formula' },
    { key: 'similar',  label: 'Similar Questions' },
  ]

  const ask = async (action) => {
    setActiveAction(action.key)
    setLoading(true)
    setResponse('')
    const prompts = {
      solve:   `Solve this aptitude question step by step: ${question?.question}. Options: ${question?.options?.join(', ')}`,
      trick:   `Give the fastest shortcut trick for this ${topic} problem: ${question?.question}`,
      formula: `What formulas are needed for this ${topic} aptitude question? ${question?.question}`,
      similar: `Generate 2 similar practice questions for: ${question?.question}`,
    }
    try {
      const res = await api.post('/ai/chat', {
        messages: [{ role: 'user', content: prompts[action.key] }],
        page_context: { page: 'aptitude', topic }
      })
      setResponse(res.data.message)
    } catch { setResponse('AI unavailable. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-40 bg-black/50" onClick={onClose} />
          <motion.div initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}}
            transition={{duration:0.28, ease:[0.32,0.72,0,1]}}
            className="fixed right-0 top-0 h-full w-full max-w-md z-50 ai-drawer flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-blue-500/[0.12]">
              <div className="flex items-center gap-2">
                <RiRobotLine className="text-violet-400 text-lg" />
                <span className="font-semibold text-white text-sm">AI Aptitude Trainer</span>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#0b1a30] text-[#5a7a9a] hover:text-white transition-colors"><RiCloseLine /></button>
            </div>
            <div className="px-4 py-3 border-b border-blue-500/[0.12]">
              <div className="flex flex-wrap gap-2">
                {actions.map(a => (
                  <button key={a.key} onClick={() => ask(a)}
                    className={`px-4 py-2.5 rounded-lg text-xs font-medium transition-all border
                      ${activeAction===a.key ? 'bg-purple-500/20 border-purple-500/40 text-violet-300' : 'bg-[#0a1628] border-blue-500/[0.15] text-[#94b4d4] hover:bg-[#0d1f38]'}`}>
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {loading ? (
                <div className="flex items-center gap-8 text-[#5a7a9a]"><RiLoader4Line className="animate-spin text-violet-400 text-lg" /><span className="text-sm">AI thinking...</span></div>
              ) : response ? (
                <pre className="whitespace-pre-wrap text-sm text-[#94b4d4] leading-relaxed font-sans">{response}</pre>
              ) : (
                <div className="text-center py-12 text-[#3a5070]"><RiRobotLine className="text-4xl mx-auto mb-3" /><p className="text-sm">Choose an action above</p></div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}


/* ─── Question View ─── */
function QuestionView({ topic, questions, onBack }) {
  const toast = useToast()
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showAI, setShowAI] = useState(false)
  const [timer, setTimer] = useState(45)
  const [results, setResults] = useState([]) // {correct: bool}
  const [finished, setFinished] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [activeView, setActiveView] = useState('quiz') // quiz | notes
  const timerRef = useRef(null)

  const q = questions[idx]
  const TIMER_TOTAL = 45

  useEffect(() => {
    if (activeView !== 'quiz' || finished) return
    setTimer(TIMER_TOTAL)
    clearInterval(timerRef.current)
    if (!revealed) {
      timerRef.current = setInterval(() => {
        setTimer(t => {
          if (t <= 1) { clearInterval(timerRef.current); handleReveal(null); return 0 }
          return t - 1
        })
      }, 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [idx, revealed, activeView, finished])

  const handleReveal = (opt) => {
    clearInterval(timerRef.current)
    setSelected(opt)
    setRevealed(true)
  }

  const handleNext = () => {
    // First option is always correct in both mock and DB (seed stores correct answer first)
    const correct = selected === q?.options?.[0]
    setResults(prev => [...prev, { correct }])
    if (idx < questions.length - 1) {
      setIdx(i => i + 1)
      setSelected(null)
      setRevealed(false)
      setShowHint(false)
    } else {
      handleFinish([...results, { correct }])
    }
  }

  const handleFinish = async (finalResults) => {
    setFinished(true)
    const score = Math.round((finalResults.filter(r => r.correct).length / finalResults.length) * 100)
    setSubmitting(true)
    try {
      await api.post('/aptitude/complete', { topic, score })
      toast.success('Quiz complete!', `Score: ${score}% — XP awarded`)
    } catch { toast.error('Could not save progress') }
    finally { setSubmitting(false) }
  }

  const score = results.filter(r => r.correct).length

  if (finished) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <motion.div initial={{scale:0.8,opacity:0}} animate={{scale:1,opacity:1}}
        className="glass rounded-2xl p-8 text-center max-w-sm w-full">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-white mb-2">Quiz Complete!</h2>
        <p className="text-[#5a7a9a] mb-6">{topic}</p>
        <ProgressRing pct={Math.round((score/results.length)*100)} size={80} stroke={6} />
        <div className="mt-6 grid grid-cols-2 gap-8 text-sm">
          <div className="glass rounded-2xl p-3">
            <p className="score-high font-bold text-xl">{score}</p>
            <p className="text-[#4a6080] text-xs">Correct</p>
          </div>
          <div className="glass rounded-2xl p-3">
            <p className="text-red-400 font-bold text-xl">{results.length - score}</p>
            <p className="text-[#4a6080] text-xs">Incorrect</p>
          </div>
        </div>
        <div className="flex gap-8 mt-6">
          <Button variant="secondary" fullWidth onClick={onBack} leftIcon={<RiArrowLeftLine/>}>Topics</Button>
          <Button fullWidth onClick={() => { setIdx(0); setResults([]); setSelected(null); setRevealed(false); setFinished(false) }} leftIcon={<RiRefreshLine/>}>Retry</Button>
        </div>
      </motion.div>
    </div>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="back-btn">
          <RiArrowLeftLine /> Back to Topics
        </button>
        <div className="flex gap-2">
          {['quiz','notes'].map(v => (
            <button key={v} onClick={() => setActiveView(v)}
              className={`px-4 py-2.5 rounded-lg text-xs font-medium capitalize transition-colors border
                ${activeView===v ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'border-blue-500/[0.15] text-[#5a7a9a] hover:text-white'}`}>
              {v === 'quiz' ? '📝 Quiz' : '📖 Notes'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm text-[#5a7a9a]">
          <RiTimeLine className={timer <= 10 ? 'text-red-400' : 'text-[#4a6080]'} />
          <span className={`font-mono font-bold ${timer <= 10 ? 'text-red-400' : 'text-white'}`}>{timer}s</span>
          <span className="text-[#3a5070]">·</span>
          <span>{idx + 1}/{questions.length}</span>
        </div>
      </div>

      {activeView === 'notes' ? (
        <div className="glass rounded-2xl p-6 max-w-2xl mx-auto">
          <pre className="whitespace-pre-wrap text-sm text-[#94b4d4] leading-relaxed font-sans">
            {LECTURE_NOTES[topic] || `Notes for ${topic} coming soon.`}
          </pre>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto">
          <TimerBar seconds={timer} total={TIMER_TOTAL} />
          <motion.div key={idx} initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} className="glass rounded-2xl p-6 mb-4">
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs text-[#4a6080] bg-[#0a1628] px-2 py-0.5 rounded-full">{topic}</span>
              <button onClick={() => setShowAI(true)}
                className="flex items-center gap-1.5 text-xs text-violet-300 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20 hover:bg-purple-500/20 transition-colors">
                <RiRobotLine /> AI Help
              </button>
            </div>
            <p className="text-white font-medium leading-relaxed mb-6">{q?.question}</p>
            <div className="space-y-2.5">
              {q?.options?.map((opt, oi) => {
                const isCorrect = oi === 0
                const isSelected = selected === opt
                let cls = 'border-blue-500/[0.15] text-[#94b4d4] hover:border-blue-500/40 hover:bg-blue-600/[0.06]'
                if (revealed) {
                  if (isCorrect) cls = 'border-emerald-500/50 bg-emerald-500/[0.08] score-high'
                  else if (isSelected && !isCorrect) cls = 'border-red-500/50 bg-red-500/[0.08] text-red-300'
                  else cls = 'border-blue-500/[0.09] text-[#3a5070]'
                } else if (isSelected) cls = 'border-blue-500/50 bg-blue-600/[0.1] text-blue-300'
                return (
                  <motion.button key={oi} onClick={() => !revealed && handleReveal(opt)}
                    whileHover={!revealed ? {scale:1.01} : {}} whileTap={!revealed ? {scale:0.99} : {}}
                    disabled={revealed}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-center gap-8 ${cls}`}>
                    <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs shrink-0 font-bold">
                      {revealed && isCorrect ? <RiCheckLine /> : revealed && isSelected ? <RiCloseLine /> : String.fromCharCode(65+oi)}
                    </span>
                    {opt}
                  </motion.button>
                )
              })}
            </div>
          </motion.div>

          {/* Hint */}
          <AnimatePresence>
            {showHint && q?.hints?.[0] && (
              <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}
                className="flex gap-8 p-4 bg-yellow-500/[0.06] rounded-xl border border-yellow-500/20 mb-4">
                <RiLightbulbLine className="text-yellow-400 shrink-0 mt-0.5" />
                <p className="text-sm text-[#94b4d4]">{q.hints[0]}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Explanation after reveal */}
          <AnimatePresence>
            {revealed && q?.explanation && (
              <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}}
                className="p-4 bg-blue-500/[0.06] rounded-xl border border-blue-500/20 mb-4">
                <p className="text-xs font-semibold text-blue-400 mb-1">Explanation</p>
                <p className="text-sm text-[#94b4d4]">{q.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between">
            <button onClick={() => setShowHint(!showHint)} disabled={revealed}
              className="flex items-center gap-2 text-sm text-yellow-400 hover:text-yellow-300 transition-colors disabled:opacity-40">
              <RiLightbulbLine /> Hint
            </button>
            {revealed ? (
              <Button onClick={handleNext} rightIcon={<RiArrowRightLine/>}>
                {idx < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => handleReveal(null)}>Skip</Button>
            )}
          </div>
        </div>
      )}

      <AITrainer question={q} topic={topic} open={showAI} onClose={() => setShowAI(false)} />
    </div>
  )
}


/* ─── Main Export ─── */
export default function AptitudePage() {
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [topicProgress, setTopicProgress] = useState({})

  const handleSelectTopic = async (topic) => {
    setLoading(true)
    try {
      const res = await api.get('/aptitude/questions', { params: { topic: topic.name } })
      // Normalize questions: parse JSON options string and ensure options are plain strings
      const normalized = res.data.map(q => {
        let opts = q.options
        if (typeof opts === 'string') {
          try { opts = JSON.parse(opts) } catch { opts = [] }
        }
        opts = (opts || []).map(o => {
          if (typeof o === 'string') return o
          if (o && typeof o === 'object') return o.text || o.label || String(o)
          return String(o)
        })
        let hints = q.hints
        if (typeof hints === 'string') {
          try { hints = JSON.parse(hints) } catch { hints = [] }
        }
        return { ...q, options: opts, hints: hints || [] }
      })
      setQuestions(normalized.length > 0 ? normalized : getMockQuestions(topic.name))
      setSelectedTopic(topic)
    } catch {
      setQuestions(getMockQuestions(topic.name))
      setSelectedTopic(topic)
    } finally { setLoading(false) }
  }

  const handleBack = () => { setSelectedTopic(null); setQuestions([]) }

  if (loading) return (
    <div className="flex items-center justify-center h-80">
      <RiLoader4Line className="animate-spin text-blue-400 text-3xl" />
    </div>
  )

  if (selectedTopic) return (
    <QuestionView topic={selectedTopic.name} questions={questions} onBack={handleBack} />
  )

  return (
    <div>
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="mb-14">
        <h1 className="page-title">Aptitude Practice</h1>
        <p className="text-[#5a7a9a] text-sm">5 topics · 10 questions each · Timed quizzes with AI trainer</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {TOPICS.map((topic, i) => {
          const pct = topicProgress[topic.name] || 0
          return (
            <motion.div key={topic.name}
              initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
              transition={{delay: i * 0.08}}
              onClick={() => handleSelectTopic(topic)}
              className="glass rounded-2xl p-5 cursor-pointer hover:border-blue-500/30 hover:bg-[#091525] transition-all group hover-lift">
              <div className="flex items-start justify-between mb-6">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${topic.color} flex items-center justify-center text-2xl shadow-lg`}>
                  {topic.icon}
                </div>
                <ProgressRing pct={pct} size={48} stroke={3.5} />
              </div>
              <h3 className="font-semibold text-white mb-1 group-hover:text-blue-300 transition-colors">{topic.name}</h3>
              <p className="text-xs text-[#4a6080] mb-4">{topic.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#3a5070]">10 questions</span>
                <span className="flex items-center gap-1 text-xs text-blue-400">
                  Start <RiArrowRightLine className="group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </motion.div>
          )
        })}

        {/* Stats card */}
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.4}}
          className="glass rounded-2xl p-5 border-dashed border border-blue-500/[0.10] flex flex-col items-center justify-center text-center gap-7">
          <div className="w-12 h-12 rounded-2xl bg-[#0a1628] flex items-center justify-center">
            <RiTrophyLine className="text-yellow-400 text-2xl" />
          </div>
          <div>
            <p className="text-white font-semibold">Your Progress</p>
            <p className="text-xs text-[#4a6080] mt-1">Complete all topics to earn the Aptitude Master badge</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

/* ─── Fallback mock questions if DB not seeded yet ─── */
function getMockQuestions(topic) {
  const base = [
    { id:1, question: `A train travels 360 km in 4 hours. What is its speed in m/s?`, options:['25 m/s','20 m/s','30 m/s','15 m/s'], explanation:'Speed = 360/4 = 90 km/hr = 90×5/18 = 25 m/s', hints:['Convert km/hr to m/s by multiplying by 5/18'] },
    { id:2, question: `What is 15% of 240?`, options:['36','32','40','28'], explanation:'15% of 240 = (15/100)×240 = 36', hints:['10% of 240 = 24, then add 5% = 12'] },
    { id:3, question: `If 3x + 7 = 22, find x.`, options:['5','4','6','3'], explanation:'3x = 22-7 = 15, x = 5', hints:['Isolate x by subtracting 7 from both sides'] },
    { id:4, question: `HCF of 36 and 48 is?`, options:['12','6','8','18'], explanation:'36 = 2²×3², 48 = 2⁴×3. HCF = 2²×3 = 12', hints:['Use prime factorization method'] },
    { id:5, question: `A man walks at 6 km/hr. In how many minutes does he cover 1.5 km?`, options:['15 min','12 min','18 min','20 min'], explanation:'Time = 1.5/6 hr = 0.25 hr = 15 min', hints:['Time = Distance / Speed'] },
  ]
  return base.map(q => ({...q, topic}))
}
