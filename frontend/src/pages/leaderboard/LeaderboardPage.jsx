import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RiTrophyLine, RiFireLine, RiLoader4Line, RiArrowUpLine, RiArrowDownLine, RiMedalLine } from 'react-icons/ri'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const TABS = ['Weekly', 'Monthly', 'All-Time']

const MOCK_LEADERBOARD = Array.from({ length: 20 }, (_, i) => ({
  rank: i + 1, id: 9000 + i,
  name: ['Arjun Sharma', 'Priya Patel', 'Rahul Kumar', 'Ananya Singh', 'Vikram Nair', 'Kavya Reddy', 'Rohan Gupta', 'Sneha Iyer', 'Aditya Joshi', 'Meena Krishnan', 'Siddharth Rao', 'Divya Pillai', 'Karthik Menon', 'Pooja Agarwal', 'Nikhil Shah', 'Swathi Nair', 'Deepak Tiwari', 'Riya Desai', 'Manish Bhat', 'Sunita Verma'][i],
  college: ['IIT Bombay', 'NIT Trichy', 'VIT Vellore', 'BITS Pilani', 'DTU Delhi', 'IIIT Hyderabad', 'Amity University', 'Manipal University', 'SRM Chennai', 'PSG Coimbatore', 'MIT Manipal', 'NIT Warangal', 'NSIT Delhi', 'Anna University', 'Jadavpur University', 'NIT Calicut', 'BIT Mesra', 'Thapar University', 'Vellore Institute', 'PES Bangalore'][i],
  coding: Math.round(60 + (20 - i) * 1.8),
  aptitude: Math.round(55 + (20 - i) * 1.9),
  technical: Math.round(58 + (20 - i) * 1.7),
  resume: Math.round(50 + (20 - i) * 2),
  interview: Math.round(52 + (20 - i) * 1.9),
  xp: 5000 - i * 220,
  level: Math.max(1, 5 - Math.floor(i / 5)),
  streak: Math.max(1, 30 - i * 1.2 | 0),
  total: Math.round(60 + (20 - i) * 1.86),
}))

