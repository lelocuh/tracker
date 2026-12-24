import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProfile, getWeekStats } from '../api'
import HeatMap from '../components/HeatMap'
import LevelCard from '../components/LevelCard'
import { formatDuration } from '../utils/format'

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

function greeting(date) {
  const hour = date.getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

function WeekCard({ week, goalHours, todayIndex }) {
  const totalSeconds = week.reduce((sum, day) => sum + day.total_seconds, 0)
  const goalSeconds = goalHours * 3600
  const progress = goalSeconds ? Math.min(1, totalSeconds / goalSeconds) : 0
  const maxDay = Math.max(1, ...week.map((day) => day.total_seconds))

  return (
    <section className="card flex flex-col">
      <h2 className="card-title">Esta semana</h2>
      <p className="num mt-3 text-3xl font-medium text-plata-100">{formatDuration(totalSeconds)}</p>
      <p className="hint mt-1">de {goalHours} h de meta semanal</p>

      <div
        className="meter mt-4"
        role="progressbar"
        aria-label="Meta semanal"
        aria-valuenow={Math.round(progress * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ width: `${progress * 100}%` }} />
      </div>

      <ol className="mt-6 grid flex-1 grid-cols-7 items-end gap-1.5" aria-label="Horas por día">
        {WEEKDAYS.map((label, index) => {
          const seconds = week[index]?.total_seconds ?? 0
          const height = seconds ? Math.max(8, (seconds / maxDay) * 100) : 0
          return (
            <li key={label} className="flex flex-col items-center gap-1.5">
              <div className="flex h-16 w-full items-end" title={`${formatDuration(seconds)}`}>
                <div
                  className={`w-full rounded-[2px] ${seconds ? 'bg-fuego-500' : 'bg-piedra-800'} ${
                    index > todayIndex ? 'opacity-40' : ''
                  }`}
                  style={{ height: seconds ? `${height}%` : '3px' }}
                />
              </div>
              <span className={`text-xs ${index === todayIndex ? 'text-plata-100' : 'text-plata-500'}`}>
                {label}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function TodayCard({ todaySeconds }) {
  return (
    <section className="card">
      <h2 className="card-title">Hoy</h2>
      <p className="num mt-3 text-3xl font-medium text-plata-100">
        {todaySeconds > 0 ? formatDuration(todaySeconds) : '0 min'}
      </p>
      <p className="hint mt-1">
        {todaySeconds > 0 ? 'de estudio registrado' : 'Todavía no has estudiado hoy'}
      </p>
      <Link to="/sesion" className="btn btn-primary mt-5 w-full">
        Empezar sesión
      </Link>
    </section>
  )
}

function Inicio({ todaySeconds, refreshKey }) {
  const [profile, setProfile] = useState(null)
  const [week, setWeek] = useState([])
  const [now] = useState(() => new Date())
  const todayIndex = (now.getDay() + 6) % 7

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch(() => setProfile(null))
  }, [])

  useEffect(() => {
    getWeekStats()
      .then(setWeek)
      .catch(() => setWeek([]))
  }, [refreshKey])

  const longDate = now.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="page-title">
          {greeting(now)}
          {profile?.name ? `, ${profile.name}` : ''}
        </h1>
        <p className="page-lead first-letter:uppercase">{longDate}</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 lg:row-span-2">
          <LevelCard refreshKey={refreshKey} />
        </div>
        <TodayCard todaySeconds={todaySeconds} />
        <WeekCard week={week} goalHours={profile?.weekly_goal_hours ?? 20} todayIndex={todayIndex} />
      </div>

      <HeatMap refreshKey={refreshKey} />
    </div>
  )
}

export default Inicio