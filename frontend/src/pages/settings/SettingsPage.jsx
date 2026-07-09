import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  RiSettingsLine, RiMoonLine, RiSunLine, RiPaletteLine,
  RiBellLine, RiLockLine, RiUserLine, RiCheckLine,
  RiGlobalLine, RiDeleteBinLine, RiShieldLine,
} from 'react-icons/ri'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'

const THEMES = [
  { id: 'dark',   label: 'Dark',   preview: 'bg-[#0a0a0f]',   accent: 'bg-blue-600' },
  { id: 'blue',   label: 'Blue',   preview: 'bg-[#080c14]',   accent: 'bg-blue-500' },
  { id: 'purple', label: 'Purple', preview: 'bg-[#0c0810]',   accent: 'bg-purple-500' },
  { id: 'green',  label: 'Green',  preview: 'bg-[#060f0a]',   accent: 'bg-emerald-500' },
]

const FONT_SIZES = [
  { id: 'sm',  label: 'Small',  class: 'text-xs' },
  { id: 'md',  label: 'Medium', class: 'text-sm' },
  { id: 'lg',  label: 'Large',  class: 'text-base' },
]

const LANGUAGES = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam']

function SectionHeader({ icon: Icon, title, desc }) {
  return (
    <div className="flex items-center gap-8 mb-5 pb-4 border-b border-blue-500/[0.10]">
      <div className="w-11 h-11 rounded-xl bg-blue-600/15 flex items-center justify-center">
        <Icon className="text-blue-400 text-lg" />
      </div>
      <div>
        <p className="text-sm font-semibold text-white">{title}</p>
        {desc && <p className="text-xs text-[#4a6080]">{desc}</p>}
      </div>
    </div>
  )
}