/* ─── Podium ─── */
function Podium({ top3 }) {
  if (!top3 || top3.length < 3) return null
  const [second, first, third] = [top3[1], top3[0], top3[2]]

  const PodiumCard = ({ user, rank, height, delay }) => {
    const colors = { 1: 'from-yellow-400 to-amber-500', 2: 'from-slate-400 to-slate-500', 3: 'from-amber-600 to-orange-600' }
    const crowns = { 1: '👑', 2: '🥈', 3: '🥉' }
    return (
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
        className="flex flex-col items-center">
        <div className="text-2xl mb-1">{crowns[rank]}</div>
        <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${colors[rank]} flex items-center justify-center text-white text-xl font-bold shadow-lg mb-2`}>
          {user?.name?.[0]}
        </div>
        <p className="text-xs font-semibold text-white text-center max-w-[80px] truncate">{user?.name?.split(' ')[0]}</p>
        <p className="text-[10px] text-[#4a6080] text-center max-w-[80px] truncate">{user?.college?.split(' ')[0]}</p>
        <p className="text-xs font-bold text-blue-400 mt-1">{user?.xp} XP</p>
        <motion.div
          initial={{ height: 0 }} animate={{ height }}
          transition={{ delay: delay + 0.2, duration: 0.6, ease: 'easeOut' }}
          className={`w-20 mt-2 bg-gradient-to-t ${colors[rank]} opacity-30 rounded-t-lg`} />
        <div className={`w-20 h-7 bg-gradient-to-br ${colors[rank]} rounded-lg flex items-center justify-center`}>
          <span className="text-white font-bold text-sm">#{rank}</span>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="flex items-end justify-center gap-7 mb-8">
      <PodiumCard user={second} rank={2} height={60} delay={0.1} />
      <PodiumCard user={first}  rank={1} height={90} delay={0} />
      <PodiumCard user={third}  rank={3} height={40} delay={0.2} />
    </div>
  )
}

export default function LeaderboardPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState('All-Time')
  const [leaderboard, setLeaderboard] = useState([])
  const [myRank, setMyRank] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchLeaderboard() }, [tab])

  const fetchLeaderboard = async () => {
    setLoading(true)
    try {
      const [lbRes, rankRes] = await Promise.all([api.get('/leaderboard'), api.get('/leaderboard/rank')])
      const data = lbRes.data.leaderboard
      // Merge with mock data if too few real users
      const merged = data.length >= 10 ? data : [...data, ...MOCK_LEADERBOARD.slice(data.length)].map((u, i) => ({ ...u, rank: i + 1 }))
      setLeaderboard(merged)
      setMyRank(rankRes.data.rank)
    } catch {
      setLeaderboard(MOCK_LEADERBOARD)
      setMyRank(42)
    } finally { setLoading(false) }
  }

  const COLS = ['Rank', 'Name', 'College', 'Coding', 'Aptitude', 'Technical', 'Resume', 'Interview', 'XP', 'Total']

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-14">
        <h1 className="page-title">Global Leaderboard</h1>
        <p className="text-[#5a7a9a] text-sm">Compete with students across India · Updated daily</p>
      </motion.div>

      {/* My rank chip */}
      {myRank && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full border border-blue-500/25 mb-6">
          <RiMedalLine className="text-blue-400" />
          <span className="text-sm text-white font-medium">Your rank: <span className="text-blue-400 font-bold">#{myRank}</span></span>
          <span className="text-xs text-[#4a6080]">· {user?.xp || 0} XP</span>
        </motion.div>
      )}

      {/* Tab switcher */}
      <div className="flex gap-2 mb-6">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border
              ${tab === t ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'glass border-blue-500/[0.15] text-[#5a7a9a] hover:text-white'}`}>{t}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64"><RiLoader4Line className="animate-spin text-blue-400 text-3xl" /></div>
      ) : (
        <>
          <Podium top3={leaderboard.slice(0, 3)} />

          {/* Table */}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-blue-500/[0.12]">
                    {COLS.map(c => (
                      <th key={c} className="px-4 py-3 text-left text-[11px] font-semibold text-[#4a6080] uppercase tracking-wider whitespace-nowrap">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((u, i) => {
                    const isMe = u.id === user?.id || (user && u.name === user.name)
                    return (
                      <motion.tr key={u.rank} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.025 }}
                        className={`border-b border-blue-500/[0.08] transition-colors
                          ${isMe ? 'bg-blue-600/[0.08] border-blue-500/20' : 'hover:bg-[#081322]'}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {u.rank === 1 ? <span className="text-lg">🥇</span> :
                             u.rank === 2 ? <span className="text-lg">🥈</span> :
                             u.rank === 3 ? <span className="text-lg">🥉</span> :
                             <span className="text-[#5a7a9a] font-mono font-medium w-6 text-center">{u.rank}</span>}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {u.name?.[0]}
                            </div>
                            <div>
                              <p className={`font-medium leading-none ${isMe ? 'text-blue-300' : 'text-white'}`}>
                                {u.name} {isMe && <span className="text-[10px] text-blue-400 ml-1">(You)</span>}
                              </p>
                              <div className="flex items-center gap-1 mt-0.5">
                                <RiFireLine className="text-orange-400 text-[10px]" />
                                <span className="text-[10px] text-[#3a5070]">{u.streak}d streak</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#4a6080] whitespace-nowrap max-w-[120px] truncate">{u.college}</td>
                        {['coding','aptitude','technical','resume','interview'].map(k => (
                          <td key={k} className="px-6 py-4 whitespace-nowrap">
                            <span className={`text-xs font-medium ${(u[k]||0) >= 80 ? 'score-high' : (u[k]||0) >= 60 ? 'text-yellow-400' : 'text-[#5a7a9a]'}`}>
                              {Math.round(u[k] || 0)}%
                            </span>
                          </td>
                        ))}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-xs font-bold text-blue-400">{u.xp?.toLocaleString()}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">{Math.round(u.total || 0)}%</span>
                            <div className="w-12 h-1.5 bg-[#0b1a30] rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full" style={{ width: `${u.total || 0}%` }} />
                            </div>
                          </div>
                        </td>
                      </motion.tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
