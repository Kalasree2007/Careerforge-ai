import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiMenuLine, RiSearchLine, RiBellLine, RiCloseLine,
  RiLogoutBoxLine, RiUserLine, RiSettingsLine,
  RiFireLine, RiFlashlightLine, RiCheckDoubleLine,
  RiCodeSSlashLine, RiTrophyLine, RiRobotLine,
  RiArrowRightLine,
} from 'react-icons/ri'
import { useAuth } from '../../context/AuthContext'

/* ─── Mock notifications ─────────────────────────────────────────────────── */
const MOCK_NOTIFS = [
  { id: 1, type: 'streak',    icon: RiFireLine,         color: 'text-orange-400', bg: 'bg-orange-500/10',
    title: 'Keep your streak!',      body: 'Practice today to maintain your 7-day streak.', time: '2m ago',  read: false },
  { id: 2, type: 'challenge', icon: RiFlashlightLine,   color: 'text-yellow-400', bg: 'bg-yellow-500/10',
    title: 'Daily challenge ready',  body: 'Today\'s coding problem is live. Earn +50 XP!',  time: '1h ago',  read: false },
  { id: 3, type: 'badge',     icon: RiTrophyLine,       color: 'text-blue-400', bg: 'bg-blue-600/10',
    title: 'Badge unlocked!',        body: 'You earned the "First Session" badge.',           time: '3h ago',  read: true  },
  { id: 4, type: 'ai',        icon: RiRobotLine,        color: 'text-cyan-400',   bg: 'bg-cyan-500/10',
    title: 'Resume suggestion',      body: 'Add a skills section to boost your ATS score.',  time: '1d ago',  read: true  },
  { id: 5, type: 'coding',    icon: RiCodeSSlashLine,   color: 'text-violet-400', bg: 'bg-purple-500/10',
    title: 'New problems added',     body: '10 new Graph problems available to practice.',    time: '2d ago',  read: true  },
]

/* ─── Breadcrumb label map ───────────────────────────────────────────────── */
const ROUTE_LABELS = {
  '/dashboard':   'Dashboard',
  '/coding':      'Coding Practice',
  '/aptitude':    'Aptitude',
  '/technical':   'Technical',
  '/resume':      'Resume Builder',
  '/interview':   'Interview Prep',
  '/roadmap':     'Roadmap',
  '/companies':   'Companies',
  '/leaderboard': 'Leaderboard',
  '/analytics':   'Analytics',
  '/profile':     'Profile',
  '/settings':    'Settings',
  '/daily':       'Daily Challenge',
  '/library':     'Study Library',
}

