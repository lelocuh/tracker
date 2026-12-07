import { useEffect, useState } from 'react'

const API_URL = 'http://127.0.0.1:8000'

function App() {
  // 1. MEMORIA
  const [apiStatus, setApiStatus] = useState('checking')
  const [todaySeconds, setTodaySeconds] = useState(0) // 👈 NUEVO

  // 2. EFECTOS
  useEffect(() => {
    async function checkApi() {
      try {
        const response = await fetch(`${API_URL}/health`)
        const data = await response.json()
        setApiStatus(data.status)
      } catch {
        setApiStatus('offline')
      }
    }

    async function loadTodayStats() { // 👈 NUEVO (toda esta función)
      try {
        const response = await fetch(`${API_URL}/stats/today`)
        const data = await response.json()
        setTodaySeconds(data.total_seconds)
      } catch {
        setTodaySeconds(0)
      }
    }

    checkApi()
    loadTodayStats() // 👈 NUEVO
  }, [])

  // 3. CÁLCULOS
  const isOnline = apiStatus === 'ok'

  // 4. PANTALLA
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">Life Tracker</h1>
        <p className="mt-4 flex items-center justify-center gap-2 text-slate-400">
          <span className={`h-2.5 w-2.5 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-rose-500'}`} />
          API: {apiStatus}
        </p>
        <p className="mt-8 text-lg"> {/* 👈 NUEVO */}
          Hoy estudiaste: <span className="font-bold">{todaySeconds}</span> segundos
        </p>
      </div>
    </main>
  )
}

export default App