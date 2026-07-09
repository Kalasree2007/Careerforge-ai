import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiFlashlightLine, RiCheckLine, RiTimeLine, RiLoader4Line,
  RiTrophyLine, RiFireLine, RiArrowRightLine, RiRefreshLine,
  RiCodeSSlashLine, RiCalculatorLine, RiBookOpenLine, RiLockLine,
} from 'react-icons/ri'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'

const TYPE_META = {
  coding:    { icon: RiCodeSSlashLine,   color: 'from-blue-500 to-cyan-400', bg: 'bg-blue-600/10',   border: 'border-blue-500/25',  label: 'Coding',    desc: 'Solve a DSA problem' },
  aptitude:  { icon: RiCalculatorLine,   color: 'from-purple-500 to-pink-500',   bg: 'bg-purple-500/10',   border: 'border-purple-500/25',  label: 'Aptitude',  desc: 'Answer MCQs in 90 sec' },
  technical: { icon: RiBookOpenLine,     color: 'from-cyan-500 to-blue-500',     bg: 'bg-cyan-500/10',     border: 'border-cyan-500/25',    label: 'Technical', desc: 'Flashcard review' },
}

/* ─── Quiz challenge ─── */
const DAILY_QUESTIONS = {
  coding: {
    prompt: 'Given an array of integers, return indices of the two numbers that add up to the target.',
    hint: 'Use a hash map to store seen values and their indices.',
    solution: 'def twoSum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        comp = target - n\n        if comp in seen:\n            return [seen[comp], i]\n        seen[n] = i',
  },
  aptitude: {
    question: 'A train covers 360 km in 4 hours. What is its speed in m/s?',
    options: ['25 m/s', '30 m/s', '20 m/s', '18 m/s'],
    correctIdx: 0,
    explanation: 'Speed = 360/4 = 90 km/h. Convert: 90 × 5/18 = 25 m/s',
  },
  technical: {
    front: 'What is the difference between a process and a thread?',
    back: 'A process is an independent program with its own memory space. A thread is a lightweight unit within a process that shares memory. Context switching between threads is faster than between processes.',
  },
}

