import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiDashboardLine, RiDashboardFill,
  RiCodeSSlashLine, RiCodeSSlashFill,
  RiCalculatorLine, RiCalculatorFill,
  RiBookOpenLine, RiBookOpenFill,
  RiFileTextLine, RiFileTextFill,
  RiUserVoiceLine, RiUserVoiceFill,
  RiMapLine, RiMapFill,
  RiBuildingLine, RiBuildingFill,
  RiTrophyLine, RiTrophyFill,
  RiLineChartLine, RiLineChartFill,
  RiUserLine, RiUserFill,
  RiSettingsLine, RiSettingsFill,
  RiRobotLine, RiFlashlightLine,
  RiArrowLeftSLine, RiArrowRightSLine,
  RiBookmarkLine, RiNotification3Line,
} from 'react-icons/ri'
import { useAuth } from '../../context/AuthContext'

/* ─── Nav structure with section grouping ───────────────────────────────── */
const NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard',   icon: RiDashboardLine,   iconActive: RiDashboardFill,   label: 'Dashboard',  badge: null },
      { to: '/daily',       icon: RiFlashlightLine,  iconActive: RiFlashlightLine,  label: 'Daily',      badge: 'NEW' },
    ],
  },
  {
    label: 'Practice',
    items: [
      { to: '/coding',      icon: RiCodeSSlashLine,  iconActive: RiCodeSSlashFill,  label: 'Coding',     badge: null },
      { to: '/aptitude',    icon: RiCalculatorLine,  iconActive: RiCalculatorFill,  label: 'Aptitude',   badge: null },
      { to: '/technical',   icon: RiBookOpenLine,    iconActive: RiBookOpenFill,    label: 'Technical',  badge: null },
      { to: '/interview',   icon: RiUserVoiceLine,   iconActive: RiUserVoiceFill,   label: 'Interview',  badge: null },
    ],
  },
  {
    label: 'Tools',
    items: [
      { to: '/resume',      icon: RiFileTextLine,    iconActive: RiFileTextFill,    label: 'Resume',     badge: null },
      { to: '/roadmap',     icon: RiMapLine,         iconActive: RiMapFill,         label: 'Roadmap',    badge: null },
      { to: '/companies',   icon: RiBuildingLine,    iconActive: RiBuildingFill,    label: 'Companies',  badge: null },
      { to: '/library',     icon: RiBookmarkLine,    iconActive: RiBookmarkLine,    label: 'Library',    badge: null },
    ],
  },
  {
    label: 'Compete',
    items: [
      { to: '/leaderboard', icon: RiTrophyLine,      iconActive: RiTrophyFill,      label: 'Leaderboard', badge: null },
      { to: '/analytics',   icon: RiLineChartLine,   iconActive: RiLineChartFill,   label: 'Analytics',   badge: null },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile',     icon: RiUserLine,        iconActive: RiUserFill,        label: 'Profile',    badge: null },
      { to: '/settings',    icon: RiSettingsLine,    iconActive: RiSettingsFill,    label: 'Settings',   badge: null },
    ],
  },
]

/* ─── XP level progress ─────────────────────────────────────────────────── */
function xpToNextLevel(xp, level) {
  const threshold = level * 500
  return { pct: Math.min(100, Math.round((xp % threshold) / threshold * 100)), threshold }
}

