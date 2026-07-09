import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiFileTextLine, RiAddLine, RiDeleteBinLine, RiSaveLine,
  RiRobotLine, RiLoader4Line, RiDownloadLine, RiCheckLine,
  RiUserLine, RiBookOpenLine, RiToolsLine, RiBriefcaseLine,
  RiTrophyLine, RiCodeSSlashLine, RiArrowUpLine, RiArrowDownLine,
  RiStarLine, RiCloseLine,
} from 'react-icons/ri'
import api from '../../services/api'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import { printAsPDF, buildResumeHTML } from '../../utils/download'

const SECTION_TABS = [
  { key: 'personal',       label: 'Personal',       icon: RiUserLine },
  { key: 'education',      label: 'Education',       icon: RiBookOpenLine },
  { key: 'skills',         label: 'Skills',          icon: RiToolsLine },
  { key: 'projects',       label: 'Projects',        icon: RiCodeSSlashLine },
  { key: 'experience',     label: 'Experience',      icon: RiBriefcaseLine },
  { key: 'achievements',   label: 'Achievements',    icon: RiTrophyLine },
  { key: 'certifications', label: 'Certifications',  icon: RiStarLine },
]

const DEFAULT_RESUME = {
  personal: { name: '', email: '', phone: '', college: '', year: '', linkedin: '', github: '', location: '' },
  education: [{ degree: '', institution: '', year: '', cgpa: '' }],
  skills: '',
  projects: [{ title: '', description: '', tech: '', link: '' }],
  experience: [{ role: '', company: '', duration: '', description: '' }],
  achievements: [{ text: '' }],
  certifications: [{ name: '', issuer: '', year: '' }],
}

/* ─── Input helpers ─── */
function Field({ label, value, onChange, placeholder, type='text', textarea=false, className='' }) {
  const cls = `w-full bg-[#0a1628] border border-blue-500/[0.15] rounded-lg px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors ${className}`
  return (
    <div>
      {label && <label className="block text-xs text-[#4a6080] mb-1 font-medium">{label}</label>}
      {textarea
        ? <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={3} className={cls + ' resize-none'} />
        : <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className={cls} />}
    </div>
  )
}

/* ─── ATS Score Ring ─── */
function ATSRing({ score }) {
  const r = 40, circ = 2*Math.PI*r
  const offset = circ - (score/100)*circ
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444'
  return (
    <div className="flex flex-col items-center">
      <svg width={100} height={100} className="-rotate-90">
        <circle cx={50} cy={50} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={8}/>
        <motion.circle cx={50} cy={50} r={r} fill="none" stroke={color} strokeWidth={8}
          strokeLinecap="round" strokeDasharray={circ}
          initial={{strokeDashoffset: circ}} animate={{strokeDashoffset: offset}}
          transition={{duration:1.2, ease:'easeOut'}}/>
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
          fill="white" fontSize={18} fontWeight="700"
          transform="rotate(90 50 50)">{score}%</text>
      </svg>
      <p className="text-xs text-[#4a6080] mt-1">ATS Score</p>
    </div>
  )
}

