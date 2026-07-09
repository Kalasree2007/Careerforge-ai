import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiBookmarkLine, RiSearchLine, RiFilterLine, RiLoader4Line,
  RiFileTextLine, RiFlashlightLine, RiVideoLine, RiFilePdfLine,
  RiStarLine, RiStarFill, RiArrowRightLine, RiBookOpenLine,
  RiTimeLine, RiDownloadLine, RiCloseLine,
} from 'react-icons/ri'
import api from '../../services/api'
import { useToast } from '../../components/ui/Toast'

const TYPE_META = {
  notes:     { icon: RiFileTextLine,  color: 'text-blue-400',  bg: 'bg-blue-600/10',  label: 'Notes' },
  flashcard: { icon: RiFlashlightLine, color: 'text-yellow-400', bg: 'bg-yellow-500/10',  label: 'Flashcard' },
  video:     { icon: RiVideoLine,     color: 'text-red-400',     bg: 'bg-red-500/10',     label: 'Video' },
  pdf:       { icon: RiFilePdfLine,   color: 'text-orange-400',  bg: 'bg-orange-500/10',  label: 'PDF' },
}

const SUBJECTS = ['All', 'DBMS', 'Operating Systems', 'Computer Networks', 'OOP', 'System Design', 'Web Development', 'Java', 'Python', 'SQL']
const TYPES    = ['All', 'notes', 'flashcard', 'video', 'pdf']

const MOCK_RESOURCES = [
  { id:1,  title:'DBMS Normalization Complete Guide',         subject:'DBMS',              type:'notes',     readTime:'10 min', popular:true,  bookmarked:false, desc:'1NF through BCNF with examples and practice questions' },
  { id:2,  title:'System Design Cheat Sheet',                 subject:'System Design',     type:'pdf',       readTime:'15 min', popular:true,  bookmarked:false, desc:'CAP theorem, load balancing, caching strategies' },
  { id:3,  title:'OS Process Scheduling Flashcards',          subject:'Operating Systems', type:'flashcard', readTime:'8 min',  popular:false, bookmarked:false, desc:'FCFS, SJF, Round Robin, Priority - all in flashcard format' },
  { id:4,  title:'Python Advanced Concepts',                  subject:'Python',            type:'notes',     readTime:'12 min', popular:true,  bookmarked:false, desc:'Decorators, generators, context managers, async/await' },
  { id:5,  title:'SQL Joins & Aggregations Tutorial',         subject:'SQL',               type:'video',     readTime:'20 min', popular:true,  bookmarked:false, desc:'INNER, LEFT, RIGHT, FULL JOINs with GROUP BY and HAVING' },
  { id:6,  title:'OOP Design Patterns in Java',               subject:'Java',              type:'notes',     readTime:'18 min', popular:false, bookmarked:false, desc:'Singleton, Factory, Observer, Strategy with code examples' },
  { id:7,  title:'Computer Networks OSI Model',               subject:'Computer Networks', type:'flashcard', readTime:'6 min',  popular:false, bookmarked:false, desc:'7-layer model explained with protocols at each layer' },
  { id:8,  title:'React Hooks Deep Dive',                     subject:'Web Development',   type:'video',     readTime:'25 min', popular:true,  bookmarked:false, desc:'useState, useEffect, useContext, useMemo, useCallback' },
  { id:9,  title:'Database Indexing & Optimization',          subject:'DBMS',              type:'pdf',       readTime:'14 min', popular:false, bookmarked:false, desc:'B-Tree indexes, query optimization, EXPLAIN plans' },
  { id:10, title:'Operating Systems Memory Management',       subject:'Operating Systems', type:'notes',     readTime:'11 min', popular:false, bookmarked:false, desc:'Paging, segmentation, virtual memory, page replacement' },
  { id:11, title:'REST API Best Practices',                   subject:'Web Development',   type:'notes',     readTime:'9 min',  popular:true,  bookmarked:false, desc:'HTTP methods, status codes, authentication, versioning' },
  { id:12, title:'Microservices Architecture PDF',            subject:'System Design',     type:'pdf',       readTime:'30 min', popular:false, bookmarked:false, desc:'Service discovery, API gateways, event-driven patterns' },
]

