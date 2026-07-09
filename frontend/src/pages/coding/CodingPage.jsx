import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useParams, useNavigate } from 'react-router-dom'
import {
  RiCodeSSlashLine, RiSearchLine, RiFilterLine, RiCheckLine,
  RiCloseLine, RiArrowLeftLine, RiPlayLine, RiLightbulbLine,
  RiRobotLine, RiLoader4Line, RiArrowRightSLine, RiFileCopyLine,
  RiCheckDoubleLine, RiTimeLine, RiFlashlightLine, RiBrainLine,
} from 'react-icons/ri'
import api from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'


const CATEGORIES = ['All','Arrays','Strings','Trees','Graphs','Dynamic Programming','Sorting','Linked Lists','Backtracking','Greedy']
const DIFFICULTIES = ['All','Easy','Medium','Hard']
const LANGUAGES = ['Python','JavaScript','Java','C++']

const DIFF_COLORS = {
  Easy: 'score-high bg-emerald-500/10 border-emerald-500/20',
  Medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  Hard: 'text-red-400 bg-red-500/10 border-red-500/20',
}

const STARTER_CODE = {
  Python: `def solution(nums, target):\n    # Write your solution here\n    pass\n`,
  JavaScript: `function solution(nums, target) {\n  // Write your solution here\n}\n`,
  Java: `class Solution {\n    public int[] solution(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}\n`,
  'C++': `class Solution {\npublic:\n    vector<int> solution(vector<int>& nums, int target) {\n        // Write your solution here\n        return {};\n    }\n};\n`,
}


/* ─── Skeleton ─── */
function ProblemSkeleton() {
  return (
    <div className="glass rounded-2xl p-4 animate-pulse space-y-5">
      <div className="skeleton h-5 w-3/4 rounded-xl" />
      <div className="flex gap-2">
        <div className="skeleton h-6 w-20 rounded-full" />
        <div className="skeleton h-5 w-20 rounded-full" />
      </div>
      <div className="skeleton h-4 w-full rounded-xl" />
    </div>
  )
}

