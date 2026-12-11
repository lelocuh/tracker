import { useCallback, useEffect, useState } from 'react'
import { checkHealth, getTodayStats } from './api'
import Timer from './components/Timer'
import { formatDuration } from './utils/format'

function App() {
  const [apiStatus, setApiStatus] = useState('checking')
  const [todaySeconds, setTodaySeconds] = useState(0)

  const loadTodayStats = useCallback(() => {
    getTodayStats()
      .then((stats) => setTodaySeconds(stats.total_seconds))
      .catch(() => setTodaySeconds(0))
  }, [])

  useEffect(() => {
    checkHealth()
      .then(setApiStatus)
      .catch(() => setApiStatus('offline'))
    loadTodayStats()
  }, [loadTodayStats])

  const isOnline = apiStatus === 'ok'

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-slate-950 px-4 text-slate-100">
      <header className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">Life Tracker</h1>
        <p className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-400">
          <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-rose-500'}`} />
          API: {apiStatus}
        </p>
      </header>

      <Timer onSessionChange={loadTodayStats} onTick={loadTodayStats} />

      <p className="text-slate-400">
        Hoy llevas <span className="font-semibold text-slate-100">{formatDuration(todaySeconds)}</span>
      </p>
    </main>
  )
}

export default App