import { useEffect, useState } from 'react'
import { Route, Routes, NavLink } from 'react-router-dom'
import { checkHealth, getTodayStats } from './api'
import Timer from './components/Timer'
import SessionList from './components/SessionList'
import Inicio from './pages/Inicio'
import Perfil from './pages/Perfil'
import Insignias from './pages/Insignias'

const linkClass = ({ isActive }) =>
  `rounded-xl px-4 py-2 transition ${
    isActive ? 'bg-fuego-500 font-semibold text-piedra-950' : 'text-plata-300 hover:text-fuego-400'
  }`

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
    <div className="min-h-screen px-4 py-10">
      <header className="mx-auto flex max-w-4xl flex-col items-center gap-4">
        <h1 className="text-5xl font-bold tracking-wide">Life Tracker</h1>
        <p className="flex items-center gap-2 text-sm text-plata-500">
          <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-fuego-400' : 'bg-brasa-700'}`} />
          Estado del castillo: {isOnline ? 'en pie' : apiStatus}
        </p>

        <nav className="flex gap-2">
          <NavLink to="/" end className={linkClass}>Inicio</NavLink>
          <NavLink to="/sesion" className={linkClass}>Sesión</NavLink>
          <NavLink to="/historial" className={linkClass}>Historial</NavLink>
          <NavLink to="/perfil" className={linkClass}>Perfil</NavLink>
          <NavLink to="/insignias" className={linkClass}>Insignias</NavLink>
        </nav>
      </header>

      <main className="mx-auto mt-10 flex max-w-6xl justify-center">
        <Routes>
          <Route path="/" element={<Inicio todaySeconds={todaySeconds} refreshKey={refreshKey} />} />
          <Route
            path="/sesion"
            element={
              <div className="flex w-full justify-center">
                <Timer onSessionChange={refreshAll} onTick={loadTodayStats} />
              </div>
            }
          />
          <Route
            path="/historial"
            element={<SessionList refreshKey={refreshKey} onChange={refreshAll} />}
          />
          <Route
            path="/perfil"
            element={
              <div className="flex w-full justify-center">
                <Perfil />
              </div>
            }
          />
          <Route
            path="/insignias"
            element={
              <div className="flex w-full justify-center">
                <Insignias />
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  )
}

export default App