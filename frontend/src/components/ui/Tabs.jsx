import { useState } from 'react'
import { motion } from 'framer-motion'

/**
 * Tabs — two visual styles
 *   variant="pills"     — floating pill indicator (default)
 *   variant="underline" — bottom border indicator
 *   variant="cards"     — each tab is a mini-card
 *
 * Usage:
 *   <Tabs tabs={[{ key:'a', label:'Tab A', icon:<Icon/> }]} defaultTab="a">
 *     {(active) => <div>{active === 'a' && <ContentA/>}</div>}
 *   </Tabs>
 *
 * Or controlled:
 *   <Tabs tabs={tabs} activeTab={tab} onTabChange={setTab} />
 */

export default function Tabs({
  tabs = [],
  defaultTab,
  activeTab: controlledTab,
  onTabChange,
  variant = 'pills',
  children,
  className = '',
  tabBarClass = '',
  fullWidth = false,
}) {
  const [internalTab, setInternalTab] = useState(defaultTab || tabs[0]?.key)
  const active = controlledTab !== undefined ? controlledTab : internalTab

  const handleChange = (key) => {
    if (!controlledTab) setInternalTab(key)
    onTabChange?.(key)
  }

  /* Pills */
  if (variant === 'pills') {
    return (
      <div className={className}>
        <div className={`flex ${fullWidth ? 'w-full' : 'w-fit'} p-1 bg-[#0a1628] rounded-xl border border-blue-500/[0.12] gap-0.5 ${tabBarClass}`}>
          {tabs.map((tab) => {
            const isActive = active === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => handleChange(tab.key)}
                disabled={tab.disabled}
                className={`
                  relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                  transition-colors duration-150 select-none
                  ${fullWidth ? 'flex-1 justify-center' : ''}
                  ${isActive ? 'text-white' : 'text-[#5a7a9a] hover:text-[#c0d8f0]'}
                  ${tab.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                {isActive && (
                  <motion.div
                    layoutId="tab-pill"
                    className="absolute inset-0 bg-gradient-to-r from-indigo-600/90 to-purple-600/90 rounded-lg shadow-lg shadow-indigo-500/20"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative flex items-center gap-2">
                  {tab.icon && <span className="text-base">{tab.icon}</span>}
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-[#0d1f38] text-[#5a7a9a]'}`}>
                      {tab.count}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        {children && (
          <div className="mt-4">
            {typeof children === 'function' ? children(active) : children}
          </div>
        )}
      </div>
    )
  }

  /* Underline */
  if (variant === 'underline') {
    return (
      <div className={className}>
        <div className={`flex border-b border-blue-500/[0.15] gap-0 ${tabBarClass}`}>
          {tabs.map((tab) => {
            const isActive = active === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => handleChange(tab.key)}
                disabled={tab.disabled}
                className={`
                  relative flex items-center gap-2 px-4 py-3 text-sm font-medium
                  transition-colors duration-150 select-none border-b-2 -mb-px
                  ${isActive
                    ? 'text-blue-400 border-indigo-500'
                    : 'text-[#5a7a9a] hover:text-[#c0d8f0] border-transparent'}
                  ${tab.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                {tab.icon && <span>{tab.icon}</span>}
                {tab.label}
                {tab.count !== undefined && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#0d1f38] text-[#5a7a9a]">
                    {tab.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {children && (
          <div className="mt-4">
            {typeof children === 'function' ? children(active) : children}
          </div>
        )}
      </div>
    )
  }

  /* Cards */
  return (
    <div className={className}>
      <div className={`flex gap-2 ${tabBarClass}`}>
        {tabs.map((tab) => {
          const isActive = active === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => handleChange(tab.key)}
              disabled={tab.disabled}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                border transition-all duration-200 select-none
                ${isActive
                  ? 'bg-blue-600/15 border-blue-500/40 text-blue-300 shadow-sm'
                  : 'bg-[#091525] border-blue-500/[0.12] text-[#5a7a9a] hover:bg-[#0b1a30] hover:text-[#c0d8f0]'}
                ${tab.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              {tab.icon && <span>{tab.icon}</span>}
              {tab.label}
            </button>
          )
        })}
      </div>

      {children && (
        <div className="mt-4">
          {typeof children === 'function' ? children(active) : children}
        </div>
      )}
    </div>
  )
}
