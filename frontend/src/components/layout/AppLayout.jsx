import { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import MobileNav from './MobileNav'
import ChatWidget from '../chatbot/ChatWidget'

export default function AppLayout() {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 1024)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  useEffect(() => { setMobileSidebarOpen(false) }, [location.pathname])

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', background:'#03060f' }}>

      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(s => !s)} />
      )}

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {isMobile && mobileSidebarOpen && (
          <>
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
              style={{position:'fixed',inset:0,zIndex:40,background:'rgba(0,0,0,0.75)',backdropFilter:'blur(4px)'}}
              onClick={() => setMobileSidebarOpen(false)} />
            <motion.div initial={{x:'-100%'}} animate={{x:0}} exit={{x:'-100%'}}
              transition={{duration:0.28,ease:[0.32,0.72,0,1]}}
              style={{position:'fixed',left:0,top:0,height:'100%',zIndex:50,width:260}}>
              <Sidebar open={true} onToggle={() => setMobileSidebarOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>
        <Topbar onMenuClick={() => isMobile ? setMobileSidebarOpen(true) : setSidebarOpen(s => !s)} />

        {/* Scrollable content area */}
        <main style={{ flex:1, overflowY:'auto', overflowX:'hidden', background:'#03060f', position:'relative' }}>

          {/* Fixed ambient background */}
          <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0 }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:600,
              background:'radial-gradient(ellipse at 25% 0%, rgba(29,78,216,0.16) 0%, transparent 55%)' }}/>
            <div style={{ position:'absolute', top:0, right:0, width:'45%', height:400,
              background:'radial-gradient(ellipse at 75% 0%, rgba(14,165,233,0.09) 0%, transparent 55%)' }}/>
          </div>

          {/* Page content wrapper — max 1440px, centered, generous padding */}
          <div style={{
            position: 'relative',
            zIndex: 1,
            maxWidth: 1520,
            margin: '0 auto',
            padding: '56px 56px 96px',
            width: '100%',
          }} className="app-content-wrapper">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {isMobile && <MobileNav />}
      </div>

      <ChatWidget />

      {/* Responsive padding */}
      <style>{`
        @media (max-width: 1280px) {
          .app-content-wrapper { padding: 40px 32px 80px !important; }
        }
        @media (max-width: 1023px) {
          .app-content-wrapper { padding: 32px 24px 80px !important; }
        }
        @media (max-width: 767px) {
          .app-content-wrapper { padding: 24px 16px 100px !important; }
        }
      `}</style>
    </div>
  )
}
