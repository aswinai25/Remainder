import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppStateContext.jsx'
import { useAppState } from './context/useAppState.js'
import { AppShell } from './components/AppShell.jsx'
import { NotificationToast } from './components/NotificationToast.jsx'
import { OnboardingScreen } from './components/OnboardingScreen.jsx'
import { Home } from './pages/Home.jsx'
import { Schedule } from './pages/Schedule.jsx'
import { Progress } from './pages/Progress.jsx'
import { Settings } from './pages/Settings.jsx'

function AppRoutes() {
  const { state, notice, dismissNotice } = useAppState()

  if (!state.settings.hasSeenIntro) {
    return <OnboardingScreen />
  }

  return (
    <AppShell>
      <NotificationToast notice={notice} onClose={dismissNotice} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  )
}
