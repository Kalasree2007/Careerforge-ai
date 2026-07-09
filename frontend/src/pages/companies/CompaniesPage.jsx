import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useParams, useNavigate } from 'react-router-dom'
import {
  RiBuildingLine, RiArrowLeftLine, RiRobotLine, RiLoader4Line,
  RiCheckLine, RiArrowRightSLine, RiCodeSSlashLine,
  RiUserVoiceLine, RiFileTextLine, RiQuestionLine, RiStarLine, RiMapLine,
} from 'react-icons/ri'
import api from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'

const COMPANIES = [
  { slug: 'google',     name: 'Google',     type: 'Product',        icon: '🟢', diff: 'Very Hard', questions: 420, color: 'from-green-500 to-emerald-600' },
  { slug: 'amazon',     name: 'Amazon',     type: 'Product',        icon: '🟠', diff: 'Hard',      questions: 380, color: 'from-orange-500 to-amber-600' },
  { slug: 'microsoft',  name: 'Microsoft',  type: 'Product',        icon: '🔵', diff: 'Hard',      questions: 350, color: 'from-blue-500 to-cyan-600' },
  { slug: 'tcs',        name: 'TCS',        type: 'Mass Recruiter', icon: '🔷', diff: 'Easy',      questions: 200, color: 'from-blue-600 to-indigo-600' },
  { slug: 'infosys',    name: 'Infosys',    type: 'Service',        icon: '🟣', diff: 'Easy',      questions: 180, color: 'from-indigo-500 to-violet-600' },
  { slug: 'accenture',  name: 'Accenture',  type: 'Service',        icon: '🩣', diff: 'Medium',    questions: 220, color: 'from-violet-500 to-purple-600' },
  { slug: 'cognizant',  name: 'Cognizant',  type: 'Service',        icon: '🔘', diff: 'Easy',      questions: 160, color: 'from-teal-500 to-cyan-600' },
  { slug: 'capgemini',  name: 'Capgemini',  type: 'Service',        icon: '🟤', diff: 'Medium',    questions: 170, color: 'from-yellow-500 to-orange-500' },
  { slug: 'wipro',      name: 'Wipro',      type: 'Service',        icon: '🟡', diff: 'Easy',      questions: 150, color: 'from-amber-500 to-yellow-600' },
]

const DIFF_COLORS = { 'Very Hard': 'text-red-400 bg-red-500/10', Hard: 'text-orange-400 bg-orange-500/10', Medium: 'text-yellow-400 bg-yellow-500/10', Easy: 'score-high bg-emerald-500/10' }

