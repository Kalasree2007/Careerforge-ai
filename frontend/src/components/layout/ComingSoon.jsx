import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { RiRocketLine, RiArrowLeftLine } from 'react-icons/ri'

/**
 * Reusable coming-soon placeholder for pages not yet built.
 * Each task will replace these with real implementations.
 */
export default function ComingSoon({ title, description, icon = '🚀', taskNumber }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600/20 to-purple-600/20
                   border border-blue-500/20 flex items-center justify-center text-4xl mb-6"
      >
        {icon}
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-2xl font-bold text-white mb-3"
      >
        {title}
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="text-[#5a7a9a] text-sm max-w-sm mb-8 leading-relaxed"
      >
        {description || 'This module is being built. It will be ready in an upcoming task.'}
      </motion.p>

      {taskNumber && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-2 px-4 py-2 rounded-full
                     bg-blue-600/10 border border-blue-500/20 text-blue-400 text-sm mb-6"
        >
          <RiRocketLine />
          <span>Planned for Task {taskNumber}</span>
        </motion.div>
      )}

      <Link
        to="/dashboard"
        className="flex items-center gap-2 text-sm text-[#5a7a9a] hover:text-white transition-colors"
      >
        <RiArrowLeftLine />
        Back to Dashboard
      </Link>
    </div>
  )
}