export default function Sidebar({ open, onToggle }) {
  const { user } = useAuth()
  const location = useLocation()
  const [hoveredItem, setHoveredItem] = useState(null)

  const { pct } = xpToNextLevel(user?.xp || 0, user?.level || 1)

  return (
    <motion.aside
      animate={{ width: open ? 260 : 68 }}
      transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
      className="relative flex flex-col h-full shrink-0 overflow-hidden z-20"
      style={{background:'linear-gradient(180deg, #030912 0%, #050e20 50%, #030a18 100%)', borderRight:'1px solid rgba(59,130,246,0.14)', boxShadow:'4px 0 40px rgba(0,0,0,0.6)'}}
    >
      {/* ── Logo ── */}
      <div style={{ display:'flex', alignItems:'center', gap:12, padding:'0 20px', height:68, borderBottom:'1px solid rgba(59,130,246,0.12)', flexShrink:0 }}>
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-lg"
          style={{background:'linear-gradient(135deg, #1d4ed8, #0ea5e9)', boxShadow:'0 0 20px rgba(37,99,235,0.5)'}}
        >
          <RiRobotLine className="text-white text-base" />
        </motion.div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              <p className="text-sm font-bold text-white tracking-tight whitespace-nowrap">CareerForge</p>
              <p className="text-[10px] whitespace-nowrap font-semibold tracking-wider" style={{color:'#60a5fa'}}>AI PLATFORM</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Nav ── */}
      <nav style={{ flex:1, overflowY:'auto', overflowX:'hidden', padding:'20px 12px', display:'flex', flexDirection:'column', gap:24 }}
        className="scrollbar-thin scrollbar-thumb-white/10">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            {/* Section label */}
            <AnimatePresence>
              {open && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] font-semibold text-[#3a5070] uppercase tracking-widest
                             px-3 mb-1.5 whitespace-nowrap"
                >
                  {section.label}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Items */}
            <div className="space-y-1">
              {section.items.map(({ to, icon: Icon, iconActive: IconActive, label, badge }) => {
                const isActive = location.pathname === to || location.pathname.startsWith(to + '/')

                return (
                  <NavLink
                    key={to}
                    to={to}
                    onMouseEnter={() => setHoveredItem(to)}
                    onMouseLeave={() => setHoveredItem(null)}
                    style={isActive ? {
                      display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:12,
                      background:'linear-gradient(135deg, rgba(29,78,216,0.35), rgba(14,165,233,0.15))',
                      border:'1px solid rgba(59,130,246,0.35)',
                      boxShadow:'0 4px 16px rgba(29,78,216,0.2), inset 0 1px 0 rgba(147,197,253,0.06)',
                      color:'white', textDecoration:'none', transition:'all 0.15s ease', position:'relative',
                    } : {
                      display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:12,
                      color:'#5a7a9a', textDecoration:'none', transition:'all 0.15s ease', position:'relative',
                      border:'1px solid transparent',
                    }}
                    className={!isActive ? 'hover:text-white hover:bg-[#0a1628]' : ''}
                  >
                    {/* Active pill */}
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active"
                        className="absolute inset-0 rounded-xl"
                        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                      />
                    )}

                    {/* Icon */}
                    <span style={{ flexShrink:0, fontSize:18, lineHeight:1 }}>
                      {isActive ? <IconActive /> : <Icon />}
                    </span>

                    {/* Label */}
                    <AnimatePresence>
                      {open && (
                        <motion.span
                          initial={{ opacity:0, x:-4 }}
                          animate={{ opacity:1, x:0 }}
                          exit={{ opacity:0 }}
                          transition={{ duration:0.15 }}
                          style={{ fontSize:14, fontWeight:600, whiteSpace:'nowrap', flex:1 }}
                        >
                          {label}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {/* Badge */}
                    {badge && open && (
                      <span className="relative z-10 text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0"
                        style={{background:'rgba(37,99,235,0.25)', color:'#93c5fd', border:'1px solid rgba(59,130,246,0.4)'}}>
                        {badge}
                      </span>
                    )}

                    {/* Collapsed tooltip */}
                    {!open && hoveredItem === to && (
                      <div className="absolute left-full ml-3 px-4 py-2.5 bg-[#1a1a28] text-white text-xs
                                      rounded-lg whitespace-nowrap z-50 border border-blue-500/[0.14] shadow-xl
                                      pointer-events-none">
                        {label}
                        {badge && (
                          <span className="ml-2 text-[9px] bg-blue-600/20 text-blue-300 px-1 py-0.5 rounded">
                            {badge}
                          </span>
                        )}
                        {/* Arrow */}
                        <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-[#1a1a28]
                                        border-l border-t border-blue-500/[0.14] rotate-[-45deg]" />
                      </div>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ── User card ── */}
      <div style={{ padding:'12px', borderTop:'1px solid rgba(59,130,246,0.12)', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, padding:'12px', borderRadius:12, background:'rgba(29,78,216,0.08)', border:'1px solid rgba(59,130,246,0.14)', cursor:'pointer', transition:'background 0.15s ease' }}
          className="hover:bg-blue-500/[0.12]">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{background:'linear-gradient(135deg, #1d4ed8, #0ea5e9)'}}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400"
              style={{border:'2px solid #030912', boxShadow:'0 0 8px rgba(16,185,129,0.6)'}} />
          </div>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex-1 overflow-hidden"
              >
                <p className="text-xs font-semibold text-white truncate leading-tight">
                  {user?.name || 'Student'}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1 bg-[#0d1f38] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{background:'linear-gradient(90deg,#1d4ed8,#0ea5e9)', boxShadow:'0 0 8px rgba(37,99,235,0.6)'}}
                    />
                  </div>
                  <span className="text-[9px] text-[#4a6080] font-medium shrink-0">
                    Lv.{user?.level || 1}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Collapse toggle ── */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-16 translate-y-4 w-6 h-6 rounded-full
                   flex items-center justify-center text-xs z-30 transition-all shadow-lg"
        style={{background:'#0a1628', border:'1px solid rgba(59,130,246,0.35)', color:'#60a5fa', boxShadow:'0 2px 12px rgba(0,0,0,0.5), 0 0 12px rgba(37,99,235,0.2)'}}
      >
        {open ? <RiArrowLeftSLine /> : <RiArrowRightSLine />}
      </button>
    </motion.aside>
  )
}
