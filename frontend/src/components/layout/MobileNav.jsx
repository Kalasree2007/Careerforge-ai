import { NavLink } from 'react-router-dom'
import {
  RiDashboardLine, RiDashboardFill,
  RiCodeSSlashLine, RiCodeSSlashFill,
  RiTrophyLine, RiTrophyFill,
  RiUserLine, RiUserFill,
  RiApps2Line, RiApps2Fill,
} from 'react-icons/ri'

const MOBILE_NAV = [
  { to: '/dashboard',   icon: RiDashboardLine,  activeIcon: RiDashboardFill,  label: 'Home' },
  { to: '/coding',      icon: RiCodeSSlashLine, activeIcon: RiCodeSSlashFill, label: 'Code' },
  { to: '/leaderboard', icon: RiTrophyLine,     activeIcon: RiTrophyFill,     label: 'Rank' },
  { to: '/profile',     icon: RiUserLine,       activeIcon: RiUserFill,       label: 'Profile' },
  { to: '/settings',    icon: RiApps2Line,      activeIcon: RiApps2Fill,      label: 'More' },
]

export default function MobileNav() {
  return (
    <nav className="flex items-center justify-around px-2 pb-safe-bottom pt-2
                    bg-[#030912]/95 backdrop-blur-xl border-t border-blue-500/[0.12]
                    shrink-0 h-16">
      {MOBILE_NAV.map(({ to, icon: Icon, activeIcon: ActiveIcon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => `
            flex flex-col items-center gap-1 px-3 py-1 rounded-xl
            transition-colors duration-150
            ${isActive ? 'text-blue-400' : 'text-[#4a6080]'}
          `}
        >
          {({ isActive }) => (
            <>
              <span className="text-xl">
                {isActive ? <ActiveIcon /> : <Icon />}
              </span>
              <span className="text-[9px] font-medium">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
