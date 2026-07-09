import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiUserLine, RiEditLine, RiCheckLine, RiCloseLine, RiLoader4Line,
  RiFireLine, RiTrophyLine, RiStarLine, RiCodeSSlashLine,
  RiTimeLine, RiShieldLine, RiSaveLine,
} from 'react-icons/ri'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'

const ALL_BADGES = [
  { id:'first_session',  name:'First Session',    icon:'🎯', desc:'Logged in for the first time',         earned:true },
  { id:'week_streak',    name:'7-Day Streak',      icon:'🔥', desc:'Practiced 7 days in a row',             earned:false },
  { id:'month_streak',   name:'30-Day Streak',     icon:'🌟', desc:'Practiced 30 days in a row',            earned:false },
  { id:'hundred_probs',  name:'Century Club',      icon:'💯', desc:'Solved 100 coding problems',            earned:false },
  { id:'aptitude_500',   name:'Aptitude Master',   icon:'📊', desc:'Answered 500 aptitude questions',       earned:false },
  { id:'top10',          name:'Top 10',            icon:'🏆', desc:'Reached top 10 on leaderboard',         earned:false },
  { id:'resume_master',  name:'Resume Master',     icon:'📄', desc:'Achieved 90%+ ATS score',               earned:false },
  { id:'interview_exp',  name:'Interview Expert',  icon:'🎤', desc:'Completed 10 mock interviews',          earned:false },
  { id:'placement_ready',name:'Placement Ready',   icon:'🚀', desc:'Overall readiness > 85%',               earned:false },
]

const SKILLS = ['JavaScript','Python','SQL','React','Node.js','Java','C++','HTML/CSS','Git','Docker','Machine Learning','System Design']

