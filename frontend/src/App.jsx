import { useEffect, useState } from 'react'
import { checkHealth, getTodayStats } from './api'
import Timer from './components/Timer'
import SessionList from './components/SessionList'
import { formatDuration } from './utils/format'
import Dashboard from './components/Dashboard'

function App() {
  const [apiStatus, setApiStatus] = useState('checking')
  const [todaySeconds, setTodaySeconds] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)

  function loadTodayStats() {
    getTodayStats()
      .then((stats) => setTodaySeconds(stats.total_seconds))
      .catch(() => setTodaySeconds(0))
  }

  function refreshAll() {
    setRefreshKey((key) => key + 1)
    loadTodayStats()
  }

  useEffect(() => {
    checkHealth()
      .then(setApiStatus)
      .catch(() => setApiStatus('offline'))
    loadTodayStats()
  }, [])

  const isOnline = apiStatus === 'ok'

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12">
      <header className="text-center">
        <h1 className="text-5xl font-bold tracking-wide">Life Tracker</h1>
        <p className="mt-2 flex items-center justify-center gap-2 text-sm text-plata-500">
          <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-fuego-400' : 'bg-brasa-700'}`} />
          Estado del castillo: {isOnline ? 'en pie' : apiStatus}
        </p>
      </header>

      <Timer onSessionChange={refreshAll} onTick={loadTodayStats} />

      <p className="text-plata-500">
        Hoy llevas <span className="font-semibold text-plata-100">{formatDuration(todaySeconds)}</span>
      </p>
      <Dashboard refreshKey={refreshKey} />
      <SessionList refreshKey={refreshKey} onChange={refreshAll} />
      
    </main>
  )
}

export default App