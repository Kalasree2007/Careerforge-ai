import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * Tooltip — wrapper that shows a floating label on hover
 * placements: top (default) | bottom | left | right
 *
 * Usage:
 *   <Tooltip content="Edit profile">
 *     <button>…</button>
 *   </Tooltip>
 */

export default function Tooltip({
  children,
  content,
  placement = 'top',
  delay = 300,
  className = '',
  disabled = false,
}) {
  const [visible, setVisible] = useState(false)
  const [coords, setCoords] = useState({ x: 0, y: 0 })
  const triggerRef = useRef(null)
  const timerRef = useRef(null)

  if (!content || disabled) return children

  const show = () => {
    timerRef.current = setTimeout(() => {
      if (!triggerRef.current) return
      const r = triggerRef.current.getBoundingClientRect()
      const GAP = 8
      let x = r.left + r.width / 2
      let y = r.top - GAP

      if (placement === 'bottom') y = r.bottom + GAP
      if (placement === 'left')  { x = r.left - GAP; y = r.top + r.height / 2 }
      if (placement === 'right') { x = r.right + GAP; y = r.top + r.height / 2 }

      setCoords({ x, y, placement })
      setVisible(true)
    }, delay)
  }

  const hide = () => {
    clearTimeout(timerRef.current)
    setVisible(false)
  }

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const transformOrigin = {
    top:    'translateX(-50%) translateY(-100%)',
    bottom: 'translateX(-50%)',
    left:   'translateX(-100%) translateY(-50%)',
    right:  'translateY(-50%)',
  }[placement] || 'translateX(-50%) translateY(-100%)'

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className="inline-flex"
      >
        {children}
      </span>

      {createPortal(
        <AnimatePresence>
          {visible && (
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              transition={{ duration: 0.14 }}
              className={`
                fixed z-[9998] pointer-events-none
                px-2.5 py-1.5 text-xs font-medium text-white
                bg-[#1e1e2e] border border-white/[0.12] rounded-lg
                shadow-xl shadow-black/40 whitespace-nowrap
                ${className}
              `}
              style={{
                left: coords.x,
                top: coords.y,
                transform: transformOrigin,
              }}
            >
              {content}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  )
}
