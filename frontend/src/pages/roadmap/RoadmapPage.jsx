import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiMapLine, RiRobotLine, RiLoader4Line, RiCheckLine,
  RiCalendarLine, RiTargetLine, RiBookOpenLine, RiCodeSSlashLine,
  RiArrowRightLine, RiRefreshLine, RiSaveLine, RiTimeLine,
} from 'react-icons/ri'
import api from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import { downloadText } from '../../utils/download'

const COMPANIES = ['Google', 'Amazon', 'Microsoft', 'Meta', 'TCS', 'Infosys', 'Accenture', 'Wipro', 'Capgemini', 'Cognizant', 'Startup']
const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced']
const WEAK_AREAS = ['Arrays & Strings', 'Dynamic Programming', 'Trees & Graphs', 'System Design', 'DBMS', 'Operating Systems', 'Computer Networks', 'OOP Concepts', 'Probability', 'Logical Reasoning']
const TIMELINES = ['1 month', '2 months', '3 months', '6 months']

export default function RoadmapPage() {
  const toast = useToast()
  const [form, setForm] = useState({ dream_company: 'Google', skill_level: 'Intermediate', weak_areas: [], hours: 3, timeline: '3 months' })
  const [roadmap, setRoadmap] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savedAt, setSavedAt] = useState(null)

  useEffect(() => { fetchSaved() }, [])

  const fetchSaved = async () => {
    try {
      const res = await api.get('/ai/roadmap')
      if (res.data.roadmap) { setRoadmap(res.data.roadmap); setSavedAt(res.data.created_at) }
    } catch {} finally { setLoading(false) }
  }

  const generate = async () => {
    if (!form.dream_company) { toast.warning('Select a dream company'); return }
    setGenerating(true)
    try {
      const res = await api.post('/ai/roadmap', { dream_company: form.dream_company, skill_level: form.skill_level, weak_areas: form.weak_areas, hours: form.hours, timeline: form.timeline })
      setRoadmap(res.data.roadmap)
      setSavedAt(new Date().toISOString())
      toast.success('Roadmap generated!', `Personalized for ${form.dream_company}`)
    } catch { toast.error('Generation failed', 'Please try again.') }
    finally { setGenerating(false) }
  }

  const handleDownloadRoadmap = () => {
    const lines = [
      'CAREERFORGE AI — PERSONALIZED ROADMAP',
      `Company: ${form.dream_company} | Level: ${form.skill_level} | Timeline: ${form.timeline}`,
      `Generated: ${new Date().toLocaleDateString()}`,
      '',
      ...(roadmap?.daily_plan?.length ? ['DAILY PLAN', ...roadmap.daily_plan.map((task, idx) => `${idx + 1}. ${task}`), ''] : []),
      ...(roadmap?.weekly_goals?.length ? ['WEEKLY GOALS', ...roadmap.weekly_goals.map(goal => `• ${goal}`), ''] : []),
      ...(roadmap?.monthly_milestones?.length ? ['MONTHLY MILESTONES', ...roadmap.monthly_milestones.map((ms, idx) => `${idx + 1}. ${ms}`), ''] : []),
      ...(roadmap?.recommended_topics?.length ? ['RECOMMENDED TOPICS', roadmap.recommended_topics.join(', ')] : []),
    ].join('\n')
    downloadText(lines, `roadmap-${form.dream_company.toLowerCase()}.txt`)
  }

  if (loading) return <div className="flex items-center justify-center h-80"><RiLoader4Line className="animate-spin text-blue-400 text-3xl" /></div>

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-14">
        <h1 className="page-title">Personalized Roadmap</h1>
        <p className="text-[#5a7a9a] text-sm">AI generates a custom study plan based on your goals and timeline</p>
      </motion.div>

      {/* ── WIDE SPLIT LAYOUT ─────────────────────────────────── */}
      <div className="roadmap-split" style={{ display:'grid', gridTemplateColumns:'480px 1fr', gap:36, alignItems:'start' }}>

        {/* ── LEFT PANEL: Configuration Form ── */}
        <div>
          <div className="glass rounded-2xl" style={{ padding:36, position:'sticky', top:24 }}>
            <h3 style={{ fontSize:16, fontWeight:800, color:'#f0f6ff', marginBottom:24, display:'flex', alignItems:'center', gap:8 }}>
              <RiTargetLine style={{ color:'#3b82f6' }}/> Configure Your Plan
            </h3>

            {/* Dream Company */}
            <div style={{ marginBottom:24 }}>
              <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#4a6080', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:10 }}>Dream Company</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                {COMPANIES.map(c => (
                  <button key={c} onClick={() => setForm(f => ({ ...f, dream_company: c }))}
                    style={{
                      padding:'6px 14px', borderRadius:99, fontSize:12, fontWeight:600, cursor:'pointer', border:'1px solid',
                      borderColor: form.dream_company===c ? 'rgba(59,130,246,0.55)' : 'rgba(59,130,246,0.16)',
                      background: form.dream_company===c ? 'rgba(29,78,216,0.22)' : 'transparent',
                      color: form.dream_company===c ? '#93c5fd' : '#4a6080',
                      transition:'all 0.15s ease',
                    }}>{c}</button>
                ))}
              </div>
            </div>

            {/* Skill Level */}
            <div style={{ marginBottom:24 }}>
              <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#4a6080', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:10 }}>Current Skill Level</label>
              <div style={{ display:'flex', gap:10 }}>
                {SKILL_LEVELS.map(s => (
                  <button key={s} onClick={() => setForm(f => ({ ...f, skill_level: s }))}
                    style={{
                      flex:1, padding:'10px', borderRadius:10, fontSize:13, fontWeight:600, cursor:'pointer', border:'1px solid',
                      borderColor: form.skill_level===s ? 'rgba(59,130,246,0.55)' : 'rgba(59,130,246,0.16)',
                      background: form.skill_level===s ? 'rgba(29,78,216,0.22)' : 'rgba(10,22,40,0.5)',
                      color: form.skill_level===s ? '#93c5fd' : '#5a7a9a',
                      transition:'all 0.15s ease',
                    }}>{s}</button>
                ))}
              </div>
            </div>

            {/* Weak Areas */}
            <div style={{ marginBottom:24 }}>
              <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#4a6080', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:10 }}>Weak Areas</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                {WEAK_AREAS.map(a => (
                  <button key={a} onClick={() => toggleWeak(a)}
                    style={{
                      padding:'5px 12px', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer', border:'1px solid',
                      borderColor: form.weak_areas.includes(a) ? 'rgba(249,115,22,0.45)' : 'rgba(59,130,246,0.15)',
                      background: form.weak_areas.includes(a) ? 'rgba(249,115,22,0.12)' : 'transparent',
                      color: form.weak_areas.includes(a) ? '#fb923c' : '#4a6080',
                      transition:'all 0.15s ease',
                    }}>{a}</button>
                ))}
              </div>
            </div>

            {/* Hours + Timeline row */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:28 }}>
              <div>
                <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#4a6080', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8 }}>Hours/Day</label>
                <input type="number" min={1} max={12} value={form.hours}
                  onChange={e => setForm(f => ({ ...f, hours: +e.target.value }))}
                  style={{ width:'100%', height:44, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(59,130,246,0.18)', borderRadius:10, padding:'0 14px', fontSize:14, fontFamily:'inherit', color:'#f0f6ff', outline:'none' }} />
              </div>
              <div>
                <label style={{ display:'block', fontSize:11, fontWeight:700, color:'#4a6080', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8 }}>Timeline</label>
                <select value={form.timeline} onChange={e => setForm(f => ({ ...f, timeline: e.target.value }))}
                  style={{ width:'100%', height:44, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(59,130,246,0.18)', borderRadius:10, padding:'0 14px', fontSize:14, fontFamily:'inherit', color:'#f0f6ff', outline:'none' }}>
                  {TIMELINES.map(t => <option key={t} value={t} style={{ background:'#0a1628' }}>{t}</option>)}
                </select>
              </div>
            </div>

            <Button onClick={generate} loading={generating} fullWidth leftIcon={<RiRobotLine />} size="lg">
              {generating ? 'Building your roadmap...' : 'Generate My Roadmap'}
            </Button>

            {savedAt && (
              <p style={{ textAlign:'center', marginTop:14, fontSize:12, color:'#3a5070', display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
                <RiSaveLine/> Saved {new Date(savedAt).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>

        {/* ── RIGHT PANEL: Roadmap Output ── */}
        <div>
          {!roadmap && !generating ? (
            <div className="glass rounded-xl flex flex-col items-center justify-center h-80 text-center p-8">
              <div className="text-5xl mb-4">🗺️</div>
              <h3 className="text-white font-semibold mb-2">No roadmap yet</h3>
              <p className="text-[#4a6080] text-sm">Fill in the form and click Generate to get your personalized AI study plan</p>
            </div>
          ) : generating ? (
            <div className="glass rounded-xl flex flex-col items-center justify-center h-80 text-center p-8">
              <RiLoader4Line className="animate-spin text-blue-400 text-4xl mb-4" />
              <p className="text-white font-medium mb-1">AI is building your roadmap...</p>
              <p className="text-[#4a6080] text-sm">Analyzing {form.dream_company} hiring patterns</p>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
              {/* Daily Plan */}
              {roadmap?.daily_plan?.length > 0 && (
                <div className="glass rounded-2xl p-8">
                  <h3 className="section-title mb-6"><RiCalendarLine className="text-blue-400" /> Daily Study Plan</h3>
                  <div className="space-y-4">
                    {roadmap.daily_plan.map((task, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                        className="flex items-start gap-8 p-3 bg-[#081322] rounded-lg border border-blue-500/[0.09]">
                        <div className="w-6 h-6 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{i + 1}</div>
                        <p className="text-sm text-[#94b4d4]">{task}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Weekly Goals */}
              {roadmap?.weekly_goals?.length > 0 && (
                <div className="glass rounded-2xl p-8">
                  <h3 className="section-title mb-6"><RiTargetLine className="score-high" /> Weekly Goals</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
                    {roadmap.weekly_goals.map((goal, i) => (
                      <div key={i} className="flex items-start gap-8 p-3 bg-emerald-500/[0.05] rounded-lg border border-emerald-500/20">
                        <RiCheckLine className="score-high shrink-0 mt-0.5" />
                        <p className="text-sm text-[#94b4d4]">{goal}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Monthly Milestones */}
              {roadmap?.monthly_milestones?.length > 0 && (
                <div className="glass rounded-2xl p-8">
                  <h3 className="section-title mb-6"><RiTimeLine className="text-violet-400" /> Monthly Milestones</h3>
                  <div className="relative pl-6">
                    <div className="absolute left-2 top-0 bottom-0 w-px bg-purple-500/20" />
                    {roadmap.monthly_milestones.map((m, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                        className="relative mb-4 last:mb-0">
                        <div className="absolute -left-4 top-1 w-3 h-3 rounded-full bg-purple-500/40 border border-purple-500/60" />
                        <p className="text-sm text-[#94b4d4]">{m}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Topics */}
              {roadmap?.recommended_topics?.length > 0 && (
                <div className="glass rounded-2xl p-8">
                  <h3 className="section-title mb-6"><RiBookOpenLine className="text-cyan-400" /> Recommended Topics</h3>
                  <div className="flex flex-wrap gap-2">
                    {roadmap.recommended_topics.map((t, i) => (
                      <span key={i} className="px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-medium">{t}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4 flex-wrap">
                <Button onClick={generate} variant="secondary" size="sm" leftIcon={<RiRefreshLine />}>Regenerate</Button>
                <Button onClick={handleDownloadRoadmap} size="sm" leftIcon={<RiSaveLine />}>Download Plan</Button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
      {/* Responsive: stack on tablet */}
      <style>{`@media(max-width:1100px){.roadmap-split{grid-template-columns:1fr!important}}`}</style>
    </div>
  )
}