const COMPANY_DATA = {
  google: {
    process: `## Google Hiring Process\n\n1. **Online Application / Referral**\n2. **Phone Screen** (45 min) — 1-2 coding problems\n3. **Technical Phone Interview** — DSA + System Design\n4. **Virtual Onsite** (4-5 rounds): \n   - 2x Coding (medium/hard LeetCode)\n   - 1x System Design (for SWE II+)\n   - 1x Behavioral (Googleyness)\n   - 1x Role-specific\n5. **Hiring Committee Review**\n6. **Offer**`,
    coding: `## Google Coding Pattern\n\n**Top Topics:**\n- Arrays, Strings, Hash Maps (30%)\n- Trees, Graphs, BFS/DFS (25%)\n- Dynamic Programming (20%)\n- Two Pointers, Sliding Window (15%)\n- System Design scalability (10%)\n\n**Difficulty:** Medium-Hard LeetCode\n**Typical Time:** 45 min per round\n\n**Must-solve problems:**\n- Word Ladder, LRU Cache, Merge Intervals\n- Course Schedule, Number of Islands\n- Serialize/Deserialize Binary Tree`,
    aptitude: `## Google Aptitude\n\nGoogle rarely tests classical aptitude. Focus on:\n- **Probability & Statistics** (expected values, Bayesian reasoning)\n- **Combinatorics** (counting, permutations)\n- **Logic Puzzles** (brain teasers are rare but possible)\n- **Estimation Problems** (Fermi estimates like "how many piano tuners in Chicago?")\n\nMost important: **analytical thinking** and ability to reason through novel problems.`,
    experience: `## Interview Experience\n\n**Common Feedback:**\n- Think aloud throughout — communication matters as much as solution\n- Start with brute force, then optimize\n- Ask clarifying questions before coding\n- Test your code with examples at the end\n\n**Culture Tips:**\n- Google values "Googleyness" — intellectual humility, comfort with ambiguity\n- They hire for potential, not just current skills\n- Be genuine, curious, and collaborative`,
    tips: `## Preparation Tips for Google\n\n✅ Solve 150+ LeetCode problems (focus on Medium/Hard)\n✅ Practice on Google Docs (no IDE in interviews)\n✅ Study System Design: Designing Data-Intensive Applications\n✅ Review CS fundamentals (OS, Networks, Databases)\n✅ Mock interviews on Pramp or interviewing.io\n✅ Read Google's Engineering Blog\n✅ Practice behavioral questions using STAR method\n\n**Timeline:** 3-6 months serious prep recommended`,
    faqs: [
      { q: 'Does Google hire freshers?', a: 'Yes! Google hires freshers via STEP internship and new grad SWE roles. Campus placements are available at select IITs and NITs.' },
      { q: 'What is the package for freshers at Google India?', a: 'Typically ₹30-45 LPA total compensation including base, bonus, and RSUs for new grad SWE roles in India.' },
      { q: 'How many rounds does Google have?', a: '4-6 rounds including phone screen and virtual onsite. Each round is 45 minutes with a Google interviewer.' },
    ],
  },
  amazon: {
    process: `## Amazon Hiring Process\n\n1. **Online Assessment** — 2 coding questions + work simulation\n2. **Phone Screen** — 1 coding + behavioral LP questions\n3. **Onsite Loop** (4-5 rounds, all with LP questions):\n   - 2x Coding rounds\n   - 1x System Design (for SDE II+)\n   - 1x Bar Raiser round (toughest)\n4. **Offer**\n\n**Critical:** Every round tests Amazon Leadership Principles (LPs). Prepare STAR stories for all 16 LPs.`,
    coding: `## Amazon Coding Pattern\n\n**Top Topics:**\n- Arrays, Strings, Two Pointers\n- Trees (BST, Binary Tree)\n- Dynamic Programming\n- Graphs (BFS/DFS)\n- Design (OOP patterns)\n\n**Must solve:** LeetCode Amazon tag questions\n**Difficulty:** Medium (majority)\n\n**Amazon-specific:**\n- Object-Oriented Design questions\n- System Design for distributed systems (SQS, DynamoDB patterns)`,
    aptitude: `## Amazon Aptitude\n\nAmazon OA includes:\n- **Logical Reasoning** (20 questions, 25 min)\n- **Work Simulation** (situational judgment test)\n- **Coding** (2 problems, 70 min)\n\nFor logical: work on number series, syllogisms, coding-decoding. The work simulation tests alignment with Amazon Leadership Principles.`,
    experience: `## Amazon Interview Experience\n\n**Key Insight:** Amazon interviewers score both your technical answer AND LP demonstration.\n\n**Format:** "Tell me about a time when..." starts every round.\n\n**Common LP questions:**\n- Customer Obsession: "Tell me about a time you went above and beyond for a customer/user"\n- Ownership: "Describe a time you took ownership outside your role"\n- Invent & Simplify: "Tell me about a time you simplified a complex process"`,
    tips: `## Amazon Prep Tips\n\n✅ Memorize all 16 Amazon Leadership Principles\n✅ Prepare 2-3 STAR stories per LP\n✅ Solve Amazon-tagged LeetCode problems\n✅ Practice system design: design Amazon's order management system\n✅ Study distributed systems fundamentals\n✅ Time management: OA is strictly timed\n\n**Golden Rule:** Every answer should tie back to a Leadership Principle.`,
    faqs: [
      { q: 'What is the Amazon Bar Raiser?', a: 'A specially trained interviewer from a different team who ensures hiring standards don\'t drop. They have veto power on hiring decisions.' },
      { q: 'How important are Leadership Principles?', a: 'Extremely important. Amazon explicitly evaluates every candidate against LPs in every round. Technical skills alone won\'t get you an offer.' },
    ],
  },
  tcs: {
    process: `## TCS Hiring Process\n\n1. **Online TCS NQT** (National Qualifier Test)\n   - Verbal Ability, Reasoning, Quantitative Aptitude\n   - Programming Logic\n   - Coding Section (2 problems)\n2. **Technical Interview** (30-45 min)\n3. **Managerial Round**\n4. **HR Round**\n\n**Note:** TCS hires in large volumes. Focus on getting through NQT with a high score.`,
    coding: `## TCS Coding Pattern\n\n**Difficulty:** Easy to Medium\n\n**Common Question Types:**\n- String manipulation\n- Pattern printing\n- Basic array operations\n- Simple recursion\n- Number theory (prime, palindrome)\n\n**Languages allowed:** C, C++, Java, Python\n**Time:** 60 min for 2 coding problems\n\nFocus on writing clean, correct code rather than optimal solutions.`,
    aptitude: `## TCS Aptitude (NQT)\n\n**Sections:**\n- Verbal (25 questions)\n- Reasoning (25 questions)\n- Quantitative (25 questions)\n- Programming Concepts (10 questions)\n\n**Key Topics:**\n- Speed/Distance/Time, Percentages, Profit-Loss\n- Blood Relations, Seating Arrangements\n- Reading Comprehension, Error Correction\n- Basic C/Java output prediction`,
    experience: `## TCS Interview Experience\n\nTechnical Round:\n- Resume-based questions (projects, internships)\n- CS fundamentals (DBMS, OS, OOP basics)\n- Basic coding on paper\n- "Tell me about your final year project"\n\nHR Round:\n- Why TCS?\n- Willing to relocate?\n- Bond signing acknowledgement (usually 1-2 years)\n- Salary expectations (pre-defined for freshers)`,
    tips: `## TCS Prep Tips\n\n✅ Practice TCS NQT previous year papers\n✅ Master basic aptitude (Percentages, Ratios, Probability)\n✅ Know C/Java basics thoroughly\n✅ Prepare your project explanation clearly\n✅ DBMS: SQL queries, normalization\n✅ OS: process scheduling basics\n✅ Be willing to relocate and work in shifts\n\n**Package:** ₹3.36 - 7 LPA depending on role`,
    faqs: [
      { q: 'What is TCS NQT?', a: 'TCS National Qualifier Test is the main selection exam. High scorers get shortlisted for Prime roles (higher package). Others go through regular selection.' },
      { q: 'Is there a service bond at TCS?', a: 'TCS has an Initial Learning Program (ILP) bond of approximately 1-2 years. Leaving before completion requires repaying training costs.' },
    ],
  },
}

