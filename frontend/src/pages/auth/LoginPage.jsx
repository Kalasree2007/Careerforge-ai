import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RiRobotLine, RiEyeLine, RiEyeOffLine, RiArrowRightLine, RiShieldCheckLine, RiTrophyLine, RiRocketLine, RiGroupLine, RiCheckLine } from 'react-icons/ri'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const FEATURES = [
  { icon: RiRocketLine,      label: '50+ Coding Problems',   desc: 'Curated DSA practice with AI hints and solutions' },
  { icon: RiShieldCheckLine, label: 'AI Mock Interviews',    desc: 'Real-time feedback on every answer you give' },
  { icon: RiTrophyLine,      label: 'Global Leaderboard',    desc: 'Compete and rank against 10,000+ students' },
  { icon: RiGroupLine,       label: 'Company Prep Hub',      desc: 'Google, Amazon, Microsoft, TCS and more' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email:'', password:'', remember_me:false })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const res = await api.post('/auth/login', form)
      login(res.data.access_token, res.data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password.')
    } finally { setLoading(false) }
  }

  const inputStyle = (focused=false) => ({
    width: '100%', height: 52, padding: '0 16px',
    background: 'rgba(10,22,40,0.8)',
    border: `1.5px solid ${focused ? 'rgba(37,99,235,0.7)' : 'rgba(59,130,246,0.18)'}`,
    borderRadius: 12, fontSize: 15, fontFamily: 'inherit',
    color: '#f0f6ff', outline: 'none',
    boxShadow: focused ? '0 0 0 3px rgba(29,78,216,0.12)' : 'none',
    transition: 'all 0.15s ease',
  })

  return (
    <div style={{ minHeight:'100vh', display:'flex', background:'#03060f' }}>

      {/* ── LEFT PANEL (45%) ── */}
      <motion.div
        initial={{ opacity:0, x:-40 }}
        animate={{ opacity:1, x:0 }}
        transition={{ duration:0.7, ease:[0.22,1,0.36,1] }}
        style={{
          width:'45%', display:'flex', flexDirection:'column', justifyContent:'center',
          padding:'64px 72px', position:'relative', overflow:'hidden',
          background:'linear-gradient(160deg, #040c22 0%, #061530 50%, #040a1e 100%)',
          borderRight:'1px solid rgba(59,130,246,0.12)',
        }}
        className="hidden lg:flex"
      >
        {/* Animated glow blobs */}
        <div style={{position:'absolute',top:'-15%',left:'-10%',width:'65%',height:'65%',background:'radial-gradient(circle, rgba(29,78,216,0.22) 0%, transparent 65%)',pointerEvents:'none'}}/>
        <div style={{position:'absolute',bottom:'5%',right:'-8%',width:'55%',height:'55%',background:'radial-gradient(circle, rgba(14,165,233,0.14) 0%, transparent 65%)',pointerEvents:'none'}}/>
        {/* Grid */}
        <div style={{position:'absolute',inset:0,backgroundImage:'linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px),linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)',backgroundSize:'44px 44px',pointerEvents:'none'}}/>

        <div style={{ position:'relative', zIndex:1, maxWidth:440 }}>
          {/* Logo */}
          <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.15}}
            style={{ display:'flex', alignItems:'center', gap:14, marginBottom:56 }}>
            <div style={{ width:52, height:52, borderRadius:16, background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 0 32px rgba(37,99,235,0.5)' }}>
              <RiRobotLine style={{ color:'white', fontSize:26 }}/>
            </div>
            <div>
              <p style={{ fontSize:20, fontWeight:800, color:'#f0f6ff', letterSpacing:'-0.02em', lineHeight:1 }}>CareerForge AI</p>
              <p style={{ fontSize:10, fontWeight:700, color:'#3b82f6', letterSpacing:'0.1em', marginTop:3 }}>PLACEMENT PLATFORM</p>
            </div>
          </motion.div>

          {/* Hero text */}
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.25}}>
            <h1 style={{ fontSize:42, fontWeight:900, color:'#f0f6ff', letterSpacing:'-0.04em', lineHeight:1.05, marginBottom:16 }}>
              Your AI-Powered<br/>
              <span style={{ background:'linear-gradient(135deg,#93c5fd,#3b82f6,#0ea5e9)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                Placement Coach
              </span>
            </h1>
            <p style={{ fontSize:16, color:'#5a7a9a', lineHeight:1.7, marginBottom:48 }}>
              Master DSA, crack mock interviews, and land your dream job — all in one intelligent platform built for students like you.
            </p>
          </motion.div>

          {/* Feature list */}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {FEATURES.map((f,i) => (
              <motion.div key={f.label}
                initial={{opacity:0,x:-16}} animate={{opacity:1,x:0}} transition={{delay:0.4+i*0.09}}
                style={{ display:'flex', alignItems:'center', gap:16, padding:'16px 20px', borderRadius:14, background:'rgba(29,78,216,0.07)', border:'1px solid rgba(59,130,246,0.13)' }}>
                <div style={{ width:40, height:40, borderRadius:12, background:'rgba(37,99,235,0.2)', border:'1px solid rgba(59,130,246,0.28)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <f.icon style={{ color:'#60a5fa', fontSize:18 }}/>
                </div>
                <div>
                  <p style={{ fontSize:14, fontWeight:700, color:'#f0f6ff', marginBottom:2 }}>{f.label}</p>
                  <p style={{ fontSize:12, color:'#4a6080', lineHeight:1.4 }}>{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── RIGHT PANEL (55%) ── */}
      <motion.div
        initial={{ opacity:0, x:40 }}
        animate={{ opacity:1, x:0 }}
        transition={{ duration:0.7, ease:[0.22,1,0.36,1] }}
        style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'48px 24px', position:'relative' }}
      >
        {/* Soft glow */}
        <div style={{ position:'absolute', top:'35%', left:'50%', transform:'translate(-50%,-50%)', width:480, height:480, background:'radial-gradient(circle, rgba(29,78,216,0.07) 0%, transparent 65%)', pointerEvents:'none' }}/>

        <div style={{ width:'100%', maxWidth:480, position:'relative' }}>
          {/* Mobile logo */}
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:40 }} className="lg:hidden">
            <div style={{ width:40, height:40, borderRadius:12, background:'linear-gradient(135deg,#1d4ed8,#0ea5e9)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <RiRobotLine style={{ color:'white', fontSize:20 }}/>
            </div>
            <span style={{ fontSize:18, fontWeight:800, color:'#f0f6ff' }}>CareerForge AI</span>
          </div>

          <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}} style={{ marginBottom:36 }}>
            <h2 style={{ fontSize:32, fontWeight:900, color:'#f0f6ff', letterSpacing:'-0.03em', marginBottom:8 }}>Welcome back</h2>
            <p style={{ fontSize:15, color:'#4a6080' }}>Sign in to continue your placement journey</p>
          </motion.div>

          {error && (
            <motion.div initial={{opacity:0,scale:0.97}} animate={{opacity:1,scale:1}}
              style={{ marginBottom:24, padding:'14px 16px', borderRadius:12, background:'rgba(244,63,94,0.08)', border:'1px solid rgba(244,63,94,0.25)', color:'#fca5a5', fontSize:14, display:'flex', alignItems:'center', gap:8 }}>
              ⚠️ {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:20 }}>
            {/* Email */}
            <div>
              <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#5a7a9a', letterSpacing:'0.05em', textTransform:'uppercase', marginBottom:8 }}>Email Address</label>
              <input type="email" value={form.email} required placeholder="you@example.com"
                onChange={e=>setForm(f=>({...f,email:e.target.value}))}
                style={inputStyle()}
                onFocus={e=>Object.assign(e.target.style,{border:'1.5px solid rgba(37,99,235,0.7)',boxShadow:'0 0 0 3px rgba(29,78,216,0.12)'})}
                onBlur={e=>Object.assign(e.target.style,{border:'1.5px solid rgba(59,130,246,0.18)',boxShadow:'none'})}
              />
            </div>

            {/* Password */}
            <div>
              <label style={{ display:'block', fontSize:12, fontWeight:700, color:'#5a7a9a', letterSpacing:'0.05em', textTransform:'uppercase', marginBottom:8 }}>Password</label>
              <div style={{ position:'relative' }}>
                <input type={showPass?'text':'password'} value={form.password} required placeholder="Enter your password"
                  onChange={e=>setForm(f=>({...f,password:e.target.value}))}
                  style={{...inputStyle(), paddingRight:48}}
                  onFocus={e=>Object.assign(e.target.style,{border:'1.5px solid rgba(37,99,235,0.7)',boxShadow:'0 0 0 3px rgba(29,78,216,0.12)'})}
                  onBlur={e=>Object.assign(e.target.style,{border:'1.5px solid rgba(59,130,246,0.18)',boxShadow:'none'})}
                />
                <button type="button" onClick={()=>setShowPass(s=>!s)}
                  style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'#4a6a8a', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', padding:4 }}>
                  {showPass ? <RiEyeOffLine style={{fontSize:18}}/> : <RiEyeLine style={{fontSize:18}}/>}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }}>
                <div onClick={()=>setForm(f=>({...f,remember_me:!f.remember_me}))}
                  style={{ width:20, height:20, borderRadius:6, border:`1.5px solid ${form.remember_me?'#2563eb':'rgba(59,130,246,0.25)'}`, background:form.remember_me?'#2563eb':'transparent', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', transition:'all 0.15s ease' }}>
                  {form.remember_me && <RiCheckLine style={{color:'white',fontSize:13}}/>}
                </div>
                <span style={{ fontSize:13, color:'#5a7a9a' }}>Remember me (7 days)</span>
              </label>
              <Link to="/forgot-password" style={{ fontSize:13, fontWeight:600, color:'#3b82f6', textDecoration:'none' }}>
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <motion.button type="submit" disabled={loading}
              whileHover={{scale:1.01,filter:'brightness(1.08)'}} whileTap={{scale:0.98}}
              style={{
                width:'100%', height:52, borderRadius:13, background:'linear-gradient(135deg,#1d4ed8,#2563eb,#0ea5e9)',
                color:'white', fontWeight:800, fontSize:16, fontFamily:'inherit',
                border:'1px solid rgba(59,130,246,0.4)', cursor:'pointer',
                boxShadow:'0 4px 24px rgba(29,78,216,0.5), inset 0 1px 0 rgba(147,197,253,0.15)',
                display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                opacity: loading ? 0.7 : 1, marginTop:8,
              }}>
              {loading
                ? <><div style={{width:18,height:18,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'white',borderRadius:'50%',animation:'spin 0.8s linear infinite'}}/><span>Signing in...</span></>
                : <><span>Sign In</span><RiArrowRightLine style={{fontSize:18}}/></>
              }
            </motion.button>
          </form>

          {/* Divider */}
          <div style={{ display:'flex', alignItems:'center', gap:16, margin:'28px 0' }}>
            <div style={{ flex:1, height:1, background:'rgba(59,130,246,0.1)' }}/>
            <span style={{ fontSize:12, color:'#2a4060' }}>New to CareerForge?</span>
            <div style={{ flex:1, height:1, background:'rgba(59,130,246,0.1)' }}/>
          </div>

          <Link to="/register" style={{ textDecoration:'none' }}>
            <motion.div whileHover={{scale:1.01}} whileTap={{scale:0.99}}
              style={{ width:'100%', height:48, borderRadius:13, background:'rgba(29,78,216,0.07)', border:'1px solid rgba(59,130,246,0.25)', color:'#60a5fa', fontWeight:700, fontSize:14, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
              Create a free account →
            </motion.div>
          </Link>

          <p style={{ textAlign:'center', marginTop:20, fontSize:12, color:'#2a4060' }}>
            Free forever · No credit card required
          </p>
        </div>
      </motion.div>

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
