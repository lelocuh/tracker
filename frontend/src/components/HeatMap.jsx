import { useEffect, useMemo, useRef, useState } from 'react'
import { getRangeStats, getSessions } from '../api'
import { formatDuration } from '../utils/format'
import Icon from './Icon'

const LEVEL_CLASSES = ['bg-piedra-800', 'bg-fuego-600/45', 'bg-fuego-600/80', 'bg-fuego-500', 'bg-fuego-300']

const LEVEL_LABELS = ['Sin estudio', 'Menos de 30 min', 'De 30 a 60 min', 'De 1 a 2 h', 'Más de 2 h']

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

const WEEKDAY_LABELS = ['Lun', '', 'Mié', '', 'Vie', '', '']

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
  })
}

function formatTime(isoDateTime) {
  return new Date(isoDateTime).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })
}

function bestStreak(days) {
  const studied = Object.keys(days)
    .filter((key) => days[key].total_seconds > 0)
    .sort()
  let best = 0
  let current = 0
  let previous = null
  for (const key of studied) {
    const date = new Date(`${key}T00:00:00`)
    const isNext = previous && (date - previous) / 86400000 === 1
    current = isNext ? current + 1 : 1
    best = Math.max(best, current)
    previous = date
  }
  return best
}

function HeatMap({ refreshKey }) {
  const [today] = useState(() => new Date())
  const currentYear = today.getFullYear()
  const todayISO = toISODate(today)
  const [year, setYear] = useState(currentYear)
  const [days, setDays] = useState({})
  const [sessions, setSessions] = useState([])
  const [selectedDay, setSelectedDay] = useState(null)
  const [error, setError] = useState('')
  const scrollRef = useRef(null)

  useEffect(() => {
    Promise.all([getRangeStats(`${year}-01-01`, `${year}-12-31`), getSessions()])
      .then(([rangeDays, allSessions]) => {
        const map = {}
        for (const day of rangeDays) map[day.day] = day
        setDays(map)
        setSessions(allSessions)
        setError('')
      })
      .catch(() => setError('No se pudo cargar tu actividad. Revisa la conexión y recarga la página.'))
  }, [year, refreshKey])

  // En pantallas pequeñas el mapa se desplaza: empieza mostrando los meses más recientes.
  useEffect(() => {
    const element = scrollRef.current
    if (element) element.scrollLeft = year === currentYear ? element.scrollWidth : 0
  }, [year, currentYear])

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

  const totalSeconds = Object.values(days).reduce((sum, day) => sum + day.total_seconds, 0)
  const studiedDays = Object.values(days).filter((day) => day.total_seconds > 0).length
  const streak = bestStreak(days)

  const selectedStats = selectedDay ? days[selectedDay] : null
  const selectedSessions = selectedDay
    ? sessions.filter((study) => toISODate(new Date(study.started_at)) === selectedDay)
    : []

  return (
    <section className="card p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="card-title">Actividad del año</h2>
          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div className="flex gap-1.5">
              <dt className="text-plata-500">Total</dt>
              <dd className="num text-plata-100">{formatDuration(totalSeconds)}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-plata-500">Días con estudio</dt>
              <dd className="num text-plata-100">{studiedDays}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-plata-500">Mejor racha</dt>
              <dd className="num text-plata-100">
                {streak} {streak === 1 ? 'día' : 'días'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setYear((y) => y - 1)}
            className="btn btn-text w-9 px-0"
            aria-label="Año anterior"
          >
            <Icon name="anterior" size={18} />
          </button>
          <span className="num w-14 text-center font-serif text-lg text-plata-100">{year}</span>
          <button
            type="button"
            onClick={() => setYear((y) => y + 1)}
            disabled={year >= currentYear}
            className="btn btn-text w-9 px-0"
            aria-label="Año siguiente"
          >
            <Icon name="siguiente" size={18} />
          </button>
        </div>
      </div>

      {error && <p className="error-text mt-4">{error}</p>}

      <div ref={scrollRef} className="mt-6 flex gap-2 overflow-x-auto pb-2">
        <div
          className="sticky left-0 z-10 flex shrink-0 flex-col gap-[3px] bg-piedra-900 pt-5 pr-1.5"
          aria-hidden="true"
        >
          {WEEKDAY_LABELS.map((label, index) => (
            <span key={index} className="h-3.5 text-[0.6875rem] leading-[0.875rem] text-plata-500">
              {label}
            </span>
          ))}
        </div>

        <div className="flex gap-[3px]">
          {weeks.map((week, columnIndex) => {
            const monthStart = week.find((date) => date?.getDate() === 1)

            return (
              <div key={columnIndex} className="flex flex-col gap-[3px]">
                <div className="relative h-5">
                  {monthStart && (
                    <span className="absolute left-0 text-xs whitespace-nowrap text-plata-500">
                      {MONTHS[monthStart.getMonth()]}
                    </span>
                  )}
                </div>

                {week.map((date, rowIndex) => {
                  if (!date) return <div key={rowIndex} className="h-3.5 w-3.5" />

                  const iso = toISODate(date)
                  const seconds = days[iso]?.total_seconds ?? 0
                  const isSelected = iso === selectedDay
                  const isFuture = iso > todayISO

                  return (
                    <button
                      key={rowIndex}
                      type="button"
                      disabled={isFuture}
                      aria-label={`${formatLongDate(iso)}: ${formatDuration(seconds)}`}
                      aria-pressed={isSelected}
                      title={`${formatLongDate(iso)}: ${formatDuration(seconds)}`}
                      onClick={() => setSelectedDay(isSelected ? null : iso)}
                      className={`h-3.5 w-3.5 rounded-[2px] transition-shadow duration-150 enabled:hover:ring-1 enabled:hover:ring-plata-300 disabled:opacity-30 ${
                        LEVEL_CLASSES[levelFor(seconds)]
                      } ${isSelected ? 'ring-2 ring-plata-100' : ''} ${iso === todayISO ? 'outline outline-1 outline-offset-1 outline-plata-500' : ''}`}
                    />
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-plata-500">
        <span className="mr-1">Menos</span>
        {LEVEL_CLASSES.map((className, index) => (
          <span
            key={className}
            title={LEVEL_LABELS[index]}
            className={`h-3 w-3 rounded-[2px] ${className}`}
          />
        ))}
        <span className="ml-1">Más</span>
      </div>

      <div className="mt-6 border-t border-piedra-700 pt-5">
        {selectedDay ? (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-xl first-letter:uppercase">{formatLongDate(selectedDay)}</h3>
              <p className="num text-plata-300">{formatDuration(selectedStats?.total_seconds ?? 0)}</p>
            </div>

            {selectedSessions.length === 0 ? (
              <p className="hint mt-2">No hay sesiones registradas este día.</p>
            ) : (
              <ul className="mt-3 divide-y divide-piedra-700/70">
                {selectedSessions.map((study) => (
                  <li key={study.id} className="flex items-start justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="text-plata-100">
                        {study.subject}
                        {study.topic && <span className="text-plata-500"> — {study.topic}</span>}
                      </p>
                      {study.notes && <p className="hint mt-0.5">{study.notes}</p>}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="num text-plata-100">{formatDuration(sessionSeconds(study))}</p>
                      <p className="num text-xs text-plata-500">{formatTime(study.started_at)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <p className="hint">Elige un día del mapa para ver sus sesiones.</p>
        )}
      </div>
    </section>
  )
}

export default HeatMap