// Default data for companies not detailed above
const getCompanyData = (slug) => COMPANY_DATA[slug] || {
  process: `## ${slug.charAt(0).toUpperCase()+slug.slice(1)} Hiring Process\n\n1. Online Assessment (Aptitude + Coding)\n2. Technical Interview (1-2 rounds)\n3. HR Interview\n\nTypically campus or off-campus drives. Check the company's career portal for latest openings.`,
  coding: `## Coding Expectations\n\nFocus on: Arrays, Strings, Basic Data Structures, OOP\nDifficulty: Easy to Medium\nLanguages: C++, Java, Python`,
  aptitude: `## Aptitude Pattern\n\nQuantitative: Percentages, Ratios, Probability\nLogical: Series, Analogies, Seating\nVerbal: Reading Comprehension, Grammar`,
  experience: `## Interview Experience\n\nExpect resume-based questions, CS fundamentals, and behavioral questions. Projects and internships are key discussion points.`,
  tips: `## Preparation Tips\n\n✅ Practice aptitude on previous papers\n✅ Know your resume projects in depth\n✅ Revise CS fundamentals (DBMS, OS, OOP)\n✅ Practice 50-100 easy/medium LeetCode problems`,
  faqs: [{ q: 'Any tips for this company?', a: 'Research the company culture, prepare behavioral questions, and focus on core CS fundamentals.' }],
}

const TABS = [
  { key: 'process',    label: '🔄 Process',    icon: RiMapLine },
  { key: 'coding',     label: '💻 Coding',     icon: RiCodeSSlashLine },
  { key: 'aptitude',   label: '📊 Aptitude',   icon: RiFileTextLine },
  { key: 'experience', label: '💬 Experience', icon: RiUserVoiceLine },
  { key: 'tips',       label: '✅ Tips',       icon: RiCheckLine },
  { key: 'faqs',       label: '❓ FAQs',       icon: RiQuestionLine },
]

