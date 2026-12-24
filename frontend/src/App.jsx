import { useEffect, useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import { checkHealth, getTodayStats } from './api'
import Icon from './components/Icon'
import SessionList from './components/SessionList'
import Timer from './components/Timer'
import Inicio from './pages/Inicio'
import Insignias from './pages/Insignias'
import Perfil from './pages/Perfil'

const NAV_ITEMS = [
  { to: '/', label: 'Inicio', icon: 'inicio', end: true },
  { to: '/sesion', label: 'Sesión', icon: 'sesion' },
  { to: '/historial', label: 'Historial', icon: 'historial' },
  { to: '/insignias', label: 'Insignias', icon: 'insignias' },
  { to: '/perfil', label: 'Perfil', icon: 'perfil' },
]

const STATUS_TEXT = {
  checking: 'Conectando…',
  ok: 'Servidor conectado',
}

const navClass = ({ isActive }) =>
  `group flex shrink-0 items-center gap-3 rounded-[4px] px-3 py-2.5 transition-colors duration-150 ${
    isActive ? 'bg-piedra-800 text-plata-100' : 'text-plata-500 hover:bg-piedra-850 hover:text-plata-100'
  }`

function BrandMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <path
        d="M14 2.5 4.5 6.2v6.6c0 5.6 3.9 10.2 9.5 12.7 5.6-2.5 9.5-7.1 9.5-12.7V6.2z"
        fill="none"
        stroke="var(--color-fuego-400)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14 8.5c.4 2.2 3 3.3 3 6.1a3 3 0 0 1-6 0c0-1.4.8-2.2 1.5-2.9.1 1 .6 1.6 1.2 1.8-.2-1.8-.1-3.4.3-5z"
        fill="var(--color-fuego-400)"
      />
    </svg>
  )
}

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
  const statusText = STATUS_TEXT[apiStatus] ?? 'Sin conexión con el servidor'

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="border-b border-piedra-700 bg-piedra-900 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2.5 px-5 pt-5 pb-3 lg:pt-7 lg:pb-8">
          <BrandMark />
          <span className="font-serif text-xl font-medium text-plata-100">Life Tracker</span>
        </div>

        <nav
          aria-label="Principal"
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
              {({ isActive }) => (
                <>
                  <Icon
                    name={item.icon}
                    className={isActive ? 'text-fuego-400' : 'text-plata-500 group-hover:text-plata-300'}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <p
          role="status"
          className="mt-auto hidden items-center gap-2 px-5 py-5 text-sm text-plata-500 lg:flex"
        >
          <span
            className={`h-2 w-2 rounded-full ${isOnline ? 'bg-fuego-400' : 'bg-brasa-400'}`}
            aria-hidden="true"
          />
          {statusText}
        </p>
      </aside>

      <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        {!isOnline && apiStatus !== 'checking' && (
          <p
            role="alert"
            className="mb-6 rounded-[4px] border border-brasa-700 px-4 py-3 text-sm text-brasa-400"
          >
            No hay conexión con el servidor. Los datos no se pueden cargar ni guardar por ahora.
          </p>
        )}

        <Routes>
          <Route path="/" element={<Inicio todaySeconds={todaySeconds} refreshKey={refreshKey} />} />
          <Route path="/sesion" element={<Timer onSessionChange={refreshAll} onTick={loadTodayStats} />} />
          <Route path="/historial" element={<SessionList refreshKey={refreshKey} onChange={refreshAll} />} />
          <Route path="/insignias" element={<Insignias />} />
          <Route path="/perfil" element={<Perfil />} />
        </Routes>
      </main>
    </div>
  )
}

export default App