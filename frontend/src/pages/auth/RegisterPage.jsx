import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RiRobotLine, RiEyeLine, RiEyeOffLine, RiArrowRightLine, RiStarLine, RiShieldCheckLine } from 'react-icons/ri'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '', year: '', dream_company: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [step, setStep] = useState(1)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { setError('Please fill all required fields.'); return }
    setError(''); setLoading(true)
    try {
      const res = await api.post('/auth/register', form)
      login(res.data.access_token, res.data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Email may already be in use.')
    } finally { setLoading(false) }
  }

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const inputStyle = (focused) => ({
    background: 'rgba(10,22,40,0.8)',
    border: `1px solid ${focused ? 'rgba(37,99,235,0.7)' : 'rgba(59,130,246,0.2)'}`,
    color: '#f0f6ff',
  })

  return (
    <div className="min-h-screen flex" style={{ background: '#03060f' }}>
      {/* Left panel */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: [0.22,1,0.36,1] }}
        className="hidden lg:flex flex-col justify-center px-20 relative overflow-hidden"
        style={{ width: '48%', background: 'linear-gradient(135deg, #040c22 0%, #061228 40%, #04091e 100%)', borderRight: '1px solid rgba(59,130,246,0.15)' }}
      >
        <div style={{ position:'absolute',top:'-10%',left:'-10%',width:'60%',height:'60%',background:'radial-gradient(circle, rgba(29,78,216,0.22) 0%, transparent 70%)',pointerEvents:'none' }}/>
        <div style={{ position:'absolute',bottom:'0',right:'0',width:'55%',height:'55%',background:'radial-gradient(circle, rgba(14,165,233,0.12) 0%, transparent 70%)',pointerEvents:'none' }}/>
        <div style={{ position:'absolute',inset:0,backgroundImage:'linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)',backgroundSize:'40px 40px',pointerEvents:'none' }}/>

        <div className="relative z-10 max-w-md">
          <div className="flex items-center gap-8 mb-14">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#1d4ed8,#0ea5e9)', boxShadow: '0 0 32px rgba(37,99,235,0.5)' }}>
              <RiRobotLine className="text-white text-2xl"/>
            </div>
            <div>
              <p className="text-white font-bold text-xl tracking-tight">CareerForge AI</p>
              <p className="text-xs font-semibold tracking-widest" style={{ color: '#60a5fa' }}>PLACEMENT PLATFORM</p>
            </div>
          </div>

          <h1 className="text-white font-black mb-4 leading-tight" style={{ fontSize: '2.5rem', letterSpacing: '-0.03em' }}>
            Start your journey<br/>
            <span style={{ background: 'linear-gradient(135deg,#93c5fd,#3b82f6,#0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              to your dream job
            </span>
          </h1>
          <p className="mb-10 text-lg leading-relaxed" style={{ color: '#7ba4c8' }}>
            Join 10,000+ students who are cracking placements with AI-powered preparation.
          </p>

          {[
            ['🆓', 'Completely Free', 'No credit card required, ever'],
            ['⚡', 'AI-Powered',       'Groq-powered mentor in every module'],
            ['🏆', 'Competitive',      'Global leaderboard + XP + badges'],
            ['🎯', 'Company-Specific', 'Prep tailored to your dream company'],
          ].map(([icon, title, desc], i) => (
            <motion.div key={title}
              initial={{ opacity:0,x:-20 }} animate={{ opacity:1,x:0 }} transition={{ delay: 0.4+i*0.1 }}
              className="flex items-center gap-7 mb-4 p-3 rounded-xl"
              style={{ background: 'rgba(29,78,216,0.07)', border: '1px solid rgba(59,130,246,0.12)' }}>
              <span className="text-2xl">{icon}</span>
              <div>
                <p className="text-white font-semibold text-sm">{title}</p>
                <p className="text-xs" style={{ color: '#4a6a8a' }}>{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Right panel */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: [0.22,1,0.36,1] }}
        className="flex-1 flex items-center justify-center px-8 py-12 relative"
        style={{ background: '#03060f' }}
      >
        <div style={{ position:'absolute',top:'30%',left:'50%',transform:'translate(-50%,-50%)',width:'400px',height:'400px',background:'radial-gradient(circle, rgba(29,78,216,0.07) 0%, transparent 70%)',pointerEvents:'none' }}/>

        <div className="w-full max-w-md relative">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#1d4ed8,#0ea5e9)' }}>
              <RiRobotLine className="text-white"/>
            </div>
            <span className="text-white font-bold text-lg">CareerForge AI</span>
          </div>

          <div className="mb-12">
            <h2 className="text-3xl font-black text-white mb-1.5" style={{ letterSpacing: '-0.02em' }}>Create account</h2>
            <p className="text-sm" style={{ color: '#5a7a9a' }}>Free forever · No credit card needed</p>
          </div>

          {error && (
            <motion.div initial={{ opacity:0,scale:0.97 }} animate={{ opacity:1,scale:1 }}
              className="mb-5 px-4 py-3 rounded-xl text-sm"
              style={{ background:'rgba(244,63,94,0.08)', border:'1px solid rgba(244,63,94,0.3)', color:'#fca5a5' }}>
              ⚠️ {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-7">
            <div className="grid grid-cols-1 gap-7">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: '#6a90b0' }}>Full Name *</label>
                <input type="text" value={form.name} required onChange={e => set('name', e.target.value)}
                  placeholder="Arjun Sharma"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                  style={inputStyle(false)}
                  onFocus={e => Object.assign(e.target.style, inputStyle(true))}
                  onBlur={e => Object.assign(e.target.style, inputStyle(false))}
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: '#6a90b0' }}>Email Address *</label>
                <input type="email" value={form.email} required onChange={e => set('email', e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                  style={inputStyle(false)}
                  onFocus={e => Object.assign(e.target.style, inputStyle(true))}
                  onBlur={e => Object.assign(e.target.style, inputStyle(false))}
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: '#6a90b0' }}>Password *</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={form.password} required onChange={e => set('password', e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-4 py-3 pr-11 rounded-xl text-sm outline-none transition-all"
                    style={inputStyle(false)}
                    onFocus={e => Object.assign(e.target.style, inputStyle(true))}
                    onBlur={e => Object.assign(e.target.style, inputStyle(false))}
                  />
                  <button type="button" onClick={() => setShowPass(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#4a6a8a' }}>
                    {showPass ? <RiEyeOffLine/> : <RiEyeLine/>}
                  </button>
                </div>
              </div>

              {/* College + Year row */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 120px', gap:12 }}>
                <div>
                  <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#6a90b0', letterSpacing:'0.05em', textTransform:'uppercase', marginBottom:8 }}>
                    College <span style={{ color:'#2a4060', textTransform:'none' }}>(optional)</span>
                  </label>
                  <input type="text" value={form.college} onChange={e => set('college', e.target.value)}
                    placeholder="VIT University"
                    className="w-full px-4 rounded-xl text-sm outline-none transition-all"
                    style={{ ...inputStyle(false), height:48 }}
                    onFocus={e => Object.assign(e.target.style, inputStyle(true))}
                    onBlur={e => Object.assign(e.target.style, inputStyle(false))}
                  />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#6a90b0', letterSpacing:'0.05em', textTransform:'uppercase', marginBottom:8 }}>
                    Year
                  </label>
                  <select value={form.year} onChange={e => set('year', e.target.value)}
                    style={{ width:'100%', height:48, background:'rgba(10,22,40,0.8)', border:'1px solid rgba(59,130,246,0.2)', borderRadius:12, padding:'0 12px', fontSize:14, fontFamily:'inherit', color: form.year ? '#f0f6ff' : '#2a4060', outline:'none' }}>
                    <option value="" style={{ color:'#2a4060', background:'#0a1628' }}>Yr</option>
                    {['1st','2nd','3rd','4th','5th','Grad'].map(y => (
                      <option key={y} value={y} style={{ color:'#f0f6ff', background:'#0a1628' }}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dream Company */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: '#6a90b0' }}>Dream Company <span style={{ color: '#2a4060' }}>(optional)</span></label>
                <input type="text" value={form.dream_company} onChange={e => set('dream_company', e.target.value)}
                  placeholder="Google, Amazon, TCS..."
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                  style={inputStyle(false)}
                  onFocus={e => Object.assign(e.target.style, inputStyle(true))}
                  onBlur={e => Object.assign(e.target.style, inputStyle(false))}
                />
              </div>
            </div>

            <motion.button type="submit" disabled={loading}
              whileHover={{ scale: 1.02, filter: 'brightness(1.1)' }} whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 mt-2"
              style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb, #0ea5e9)', boxShadow: '0 4px 20px rgba(29,78,216,0.5), 0 1px 0 rgba(147,197,253,0.15) inset', border: '1px solid rgba(59,130,246,0.4)', opacity: loading ? 0.7 : 1 }}>
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/><span>Creating account...</span></>
              ) : (
                <><span>Create Free Account</span><RiArrowRightLine className="text-base"/></>
              )}
            </motion.button>
          </form>

          <p className="text-center mt-3 text-xs" style={{ color: '#2a4060' }}>
            By registering you agree to our Terms of Service
          </p>

          <div className="my-6 flex items-center gap-7">
            <div className="flex-1 h-px" style={{ background: 'rgba(59,130,246,0.1)' }}/>
            <span className="text-xs" style={{ color: '#2a4060' }}>Already have an account?</span>
            <div className="flex-1 h-px" style={{ background: 'rgba(59,130,246,0.1)' }}/>
          </div>

          <Link to="/login">
            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              className="w-full py-3 rounded-xl text-center text-sm font-semibold"
              style={{ border: '1px solid rgba(59,130,246,0.3)', color: '#60a5fa', background: 'rgba(29,78,216,0.06)' }}>
              Sign in instead →
            </motion.div>
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
