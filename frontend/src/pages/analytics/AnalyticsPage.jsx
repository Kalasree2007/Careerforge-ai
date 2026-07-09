import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { RiLineChartLine, RiRobotLine, RiLoader4Line, RiFireLine, RiCodeSSlashLine, RiTimeLine, RiTrophyLine } from 'react-icons/ri'
import api from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'

const CHART_COLORS = ['#3b82f6', '#0ea5e9', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6']

/* ─── Stat Counter Card ─── */
function StatCard({ icon: Icon, label, value, unit, color, delay }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="glass rounded-2xl p-5 flex items-center gap-8">
      <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center text-2xl shrink-0`}>{Icon}</div>
      <div>
        <p className="text-[#4a6080] text-xs mb-0.5">{label}</p>
        <div className="flex items-end gap-1">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 0.3 }}
            className="text-2xl font-bold text-white">{value}</motion.span>
          {unit && <span className="text-[#4a6080] text-xs mb-0.5">{unit}</span>}
        </div>
      </div>
    </motion.div>
  )
}

/* ─── Activity Heatmap ─── */
function ActivityHeatmap({ data }) {
  if (!data?.length) return null
  const weeks = []
  for (let i = 0; i < data.length; i += 7) weeks.push(data.slice(i, i + 7))
  const getColor = (count) => {
    if (!count) return 'bg-[#0a1628]'
    if (count >= 3) return 'bg-blue-600'
    if (count >= 2) return 'bg-blue-600/60'
    return 'bg-blue-600/30'
  }
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return (
    <div className="glass rounded-2xl p-8">
      <h3 className="section-title mb-6"><RiFireLine className="text-orange-400" /> Activity Heatmap (90 days)</h3>
      <div className="overflow-x-auto">
        <div className="flex gap-1 min-w-max">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((day, di) => (
                <div key={di} title={`${day.date}: ${day.count} activities`}
                  className={`w-3 h-3 rounded-sm ${getColor(day.count)} transition-colors cursor-pointer hover:ring-1 hover:ring-blue-400/50`} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-3 text-[10px] text-[#3a5070]">
        <span>Less</span>
        {['bg-[#0a1628]','bg-blue-600/30','bg-blue-600/60','bg-blue-600'].map((c,i)=>(
          <div key={i} className={`w-3 h-3 rounded-sm ${c}`}/>
        ))}
        <span>More</span>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#071022] border border-blue-500/[0.14] rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-[#5a7a9a] mb-1">{label}</p>
      {payload.map((p,i) => <p key={i} style={{color:p.color}} className="font-medium">{p.name}: {p.value}</p>)}
    </div>
  )
}

export default function AnalyticsPage() {
  const toast = useToast()
  const [data, setData] = useState(null)
  const [heatmap, setHeatmap] = useState([])
  const [loading, setLoading] = useState(true)
  const [aiAnalysis, setAiAnalysis] = useState(null)
  const [loadingAI, setLoadingAI] = useState(false)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    try {
      const [aRes, hRes] = await Promise.all([api.get('/analytics'), api.get('/analytics/heatmap')])
      setData(aRes.data)
      setHeatmap(hRes.data)
    } catch {
      setData(getMockData())
      setHeatmap(getMockHeatmap())
    } finally { setLoading(false) }
  }

  const runAIAnalysis = async () => {
    setLoadingAI(true)
    try {
      const res = await api.post('/ai/progress-analysis')
      setAiAnalysis(res.data.analysis)
    } catch { toast.error('AI analysis failed') }
    finally { setLoadingAI(false) }
  }

  if (loading) return <div className="flex items-center justify-center h-80"><RiLoader4Line className="animate-spin text-blue-400 text-4xl"/></div>

  const pieData = data?.radar?.map(r => ({ name: r.subject, value: Math.round(r.score) })) || []

  return (
    <div className="space-y-16">
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
        <h1 className="page-title">Progress Analytics</h1>
        <p className="text-[#5a7a9a] text-sm">Visual breakdown of your placement preparation journey</p>
      </motion.div>

      {/* Stat counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard icon="💻" label="Problems Solved"  value={data?.stat_counters?.solved_problems || 0} color="bg-blue-600/15" delay={0} />
        <StatCard icon="🎯" label="Quiz Accuracy"    value={data?.stat_counters?.accuracy || 0} unit="%" color="bg-purple-500/15" delay={0.06} />
        <StatCard icon="⏱️"  label="Study Hours"     value={data?.stat_counters?.study_hours || 0} unit="hrs" color="bg-cyan-500/15" delay={0.12} />
        <StatCard icon="🔥" label="Current Streak"   value={data?.stat_counters?.streak || 0} unit="days" color="bg-orange-500/15" delay={0.18} />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        {/* Weekly line chart */}
        <div className="glass rounded-2xl p-8">
          <h3 className="section-title mb-6">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data?.weekly_progress || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{fill:'#475569', fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:'#475569', fontSize:11}} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Line type="monotone" dataKey="problems" stroke="#6366f1" strokeWidth={2} dot={{fill:'#6366f1',r:3}} name="Problems"/>
              <Line type="monotone" dataKey="quizzes"  stroke="#06b6d4" strokeWidth={2} dot={{fill:'#06b6d4',r:3}} name="Quizzes"/>
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Radar chart */}
        <div className="glass rounded-2xl p-8">
          <h3 className="section-title mb-6">Skill Radar</h3>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={data?.radar || []}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="subject" tick={{fill:'#94a3b8', fontSize:10}}/>
              <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2}/>
              <Tooltip content={<CustomTooltip/>}/>
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        {/* Subject bar chart */}
        <div className="glass rounded-2xl p-8">
          <h3 className="section-title mb-6">Subject Performance</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data?.subject_performances || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false}/>
              <XAxis type="number" domain={[0,100]} tick={{fill:'#475569',fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis type="category" dataKey="subject" tick={{fill:'#94a3b8',fontSize:11}} axisLine={false} tickLine={false} width={80}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Bar dataKey="score" radius={[0,4,4,0]} name="Score">
                {(data?.subject_performances||[]).map((_,i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="glass rounded-2xl p-8">
          <h3 className="section-title mb-6">Score Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {pieData.map((_,i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]}/>)}
              </Pie>
              <Tooltip content={<CustomTooltip/>}/>
              <Legend iconSize={8} wrapperStyle={{fontSize:'11px', color:'#94a3b8'}}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Heatmap */}
      <ActivityHeatmap data={heatmap}/>

      {/* Placement Readiness */}
      <div className="glass rounded-2xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2"><RiTrophyLine className="text-yellow-400"/> Overall Placement Readiness</h3>
          <span className="text-2xl font-bold text-white">{data?.overall_placement_readiness || 0}%</span>
        </div>
        <div className="h-3 bg-[#0b1a30] rounded-full overflow-hidden">
          <motion.div initial={{width:0}} animate={{width:`${data?.overall_placement_readiness||0}%`}}
            transition={{duration:1.2, ease:'easeOut'}}
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 rounded-full"/>
        </div>
      </div>

      {/* AI Analysis */}
      <div className="glass rounded-2xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2"><RiRobotLine className="text-blue-400"/> AI Progress Analyst</h3>
          <Button onClick={runAIAnalysis} loading={loadingAI} size="sm" leftIcon={<RiRobotLine/>}>Analyze My Progress</Button>
        </div>
        {loadingAI ? (
          <div className="flex items-center gap-8 text-[#5a7a9a] py-4"><RiLoader4Line className="animate-spin text-blue-400 text-xl"/><span className="text-sm">AI analyzing your learning patterns...</span></div>
        ) : aiAnalysis ? (
          <motion.div initial={{opacity:0}} animate={{opacity:1}}>
            <pre className="whitespace-pre-wrap text-sm text-[#94b4d4] leading-relaxed font-sans">{aiAnalysis}</pre>
          </motion.div>
        ) : (
          <p className="text-[#3a5070] text-sm py-4">Click "Analyze My Progress" to get AI-powered insights on your weak subjects, study patterns, and recommendations.</p>
        )}
      </div>
    </div>
  )
}

function getMockData() {
  return {
    stat_counters: { solved_problems: 12, accuracy: 74, study_hours: 18.5, streak: 5 },
    radar: [
      {subject:'Coding',score:65,fullMark:100},{subject:'Aptitude',score:72,fullMark:100},
      {subject:'Technical',score:58,fullMark:100},{subject:'Resume',score:80,fullMark:100},
      {subject:'Interview',score:55,fullMark:100},{subject:'Consistency',score:60,fullMark:100},
    ],
    weekly_progress: [
      {day:'Mon',problems:2,quizzes:1},{day:'Tue',problems:3,quizzes:2},{day:'Wed',problems:1,quizzes:3},
      {day:'Thu',problems:0,quizzes:1},{day:'Fri',problems:4,quizzes:2},{day:'Sat',problems:2,quizzes:0},{day:'Sun',problems:1,quizzes:1},
    ],
    subject_performances: [
      {subject:'DBMS',score:85},{subject:'OS',score:68},{subject:'Networks',score:72},{subject:'OOP',score:88},{subject:'System Design',score:55},
    ],
    overall_placement_readiness: 66,
  }
}

function getMockHeatmap() {
  const today = new Date()
  return Array.from({length:90}, (_,i) => {
    const d = new Date(today); d.setDate(d.getDate() - (89 - i))
    return { date: d.toISOString().slice(0,10), count: Math.random() > 0.55 ? Math.floor(Math.random()*4)+1 : 0 }
  })
}