function Toggle({ checked, onChange, label, desc }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-blue-500/[0.08] last:border-0">
      <div>
        <p className="text-sm text-white font-medium">{label}</p>
        {desc && <p className="text-xs text-[#4a6080] mt-0.5">{desc}</p>}
      </div>
      <button onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-all duration-200 shrink-0
          ${checked ? 'bg-blue-700' : 'bg-white/[0.1]'}`}>
        <motion.div animate={{ x: checked ? 20 : 2 }} transition={{ type: 'spring', stiffness: 500, damping: 35 }}
          className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
      </button>
    </div>
  )
}

export default function SettingsPage() {
  const toast = useToast()
  const [theme, setTheme] = useState('dark')
  const [fontSize, setFontSize] = useState('md')
  const [language, setLanguage] = useState('English')
  const [notifs, setNotifs] = useState({
    streak: true, dailyChallenge: true, leaderboard: false,
    resume: true, achievements: true, weeklyReport: false,
  })
  const [privacy, setPrivacy] = useState({
    showProfile: true, showOnLeaderboard: true, showActivity: false,
  })
  const [saved, setSaved] = useState(false)

  // Apply theme CSS variable
  useEffect(() => {
    const vars = {
      dark:   { '--bg': '#0a0a0f', '--accent': '99 102 241' },
      blue:   { '--bg': '#080c14', '--accent': '59 130 246' },
      purple: { '--bg': '#0c0810', '--accent': '139 92 246' },
      green:  { '--bg': '#060f0a', '--accent': '34 197 94' },
    }
    const v = vars[theme] || vars.dark
    Object.entries(v).forEach(([k, val]) => document.documentElement.style.setProperty(k, val))
    document.documentElement.style.setProperty('font-size', fontSize === 'sm' ? '14px' : fontSize === 'lg' ? '17px' : '16px')
  }, [theme, fontSize])

  const handleSave = () => {
    localStorage.setItem('cf_settings', JSON.stringify({ theme, fontSize, language, notifs, privacy }))
    setSaved(true)
    toast.success('Settings saved!', 'Your preferences have been applied.')
    setTimeout(() => setSaved(false), 2500)
  }

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cf_settings') || '{}')
      if (saved.theme) setTheme(saved.theme)
      if (saved.fontSize) setFontSize(saved.fontSize)
      if (saved.language) setLanguage(saved.language)
      if (saved.notifs) setNotifs(n => ({ ...n, ...saved.notifs }))
      if (saved.privacy) setPrivacy(p => ({ ...p, ...saved.privacy }))
    } catch {}
  }, [])

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="text-[#5a7a9a] text-sm">Customize your CareerForge AI experience</p>
        </div>
        <Button onClick={handleSave} leftIcon={saved ? <RiCheckLine /> : <RiSettingsLine />} variant={saved ? 'success' : 'primary'}>
          {saved ? 'Saved!' : 'Save Changes'}
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        {/* Appearance */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="glass rounded-2xl p-8">
          <SectionHeader icon={RiPaletteLine} title="Appearance" desc="Theme, colors, and font size" />

          <div className="mb-14">
            <p className="text-xs text-[#4a6080] font-medium mb-3">Color Theme</p>
            <div className="grid grid-cols-4 gap-2">
              {THEMES.map(t => (
                <button key={t.id} onClick={() => setTheme(t.id)}
                  className={`relative p-3 rounded-xl border transition-all ${theme === t.id ? 'border-blue-500/60 ring-1 ring-blue-500/30' : 'border-blue-500/[0.12] hover:border-white/[0.15]'}`}>
                  <div className={`w-full h-8 rounded-lg ${t.preview} mb-2 flex items-end p-1`}>
                    <div className={`w-4 h-1.5 rounded ${t.accent}`} />
                  </div>
                  <p className="text-[11px] text-[#5a7a9a] text-center">{t.label}</p>
                  {theme === t.id && (
                    <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
                      <RiCheckLine className="text-white text-[9px]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-14">
            <p className="text-xs text-[#4a6080] font-medium mb-3">Font Size</p>
            <div className="flex gap-2">
              {FONT_SIZES.map(f => (
                <button key={f.id} onClick={() => setFontSize(f.id)}
                  className={`flex-1 py-2.5 rounded-xl border text-center transition-all ${fontSize === f.id ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' : 'border-blue-500/[0.15] text-[#5a7a9a] hover:border-white/[0.16]'}`}>
                  <span className={`${f.class} font-medium`}>Aa</span>
                  <p className="text-[10px] text-[#4a6080] mt-0.5">{f.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-[#4a6080] font-medium mb-2">Language</p>
            <select value={language} onChange={e => setLanguage(e.target.value)}
              className="w-full bg-[#0a1628] border border-blue-500/[0.15] rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/50">
              {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            <p className="text-xs text-[#3a5070] mt-1.5">UI language for labels and menus (coming soon for non-English)</p>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-8">
          <SectionHeader icon={RiBellLine} title="Notifications" desc="Control which alerts you receive" />
          <Toggle checked={notifs.streak}         onChange={v => setNotifs(n => ({ ...n, streak: v }))}         label="Streak reminders"       desc="Alert when streak is at risk" />
          <Toggle checked={notifs.dailyChallenge} onChange={v => setNotifs(n => ({ ...n, dailyChallenge: v }))} label="Daily challenge"        desc="Reminder when new challenges are available" />
          <Toggle checked={notifs.leaderboard}    onChange={v => setNotifs(n => ({ ...n, leaderboard: v }))}    label="Leaderboard updates"   desc="When your rank changes" />
          <Toggle checked={notifs.resume}         onChange={v => setNotifs(n => ({ ...n, resume: v }))}         label="Resume suggestions"    desc="AI-powered improvement tips" />
          <Toggle checked={notifs.achievements}   onChange={v => setNotifs(n => ({ ...n, achievements: v }))}   label="Badge unlocks"         desc="When you earn a new badge" />
          <Toggle checked={notifs.weeklyReport}   onChange={v => setNotifs(n => ({ ...n, weeklyReport: v }))}   label="Weekly progress report" desc="Summary every Sunday" />
        </motion.div>

        {/* Privacy */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="glass rounded-2xl p-8">
          <SectionHeader icon={RiShieldLine} title="Privacy" desc="Control your visibility to others" />
          <Toggle checked={privacy.showProfile}       onChange={v => setPrivacy(p => ({ ...p, showProfile: v }))}       label="Public profile"          desc="Allow others to view your profile" />
          <Toggle checked={privacy.showOnLeaderboard} onChange={v => setPrivacy(p => ({ ...p, showOnLeaderboard: v }))} label="Show on leaderboard"     desc="Appear in global rankings" />
          <Toggle checked={privacy.showActivity}      onChange={v => setPrivacy(p => ({ ...p, showActivity: v }))}      label="Share activity publicly" desc="Your recent activity visible to others" />
        </motion.div>

        {/* Account */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-8">
          <SectionHeader icon={RiUserLine} title="Account" desc="Manage your account settings" />

          <div className="space-y-5">
            <button onClick={() => toast.info('Change password', 'Password reset email would be sent in production.')}
              className="w-full flex items-center gap-8 px-4 py-3 bg-[#091525] rounded-xl border border-blue-500/[0.12] hover:bg-[#0b1a30] transition-colors text-left">
              <RiLockLine className="text-[#5a7a9a]" />
              <div>
                <p className="text-sm text-white font-medium">Change Password</p>
                <p className="text-xs text-[#4a6080]">Update your account password</p>
              </div>
            </button>

            <button onClick={() => toast.info('Data export', 'Your data export would be prepared and emailed.')}
              className="w-full flex items-center gap-8 px-4 py-3 bg-[#091525] rounded-xl border border-blue-500/[0.12] hover:bg-[#0b1a30] transition-colors text-left">
              <RiGlobalLine className="text-[#5a7a9a]" />
              <div>
                <p className="text-sm text-white font-medium">Export My Data</p>
                <p className="text-xs text-[#4a6080]">Download all your progress data</p>
              </div>
            </button>

            <button onClick={() => toast.warning('Delete account', 'This action cannot be undone. Contact support to proceed.')}
              className="w-full flex items-center gap-8 px-4 py-3 bg-red-500/[0.05] rounded-xl border border-red-500/20 hover:bg-red-500/[0.1] transition-colors text-left">
              <RiDeleteBinLine className="text-red-400" />
              <div>
                <p className="text-sm text-red-400 font-medium">Delete Account</p>
                <p className="text-xs text-[#4a6080]">Permanently remove all data</p>
              </div>
            </button>
          </div>

          <div className="mt-4 p-3 bg-blue-600/[0.06] rounded-xl border border-blue-500/15">
            <p className="text-xs text-blue-400 font-medium mb-1">App Version</p>
            <p className="text-xs text-[#4a6080]">CareerForge AI v1.0.0 · Built with FastAPI + React</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