/* ─── Search suggestions ─────────────────────────────────────────────────── */
const QUICK_LINKS = [
  { icon: RiCodeSSlashLine, label: 'Two Sum (Easy)',          sub: 'Coding',    to: '/coding' },
  { icon: RiCodeSSlashLine, label: 'Binary Search',           sub: 'Coding',    to: '/coding' },
  { icon: RiUserLine,       label: 'Tell me about yourself',  sub: 'Interview', to: '/interview' },
  { icon: RiTrophyLine,     label: 'Global Leaderboard',      sub: 'Leaderboard', to: '/leaderboard' },
]

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotifs, setShowNotifs]     = useState(false)
  const [showSearch, setShowSearch]     = useState(false)
  const [searchQuery, setSearchQuery]   = useState('')
  const [notifs, setNotifs]             = useState(MOCK_NOTIFS)

  const userMenuRef  = useRef(null)
  const notifRef     = useRef(null)
  const searchRef    = useRef(null)
  const searchInputRef = useRef(null)

  const unreadCount = notifs.filter((n) => !n.read).length
  const currentLabel = ROUTE_LABELS[location.pathname] || 'CareerForge AI'

  /* Close menus on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target))  setShowUserMenu(false)
      if (notifRef.current && !notifRef.current.contains(e.target))        setShowNotifs(false)
      if (searchRef.current && !searchRef.current.contains(e.target))      setShowSearch(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  /* Ctrl+K shortcut */
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setShowSearch(true)
        setTimeout(() => searchInputRef.current?.focus(), 50)
      }
      if (e.key === 'Escape') { setShowSearch(false); setSearchQuery('') }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  const handleLogout = () => { logout(); navigate('/login') }
  const markAllRead  = () => setNotifs((n) => n.map((x) => ({ ...x, read: true })))

  const filteredLinks = searchQuery.trim()
    ? QUICK_LINKS.filter((l) => l.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : QUICK_LINKS

  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 68,
      paddingLeft: 24,
      paddingRight: 24,
      background: 'rgba(3,6,15,0.92)',
      borderBottom: '1px solid rgba(59,130,246,0.13)',
      boxShadow: '0 2px 24px rgba(0,0,0,0.3)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      flexShrink: 0,
      zIndex: 10,
      position: 'relative',
    }}>
      {/* ── Left ── */}
      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
        <button
          onClick={onMenuClick}
          style={{ padding:'8px', borderRadius:10, color:'#5a7a9a', background:'transparent', border:'none', cursor:'pointer', display:'flex', alignItems:'center' }}
          className="lg:hidden hover:text-white hover:bg-[#0b1a30] transition-colors"
        >
          <RiMenuLine style={{ fontSize:20 }} />
        </button>

        {/* Page title */}
        <div className="hidden md:block">
          <p style={{ fontSize:15, fontWeight:700, color:'#f0f6ff', lineHeight:1 }}>{currentLabel}</p>
          <p style={{ fontSize:11, color:'#3a5070', marginTop:3 }}>CareerForge AI</p>
        </div>
      </div>

      {/* ── Center — Search ── */}
      <div ref={searchRef} style={{ position:'absolute', left:'50%', transform:'translateX(-50%)' }}>
        <button
          onClick={() => { setShowSearch(true); setTimeout(() => searchInputRef.current?.focus(), 50) }}
          className="hidden md:flex"
          style={{
            alignItems:'center', gap:12,
            height: 40, padding:'0 16px', borderRadius:12, width:320,
            background:'rgba(10,22,40,0.8)', border:'1px solid rgba(59,130,246,0.18)',
            color:'#4a6080', cursor:'pointer', fontSize:14, fontFamily:'inherit',
          }}
        >
          <RiSearchLine style={{ flexShrink:0 }} />
          <span>Search anything...</span>
          <span style={{
            marginLeft:'auto', fontSize:10, padding:'2px 6px', borderRadius:5, fontFamily:'monospace',
            background:'rgba(37,99,235,0.15)', border:'1px solid rgba(59,130,246,0.25)', color:'#60a5fa',
          }}>⌘K</span>
        </button>

        {/* Search dropdown */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -6 }}
              transition={{ duration: 0.18 }}
              className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[480px]
                         rounded-2xl shadow-2xl overflow-hidden"
              style={{background:'rgba(6,14,28,0.97)', border:'1px solid rgba(59,130,246,0.22)', boxShadow:'0 24px 64px rgba(0,0,0,0.7), 0 0 40px rgba(29,78,216,0.15)'}}
            >
              {/* Input */}
              <div className="flex items-center gap-8 px-4 py-3 border-b border-blue-500/[0.12]">
                <RiSearchLine className="text-[#5a7a9a] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search problems, topics, companies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-white placeholder-slate-600
                             focus:outline-none"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')}
                          className="text-[#4a6080] hover:text-white transition-colors">
                    <RiCloseLine />
                  </button>
                )}
                <kbd className="text-[10px] bg-[#0b1a30] border border-blue-500/[0.14]
                                text-[#4a6080] px-1.5 py-0.5 rounded font-mono">ESC</kbd>
              </div>

              {/* Quick links */}
              <div className="py-2">
                <p className="text-[10px] font-semibold text-[#3a5070] uppercase tracking-wider px-4 mb-1">
                  {searchQuery ? 'Results' : 'Quick Access'}
                </p>
                {filteredLinks.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-[#4a6080]">No results found</p>
                ) : (
                  filteredLinks.map((item, i) => (
                    <button
                      key={i}
                      onClick={() => { navigate(item.to); setShowSearch(false); setSearchQuery('') }}
                      className="w-full flex items-center gap-8 px-4 py-2.5 hover:bg-[#0a1628]
                                 transition-colors text-left"
                    >
                      <div className="w-7 h-7 rounded-lg bg-blue-600/10 border border-blue-500/20
                                      flex items-center justify-center shrink-0">
                        <item.icon className="text-blue-400 text-sm" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-white font-medium">{item.label}</p>
                        <p className="text-[11px] text-[#4a6080]">{item.sub}</p>
                      </div>
                      <RiArrowRightLine className="text-[#3a5070] text-sm" />
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Right ── */}
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        {/* XP chip */}
        <div className="hidden lg:flex" style={{
          alignItems:'center', gap:6, padding:'5px 12px', borderRadius:99,
          background:'rgba(29,78,216,0.15)', border:'1px solid rgba(59,130,246,0.3)',
        }}>
          <div style={{ width:6, height:6, borderRadius:'50%', background:'#60a5fa', animation:'pulse 2s infinite' }}/>
          <span style={{ fontSize:12, fontWeight:700, color:'#93c5fd' }}>{user?.xp ?? 0} XP</span>
        </div>

        {/* Streak chip */}
        <div className="hidden lg:flex" style={{
          alignItems:'center', gap:5, padding:'5px 12px', borderRadius:99,
          background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.3)',
        }}>
          <RiFireLine style={{ color:'#f59e0b', fontSize:14 }}/>
          <span style={{ fontSize:12, fontWeight:700, color:'#fbbf24' }}>{user?.streak ?? 0}</span>
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => { setShowNotifs(!showNotifs); setShowUserMenu(false) }}
            className="relative p-2 rounded-xl text-[#5a7a9a] hover:text-white
                       hover:bg-[#0b1a30] transition-colors"
          >
            <RiBellLine className="text-lg" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1
                               bg-blue-600 text-white text-[9px] font-bold rounded-full
                               flex items-center justify-center leading-none">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification panel */}
          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -6 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 top-full mt-2 w-84
                           rounded-2xl shadow-2xl overflow-hidden z-50"
              style={{background:'rgba(6,14,28,0.97)', border:'1px solid rgba(59,130,246,0.22)', boxShadow:'0 20px 60px rgba(0,0,0,0.7), 0 0 40px rgba(29,78,216,0.12)', width:'320px'}}
              >
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-blue-500/[0.12]">
                  <h4 className="text-sm font-semibold text-white">Notifications</h4>
                  <button onClick={markAllRead}
                          className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors">
                    <RiCheckDoubleLine />
                    Mark all read
                  </button>
                </div>

                {/* List */}
                <div className="max-h-80 overflow-y-auto">
                  {notifs.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => setNotifs((prev) =>
                        prev.map((x) => x.id === n.id ? { ...x, read: true } : x)
                      )}
                      className={`flex gap-8 px-4 py-3 cursor-pointer transition-colors
                                  hover:bg-[#0a1628]
                                  ${!n.read ? 'bg-blue-600/[0.04]' : ''}`}
                    >
                      <div className={`w-8 h-8 rounded-xl ${n.bg} flex items-center
                                       justify-center shrink-0 mt-0.5`}>
                        <n.icon className={`text-sm ${n.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold text-white truncate">{n.title}</p>
                          {!n.read && (
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-[#4a6080] mt-0.5 leading-relaxed line-clamp-2">
                          {n.body}
                        </p>
                        <p className="text-[10px] text-[#3a5070] mt-1">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-4 py-2.5 border-t border-blue-500/[0.10]">
                  <button className="w-full text-xs text-blue-400 hover:text-blue-300
                                     transition-colors text-center py-1">
                    View all notifications
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User menu */}
        <div ref={userMenuRef} className="relative">
          <button
            onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifs(false) }}
            className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-xl
                       hover:bg-[#0b1a30] transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500
                            flex items-center justify-center text-white text-xs font-bold shrink-0">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-white leading-tight truncate max-w-[100px]">
                {user?.name?.split(' ')[0] || 'Student'}
              </p>
              <p className="text-[10px] text-[#4a6080]">Level {user?.level || 1}</p>
            </div>
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -6 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 top-full mt-2 w-56
                           rounded-2xl shadow-2xl overflow-hidden z-50"
              style={{background:'rgba(6,14,28,0.97)', border:'1px solid rgba(59,130,246,0.22)', boxShadow:'0 20px 60px rgba(0,0,0,0.7), 0 0 40px rgba(29,78,216,0.12)'}}
              >
                {/* Profile summary */}
                <div className="px-4 py-4 border-b border-blue-500/[0.12]">
                  <div className="flex items-center gap-8">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500
                                    flex items-center justify-center text-white text-sm font-bold">
                      {user?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                      <p className="text-[11px] text-[#4a6080] truncate">{user?.email}</p>
                    </div>
                  </div>
                  {/* XP bar */}
                  <div className="mt-3 px-0.5">
                    <div className="flex justify-between text-[10px] text-[#4a6080] mb-1">
                      <span>{user?.xp ?? 0} XP</span>
                      <span>Level {user?.level || 1}</span>
                    </div>
                    <div className="h-2.5 bg-white/[0.07] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all"
                        style={{ width: '45%' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Menu items */}
                <div className="py-1.5">
                  {[
                    { icon: RiUserLine,     label: 'Profile',  to: '/profile' },
                    { icon: RiSettingsLine, label: 'Settings', to: '/settings' },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-8 px-4 py-2.5 text-sm text-[#94b4d4]
                                 hover:bg-[#0a1628] hover:text-white transition-colors"
                    >
                      <item.icon className="text-[#4a6080]" />
                      {item.label}
                    </Link>
                  ))}
                </div>

                <div className="border-t border-blue-500/[0.12] py-1.5">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-8 w-full px-4 py-2.5 text-sm
                               text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <RiLogoutBoxLine />
                    Sign out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