export default function ProfilePage() {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name:'', college:'', year:'', dream_company:'' })
  const [activities, setActivities] = useState([])

  useEffect(() => { fetchProfile() }, [])

  const fetchProfile = async () => {
    try {
      const [pRes, aRes] = await Promise.all([api.get('/profile'), api.get('/activities')])
      setProfile(pRes.data)
      setForm({ name: pRes.data.name||'', college: pRes.data.college||'', year: String(pRes.data.year||''), dream_company: pRes.data.dream_company||'' })
      setActivities(aRes.data)
    } catch {} finally { setLoading(false) }
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      await api.put('/profile', { name: form.name, college: form.college, year: parseInt(form.year)||null, dream_company: form.dream_company })
      await fetchProfile()
      if (user) setUser(u => ({ ...u, name: form.name }))
      setEditing(false)
      toast.success('Profile updated!')
    } catch { toast.error('Save failed') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="flex items-center justify-center h-80"><RiLoader4Line className="animate-spin text-blue-400 text-4xl"/></div>

  const scores = profile?.scores || {}
  const xpToLevel = (profile?.level||1) * 500
  const xpPct = Math.min(100, Math.round(((profile?.xp||0) % xpToLevel) / xpToLevel * 100))
  const earnedBadges = ALL_BADGES.map(b => ({ ...b, earned: b.earned || (profile?.badges||[]).includes(b.name) }))

  const TYPE_ICONS = { coding:'💻', aptitude:'📊', technical:'🃏', resume:'📄', interview:'🎤', badge:'🏆', roadmap:'🗺️' }

  return (
    <div>
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="mb-14">
        <h1 className="page-title">My Profile</h1>
        <p className="text-[#5a7a9a] text-sm">Track your placement journey and achievements</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8">
        {/* Left — Profile card */}
        <div className="space-y-12">
          <motion.div initial={{opacity:0,scale:0.96}} animate={{opacity:1,scale:1}}
            className="glass rounded-2xl p-6 text-center border border-blue-500/15">
            {/* Avatar */}
            <div className="relative inline-block mb-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-4xl font-bold text-white shadow-xl shadow-blue-500/25">
                {profile?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-[#0f0f1a] flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"/>
              </div>
            </div>

            {editing ? (
              <div className="space-y-3 text-left">
                {[['name','Full Name','Arjun Sharma'],['college','College','VIT University'],['year','Year','3'],['dream_company','Dream Company','Google']].map(([k,l,p]) => (
                  <div key={k}>
                    <label className="text-xs text-[#4a6080] mb-1 block">{l}</label>
                    <input value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} placeholder={p}
                      className="w-full bg-[#0a1628] border border-blue-500/[0.15] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50"/>
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <Button onClick={saveProfile} loading={saving} fullWidth size="sm" leftIcon={<RiSaveLine/>}>Save</Button>
                  <Button onClick={()=>setEditing(false)} variant="secondary" size="sm" fullWidth>Cancel</Button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-bold text-white">{profile?.name}</h2>
                <p className="text-[#5a7a9a] text-sm">{profile?.college || 'No college set'}</p>
                {profile?.dream_company && <p className="text-blue-400 text-xs mt-0.5">🎯 {profile.dream_company}</p>}
                <p className="text-[#3a5070] text-xs">{profile?.email}</p>

                {/* XP Bar */}
                <div className="mt-4 px-2">
                  <div className="flex justify-between text-xs text-[#4a6080] mb-1">
                    <span>Level {profile?.level||1}</span>
                    <span>{profile?.xp||0} / {xpToLevel} XP</span>
                  </div>
                  <div className="h-2 bg-[#0b1a30] rounded-full overflow-hidden">
                    <motion.div initial={{width:0}} animate={{width:`${xpPct}%`}} transition={{duration:0.9, ease:'easeOut'}}
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"/>
                  </div>
                </div>

                <button onClick={()=>setEditing(true)}
                  className="mt-4 flex items-center gap-2 mx-auto text-sm text-blue-400 hover:text-blue-300 transition-colors">
                  <RiEditLine/> Edit Profile
                </button>
              </>
            )}
          </motion.div>

          {/* Stat chips */}
          <div className="grid grid-cols-2 gap-7">
            {[
              { icon:<RiFireLine className="text-orange-400"/>, label:'Streak', val:`${profile?.streak||0}d`, border:'border-orange-500/15' },
              { icon:<RiTrophyLine className="text-yellow-400"/>, label:'Level',  val:`Lv.${profile?.level||1}`, border:'border-yellow-500/15' },
              { icon:<RiCodeSSlashLine className="text-blue-400"/>, label:'XP', val:(profile?.xp||0).toLocaleString(), border:'border-blue-500/15' },
              { icon:<RiShieldLine className="text-cyan-400"/>, label:'Readiness', val:`${Math.round(scores.overall||0)}%`, border:'border-cyan-500/15' },
            ].map(s => (
              <div key={s.label} className={`glass rounded-2xl p-3 text-center border ${s.border}`}>
                <div className="flex justify-center mb-1">{s.icon}</div>
                <p className="text-white font-bold text-sm">{s.val}</p>
                <p className="text-[10px] text-[#3a5070]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right */}
        <div className="space-y-14">
          {/* Score bars */}
          <div className="glass rounded-2xl p-8">
            <h3 className="section-title mb-6">Module Scores</h3>
            <div className="space-y-5">
              {[
                { label:'Coding',    score: scores.coding||0,    color:'from-blue-500 to-cyan-400' },
                { label:'Aptitude',  score: scores.aptitude||0,  color:'from-purple-500 to-pink-500' },
                { label:'Technical', score: scores.technical||0, color:'from-cyan-500 to-blue-500' },
                { label:'Resume',    score: scores.resume||0,    color:'from-blue-500 to-indigo-500' },
                { label:'Interview', score: scores.interview||0, color:'from-violet-500 to-purple-500' },
              ].map((s,i) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#5a7a9a]">{s.label}</span>
                    <span className="text-white font-medium">{Math.round(s.score)}%</span>
                  </div>
                  <div className="h-2 bg-[#0b1a30] rounded-full overflow-hidden">
                    <motion.div initial={{width:0}} animate={{width:`${s.score}%`}}
                      transition={{delay:i*0.1, duration:0.9, ease:'easeOut'}}
                      className={`h-full bg-gradient-to-r ${s.color} rounded-full`}/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Badges */}
          <div className="glass rounded-2xl p-8">
            <h3 className="section-title mb-6"><RiStarLine className="text-yellow-400"/>Badge Collection</h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-7">
              {earnedBadges.map(b => (
                <motion.div key={b.id} initial={{opacity:0,scale:0.85}} animate={{opacity:1,scale:1}}
                  title={`${b.name}: ${b.desc}`}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-center transition-all
                    ${b.earned ? 'glass border-yellow-500/25 hover:border-yellow-500/50' : 'bg-[#081322] border-blue-500/[0.08] opacity-40'}`}>
                  <span className={`text-2xl ${!b.earned ? 'grayscale' : ''}`}>{b.icon}</span>
                  <p className="text-[10px] text-[#5a7a9a] leading-tight">{b.name}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="glass rounded-2xl p-8">
            <h3 className="section-title mb-6">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {(profile?.skills || SKILLS.slice(0,6)).map(s => (
                <span key={s} className="px-3 py-1 rounded-full text-xs bg-blue-600/10 border border-blue-500/20 text-blue-300">{s}</span>
              ))}
            </div>
          </div>

          {/* Activity timeline */}
          {activities.length > 0 && (
            <div className="glass rounded-2xl p-8">
              <h3 className="section-title mb-6"><RiTimeLine className="text-violet-400"/>Recent Activity</h3>
              <div className="relative pl-5">
                <div className="absolute left-1.5 top-0 bottom-0 w-px bg-[#0b1a30]"/>
                {activities.slice(0,8).map((a,i) => (
                  <div key={a.id||i} className="relative mb-4 last:mb-0">
                    <div className="absolute -left-4 top-1 w-2.5 h-2.5 rounded-full bg-blue-600/40 border border-blue-500/60"/>
                    <p className="text-sm text-[#94b4d4]">{a.text}</p>
                    <div className="flex items-center gap-8 mt-0.5 text-[11px] text-[#3a5070]">
                      <span>{a.created_at ? new Date(a.created_at).toLocaleDateString() : 'Recently'}</span>
                      {a.xp > 0 && <span className="text-blue-400">+{a.xp} XP</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