/* ─── Live Preview ─── */
function ResumePreview({ data }) {
  const p = data.personal || {}
  const skillList = (data.skills || '').split(',').map(s=>s.trim()).filter(Boolean)
  return (
    <div className="bg-white text-gray-900 rounded-xl p-8 text-[12px] leading-relaxed font-serif min-h-[600px] shadow-2xl">
      {/* Header */}
      <div className="text-center border-b border-gray-300 pb-4 mb-4">
        <h1 className="text-2xl font-bold text-gray-900">{p.name || 'Your Name'}</h1>
        <p className="text-gray-600 text-sm mt-1">
          {[p.email, p.phone, p.location].filter(Boolean).join(' · ')}
        </p>
        {(p.linkedin || p.github) && (
          <p className="text-blue-700 text-xs mt-0.5">
            {[p.linkedin, p.github].filter(Boolean).join(' · ')}
          </p>
        )}
        <p className="text-gray-500 text-xs mt-0.5">{p.college}{p.year ? ` · ${p.year}` : ''}</p>
      </div>

      {/* Education */}
      {(data.education||[]).some(e=>e.degree) && (
        <div className="mb-10">
          <h2 className="text-sm font-bold uppercase text-gray-700 border-b border-gray-200 pb-1 mb-2 tracking-wider">Education</h2>
          {data.education.filter(e=>e.degree).map((e,i) => (
            <div key={i} className="flex justify-between mb-1">
              <div><p className="font-semibold">{e.degree}</p><p className="text-gray-500">{e.institution}</p></div>
              <div className="text-right text-gray-500"><p>{e.year}</p>{e.cgpa && <p>CGPA: {e.cgpa}</p>}</div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {skillList.length > 0 && (
        <div className="mb-10">
          <h2 className="text-sm font-bold uppercase text-gray-700 border-b border-gray-200 pb-1 mb-2 tracking-wider">Skills</h2>
          <div className="flex flex-wrap gap-1.5">
            {skillList.map((s,i) => <span key={i} className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[11px]">{s}</span>)}
          </div>
        </div>
      )}

      {/* Projects */}
      {(data.projects||[]).some(p=>p.title) && (
        <div className="mb-10">
          <h2 className="text-sm font-bold uppercase text-gray-700 border-b border-gray-200 pb-1 mb-2 tracking-wider">Projects</h2>
          {data.projects.filter(p=>p.title).map((proj,i) => (
            <div key={i} className="mb-2">
              <p className="font-semibold">{proj.title}{proj.tech ? <span className="font-normal text-gray-500"> · {proj.tech}</span> : ''}</p>
              <p className="text-gray-600">{proj.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* Experience */}
      {(data.experience||[]).some(e=>e.role) && (
        <div className="mb-10">
          <h2 className="text-sm font-bold uppercase text-gray-700 border-b border-gray-200 pb-1 mb-2 tracking-wider">Experience</h2>
          {data.experience.filter(e=>e.role).map((ex,i) => (
            <div key={i} className="mb-2">
              <div className="flex justify-between"><p className="font-semibold">{ex.role}</p><p className="text-gray-500">{ex.duration}</p></div>
              <p className="text-gray-500">{ex.company}</p>
              <p className="text-gray-600">{ex.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* Achievements */}
      {(data.achievements||[]).some(a=>a.text) && (
        <div className="mb-10">
          <h2 className="text-sm font-bold uppercase text-gray-700 border-b border-gray-200 pb-1 mb-2 tracking-wider">Achievements</h2>
          <ul className="list-disc list-inside space-y-1">
            {data.achievements.filter(a=>a.text).map((a,i) => <li key={i} className="text-gray-700">{a.text}</li>)}
          </ul>
        </div>
      )}

      {/* Certifications */}
      {(data.certifications||[]).some(c=>c.name) && (
        <div>
          <h2 className="text-sm font-bold uppercase text-gray-700 border-b border-gray-200 pb-1 mb-2 tracking-wider">Certifications</h2>
          {data.certifications.filter(c=>c.name).map((c,i) => (
            <p key={i}><span className="font-semibold">{c.name}</span>{c.issuer ? ` — ${c.issuer}` : ''}{c.year ? ` (${c.year})` : ''}</p>
          ))}
        </div>
      )}
    </div>
  )
}

/* ─── AI Analysis Panel ─── */
function AIAnalysisPanel({ analysis, loading }) {
  if (loading) return (
    <div className="glass rounded-2xl p-6 flex items-center gap-7">
      <RiLoader4Line className="animate-spin text-blue-400 text-xl shrink-0"/>
      <p className="text-sm text-[#5a7a9a]">AI is analyzing your resume...</p>
    </div>
  )
  if (!analysis) return null

  const chips = [
    { label: 'Strengths',         data: analysis.strengths,        color: 'emerald' },
    { label: 'Weaknesses',        data: analysis.weaknesses,       color: 'red' },
    { label: 'Missing Keywords',  data: analysis.missing_keywords, color: 'yellow' },
    { label: 'Improvements',      data: analysis.improvements,     color: 'blue' },
  ]

  return (
    <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass rounded-2xl p-5 space-y-8">
      <div className="flex items-center gap-7">
        <RiRobotLine className="text-blue-400 text-xl"/>
        <h3 className="font-semibold text-white">AI Resume Analysis</h3>
      </div>

      {analysis.optimized_summary && (
        <div className="bg-blue-600/[0.07] border border-blue-500/20 rounded-2xl p-6">
          <p className="text-xs font-semibold text-blue-400 mb-1">Optimized Summary</p>
          <p className="text-sm text-[#94b4d4] leading-relaxed">{analysis.optimized_summary}</p>
        </div>
      )}

      {analysis.grammar_tips?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-[#4a6080] mb-2">Grammar Tips</p>
          {analysis.grammar_tips.map((t,i) => (
            <p key={i} className="text-sm text-[#5a7a9a] flex items-start gap-2"><span className="text-yellow-400 mt-0.5">→</span>{t}</p>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        {chips.map(({label, data, color}) => data?.length > 0 && (
          <div key={label}>
            <p className="text-xs font-semibold text-[#4a6080] mb-2">{label}</p>
            <div className="flex flex-wrap gap-1.5">
              {data.map((item,i) => (
                <span key={i} className={`text-xs px-2 py-1 rounded-lg bg-${color}-500/10 border border-${color}-500/20 text-${color}-300`}>{item}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

/* ─── Main Page ─── */
export default function ResumePage() {
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('personal')
  const [resumeData, setResumeData] = useState(DEFAULT_RESUME)
  const [atsScore, setAtsScore] = useState(0)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [optimizing, setOptimizing] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => { fetchResume() }, [])

  const fetchResume = async () => {
    try {
      const res = await api.get('/resume')
      setResumeData({ ...DEFAULT_RESUME, ...res.data.data })
      setAtsScore(res.data.ats_score || 0)
      if (res.data.suggestions?.length) setAnalysis(res.data.suggestions)
    } catch {}
    finally { setLoading(false) }
  }

  const save = async () => {
    setSaving(true)
    try {
      const res = await api.put('/resume', { data: resumeData })
      setAtsScore(res.data.ats_score)
      toast.success('Resume saved!', `ATS Score: ${res.data.ats_score.toFixed(0)}%`)
    } catch { toast.error('Save failed') }
    finally { setSaving(false) }
  }

  const optimize = async () => {
    setOptimizing(true)
    try {
      const res = await api.post('/resume/optimize')
      setAtsScore(res.data.ats_score)
      setAnalysis(res.data.analysis)
      toast.success('AI analysis complete!', `ATS Score: ${res.data.ats_score.toFixed(0)}%`)
    } catch { toast.error('Optimization failed') }
    finally { setOptimizing(false) }
  }

  /* ── helpers for array sections ── */
  const updateField = (section, field, value) =>
    setResumeData(d => ({ ...d, [section]: { ...d[section], [field]: value } }))

  const updateArr = (section, idx, field, value) =>
    setResumeData(d => ({ ...d, [section]: d[section].map((item, i) => i===idx ? {...item, [field]:value} : item) }))

  const addArr = (section, template) =>
    setResumeData(d => ({ ...d, [section]: [...d[section], template] }))

  const removeArr = (section, idx) =>
    setResumeData(d => ({ ...d, [section]: d[section].filter((_,i) => i!==idx) }))

  if (loading) return (
    <div className="flex items-center justify-center h-80">
      <RiLoader4Line className="animate-spin text-blue-400 text-4xl"/>
    </div>
  )

  return (
    <div>
      <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Resume Builder</h1>
          <p className="text-[#5a7a9a] text-sm">Build your ATS-optimized resume with AI feedback</p>
        </div>
        <div className="flex items-center gap-7">
          <ATSRing score={Math.round(atsScore)} />
          <div className="flex flex-col gap-2">
            <Button onClick={() => setShowPreview(true)} variant="secondary" size="sm" leftIcon={<RiFileTextLine/>}>Preview</Button>
            <Button onClick={save} loading={saving} size="sm" leftIcon={<RiSaveLine/>}>Save</Button>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-8">
        {/* Section tabs */}
        <div className="space-y-1">
          {SECTION_TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setActiveTab(key)}
              className={`w-full flex items-center gap-8 px-4 py-3 rounded-xl text-sm font-medium text-left transition-all
                ${activeTab===key ? 'bg-blue-600/20 border border-blue-500/30 text-blue-300' : 'glass text-[#5a7a9a] hover:text-white border border-transparent'}`}>
              <Icon className="text-base shrink-0" />
              {label}
            </button>
          ))}
          <Button onClick={optimize} loading={optimizing} variant="outline" fullWidth size="sm"
            leftIcon={<RiRobotLine/>} className="mt-4">
            AI Optimize
          </Button>
          <Button onClick={() => { save(); printAsPDF(buildResumeHTML(resumeData), `${resumeData.personal?.name || 'Resume'} - CareerForge`) }}
            variant="secondary" fullWidth size="sm" leftIcon={<RiDownloadLine/>}>
            Download PDF
          </Button>
        </div>

        {/* Form */}
        <div className="space-y-14">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-12}} transition={{duration:0.18}}>

              {activeTab === 'personal' && (
                <div className="glass rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <Field label="Full Name" value={resumeData.personal?.name||''} onChange={v=>updateField('personal','name',v)} placeholder="Arjun Sharma" />
                  <Field label="Email" value={resumeData.personal?.email||''} onChange={v=>updateField('personal','email',v)} placeholder="arjun@email.com" />
                  <Field label="Phone" value={resumeData.personal?.phone||''} onChange={v=>updateField('personal','phone',v)} placeholder="+91 98765 43210" />
                  <Field label="Location" value={resumeData.personal?.location||''} onChange={v=>updateField('personal','location',v)} placeholder="Bangalore, India" />
                  <Field label="College" value={resumeData.personal?.college||''} onChange={v=>updateField('personal','college',v)} placeholder="VIT University" />
                  <Field label="Year" value={resumeData.personal?.year||''} onChange={v=>updateField('personal','year',v)} placeholder="3rd Year CSE" />
                  <Field label="LinkedIn" value={resumeData.personal?.linkedin||''} onChange={v=>updateField('personal','linkedin',v)} placeholder="linkedin.com/in/arjun" />
                  <Field label="GitHub" value={resumeData.personal?.github||''} onChange={v=>updateField('personal','github',v)} placeholder="github.com/arjun" />
                </div>
              )}

              {activeTab === 'education' && (
                <div className="space-y-12">
                  {(resumeData.education||[]).map((edu, i) => (
                    <div key={i} className="glass rounded-2xl p-8">
                      <div className="flex justify-between mb-3">
                        <p className="text-sm font-semibold text-white">Education #{i+1}</p>
                        {i > 0 && <button onClick={()=>removeArr('education',i)} className="text-red-400 hover:text-red-300 text-sm"><RiDeleteBinLine/></button>}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <Field label="Degree" value={edu.degree||''} onChange={v=>updateArr('education',i,'degree',v)} placeholder="B.Tech Computer Science" />
                        <Field label="Institution" value={edu.institution||''} onChange={v=>updateArr('education',i,'institution',v)} placeholder="VIT University" />
                        <Field label="Year" value={edu.year||''} onChange={v=>updateArr('education',i,'year',v)} placeholder="2021–2025" />
                        <Field label="CGPA / %" value={edu.cgpa||''} onChange={v=>updateArr('education',i,'cgpa',v)} placeholder="8.7 / 10" />
                      </div>
                    </div>
                  ))}
                  <button onClick={()=>addArr('education',{degree:'',institution:'',year:'',cgpa:''})}
                    className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors">
                    <RiAddLine/> Add Education
                  </button>
                </div>
              )}

              {activeTab === 'skills' && (
                <div className="glass rounded-2xl p-8">
                  <Field label="Skills (comma-separated)" value={resumeData.skills||''} onChange={v=>setResumeData(d=>({...d,skills:v}))}
                    placeholder="Python, React, SQL, Docker, Git, REST APIs, Machine Learning"
                    textarea className="h-24" />
                  <p className="text-xs text-[#3a5070] mt-2">Tip: Include both technical and soft skills. The more specific, the better the ATS score.</p>
                  {resumeData.skills && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {resumeData.skills.split(',').map((s,i) => s.trim() && (
                        <span key={i} className="text-xs bg-blue-600/15 text-blue-300 px-2.5 py-1 rounded-full border border-blue-500/25">{s.trim()}</span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="space-y-12">
                  {(resumeData.projects||[]).map((proj, i) => (
                    <div key={i} className="glass rounded-2xl p-8">
                      <div className="flex justify-between mb-3">
                        <p className="text-sm font-semibold text-white">Project #{i+1}</p>
                        {i > 0 && <button onClick={()=>removeArr('projects',i)} className="text-red-400 hover:text-red-300 text-sm"><RiDeleteBinLine/></button>}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <Field label="Project Title" value={proj.title||''} onChange={v=>updateArr('projects',i,'title',v)} placeholder="AI Resume Builder" />
                        <Field label="Tech Stack" value={proj.tech||''} onChange={v=>updateArr('projects',i,'tech',v)} placeholder="React, FastAPI, PostgreSQL" />
                        <Field label="Live Link / GitHub" value={proj.link||''} onChange={v=>updateArr('projects',i,'link',v)} placeholder="github.com/user/project" />
                        <div className="sm:col-span-2">
                          <Field label="Description (use action verbs!)" value={proj.description||''} onChange={v=>updateArr('projects',i,'description',v)}
                            placeholder="Developed a full-stack AI platform that reduced resume ATS rejections by 40%..." textarea />
                        </div>
                      </div>
                    </div>
                  ))}
                  <button onClick={()=>addArr('projects',{title:'',description:'',tech:'',link:''})}
                    className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors">
                    <RiAddLine/> Add Project
                  </button>
                </div>
              )}

              {activeTab === 'experience' && (
                <div className="space-y-12">
                  {(resumeData.experience||[]).map((ex, i) => (
                    <div key={i} className="glass rounded-2xl p-8">
                      <div className="flex justify-between mb-3">
                        <p className="text-sm font-semibold text-white">Experience #{i+1}</p>
                        {i > 0 && <button onClick={()=>removeArr('experience',i)} className="text-red-400 hover:text-red-300 text-sm"><RiDeleteBinLine/></button>}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <Field label="Role" value={ex.role||''} onChange={v=>updateArr('experience',i,'role',v)} placeholder="Software Engineer Intern" />
                        <Field label="Company" value={ex.company||''} onChange={v=>updateArr('experience',i,'company',v)} placeholder="Google" />
                        <Field label="Duration" value={ex.duration||''} onChange={v=>updateArr('experience',i,'duration',v)} placeholder="June 2024 – Aug 2024" />
                        <div className="sm:col-span-2">
                          <Field label="Description" value={ex.description||''} onChange={v=>updateArr('experience',i,'description',v)}
                            placeholder="Led development of microservice that improved latency by 30%..." textarea />
                        </div>
                      </div>
                    </div>
                  ))}
                  <button onClick={()=>addArr('experience',{role:'',company:'',duration:'',description:''})}
                    className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors">
                    <RiAddLine/> Add Experience
                  </button>
                </div>
              )}

              {activeTab === 'achievements' && (
                <div className="space-y-5">
                  {(resumeData.achievements||[]).map((a, i) => (
                    <div key={i} className="flex gap-7">
                      <Field value={a.text||''} onChange={v=>updateArr('achievements',i,'text',v)}
                        placeholder="Ranked in top 5% in LeetCode contests globally" className="flex-1" />
                      {i > 0 && <button onClick={()=>removeArr('achievements',i)} className="text-red-400 hover:text-red-300 text-sm px-2"><RiDeleteBinLine/></button>}
                    </div>
                  ))}
                  <button onClick={()=>addArr('achievements',{text:''})}
                    className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors">
                    <RiAddLine/> Add Achievement
                  </button>
                </div>
              )}

              {activeTab === 'certifications' && (
                <div className="space-y-12">
                  {(resumeData.certifications||[]).map((c, i) => (
                    <div key={i} className="glass rounded-2xl p-8">
                      <div className="flex justify-between mb-3">
                        <p className="text-sm font-semibold text-white">Cert #{i+1}</p>
                        {i > 0 && <button onClick={()=>removeArr('certifications',i)} className="text-red-400 text-sm"><RiDeleteBinLine/></button>}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-7">
                        <Field label="Certification Name" value={c.name||''} onChange={v=>updateArr('certifications',i,'name',v)} placeholder="AWS Cloud Practitioner" />
                        <Field label="Issuing Authority" value={c.issuer||''} onChange={v=>updateArr('certifications',i,'issuer',v)} placeholder="Amazon Web Services" />
                        <Field label="Year" value={c.year||''} onChange={v=>updateArr('certifications',i,'year',v)} placeholder="2024" />
                      </div>
                    </div>
                  ))}
                  <button onClick={()=>addArr('certifications',{name:'',issuer:'',year:''})}
                    className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors">
                    <RiAddLine/> Add Certification
                  </button>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          <AIAnalysisPanel analysis={analysis} loading={optimizing} />
        </div>
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <>
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm" onClick={()=>setShowPreview(false)}/>
            <motion.div initial={{opacity:0,scale:0.96}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:0.96}}
              className="fixed inset-4 z-50 overflow-y-auto flex items-start justify-center pt-8 pb-8">
              <div className="w-full max-w-3xl">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-white font-semibold">Resume Preview</h3>
                  <button onClick={()=>setShowPreview(false)} className="text-[#5a7a9a] hover:text-white text-xl"><RiCloseLine/></button>
                </div>
                <ResumePreview data={resumeData} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
