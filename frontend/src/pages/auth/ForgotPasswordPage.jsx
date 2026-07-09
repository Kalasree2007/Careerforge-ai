import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RiMailLine, RiArrowLeftLine, RiCheckLine } from 'react-icons/ri'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Link to="/login" className="flex items-center gap-2 text-[#5a7a9a] hover:text-white text-sm mb-8 transition-colors">
          <RiArrowLeftLine /> Back to login
        </Link>

        {!sent ? (
          <>
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center mb-6">
              <RiMailLine className="text-blue-400 text-xl" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Forgot password?</h2>
            <p className="text-[#5a7a9a] text-sm mb-8">Enter your email and we'll send you a reset link.</p>

            <form onSubmit={handleSubmit} className="space-y-12">
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#0a1628] border border-blue-500/[0.14] rounded-lg px-4 py-3 text-white text-sm
                           placeholder-slate-600 focus:outline-none focus:border-indigo-500/70 transition-colors"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-lg font-medium text-sm text-white
                           bg-gradient-to-r from-blue-700 to-cyan-600 hover:from-indigo-500 hover:to-purple-500 transition-all"
              >
                Send reset link
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
              <RiCheckLine className="text-green-400 text-2xl" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
            <p className="text-[#5a7a9a] text-sm mb-6">We've sent a password reset link to <span className="text-white">{email}</span></p>
            <Link to="/login" className="text-blue-400 hover:text-blue-300 text-sm transition-colors">
              Back to login
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  )
}