function CompanyDetail({ company, onBack }) {
  const toast = useToast()
  const [tab, setTab] = useState('process')
  const [generatingPlan, setGeneratingPlan] = useState(false)
  const [aiPlan, setAiPlan] = useState(null)
  const data = getCompanyData(company.slug)

  const generatePrepPlan = async () => {
    setGeneratingPlan(true)
    setAiPlan(null)
    try {
      const res = await api.post('/ai/chat', {
        messages: [{ role: 'user', content: `Generate a detailed 30-day preparation plan for ${company.name} placement. Include daily tasks, key topics, and resources.` }],
        page_context: { page: 'companies', company: company.name }
      })
      setAiPlan(res.data.message)
      toast.success('Plan generated!', `30-day prep plan for ${company.name}`)
    } catch { toast.error('Failed to generate plan') }
    finally { setGeneratingPlan(false) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="back-btn"><RiArrowLeftLine /> Back</button>
        <Button onClick={generatePrepPlan} loading={generatingPlan} leftIcon={<RiRobotLine />} variant="outline" size="sm">
          AI Prep Me
        </Button>
      </div>

      <div className="flex items-center gap-7 mb-6">
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${company.color} flex items-center justify-center text-4xl shadow-lg`}>{company.icon}</div>
        <div>
          <h2 className="text-2xl font-bold text-white">{company.name}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-[#4a6080] bg-[#0a1628] px-2 py-0.5 rounded-full">{company.type}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${DIFF_COLORS[company.diff]}`}>{company.diff}</span>
            <span className="text-xs text-[#4a6080]">{company.questions}+ questions</span>
          </div>
        </div>
      </div>

      {/* AI Plan */}
      <AnimatePresence>
        {aiPlan && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5 mb-5 border border-blue-500/20">
            <div className="flex items-center gap-2 mb-3">
              <RiRobotLine className="text-blue-400" />
              <p className="text-sm font-semibold text-white">AI-Generated Prep Plan</p>
            </div>
            <pre className="whitespace-pre-wrap text-sm text-[#94b4d4] leading-relaxed font-sans">{aiPlan}</pre>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-all border
              ${tab === t.key ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'glass border-blue-500/[0.15] text-[#5a7a9a] hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          {tab !== 'faqs' ? (
            <div className="glass rounded-2xl p-6 max-w-3xl">
              <pre className="whitespace-pre-wrap text-sm text-[#94b4d4] leading-relaxed font-sans">{data[tab]}</pre>
            </div>
          ) : (
            <div className="space-y-3 max-w-2xl">
              {(data.faqs || []).map((faq, i) => (
                <div key={i} className="glass rounded-2xl p-8">
                  <p className="text-sm font-semibold text-white mb-2">Q: {faq.q}</p>
                  <p className="text-sm text-[#5a7a9a] leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default function CompaniesPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('All')
  const [selectedCompany, setSelectedCompany] = useState(null)

  useEffect(() => {
    if (slug) {
      const found = COMPANIES.find(c => c.slug === slug)
      if (found) setSelectedCompany(found)
    }
  }, [slug])

  const handleSelect = (c) => { setSelectedCompany(c); navigate(`/companies/${c.slug}`) }
  const handleBack = () => { setSelectedCompany(null); navigate('/companies') }

  const TYPES = ['All', 'Product', 'Service', 'Mass Recruiter']
  const filtered = COMPANIES.filter(c => filter === 'All' || c.type === filter)

  if (selectedCompany) return <CompanyDetail company={selectedCompany} onBack={handleBack} />

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-14">
        <h1 className="page-title">Company Hub</h1>
        <p className="text-[#5a7a9a] text-sm">Hiring process, coding patterns, aptitude, and interview experiences</p>
      </motion.div>

      <div className="flex gap-2 mb-5">
        {TYPES.map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`px-4 py-2.5 rounded-full text-xs border transition-all ${filter === t ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'border-blue-500/[0.15] text-[#5a7a9a] hover:border-white/[0.16]'}`}>{t}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((c, i) => (
          <motion.div key={c.slug} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            onClick={() => handleSelect(c)}
            className="glass rounded-2xl p-5 cursor-pointer hover:border-blue-500/30 hover:bg-[#091525] transition-all group hover-lift">
            <div className="flex items-start justify-between mb-6">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${c.color} flex items-center justify-center text-2xl shadow-lg`}>{c.icon}</div>
              <div className="flex flex-col items-end gap-1">
                <span className={`text-xs px-2 py-0.5 rounded-full ${DIFF_COLORS[c.diff]}`}>{c.diff}</span>
                <span className="text-xs text-[#3a5070]">{c.type}</span>
              </div>
            </div>
            <h3 className="font-semibold text-white mb-1 group-hover:text-blue-300 transition-colors">{c.name}</h3>
            <p className="text-xs text-[#4a6080] mb-3">{c.questions}+ questions · 6 prep guides</p>
            <div className="flex items-center justify-between text-xs text-[#3a5070]">
              <div className="flex gap-2">
                <span>💻 Coding</span><span>📊 Aptitude</span><span>🎤 Interview</span>
              </div>
              <RiArrowRightSLine className="text-[#3a5070] group-hover:text-blue-400 transition-colors" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