/* ─── Timer component ─── */
function ChallengeTimer({ seconds, running }) {
  const pct = (seconds / 90) * 100
  const color = pct > 50 ? 'score-high' : pct > 25 ? 'text-yellow-400' : 'text-red-400'
  return (
    <div className={`flex items-center gap-1.5 text-sm font-mono font-bold ${color}`}>
      <RiTimeLine />
      <span>{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</span>
    </div>
  )
}

/* ─── Coding Challenge ─── */
function CodingChallenge({ onComplete }) {
  const [code, setCode] = useState('def twoSum(nums, target):\n    # Write your solution here\n    pass\n')
  const [submitted, setSubmitted] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [timer, setTimer] = useState(300)
  const timerRef = useRef(null)

  useEffect(() => {
    timerRef.current = setInterval(() => setTimer(t => Math.max(0, t - 1)), 1000)
    return () => clearInterval(timerRef.current)
  }, [])

  const submit = () => {
    clearInterval(timerRef.current)
    setSubmitted(true)
  }

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold text-sm">Two Sum Problem</h3>
        <ChallengeTimer seconds={timer} running />
      </div>
      <div className="glass rounded-2xl p-4 border border-blue-500/15">
        <p className="text-sm text-[#94b4d4] leading-relaxed">{DAILY_QUESTIONS.coding.prompt}</p>
        <p className="text-xs text-yellow-400 mt-2">💡 Hint: {DAILY_QUESTIONS.coding.hint}</p>
      </div>
      <div className="glass rounded-2xl overflow-hidden">
        <textarea value={code} onChange={e => setCode(e.target.value)} rows={7}
          className="w-full bg-transparent font-mono text-sm text-[#c0d8f0] p-4 focus:outline-none resize-none" />
      </div>
      {!submitted ? (
        <div className="flex gap-7">
          <Button onClick={submit} leftIcon={<RiFlashlightLine />} fullWidth>Submit Solution</Button>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="glass rounded-2xl p-4 border border-emerald-500/25 bg-emerald-500/[0.05]">
            <p className="score-high font-semibold text-sm mb-1">✅ Submitted!</p>
            <p className="text-[#5a7a9a] text-xs">Great effort. Here is the optimal solution:</p>
          </div>
          {showSolution && (
            <pre className="glass rounded-2xl p-4 text-sm text-[#94b4d4] font-mono overflow-x-auto">
              {DAILY_QUESTIONS.coding.solution}
            </pre>
          )}
          <div className="flex gap-7">
            <Button onClick={() => setShowSolution(s => !s)} variant="secondary" size="sm">
              {showSolution ? 'Hide' : 'Show'} Solution
            </Button>
            <Button onClick={onComplete} size="sm" leftIcon={<RiCheckLine />}>Mark Complete (+50 XP)</Button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

/* ─── Aptitude Challenge ─── */
function AptitudeChallenge({ onComplete }) {
  const q = DAILY_QUESTIONS.aptitude
  const [selected, setSelected] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const [timer, setTimer] = useState(90)
  const timerRef = useRef(null)

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimer(t => {
        if (t <= 1) { clearInterval(timerRef.current); setRevealed(true); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [])

  const choose = (i) => {
    if (revealed) return
    clearInterval(timerRef.current)
    setSelected(i)
    setRevealed(true)
  }

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold text-sm">Speed & Distance MCQ</h3>
        <ChallengeTimer seconds={timer} running />
      </div>
      <div className="glass rounded-2xl p-4 border border-purple-500/15">
        <p className="text-sm text-white font-medium">{q.question}</p>
      </div>
      <div className="space-y-4">
        {q.options.map((opt, i) => {
          let cls = 'border-blue-500/[0.15] text-[#94b4d4] hover:border-purple-500/40'
          if (revealed) {
            if (i === q.correctIdx) cls = 'border-emerald-500/50 bg-emerald-500/[0.08] score-high'
            else if (i === selected) cls = 'border-red-500/50 bg-red-500/[0.08] text-red-300'
            else cls = 'border-blue-500/[0.08] text-[#3a5070]'
          }
          return (
            <button key={i} onClick={() => choose(i)} disabled={revealed}
              className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-center gap-8 ${cls}`}>
              <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-bold shrink-0">
                {revealed && i === q.correctIdx ? <RiCheckLine /> : String.fromCharCode(65 + i)}
              </span>
              {opt}
            </button>
          )
        })}
      </div>
      {revealed && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
          <div className="p-3 glass rounded-xl border border-blue-500/20 text-sm text-[#94b4d4]">
            <span className="text-blue-400 font-semibold">Explanation: </span>{q.explanation}
          </div>
          <Button onClick={onComplete} leftIcon={<RiCheckLine />} fullWidth>Complete (+30 XP)</Button>
        </motion.div>
      )}
    </div>
  )
}

/* ─── Technical / Flashcard Challenge ─── */
function TechnicalChallenge({ onComplete }) {
  const fc = DAILY_QUESTIONS.technical
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(false)

  return (
    <div className="space-y-12">
      <h3 className="text-white font-semibold text-sm">OS Concept Flashcard</h3>
      <div style={{ perspective: 1000, height: 180 }} className="cursor-pointer" onClick={() => setFlipped(f => !f)}>
        <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.5 }}
          style={{ transformStyle: 'preserve-3d', position: 'relative', height: '100%' }}>
          <div style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 glass rounded-2xl flex flex-col items-center justify-center p-6 text-center border border-cyan-500/20">
            <RiBookOpenLine className="text-cyan-400 text-3xl mb-3" />
            <p className="text-white font-semibold">{fc.front}</p>
            <p className="text-xs text-[#3a5070] mt-3">Click to reveal answer</p>
          </div>
          <div style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            className="absolute inset-0 bg-gradient-to-br from-cyan-900/30 to-blue-900/30 rounded-2xl flex flex-col items-center justify-center p-6 text-center border border-cyan-500/30">
            <RiCheckLine className="score-high text-2xl mb-3" />
            <p className="text-sm text-[#c0d8f0] leading-relaxed">{fc.back}</p>
          </div>
        </motion.div>
      </div>
      {flipped && !done && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-7">
          <Button variant="secondary" onClick={() => setFlipped(false)} fullWidth>Review Again</Button>
          <Button onClick={() => { setDone(true); onComplete() }} leftIcon={<RiCheckLine />} fullWidth>Got It (+20 XP)</Button>
        </motion.div>
      )}
      {done && <p className="score-high text-sm text-center font-medium">✅ Flashcard complete!</p>}
    </div>
  )
}

/* ─── Main Page ─── */
export default function DailyPage() {
  const { user } = useAuth()
  const toast = useToast()
  const [challenges, setChallenges] = useState([])
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState({})
  const [activeChallenge, setActiveChallenge] = useState(null)
  const [streak, setStreak] = useState(user?.streak || 0)

  useEffect(() => { fetchChallenges() }, [])

  const fetchChallenges = async () => {
    try {
      const res = await api.get('/daily-challenge')
      setChallenges(res.data.challenges || [])
      setStreak(res.data.streak || user?.streak || 0)
    } catch {
      setChallenges([
        { id: 1, type: 'coding',    title: 'Two Sum',                     points: 50, done: false },
        { id: 2, type: 'aptitude',  title: 'Speed & Distance MCQ',        points: 30, done: false },
        { id: 3, type: 'technical', title: 'OS Process vs Thread',         points: 20, done: false },
      ])
    } finally { setLoading(false) }
  }

  const handleComplete = async (id) => {
    try {
      await api.post(`/daily-challenge/complete/${id}`)
      setCompleted(prev => ({ ...prev, [id]: true }))
      setActiveChallenge(null)
      const ch = challenges.find(c => c.id === id)
      toast.success('Challenge complete!', `+${ch?.points || 20} XP earned 🎉`)
      setStreak(s => s + 1)
    } catch {
      setCompleted(prev => ({ ...prev, [id]: true }))
      setActiveChallenge(null)
      toast.success('Challenge complete!', 'XP awarded!')
    }
  }

  const allDone = challenges.length > 0 && challenges.every(c => completed[c.id] || c.done)
  const doneCount = challenges.filter(c => completed[c.id] || c.done).length

  if (loading) return <div className="flex items-center justify-center h-80"><RiLoader4Line className="animate-spin text-blue-400 text-3xl" /></div>

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-14">
        <h1 className="page-title">Daily Challenges</h1>
        <p className="text-[#5a7a9a] text-sm">3 fresh challenges every day · Earn XP · Maintain your streak</p>
      </motion.div>

      {/* Streak + Progress header */}
      <div className="glass rounded-2xl p-5 mb-6 border border-orange-500/15">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="w-12 h-12 rounded-xl bg-orange-500/15 flex items-center justify-center">
              <RiFireLine className="text-orange-400 text-2xl" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{streak} <span className="text-base font-normal text-[#5a7a9a]">day streak</span></p>
              <p className="text-xs text-[#4a6080]">Complete today's challenges to maintain it!</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-white">{doneCount}/{challenges.length}</p>
            <p className="text-xs text-[#4a6080]">Completed</p>
          </div>
        </div>
        <div className="mt-4 h-2 bg-[#0b1a30] rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${(doneCount / Math.max(challenges.length, 1)) * 100}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full" />
        </div>
      </div>

      {/* All done state */}
      {allDone && (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="glass rounded-2xl p-8 text-center mb-6 border border-emerald-500/25">
          <div className="text-5xl mb-3">🎉</div>
          <h3 className="text-xl font-bold text-white mb-2">All Challenges Complete!</h3>
          <p className="text-[#5a7a9a] text-sm">Amazing! Come back tomorrow for new challenges.</p>
          <div className="flex items-center gap-2 justify-center mt-4 score-high">
            <RiFireLine /> <span className="font-bold">{streak + 1} day streak achieved!</span>
          </div>
        </motion.div>
      )}

      {/* Challenge cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mb-6">
        {challenges.map((ch, i) => {
          const meta = TYPE_META[ch.type] || TYPE_META.technical
          const Icon = meta.icon
          const isDone = completed[ch.id] || ch.done
          return (
            <motion.div key={ch.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className={`glass rounded-2xl p-5 border transition-all ${isDone ? 'border-emerald-500/25 bg-emerald-500/[0.04]' : `${meta.border} hover:scale-[1.02]`}`}>
              <div className="flex items-start justify-between mb-6">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${meta.color} flex items-center justify-center shadow-lg`}>
                  <Icon className="text-white text-xl" />
                </div>
                {isDone ? (
                  <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center">
                    <RiCheckLine className="text-white text-sm" />
                  </div>
                ) : (
                  <span className="text-xs text-blue-400 font-semibold">+{ch.points} XP</span>
                )}
              </div>
              <p className="text-xs text-[#4a6080] mb-1 capitalize">{meta.label}</p>
              <p className="text-white font-semibold text-sm mb-3">{ch.title}</p>
              <p className="text-xs text-[#3a5070] mb-4">{meta.desc}</p>
              {isDone ? (
                <div className="flex items-center gap-2 score-high text-xs font-medium">
                  <RiCheckLine /> Completed today
                </div>
              ) : (
                <button onClick={() => setActiveChallenge(activeChallenge === ch.id ? null : ch.id)}
                  className={`w-full py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5
                    bg-gradient-to-r ${meta.color} text-white hover:opacity-90`}>
                  {activeChallenge === ch.id ? 'Hide' : 'Start Challenge'} <RiArrowRightLine />
                </button>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Inline challenge panel */}
      <AnimatePresence>
        {activeChallenge && !completed[activeChallenge] && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="glass rounded-2xl p-6 border border-blue-500/20">
            {challenges.find(c => c.id === activeChallenge)?.type === 'coding' &&
              <CodingChallenge onComplete={() => handleComplete(activeChallenge)} />}
            {challenges.find(c => c.id === activeChallenge)?.type === 'aptitude' &&
              <AptitudeChallenge onComplete={() => handleComplete(activeChallenge)} />}
            {challenges.find(c => c.id === activeChallenge)?.type === 'technical' &&
              <TechnicalChallenge onComplete={() => handleComplete(activeChallenge)} />}
          </motion.div>
        )}
      </AnimatePresence>

      {/* XP rewards summary */}
      <div className="glass rounded-2xl p-5 border border-blue-500/[0.10]">
        <h3 className="section-title mb-6"><RiTrophyLine className="text-yellow-400" />Today's XP Rewards</h3>
        <div className="grid grid-cols-3 gap-7">
          {challenges.map(ch => {
            const isDone = completed[ch.id] || ch.done
            return (
              <div key={ch.id} className={`p-3 rounded-xl border text-center ${isDone ? 'border-emerald-500/25 bg-emerald-500/[0.05]' : 'border-blue-500/[0.10]'}`}>
                <p className={`text-lg font-bold ${isDone ? 'score-high' : 'text-[#3a5070]'}`}>+{ch.points}</p>
                <p className="text-xs text-[#4a6080] capitalize">{ch.type} XP</p>
                {isDone && <RiCheckLine className="score-high text-xs mx-auto mt-1" />}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