/* ─── AI Help Drawer ─── */
function AIHelpDrawer({ problem, open, onClose }) {
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState('')
  const [activeAction, setActiveAction] = useState(null)

  const actions = [
    { key: 'explain',    label: 'Explain Problem',     icon: RiBrainLine },
    { key: 'hint',       label: 'Give Hint',           icon: RiLightbulbLine },
    { key: 'solution',   label: 'Step-by-Step',        icon: RiArrowRightSLine },
    { key: 'complexity', label: 'Time Complexity',     icon: RiTimeLine },
    { key: 'mistakes',   label: 'Common Mistakes',     icon: RiFlashlightLine },
  ]

  const askAI = async (action) => {
    if (!problem) return
    setActiveAction(action.key)
    setLoading(true)
    setResponse('')
    const prompts = {
      explain:    `Explain this coding problem simply: ${problem.title}. Problem: ${problem.description?.slice(0,300)}`,
      hint:       `Give a helpful hint (no full solution) for: ${problem.title}`,
      solution:   `Give a step-by-step approach (with code) for: ${problem.title}`,
      complexity: `Explain the optimal time and space complexity for: ${problem.title}`,
      mistakes:   `List common mistakes students make when solving: ${problem.title}`,
    }
    try {
      const res = await api.post('/ai/chat', {
        messages: [{ role: 'user', content: prompts[action.key] }],
        page_context: { page: 'coding', problem: problem.title, category: problem.category }
      })
      setResponse(res.data.message)
    } catch {
      setResponse('AI is temporarily unavailable. Please try again shortly.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-40 bg-black/50" onClick={onClose} />
          <motion.div
            initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}}
            transition={{duration:0.3, ease:[0.32,0.72,0,1]}}
            className="fixed right-0 top-0 h-full w-full max-w-md z-50 ai-drawer flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-blue-500/[0.12]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600/20 flex items-center justify-center">
                  <RiRobotLine className="text-blue-400" />
                </div>
                <span className="font-semibold text-white text-sm">AI Coding Mentor</span>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#0b1a30] text-[#5a7a9a] hover:text-white transition-colors">
                <RiCloseLine />
              </button>
            </div>
            <div className="px-4 py-3 border-b border-blue-500/[0.12]">
              <p className="text-xs text-[#4a6080] mb-2">Choose an action:</p>
              <div className="flex flex-wrap gap-2">
                {actions.map(a => (
                  <button key={a.key} onClick={() => askAI(a)}
                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium transition-all border
                      ${activeAction===a.key ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'bg-[#0a1628] border-blue-500/[0.15] text-[#94b4d4] hover:bg-[#0d1f38]'}`}>
                    <a.icon className="text-sm" />
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {loading ? (
                <div className="flex items-center gap-8 text-[#5a7a9a]">
                  <RiLoader4Line className="animate-spin text-blue-400 text-lg" />
                  <span className="text-sm">AI is thinking...</span>
                </div>
              ) : response ? (
                <div className="prose prose-invert prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-sm text-[#94b4d4] leading-relaxed font-sans">{response}</pre>
                </div>
              ) : (
                <div className="text-center py-12 text-[#4a6080]">
                  <RiRobotLine className="text-4xl mx-auto mb-3 text-slate-700" />
                  <p className="text-sm">Click an action above to get AI help</p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}


/* ─── Problem Detail View ─── */
function ProblemDetail({ problem, onBack }) {
  const toast = useToast()
  const [code, setCode] = useState(STARTER_CODE['Python'])
  const [language, setLanguage] = useState('Python')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [showTests, setShowTests] = useState(false)
  const [showAI, setShowAI] = useState(false)
  const [activeTab, setActiveTab] = useState('problem')
  const [copied, setCopied] = useState(false)

  useEffect(() => { setCode(STARTER_CODE[language]) }, [language])

  const handleSubmit = async () => {
    if (!code.trim() || code === STARTER_CODE[language]) {
      toast.warning('Write some code first', 'Your editor is empty or unchanged.')
      return
    }
    setSubmitting(true)
    try {
      const res = await api.post('/coding/submit', { problem_id: problem.id, code, language })
      setResult(res.data)
      setShowTests(true)
      if (res.data.status === 'passed') toast.success('All tests passed!', `+${res.data.xp_gained} XP earned`)
      else toast.error('Tests failed', `${res.data.passed_count}/${res.data.total_count} passed`)
    } catch {
      toast.error('Submit error', 'Could not reach server.')
    } finally { setSubmitting(false) }
  }

  const copyCode = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!problem) return null

  return (
    <div className="flex flex-col lg:flex-row gap-7 h-[calc(100vh-120px)]">
      {/* Left: Problem Panel */}
      <div className="w-full lg:w-[45%] flex flex-col glass rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-blue-500/[0.12]">
          <button onClick={onBack} className="back-btn">
            <RiArrowLeftLine /> Back
          </button>
          <div className="flex gap-2">
            {['problem','examples','hints'].map(t => (
              <button key={t} onClick={() => setActiveTab(t)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors
                  ${activeTab===t ? 'bg-blue-600/20 text-blue-300' : 'text-[#5a7a9a] hover:text-white'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex items-start gap-8 mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">{problem.title}</h2>
              <div className="flex items-center gap-2 mt-1.5">
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${DIFF_COLORS[problem.difficulty]}`}>
                  {problem.difficulty}
                </span>
                <span className="text-xs text-[#4a6080] bg-[#0a1628] px-2 py-0.5 rounded-full">{problem.category}</span>
              </div>
            </div>
          </div>
          {activeTab === 'problem' && (
            <div>
              <p className="text-[#94b4d4] text-sm leading-relaxed mb-4">{problem.description}</p>
              {problem.constraints && (
                <div className="bg-[#091525] rounded-lg p-3 border border-blue-500/[0.10]">
                  <p className="text-xs font-semibold text-[#5a7a9a] mb-2">Constraints</p>
                  <p className="text-sm text-[#5a7a9a] leading-relaxed">{problem.constraints}</p>
                </div>
              )}
            </div>
          )}
          {activeTab === 'examples' && (
            <div className="space-y-5">
              {(problem.examples || []).map((ex, i) => (
                <div key={i} className="bg-black/30 rounded-lg p-3 border border-blue-500/[0.10]">
                  <p className="text-xs font-semibold text-[#5a7a9a] mb-1">Example {i+1}</p>
                  <pre className="text-sm text-[#94b4d4] whitespace-pre-wrap">{typeof ex === 'string' ? ex : JSON.stringify(ex, null, 2)}</pre>
                </div>
              ))}
              {(!problem.examples || problem.examples.length === 0) && (
                <p className="text-[#4a6080] text-sm">No examples available.</p>
              )}
            </div>
          )}
          {activeTab === 'hints' && (
            <div className="space-y-5">
              {(problem.hints || []).map((hint, i) => (
                <div key={i} className="flex gap-8 p-3 bg-yellow-500/[0.06] rounded-lg border border-yellow-500/20">
                  <RiLightbulbLine className="text-yellow-400 mt-0.5 shrink-0" />
                  <p className="text-sm text-[#94b4d4]">{hint}</p>
                </div>
              ))}
              {(!problem.hints || problem.hints.length === 0) && (
                <p className="text-[#4a6080] text-sm">No hints available.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Editor Panel */}
      <div className="flex-1 flex flex-col glass rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-blue-500/[0.12]">
          <div className="flex items-center gap-2">
            <RiCodeSSlashLine className="text-blue-400" />
            <select value={language} onChange={e => setLanguage(e.target.value)}
              className="bg-[#0b1a30] border border-blue-500/[0.14] text-white text-xs rounded-md px-2 py-1 focus:outline-none focus:border-blue-500/50">
              {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={copyCode} className="p-1.5 rounded-md text-[#5a7a9a] hover:text-white hover:bg-[#0b1a30] transition-colors text-sm">
              {copied ? <RiCheckLine className="score-high" /> : <RiFileCopyLine />}
            </button>
            <button onClick={() => setShowAI(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-purple-500/15 border border-purple-500/25 text-violet-300 text-xs font-medium hover:bg-purple-500/25 transition-colors">
              <RiRobotLine /> Need Help
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <textarea value={code} onChange={e => setCode(e.target.value)}
            className="w-full h-full bg-transparent text-sm text-[#c0d8f0] font-mono p-4 resize-none focus:outline-none leading-relaxed"
            spellCheck={false} />
        </div>

        {/* Test cases panel */}
        <AnimatePresence>
          {showTests && result && (
            <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
              className="border-t border-blue-500/[0.12] overflow-hidden">
              <div className="p-4">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    {result.status === 'passed'
                      ? <RiCheckDoubleLine className="score-high" />
                      : <RiCloseLine className="text-red-400" />}
                    <span className={`text-sm font-semibold ${result.status==='passed' ? 'score-high' : 'text-red-400'}`}>
                      {result.passed_count}/{result.total_count} Tests Passed
                    </span>
                    {result.xp_gained > 0 && (
                      <span className="text-xs bg-blue-600/20 text-blue-300 px-2 py-0.5 rounded-full">+{result.xp_gained} XP</span>
                    )}
                  </div>
                  <button onClick={() => setShowTests(false)} className="text-[#4a6080] hover:text-white text-sm">
                    <RiCloseLine />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {result.test_results?.map((t, i) => (
                    <div key={i} className={`p-2 rounded-lg border text-xs ${t.status==='Passed' ? 'bg-emerald-500/[0.06] border-emerald-500/20' : 'bg-red-500/[0.06] border-red-500/20'}`}>
                      <div className="flex items-center gap-1 font-medium mb-1">
                        {t.status==='Passed' ? <RiCheckLine className="score-high" /> : <RiCloseLine className="text-red-400" />}
                        <span className={t.status==='Passed' ? 'score-high' : 'text-red-400'}>Case {t.case}</span>
                      </div>
                      <p className="text-[#4a6080] truncate">{t.input}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="px-4 py-3 border-t border-blue-500/[0.12] flex items-center justify-between">
          <button onClick={() => setShowTests(!showTests)}
            className="text-xs text-[#5a7a9a] hover:text-white transition-colors">
            {showTests ? 'Hide' : 'Show'} Test Cases
          </button>
          <Button onClick={handleSubmit} loading={submitting} leftIcon={<RiPlayLine />} size="md">
            Run & Submit
          </Button>
        </div>
      </div>

      <AIHelpDrawer problem={problem} open={showAI} onClose={() => setShowAI(false)} />
    </div>
  )
}


/* ─── Main Page ─── */
export default function CodingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProblem, setSelectedProblem] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [difficulty, setDifficulty] = useState('All')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    fetchProblems()
  }, [category, difficulty])

  useEffect(() => {
    if (id) loadProblem(parseInt(id))
  }, [id])

  const fetchProblems = async () => {
    setLoading(true)
    try {
      const params = {}
      if (category !== 'All') params.category = category
      if (difficulty !== 'All') params.difficulty = difficulty
      const res = await api.get('/coding/problems', { params })
      setProblems(res.data)
    } catch { setProblems([]) }
    finally { setLoading(false) }
  }

  const loadProblem = async (problemId) => {
    setLoadingDetail(true)
    try {
      const res = await api.get(`/coding/problems/${problemId}`)
      setSelectedProblem(res.data)
    } catch { setSelectedProblem(null) }
    finally { setLoadingDetail(false) }
  }

  const handleSelectProblem = (p) => {
    navigate(`/coding/${p.id}`)
    loadProblem(p.id)
  }

  const handleBack = () => {
    navigate('/coding')
    setSelectedProblem(null)
  }

  const filtered = problems.filter(p =>
    search ? p.title.toLowerCase().includes(search.toLowerCase()) : true
  )

  if (loadingDetail) return (
    <div className="flex items-center justify-center h-80">
      <RiLoader4Line className="animate-spin text-blue-400 text-3xl" />
    </div>
  )

  if (selectedProblem) return <ProblemDetail problem={selectedProblem} onBack={handleBack} />

  return (
    <div>
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="mb-14">
        <h1 className="page-title">Coding Practice</h1>
        <p className="text-[#5a7a9a] text-sm">50 problems across DSA topics. Solve to earn XP.</p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-8 mb-6">
        <div className="relative flex-1">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4a6080]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search problems..."
            className="w-full pl-9 pr-4 py-2.5 bg-[#0a1628] border border-blue-500/[0.15] rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors" />
        </div>
        <button onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2.5 glass rounded-xl text-sm text-[#94b4d4] hover:text-white transition-colors border border-blue-500/[0.15]">
          <RiFilterLine /> Filters
        </button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
            className="mb-5 glass rounded-2xl p-4 overflow-hidden">
            <div className="flex flex-wrap gap-8">
              <div>
                <p className="text-xs text-[#4a6080] mb-2 font-medium">Category</p>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map(c => (
                    <button key={c} onClick={() => setCategory(c)}
                      className={`px-3 py-1 rounded-full text-xs transition-colors border
                        ${category===c ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'border-blue-500/[0.15] text-[#5a7a9a] hover:border-white/[0.16]'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-[#4a6080] mb-2 font-medium">Difficulty</p>
                <div className="flex gap-1.5">
                  {DIFFICULTIES.map(d => (
                    <button key={d} onClick={() => setDifficulty(d)}
                      className={`px-3 py-1 rounded-full text-xs transition-colors border
                        ${difficulty===d ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'border-blue-500/[0.15] text-[#5a7a9a] hover:border-white/[0.16]'}`}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats bar */}
      <div className="flex items-center gap-7 mb-4 text-sm text-[#4a6080]">
        <span>{filtered.length} problems</span>
        <span>·</span>
        <span className="score-high">{filtered.filter(p => p.solved).length} solved</span>
        <span>·</span>
        <span className="text-yellow-400">{filtered.filter(p => p.difficulty==='Medium').length} medium</span>
      </div>

      {/* Problem list */}
      {loading ? (
        <div className="space-y-5">{[...Array(6)].map((_,i) => <ProblemSkeleton key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-[#4a6080]">
          <RiCodeSSlashLine className="text-5xl mx-auto mb-3 text-slate-700" />
          <p>No problems found. Try clearing filters or run the backend seed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((p, i) => (
            <motion.div key={p.id}
              initial={{opacity:0, y:10}} animate={{opacity:1, y:0}}
              transition={{delay: i * 0.025}}
              onClick={() => handleSelectProblem(p)}
              className="glass rounded-2xl p-4 cursor-pointer hover:border-blue-500/30 hover:bg-[#091525] transition-all group flex items-center gap-8">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold border
                ${p.solved ? 'bg-emerald-500/15 border-emerald-500/30 score-high' : 'bg-[#0a1628] border-blue-500/[0.15] text-[#3a5070]'}`}>
                {p.solved ? <RiCheckLine /> : i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-medium text-white text-sm group-hover:text-blue-300 transition-colors truncate">{p.title}</p>
                </div>
                <p className="text-xs text-[#4a6080] truncate">{p.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-[#4a6080] hidden sm:block">{p.category}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${DIFF_COLORS[p.difficulty] || 'text-[#5a7a9a]'}`}>
                  {p.difficulty}
                </span>
                <RiArrowRightSLine className="text-[#3a5070] group-hover:text-blue-400 transition-colors" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
