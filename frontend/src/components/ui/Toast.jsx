import { createContext, useContext, useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiCheckLine, RiErrorWarningLine,
  RiInformationLine, RiAlertLine, RiCloseLine,
} from 'react-icons/ri'

/* ─── Context ────────────────────────────────────────────────────────────── */
const ToastContext = createContext(null)

let toastId = 0

const iconMap = {
  success: { Icon: RiCheckLine,          bgStyle: {background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.3)'}, iconCls: 'score-high', barBg: 'linear-gradient(90deg,#059669,#10b981)' },
  error:   { Icon: RiErrorWarningLine,   bgStyle: {background:'rgba(244,63,94,0.1)', border:'1px solid rgba(244,63,94,0.3)'}, iconCls: 'text-rose-400',    barBg: 'linear-gradient(90deg,#e11d48,#f43f5e)' },
  warning: { Icon: RiAlertLine,          bgStyle: {background:'rgba(245,158,11,0.1)',border:'1px solid rgba(245,158,11,0.3)'}, iconCls: 'text-amber-400',   barBg: 'linear-gradient(90deg,#d97706,#f59e0b)' },
  info:    { Icon: RiInformationLine,    bgStyle: {background:'rgba(37,99,235,0.1)', border:'1px solid rgba(59,130,246,0.3)'}, iconCls: 'text-blue-400',    barBg: 'linear-gradient(90deg,#1d4ed8,#3b82f6)' },
}

function ToastItem({ toast, onDismiss }) {
  const { Icon, bgStyle, iconCls, barBg } = iconMap[toast.type] || iconMap.info

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 80, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.9 }}
      transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
      className="relative flex items-start gap-8 w-80 p-4 rounded-2xl overflow-hidden cursor-pointer"
      style={{ ...bgStyle, backdropFilter:'blur(24px)', boxShadow:'0 8px 32px rgba(0,0,0,0.5)' }}
      onClick={() => onDismiss(toast.id)}
    >
      {/* Progress bar */}
      <motion.div
        className="absolute bottom-0 left-0 h-[2px] rounded-full"
        style={{ background: barBg }}
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: toast.duration / 1000, ease: 'linear' }}
      />

      <div className="shrink-0 w-8 h-8 rounded-xl flex items-center justify-center"
        style={{ background: 'rgba(255,255,255,0.06)' }}>
        <Icon className={`text-base ${iconCls}`} />
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        {toast.title && (
          <p className="text-sm font-bold text-white leading-tight">{toast.title}</p>
        )}
        {toast.message && (
          <p className="text-xs mt-0.5 leading-relaxed" style={{ color: '#94b4d4' }}>{toast.message}</p>
        )}
      </div>

      <button
        onClick={e => { e.stopPropagation(); onDismiss(toast.id) }}
        className="shrink-0 p-1 rounded-md transition-colors hover:bg-white/10"
        style={{ color: '#4a6a8a' }}
      >
        <RiCloseLine className="text-sm" />
      </button>
    </motion.div>
  )
}

/* ─── Provider ───────────────────────────────────────────────────────────── */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback((options) => {
    const id = ++toastId
    const duration = options.duration ?? 4000
    const newToast = { id, duration, type: 'info', ...options }
    setToasts((prev) => [...prev.slice(-4), newToast]) // max 5 toasts
    if (duration > 0) setTimeout(() => dismiss(id), duration)
    return id
  }, [dismiss])

  // Shorthand methods
  toast.success = (title, message, opts) => toast({ type: 'success', title, message, ...opts })
  toast.error   = (title, message, opts) => toast({ type: 'error',   title, message, ...opts })
  toast.warning = (title, message, opts) => toast({ type: 'warning', title, message, ...opts })
  toast.info    = (title, message, opts) => toast({ type: 'info',    title, message, ...opts })

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {createPortal(
        <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
          <AnimatePresence mode="popLayout">
            {toasts.map((t) => (
              <div key={t.id} className="pointer-events-auto">
                <ToastItem toast={t} onDismiss={dismiss} />
              </div>
            ))}
          </AnimatePresence>
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  )
}

/* ─── Hook ───────────────────────────────────────────────────────────────── */
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export default ToastProvider
