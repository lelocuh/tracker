import { useEffect, useMemo, useState } from 'react'
import { getRangeStats, getSessions } from '../api'
import { formatDuration } from '../utils/format'

const LEVEL_CLASSES = [
  'bg-piedra-700',
  'bg-fuego-500/25',
  'bg-fuego-500/50',
  'bg-fuego-500/75',
  'bg-fuego-500',
]

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function levelFor(seconds) {
  if (seconds === 0) return 0
  const minutes = seconds / 60
  if (minutes < 30) return 1
  if (minutes < 60) return 2
  if (minutes < 120) return 3
  return 4
}

function sessionSeconds(study) {
  const end = study.ended_at ? new Date(study.ended_at) : new Date()
  return Math.max(0, (end - new Date(study.started_at)) / 1000)
}

function formatLongDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function HeatMap({ refreshKey }) {
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(currentYear)
  const [days, setDays] = useState({})
  const [sessions, setSessions] = useState([])
  const [selectedDay, setSelectedDay] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getRangeStats(`${year}-01-01`, `${year}-12-31`), getSessions()])
      .then(([rangeDays, allSessions]) => {
        const map = {}
        for (const day of rangeDays) map[day.day] = day
        setDays(map)
        setSessions(allSessions)
        setError('')
      })
      .catch(() => setError('No se pudo cargar el mapa de calor'))
  }, [year, refreshKey])

  // Cada columna es una semana (lunes a domingo). Las celdas vacías completan la primera y la última.
  const weeks = useMemo(() => {
    const first = new Date(year, 0, 1)
    const last = new Date(year, 11, 31)
    const offset = (first.getDay() + 6) % 7
    const cells = Array(offset).fill(null)

    for (let date = new Date(first); date <= last; date.setDate(date.getDate() + 1)) {
      cells.push(new Date(date))
    }
    while (cells.length % 7 !== 0) cells.push(null)

    const columns = []
    for (let i = 0; i < cells.length; i += 7) columns.push(cells.slice(i, i + 7))
    return columns
  }, [year])

  const selectedStats = selectedDay ? days[selectedDay] : null
  const selectedSessions = selectedDay
    ? sessions.filter((study) => toISODate(new Date(study.started_at)) === selectedDay)
    : []

  return (
    <section className="w-full max-w-6xl rounded-2xl border border-piedra-700 bg-piedra-800 p-6">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setYear((y) => y - 1)}
          className="rounded-xl border border-piedra-700 px-3 py-1 transition hover:border-fuego-400"
        >
          ←
        </button>
        <h2 className="text-xl font-semibold">{year}</h2>
        <button
          type="button"
          onClick={() => setYear((y) => y + 1)}
          disabled={year >= currentYear}
          className="rounded-xl border border-piedra-700 px-3 py-1 transition hover:border-fuego-400 disabled:opacity-40"
        >
          →
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-brasa-400">{error}</p>}

      <div className="flex gap-1 overflow-x-auto pb-2">
        {weeks.map((week, columnIndex) => {
          const monthStart = week.find((date) => date?.getDate() === 1)
          const separate = monthStart && columnIndex > 0

          return (
            <div key={columnIndex} className={`flex flex-col gap-1 ${separate ? 'ml-1.5' : ''}`}>
              <div className="relative h-4">
                {monthStart && (
                  <span className="absolute left-0 whitespace-nowrap text-xs text-plata-500">
                    {MONTHS[monthStart.getMonth()]}
                  </span>
                )}
              </div>

              {week.map((date, rowIndex) => {
                if (!date) return <div key={rowIndex} className="h-3.5 w-3.5" />

                const iso = toISODate(date)
                const seconds = days[iso]?.total_seconds ?? 0
                const isSelected = iso === selectedDay

                return (
                  <button
                    key={rowIndex}
                    type="button"
                    title={`${iso}: ${formatDuration(seconds)}`}
                    onClick={() => setSelectedDay(iso)}
                    className={`h-3.5 w-3.5 rounded-sm transition hover:ring-1 hover:ring-plata-300 ${
                      LEVEL_CLASSES[levelFor(seconds)]
                    } ${isSelected ? 'ring-2 ring-plata-100' : ''}`}
                  />
                )
              })}
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-plata-500">
        Menos
        {LEVEL_CLASSES.map((className) => (
          <span key={className} className={`h-3 w-3 rounded-sm ${className}`} />
        ))}
        Más
      </div>

      {selectedDay ? (
        <div className="mt-6 rounded-xl border border-piedra-700 bg-piedra-900 p-4">
          <h3 className="font-semibold capitalize">{formatLongDate(selectedDay)}</h3>
          <p className="text-sm text-plata-500">
            Total: {formatDuration(selectedStats?.total_seconds ?? 0)}
          </p>

          {selectedSessions.length === 0 ? (
            <p className="mt-3 text-sm text-plata-500">No estudiaste este día.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {selectedSessions.map((study) => (
                <li key={study.id} className="rounded-lg bg-piedra-800 px-3 py-2 text-sm">
                  <span className="font-semibold">{study.subject}</span>
                  {study.topic && <span className="text-plata-500"> · {study.topic}</span>}
                  <span className="float-right text-plata-300">
                    {formatDuration(sessionSeconds(study))}
                  </span>
                  {study.notes && <p className="mt-1 text-plata-500">{study.notes}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="mt-6 text-sm text-plata-500">Toca un día para ver el detalle.</p>
      )}
    </section>
  )
}

export default HeatMap