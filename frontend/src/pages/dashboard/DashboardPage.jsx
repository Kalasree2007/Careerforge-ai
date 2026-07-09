import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  RiCodeSSlashLine, RiCalculatorLine, RiBookOpenLine, RiFileTextLine,
  RiUserVoiceLine, RiFireLine, RiTrophyLine, RiRobotLine, RiLoader4Line,
  RiArrowRightLine, RiCheckLine, RiMapLine, RiBuildingLine,
  RiLineChartLine, RiFlashlightLine, RiCalendarLine, RiArrowUpLine, RiTimeLine,
} from 'react-icons/ri'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

/* spacing scale */
const S = { s12:'12px', s16:'16px', s20:'20px', s24:'24px', s32:'32px', s40:'40px', s48:'48px', s56:'56px', s64:'64px' }

const CARD = {
  background: 'linear-gradient(135deg, rgba(10,22,40,0.92) 0%, rgba(6,14,28,0.96) 100%)',
  border: '1px solid rgba(59,130,246,0.14)',
  borderRadius: 16,
  boxShadow: '0 4px 28px rgba(0,0,0,0.35), inset 0 1px 0 rgba(147,197,253,0.03)',
}

function SectionHeader({ emoji, title, subtitle, action }) {
  return (
    <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:S.s24 }}>
      <div>
        <h2 style={{ fontSize:20, fontWeight:800, color:'#f0f6ff', letterSpacing:'-0.02em', marginBottom:4 }}>
          {emoji && <span style={{ marginRight:8 }}>{emoji}</span>}{title}
        </h2>
        {subtitle && <p style={{ fontSize:13, color:'#4a6080' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

function Counter({ to, duration=1200 }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const tick = () => {
      const p = Math.min((Date.now()-start)/duration, 1)
      setVal(Math.round(to*p))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [to])
  return <>{val}</>
}

/* ── SECTION 2: Score Card ── */
function ScoreCard({ label, score, icon, color, bar, delay }) {
  return (
    <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay}}
      style={{
        ...CARD,
        padding: '28px 24px',
        minHeight: 180,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        border: `1px solid ${color}33`,
        boxShadow: `0 4px 28px rgba(0,0,0,0.35), 0 0 40px ${color}18`,
        cursor: 'pointer',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
      whileHover={{ y:-3, boxShadow:`0 12px 40px rgba(0,0,0,0.45), 0 0 48px ${color}25` }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <span style={{ fontSize:28 }}>{icon}</span>
        <span style={{ fontSize:11, fontWeight:700, color, letterSpacing:'0.05em', textTransform:'uppercase' }}>{label}</span>
      </div>
      <div>
        <div style={{ fontSize:44, fontWeight:900, color:'#f0f6ff', letterSpacing:'-0.04em', lineHeight:1, marginBottom:12 }}>
          <Counter to={score}/>%
        </div>
        <div style={{ height:5, background:'rgba(255,255,255,0.06)', borderRadius:99, overflow:'hidden' }}>
          <motion.div initial={{width:0}} animate={{width:`${score}%`}}
            transition={{delay:delay+0.3, duration:1, ease:'easeOut'}}
            style={{ height:'100%', borderRadius:99, background:`linear-gradient(90deg,${color},${bar})`, boxShadow:`0 0 10px ${color}80` }}/>
        </div>
      </div>
    </motion.div>
  )
}

/* ── SECTION 3: AI Mentor ── */
function AIMentorCard({ user }) {
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const MSGS = [
    "Every expert was once a beginner. Show up today! 🚀",
    "Consistency beats intensity. One problem a day changes everything. 💪",
    "You're closer to your dream company than you were yesterday. ⚡",
    "Hard work compounds. Stay focused, stay consistent. 🎯",
    "The best time to start was yesterday. The next best time is now. 🌟",
  ]
  const msg = MSGS[new Date().getDate() % MSGS.length]
  const scores = [user?.coding_score||0,user?.aptitude_score||0,user?.technical_score||0,user?.resume_score||0,user?.interview_score||0]
  const overall = Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)
  const subjects = ['Coding','Aptitude','Technical','Resume','Interview']
  const weakAreas = subjects.map((s,i)=>({s,v:scores[i]})).sort((a,b)=>a.v-b.v).slice(0,2).map(x=>x.s)

  const actions = [
    {icon:'💻',label:'Practice Coding',to:'/coding'},
    {icon:'🎤',label:'Mock Interview',to:'/interview'},
    {icon:'🗺️',label:'My Roadmap',to:'/roadmap'},
    {icon:'📊',label:'Analytics',to:'/analytics'},
  ]

  return (
    <div style={{...CARD, padding:40, minHeight:400, border:'1px solid rgba(59,130,246,0.2)', boxShadow:'0 8px 48px rgba(0,0,0,0.4), 0 0 80px rgba(29,78,216,0.08)'}}>
      <div style={{display:'flex', alignItems:'flex-start', gap:20, marginBottom:32}}>
        <div style={{width:52,height:52,borderRadius:16,background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,boxShadow:'0 0 24px rgba(37,99,235,0.5)'}}>
          <RiRobotLine style={{color:'white',fontSize:24}}/>
        </div>
        <div style={{flex:1}}>
          <p style={{fontSize:11,fontWeight:700,color:'#3b82f6',letterSpacing:'0.06em',textTransform:'uppercase',marginBottom:4}}>AI Placement Mentor</p>
          <h3 style={{fontSize:22,fontWeight:800,color:'#f0f6ff',letterSpacing:'-0.02em',marginBottom:6}}>{greeting}, {user?.name?.split(' ')[0] || 'Student'}! 👋</h3>
          <p style={{fontSize:14,color:'#5a7a9a',lineHeight:1.65}}>{msg}</p>
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,marginBottom:28}}>
        {[
          {label:'Readiness',val:`${overall}%`,color:'#93c5fd'},
          {label:'Day Streak',val:user?.streak||0,color:'#f97316'},
          {label:'Total XP',val:user?.xp||0,color:'#60a5fa'},
        ].map(s=>(
          <div key={s.label} style={{background:'rgba(10,22,40,0.8)',border:'1px solid rgba(59,130,246,0.12)',borderRadius:12,padding:'16px',textAlign:'center'}}>
            <p style={{fontSize:28,fontWeight:900,color:s.color,letterSpacing:'-0.02em',lineHeight:1}}>{s.val}</p>
            <p style={{fontSize:11,color:'#4a6080',marginTop:4,fontWeight:500}}>{s.label}</p>
          </div>
        ))}
      </div>

      {weakAreas.length > 0 && (
        <div style={{background:'rgba(239,68,68,0.06)',border:'1px solid rgba(239,68,68,0.15)',borderRadius:12,padding:'14px 16px',marginBottom:24}}>
          <p style={{fontSize:12,fontWeight:700,color:'#f87171',marginBottom:4}}>⚠️ Focus Areas Today</p>
          <p style={{fontSize:13,color:'#94b4d4'}}>{weakAreas.join(' and ')} need more practice — tackle them first today.</p>
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10}}>
        {actions.map(a=>(
          <Link key={a.to} to={a.to} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8,padding:'16px 8px',background:'rgba(29,78,216,0.08)',border:'1px solid rgba(59,130,246,0.15)',borderRadius:12,textDecoration:'none',transition:'all 0.15s ease'}}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(29,78,216,0.18)';e.currentTarget.style.borderColor='rgba(59,130,246,0.35)'}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(29,78,216,0.08)';e.currentTarget.style.borderColor='rgba(59,130,246,0.15)'}}>
            <span style={{fontSize:22}}>{a.icon}</span>
            <span style={{fontSize:11,fontWeight:600,color:'#94b4d4',textAlign:'center'}}>{a.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

/* ── SECTION 4: Daily Challenge Card ── */
function DailyChallengeCard({ challenge }) {
  const meta = {
    coding:    { icon:'💻', color:'#3b82f6', bar:'#0ea5e9', label:'Coding',   desc:'Solve a DSA problem' },
    aptitude:  { icon:'📊', color:'#8b5cf6', bar:'#7c3aed', label:'Aptitude', desc:'Answer MCQs in 90s' },
    technical: { icon:'🃏', color:'#06b6d4', bar:'#0891b2', label:'Technical','desc':'Review flashcards' },
  }[challenge.type] || { icon:'⚡', color:'#3b82f6', bar:'#0ea5e9', label:'Challenge', desc:'' }

  return (
    <Link to="/daily" style={{textDecoration:'none'}}>
      <motion.div whileHover={{y:-4,boxShadow:`0 16px 48px rgba(0,0,0,0.5), 0 0 40px ${meta.color}20`}}
        style={{
          ...CARD, padding:28, minHeight:220,
          display:'flex', flexDirection:'column', justifyContent:'space-between',
          border:`1px solid ${meta.color}30`,
          boxShadow:`0 4px 24px rgba(0,0,0,0.35), 0 0 32px ${meta.color}12`,
          cursor:'pointer', transition:'all 0.2s ease',
        }}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
          <span style={{fontSize:36}}>{meta.icon}</span>
          {challenge.done
            ? <span style={{fontSize:11,fontWeight:700,color:'#34d399',background:'rgba(16,185,129,0.1)',border:'1px solid rgba(16,185,129,0.25)',padding:'3px 8px',borderRadius:99}}>DONE</span>
            : <span style={{fontSize:11,fontWeight:700,color:meta.color,background:`${meta.color}15`,border:`1px solid ${meta.color}30`,padding:'3px 8px',borderRadius:99}}>+{challenge.points} XP</span>
          }
        </div>
        <div>
          <p style={{fontSize:16,fontWeight:800,color:'#f0f6ff',marginBottom:4}}>{meta.label} Challenge</p>
          <p style={{fontSize:13,color:'#4a6080',marginBottom:16}}>{meta.desc}</p>
          <div style={{display:'flex',alignItems:'center',gap:8,color:meta.color,fontSize:13,fontWeight:600}}>
            <span>{challenge.done ? '✓ Completed today' : 'Start challenge'}</span>
            <RiArrowRightLine style={{fontSize:14}}/>
          </div>
        </div>
      </motion.div>
    </Link>
  )
}

/* ── SECTION 5: Quick Access Card ── */
function QuickAccessCard({ icon, label, to, desc, color }) {
  return (
    <Link to={to} style={{textDecoration:'none'}}>
      <motion.div whileHover={{y:-4,boxShadow:'0 16px 40px rgba(0,0,0,0.45)'}}
        style={{
          ...CARD, padding:28, minHeight:180,
          display:'flex', flexDirection:'column', justifyContent:'space-between',
          cursor:'pointer', transition:'all 0.2s ease',
        }}>
        <div style={{width:48,height:48,borderRadius:14,background:`${color}18`,border:`1px solid ${color}30`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,marginBottom:16}}>
          {icon}
        </div>
        <div>
          <p style={{fontSize:15,fontWeight:700,color:'#f0f6ff',marginBottom:4}}>{label}</p>
          <p style={{fontSize:12,color:'#4a6080'}}>{desc}</p>
        </div>
      </motion.div>
    </Link>
  )
}

/* ── SECTION 7: Leaderboard row ── */
function LeaderRow({ user: u, rank, isMe }) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:16,padding:'14px 0',borderBottom:'1px solid rgba(59,130,246,0.07)',background:isMe?'rgba(29,78,216,0.06)':undefined}}>
      <span style={{width:28,textAlign:'center',fontWeight:700,color: rank===1?'#fbbf24':rank===2?'#94a3b8':rank===3?'#f97316':'#4a6080',fontSize:14}}>
        {rank===1?'🥇':rank===2?'🥈':rank===3?'🥉':`#${rank}`}
      </span>
      <div style={{width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:700,fontSize:13,flexShrink:0}}>
        {u.name?.[0]}
      </div>
      <div style={{flex:1,minWidth:0}}>
        <p style={{fontSize:13,fontWeight:600,color:isMe?'#93c5fd':'#f0f6ff',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
          {u.name} {isMe && '(You)'}
        </p>
        <p style={{fontSize:11,color:'#4a6080',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{u.college}</p>
      </div>
      <span style={{fontSize:13,fontWeight:700,color:'#60a5fa',flexShrink:0}}>{u.xp?.toLocaleString()} XP</span>
    </div>
  )
}

const ChartTooltip = ({active,payload,label}) => {
  if (!active||!payload?.length) return null
  return (
    <div style={{background:'rgba(5,14,32,0.97)',border:'1px solid rgba(59,130,246,0.2)',borderRadius:10,padding:'10px 14px',fontSize:12}}>
      <p style={{color:'#4a6080',marginBottom:4}}>{label}</p>
      {payload.map((p,i)=><p key={i} style={{color:p.color,fontWeight:700}}>{p.name}: {p.value}</p>)}
    </div>
  )
}

/* ── SECTION 8: Today's Targets ── */
function TodaysTargets() {
  const [checked, setChecked] = useState({})
  const targets = [
    {id:'coding',label:'Solve 2 coding problems',icon:'💻',xp:40},
    {id:'aptitude',label:'Complete 5 aptitude questions',icon:'📊',xp:15},
    {id:'technical',label:'Review 3 flashcards',icon:'🃏',xp:10},
    {id:'interview',label:'Practice 1 interview question',icon:'🎤',xp:20},
    {id:'resume',label:'Update one resume section',icon:'📄',xp:15},
  ]
  const done = Object.values(checked).filter(Boolean).length

  return (
    <div style={{...CARD, padding:32}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <h3 style={{fontSize:17,fontWeight:800,color:'#f0f6ff',display:'flex',alignItems:'center',gap:8}}>
          <RiCalendarLine style={{color:'#06b6d4'}}/> Today's Targets
        </h3>
        <span style={{fontSize:12,color:'#4a6080',fontWeight:600}}>{done}/{targets.length} completed</span>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:10}}>
        {targets.map(t => {
          const done = checked[t.id]
          return (
            <button key={t.id} onClick={()=>setChecked(p=>({...p,[t.id]:!p[t.id]}))}
              style={{display:'flex',alignItems:'center',gap:14,padding:'14px 16px',borderRadius:12,border:`1px solid ${done?'rgba(16,185,129,0.25)':'rgba(59,130,246,0.1)'}`,background:done?'rgba(16,185,129,0.06)':'rgba(10,22,40,0.6)',cursor:'pointer',textAlign:'left',transition:'all 0.15s ease',width:'100%'}}>
              <div style={{width:22,height:22,borderRadius:6,border:`1.5px solid ${done?'#10b981':'rgba(59,130,246,0.3)'}`,background:done?'#10b981':'transparent',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                {done && <RiCheckLine style={{color:'white',fontSize:13}}/>}
              </div>
              <span style={{fontSize:18,flexShrink:0}}>{t.icon}</span>
              <span style={{fontSize:14,flex:1,color:done?'#4a6080':'#94b4d4',textDecoration:done?'line-through':'none'}}>{t.label}</span>
              <span style={{fontSize:12,fontWeight:700,color:'#3b82f6',flexShrink:0}}>+{t.xp} XP</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ── SECTION 9: Recent Activity ── */
function RecentActivity({ activities }) {
  const icons = {coding:'💻',aptitude:'📊',technical:'🃏',resume:'📄',interview:'🎤',badge:'🏆',roadmap:'🗺️'}
  return (
    <div style={{...CARD, padding:32}}>
      <h3 style={{fontSize:17,fontWeight:800,color:'#f0f6ff',display:'flex',alignItems:'center',gap:8,marginBottom:24}}>
        <RiTimeLine style={{color:'#8b5cf6'}}/> Recent Activity
      </h3>
      {!activities?.length ? (
        <p style={{color:'#3a5070',fontSize:14,textAlign:'center',padding:'24px 0'}}>No activity yet. Start practicing!</p>
      ) : (
        <div style={{position:'relative',paddingLeft:24}}>
          <div style={{position:'absolute',left:7,top:0,bottom:0,width:1,background:'rgba(59,130,246,0.12)'}}/>
          {activities.slice(0,7).map((a,i)=>(
            <motion.div key={a.id||i} initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{delay:i*0.05}}
              style={{position:'relative',display:'flex',alignItems:'flex-start',gap:14,paddingBottom:20}}>
              <div style={{width:16,height:16,borderRadius:'50%',background:'rgba(37,99,235,0.3)',border:'2px solid rgba(59,130,246,0.5)',flexShrink:0,marginTop:2,position:'absolute',left:-8}}/>
              <div style={{display:'flex',alignItems:'center',gap:10,flex:1,minWidth:0}}>
                <div style={{width:34,height:34,borderRadius:10,background:'rgba(10,22,40,0.8)',border:'1px solid rgba(59,130,246,0.12)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>
                  {icons[a.type]||'⚡'}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <p style={{fontSize:13,color:'#94b4d4',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{a.text}</p>
                  <p style={{fontSize:11,color:'#3a5070',marginTop:2}}>{a.created_at ? new Date(a.created_at).toLocaleDateString() : 'Recently'}</p>
                </div>
                {a.xp>0 && <span style={{fontSize:12,fontWeight:700,color:'#3b82f6',flexShrink:0}}>+{a.xp} XP</span>}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   MAIN DASHBOARD — 9 vertical sections, each with 56px spacing
   ══════════════════════════════════════════════════════════════ */
export default function DashboardPage() {
  const { user } = useAuth()
  const [activities, setActivities] = useState([])
  const [dailyChallenge, setDailyChallenge] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [weeklyData, setWeeklyData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/activities').then(r=>setActivities(r.data)).catch(()=>{}),
      api.get('/daily-challenge').then(r=>setDailyChallenge(r.data)).catch(()=>{}),
      api.get('/leaderboard').then(r=>setLeaderboard(r.data?.leaderboard?.slice(0,5)||[])).catch(()=>{}),
      api.get('/analytics').then(r=>setWeeklyData(r.data?.weekly_progress||[])).catch(()=>{}),
    ]).finally(()=>setLoading(false))
  }, [])

  const SCORES = [
    { label:'Coding',    score:user?.coding_score||0,    icon:'💻', color:'#3b82f6', bar:'#0ea5e9', delay:0    },
    { label:'Aptitude',  score:user?.aptitude_score||0,  icon:'📊', color:'#8b5cf6', bar:'#7c3aed', delay:0.06 },
    { label:'Technical', score:user?.technical_score||0, icon:'🃏', color:'#06b6d4', bar:'#0891b2', delay:0.12 },
    { label:'Resume',    score:user?.resume_score||0,    icon:'📄', color:'#0ea5e9', bar:'#2563eb', delay:0.18 },
    { label:'Interview', score:user?.interview_score||0, icon:'🎤', color:'#a78bfa', bar:'#7c3aed', delay:0.24 },
  ]
  const overall = Math.round(SCORES.reduce((s,c)=>s+c.score,0)/SCORES.length)

  const QUICK_ACCESS = [
    {icon:'💻',label:'Coding Practice',to:'/coding',desc:'50+ DSA problems',color:'#3b82f6'},
    {icon:'📊',label:'Aptitude Quiz',to:'/aptitude',desc:'5 topics · timed MCQs',color:'#8b5cf6'},
    {icon:'🎤',label:'Mock Interview',to:'/interview',desc:'AI evaluates your answers',color:'#06b6d4'},
    {icon:'🗺️',label:'My Roadmap',to:'/roadmap',desc:'AI-personalized plan',color:'#10b981'},
    {icon:'🏆',label:'Leaderboard',to:'/leaderboard',desc:'Compete globally',color:'#f59e0b'},
    {icon:'📈',label:'Analytics',to:'/analytics',desc:'Track progress',color:'#f43f5e'},
  ]

  const MOCK_LB = Array.from({length:5},(_,i)=>({
    rank:i+1,name:['Arjun Sharma','Priya Patel','Rahul Kumar','Ananya Singh','Vikram Nair'][i],
    college:['IIT Bombay','NIT Trichy','VIT Vellore','BITS Pilani','DTU Delhi'][i],
    xp:5000-i*500,
  }))
  const boardData = leaderboard.length >= 5 ? leaderboard : MOCK_LB

  const mockWeekly = [
    {day:'Mon',problems:2,quizzes:3},{day:'Tue',problems:4,quizzes:2},{day:'Wed',problems:1,quizzes:5},
    {day:'Thu',problems:3,quizzes:1},{day:'Fri',problems:5,quizzes:4},{day:'Sat',problems:2,quizzes:3},{day:'Sun',problems:3,quizzes:2},
  ]
  const chartData = weeklyData.length ? weeklyData : mockWeekly

  const SECTION = { marginBottom: S.s56 }

  return (
    <div style={{ width:'100%' }}>

      {/* ══ SECTION 1: Hero Banner ══════════════════════════════ */}
      <motion.section style={{...SECTION}} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}>
        <div style={{
          ...CARD,
          padding: '48px 48px',
          border: '1px solid rgba(59,130,246,0.2)',
          boxShadow: '0 8px 48px rgba(0,0,0,0.45), 0 0 80px rgba(29,78,216,0.1)',
          position: 'relative', overflow: 'hidden',
        }}>
          {/* Background glow blobs */}
          <div style={{position:'absolute',top:'-20%',right:'-5%',width:'45%',height:'200%',background:'radial-gradient(ellipse at center, rgba(29,78,216,0.12) 0%, transparent 65%)',pointerEvents:'none'}}/>
          <div style={{position:'absolute',bottom:'-30%',left:'5%',width:'30%',height:'150%',background:'radial-gradient(ellipse at center, rgba(14,165,233,0.08) 0%, transparent 65%)',pointerEvents:'none'}}/>

          <div style={{position:'relative',display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:32}}>
            <div style={{flex:1}}>
              <p style={{fontSize:12,fontWeight:700,color:'#3b82f6',letterSpacing:'0.08em',textTransform:'uppercase',marginBottom:12}}>
                {new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}
              </p>
              <h1 style={{fontSize:36,fontWeight:900,color:'#f0f6ff',letterSpacing:'-0.04em',lineHeight:1.1,marginBottom:12}}>
                Welcome back, {user?.name?.split(' ')[0] || 'Student'} 👋
              </h1>
              <p style={{fontSize:16,color:'#5a7a9a',lineHeight:1.6,marginBottom:32,maxWidth:480}}>
                {user?.dream_company
                  ? `You're preparing for ${user.dream_company}. Keep the momentum going.`
                  : 'Your AI-powered placement journey continues. Stay consistent, stay ahead.'}
              </p>
              <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
                <Link to="/coding" style={{display:'inline-flex',alignItems:'center',gap:8,padding:'12px 24px',borderRadius:12,background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)',color:'white',fontWeight:700,fontSize:14,textDecoration:'none',boxShadow:'0 4px 20px rgba(29,78,216,0.4)'}}>
                  Start Practicing <RiArrowRightLine/>
                </Link>
                <Link to="/daily" style={{display:'inline-flex',alignItems:'center',gap:8,padding:'12px 24px',borderRadius:12,background:'rgba(29,78,216,0.1)',border:'1px solid rgba(59,130,246,0.25)',color:'#93c5fd',fontWeight:700,fontSize:14,textDecoration:'none'}}>
                  ⚡ Daily Challenges
                </Link>
              </div>
            </div>
            <div style={{flexShrink:0,textAlign:'center',display:'flex',flexDirection:'column',alignItems:'center',gap:8}}>
              <div style={{width:120,height:120,borderRadius:'50%',background:'rgba(29,78,216,0.1)',border:'2px solid rgba(59,130,246,0.25)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',boxShadow:'0 0 40px rgba(29,78,216,0.2)'}}>
                <span style={{fontSize:40,fontWeight:900,color:'#f0f6ff',letterSpacing:'-0.04em',lineHeight:1}}>
                  <Counter to={overall}/>%
                </span>
              </div>
              <p style={{fontSize:11,fontWeight:700,color:'#4a6080',letterSpacing:'0.05em',textTransform:'uppercase'}}>Readiness</p>
              <div style={{width:120,height:6,background:'rgba(255,255,255,0.06)',borderRadius:99,overflow:'hidden'}}>
                <motion.div initial={{width:0}} animate={{width:`${overall}%`}} transition={{duration:1.2,ease:'easeOut'}}
                  style={{height:'100%',borderRadius:99,background:'linear-gradient(90deg,#1d4ed8,#0ea5e9)',boxShadow:'0 0 12px rgba(37,99,235,0.6)'}}/>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ══ SECTION 2: Statistics ═══════════════════════════════ */}
      <section style={{...SECTION}}>
        <SectionHeader emoji="📊" title="Performance Overview" subtitle="Your scores across all preparation modules" />
        <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:20}}>
          {SCORES.map(s => <ScoreCard key={s.label} {...s}/>)}
        </div>
        <style>{`@media(max-width:1279px){.scores-grid{grid-template-columns:repeat(3,1fr)!important}}@media(max-width:767px){.scores-grid{grid-template-columns:repeat(2,1fr)!important}}`}</style>
      </section>

      {/* ══ SECTION 3: AI Mentor ════════════════════════════════ */}
      <section style={{...SECTION}}>
        <SectionHeader emoji="🤖" title="AI Placement Mentor" subtitle="Your personal AI coach with daily insights"/>
        <AIMentorCard user={user}/>
      </section>

      {/* ══ SECTION 4: Daily Challenges ════════════════════════ */}
      <section style={{...SECTION}}>
        <SectionHeader
          emoji="⚡"
          title="Daily Challenges"
          subtitle="Complete today's 3 challenges to earn XP and maintain your streak"
          action={<Link to="/daily" style={{display:'flex',alignItems:'center',gap:6,fontSize:13,fontWeight:600,color:'#3b82f6',textDecoration:'none'}}>View all <RiArrowRightLine/></Link>}
        />
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
          {dailyChallenge?.challenges?.length
            ? dailyChallenge.challenges.map(c => <DailyChallengeCard key={c.id} challenge={c}/>)
            : [{id:1,type:'coding',points:50,done:false},{id:2,type:'aptitude',points:30,done:false},{id:3,type:'technical',points:20,done:false}]
                .map(c => <DailyChallengeCard key={c.id} challenge={c}/>)
          }
        </div>
      </section>

      {/* ══ SECTION 5: Quick Access ═════════════════════════════ */}
      <section style={{...SECTION}}>
        <SectionHeader emoji="🚀" title="Quick Access" subtitle="Jump directly into any module"/>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
          {QUICK_ACCESS.map(a => <QuickAccessCard key={a.to} {...a}/>)}
        </div>
      </section>

      {/* ══ SECTION 6: Analytics Preview ═══════════════════════ */}
      <section style={{...SECTION}}>
        <SectionHeader
          emoji="📈"
          title="Weekly Progress"
          subtitle="Problems solved and quizzes completed this week"
          action={<Link to="/analytics" style={{display:'flex',alignItems:'center',gap:6,fontSize:13,fontWeight:600,color:'#3b82f6',textDecoration:'none'}}>Full analytics <RiArrowRightLine/></Link>}
        />
        <div style={{...CARD, padding:32, minHeight:350}}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{top:8,right:8,bottom:0,left:-20}}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(59,130,246,0.06)"/>
              <XAxis dataKey="day" tick={{fill:'#3a5070',fontSize:12}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:'#3a5070',fontSize:12}} axisLine={false} tickLine={false}/>
              <Tooltip content={<ChartTooltip/>}/>
              <Line type="monotone" dataKey="problems" stroke="#3b82f6" strokeWidth={2.5} dot={{fill:'#3b82f6',r:4}} name="Problems"/>
              <Line type="monotone" dataKey="quizzes"  stroke="#06b6d4" strokeWidth={2.5} dot={{fill:'#06b6d4',r:4}} name="Quizzes"/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ══ SECTION 7: Leaderboard Preview ══════════════════════ */}
      <section style={{...SECTION}}>
        <SectionHeader
          emoji="🏆"
          title="Top Performers"
          subtitle="Global leaderboard — see where you rank"
          action={<Link to="/leaderboard" style={{display:'flex',alignItems:'center',gap:6,fontSize:13,fontWeight:600,color:'#3b82f6',textDecoration:'none'}}>Full leaderboard <RiArrowRightLine/></Link>}
        />
        <div style={{...CARD, padding:32}}>
          {boardData.map((u,i) => <LeaderRow key={u.id||i} user={u} rank={i+1} isMe={u.name===user?.name}/>)}
        </div>
      </section>

      {/* ══ SECTIONS 8–9: Two column ════════════════════════════ */}
      <section style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24,marginBottom:S.s56}}>
        <TodaysTargets/>
        <RecentActivity activities={activities}/>
      </section>

      {/* Responsive styles */}
      <style>{`
        @media(max-width:1023px){
          section[style*="grid-template-columns: repeat(5"]{grid-template-columns:repeat(3,1fr)!important}
          section[style*="grid-template-columns: 1fr 1fr"]{grid-template-columns:1fr!important}
        }
        @media(max-width:767px){
          section[style*="grid-template-columns: repeat(3"]{grid-template-columns:1fr!important}
          section[style*="grid-template-columns: repeat(5"]{grid-template-columns:repeat(2,1fr)!important}
          section[style*="grid-template-columns: 1fr 1fr"]{grid-template-columns:1fr!important}
        }
      `}</style>
    </div>
  )
}
