import { createBrowserRouter, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AppLayout from './components/layout/AppLayout'

// Auth pages
import LoginPage        from './pages/auth/LoginPage'
import RegisterPage     from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'

// App pages
import DashboardPage    from './pages/dashboard/DashboardPage'
import CodingPage       from './pages/coding/CodingPage'
import AptitudePage     from './pages/aptitude/AptitudePage'
import TechnicalPage    from './pages/technical/TechnicalPage'
import ResumePage       from './pages/resume/ResumePage'
import InterviewPage    from './pages/interview/InterviewPage'
import RoadmapPage      from './pages/roadmap/RoadmapPage'
import CompaniesPage    from './pages/companies/CompaniesPage'
import LeaderboardPage  from './pages/leaderboard/LeaderboardPage'
import AnalyticsPage    from './pages/analytics/AnalyticsPage'
import ProfilePage      from './pages/profile/ProfilePage'
import SettingsPage     from './pages/settings/SettingsPage'
import DailyPage        from './pages/daily/DailyPage'
import LibraryPage      from './pages/library/LibraryPage'

/* ─── Protected route wrapper ────────────────────────────────────────────── */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0f]">
        <div className="flex flex-col items-center gap-7">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-700 to-cyan-600
                          flex items-center justify-center text-2xl animate-pulse">
            ⚡
          </div>
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  return children
}

/* ─── Router ─────────────────────────────────────────────────────────────── */
export const router = createBrowserRouter([
  /* Public */
  { path: '/login',           element: <LoginPage /> },
  { path: '/register',        element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },

  /* Protected — all under AppLayout */
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true,             element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard',       element: <DashboardPage /> },
      { path: 'coding',          element: <CodingPage /> },
      { path: 'coding/:id',      element: <CodingPage /> },
      { path: 'aptitude',        element: <AptitudePage /> },
      { path: 'technical',       element: <TechnicalPage /> },
      { path: 'technical/:sub',  element: <TechnicalPage /> },
      { path: 'resume',          element: <ResumePage /> },
      { path: 'interview',       element: <InterviewPage /> },
      { path: 'roadmap',         element: <RoadmapPage /> },
      { path: 'companies',       element: <CompaniesPage /> },
      { path: 'companies/:slug', element: <CompaniesPage /> },
      { path: 'leaderboard',     element: <LeaderboardPage /> },
      { path: 'analytics',       element: <AnalyticsPage /> },
      { path: 'profile',         element: <ProfilePage /> },
      { path: 'settings',        element: <SettingsPage /> },
      { path: 'daily',           element: <DailyPage /> },
      { path: 'library',         element: <LibraryPage /> },
    ],
  },

  /* Catch-all */
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])