export default function LibraryPage() {
  const toast = useToast()
  const [resources, setResources] = useState(MOCK_RESOURCES)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [showBookmarked, setShowBookmarked] = useState(false)
  const [bookmarks, setBookmarks] = useState(new Set())
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    const fetchLib = async () => {
      try {
        const [libRes, bmRes] = await Promise.all([api.get('/library'), api.get('/bookmarks')])
        const merged = [...MOCK_RESOURCES, ...libRes.data.filter(r => !MOCK_RESOURCES.find(m => m.id === r.id))]
        setResources(merged)
        const bmIds = new Set(bmRes.data.filter(bm => bm.item_type === 'library').map(bm => parseInt(bm.item_id)))
        setBookmarks(bmIds)
      } catch {}
      finally { setLoading(false) }
    }
    fetchLib()
  }, [])

  const toggleBookmark = async (id) => {
    try {
      await api.post('/bookmarks/toggle', { item_type: 'library', item_id: String(id) })
      setBookmarks(prev => {
        const next = new Set(prev)
        if (next.has(id)) { next.delete(id); toast.info('Bookmark removed') }
        else { next.add(id); toast.success('Bookmarked!') }
        return next
      })
    } catch {
      setBookmarks(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
    }
  }

  const filtered = resources.filter(r => {
    const matchSearch = !search || r.title.toLowerCase().includes(search.toLowerCase()) || r.subject.toLowerCase().includes(search.toLowerCase())
    const matchSubject = subjectFilter === 'All' || r.subject === subjectFilter
    const matchType = typeFilter === 'All' || r.type === typeFilter
    const matchBM = !showBookmarked || bookmarks.has(r.id)
    return matchSearch && matchSubject && matchType && matchBM
  })

  const popular = resources.filter(r => r.popular)
  const recent  = resources.slice(-4)

  if (loading) return <div className="flex items-center justify-center h-80"><RiLoader4Line className="animate-spin text-blue-400 text-3xl" /></div>

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-14">
        <h1 className="page-title">Study Library</h1>
        <p className="text-[#5a7a9a] text-sm">Notes, flashcards, PDFs and videos — all in one place</p>
      </motion.div>

      {/* Search + filters bar */}
      <div className="flex gap-8 mb-8 flex-col sm:flex-row">
        <div className="relative flex-1">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4a6080]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search resources..."
            className="w-full pl-9 pr-4 py-2.5 bg-[#0a1628] border border-blue-500/[0.15] rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors" />
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowFilters(f => !f)}
            className={`flex items-center gap-2 px-4 py-2.5 glass rounded-xl text-sm transition-colors border ${showFilters ? 'border-blue-500/40 text-blue-300' : 'border-blue-500/[0.15] text-[#94b4d4] hover:text-white'}`}>
            <RiFilterLine /> Filters
          </button>
          <button onClick={() => setShowBookmarked(b => !b)}
            className={`flex items-center gap-2 px-4 py-2.5 glass rounded-xl text-sm transition-colors border ${showBookmarked ? 'border-yellow-500/40 text-yellow-300' : 'border-blue-500/[0.15] text-[#94b4d4] hover:text-white'}`}>
            <RiStarFill className={showBookmarked ? 'text-yellow-400' : ''} /> Saved
          </button>
        </div>
      </div>

      {/* Filter dropdowns */}
      <AnimatePresence>
        {showFilters && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="mb-5 glass rounded-2xl p-4 overflow-hidden">
            <div className="flex flex-wrap gap-8">
              <div>
                <p className="text-xs text-[#4a6080] mb-2 font-medium">Subject</p>
                <div className="flex flex-wrap gap-1.5">
                  {SUBJECTS.map(s => (
                    <button key={s} onClick={() => setSubjectFilter(s)}
                      className={`px-3 py-1 rounded-full text-xs border transition-all ${subjectFilter === s ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'border-blue-500/[0.15] text-[#5a7a9a] hover:border-white/[0.16]'}`}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-[#4a6080] mb-2 font-medium">Type</p>
                <div className="flex gap-1.5">
                  {TYPES.map(t => (
                    <button key={t} onClick={() => setTypeFilter(t)}
                      className={`px-3 py-1 rounded-full text-xs border transition-all capitalize ${typeFilter === t ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'border-blue-500/[0.15] text-[#5a7a9a] hover:border-white/[0.16]'}`}>{t}</button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popular topics */}
      {!search && !showBookmarked && subjectFilter === 'All' && typeFilter === 'All' && (
        <div className="mb-14">
          <h3 className="section-title mb-6"><RiFlashlightLine className="text-yellow-400" />Popular Right Now</h3>
          <div className="flex gap-8 overflow-x-auto pb-1 scrollbar-thin">
            {popular.slice(0, 5).map(r => {
              const meta = TYPE_META[r.type]
              const Icon = meta.icon
              return (
                <div key={r.id} className="glass rounded-2xl p-3 min-w-[160px] border border-yellow-500/10 hover:border-yellow-500/25 transition-all flex-shrink-0 cursor-pointer hover:scale-105">
                  <div className={`w-8 h-8 rounded-lg ${meta.bg} flex items-center justify-center mb-2`}>
                    <Icon className={`text-sm ${meta.color}`} />
                  </div>
                  <p className="text-xs font-medium text-white leading-tight">{r.title}</p>
                  <p className="text-[10px] text-[#3a5070] mt-1">{r.readTime}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Results count */}
      <p className="text-xs text-[#3a5070] mb-3">{filtered.length} resources</p>

      {/* Resource grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-[#4a6080]">
          <RiBookmarkLine className="text-5xl mx-auto mb-3 text-slate-700" />
          <p>No resources found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((r, i) => {
            const meta = TYPE_META[r.type] || TYPE_META.notes
            const Icon = meta.icon
            const isBookmarked = bookmarks.has(r.id)
            return (
              <motion.div key={r.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="glass rounded-2xl p-4 hover:border-blue-500/30 hover:bg-[#091525] transition-all group hover-lift">
                <div className="flex items-start justify-between mb-5">
                  <div className={`w-10 h-10 rounded-xl ${meta.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`text-lg ${meta.color}`} />
                  </div>
                  <button onClick={() => toggleBookmark(r.id)}
                    className="p-1.5 rounded-md hover:bg-[#0d1f38] transition-colors">
                    {isBookmarked ? <RiStarFill className="text-yellow-400 text-sm" /> : <RiStarLine className="text-[#3a5070] text-sm" />}
                  </button>
                </div>
                <p className="text-xs text-[#4a6080] mb-1">{r.subject}</p>
                <h3 className="text-sm font-semibold text-white group-hover:text-blue-300 transition-colors leading-tight mb-2">{r.title}</h3>
                <p className="text-xs text-[#4a6080] mb-4 leading-relaxed line-clamp-2">{r.desc}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${meta.bg} ${meta.color}`}>{meta.label}</span>
                    <span className="flex items-center gap-1 text-[10px] text-[#3a5070]"><RiTimeLine />{r.readTime}</span>
                  </div>
                  <button onClick={() => toast.info('Download', `"${r.title}" would download in production.`)}
                    className="flex items-center gap-1 text-[10px] text-blue-400 hover:text-blue-300 transition-colors">
                    <RiDownloadLine /> Open
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
