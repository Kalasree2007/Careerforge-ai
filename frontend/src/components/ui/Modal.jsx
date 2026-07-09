import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { RiCloseLine } from 'react-icons/ri'

/**
 * Modal — sizes: sm | md (default) | lg | xl | full
 * Usage:
 *   <Modal open={open} onClose={close} title="Title">…</Modal>
 */

const sizeMap = {
  sm:   'max-w-sm',
  md:   'max-w-md',
  lg:   'max-w-2xl',
  xl:   'max-w-4xl',
  full: 'max-w-[95vw] max-h-[95vh]',
}

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
  closeOnOverlay = true,
  showClose = true,
  className = '',
}) {
  // Lock body scroll
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Esc key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && open) onClose?.() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            onClick={closeOnOverlay ? onClose : undefined}
          />

          {/* Panel */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              key="modal-panel"
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.25, ease: [0.34, 1.56, 0.64, 1] }}
              className={[
                'pointer-events-auto w-full',
                sizeMap[size] || sizeMap.md,
                'bg-[#12121c] border border-blue-500/[0.14] rounded-2xl shadow-2xl shadow-black/60',
                'flex flex-col max-h-[90vh]',
                className,
              ].join(' ')}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              {(title || showClose) && (
                <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-blue-500/[0.12] shrink-0">
                  <div>
                    {title && <h3 className="text-base font-semibold text-white">{title}</h3>}
                    {subtitle && <p className="text-sm text-[#5a7a9a] mt-0.5">{subtitle}</p>}
                  </div>
                  {showClose && (
                    <button
                      onClick={onClose}
                      className="ml-4 p-1.5 rounded-lg text-[#4a6080] hover:text-white hover:bg-[#0b1a30] transition-colors shrink-0"
                    >
                      <RiCloseLine className="text-lg" />
                    </button>
                  )}
                </div>
              )}

              {/* Body */}
              <div className="px-6 py-5 overflow-y-auto flex-1">
                {children}
              </div>

              {/* Footer */}
              {footer && (
                <div className="px-6 py-4 border-t border-blue-500/[0.12] shrink-0">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}

/* ─── Drawer (slides from right) ────────────────────────────────────────── */
export function Drawer({ open, onClose, title, children, width = 'w-[480px]' }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && open) onClose?.() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            className={`fixed right-0 top-0 h-full z-50 ${width} bg-[#12121c] border-l border-blue-500/[0.14] shadow-2xl flex flex-col`}
          >
            {title && (
              <div className="flex items-center justify-between px-6 py-5 border-b border-blue-500/[0.12]">
                <h3 className="text-base font-semibold text-white">{title}</h3>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-[#4a6080] hover:text-white hover:bg-[#0b1a30] transition-colors"
                >
                  <RiCloseLine className="text-lg" />
                </button>
              </div>
            )}
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}
