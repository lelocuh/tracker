import { useEffect, useState } from 'react'
import { getLevel } from '../api'
import { RANKS, nextRank, rankFor } from '../utils/ranks'

function formatHours(hours) {
  return hours.toLocaleString('es-CO', { maximumFractionDigits: 1 })
}

function LevelCard({ refreshKey }) {
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getLevel()
      .then((data) => {
        setInfo(data)
        setError('')
      })
      .catch(() => setError('No se pudo cargar tu nivel'))
  }, [refreshKey])

  if (!info) {
    return (
      <section className="card flex h-full min-h-64 items-center justify-center">
        <p className={error ? 'error-text' : 'hint'}>{error || 'Cargando nivel…'}</p>
      </section>
    )
  }

  const remainingHours = Math.max(0, info.next_level_at - info.total_hours)
  const percent = Math.round(info.progress * 100)
  const upcoming = nextRank(info.level)
  const currentRank = rankFor(info.level)

  return (
    <section className="card flex h-full flex-col justify-between p-7 sm:p-8">
      <div>
        <h2 className="card-title">Tu nivel</h2>

        <div className="mt-4 flex items-end gap-5">
          <p className="font-serif text-[6rem] leading-[0.8] font-medium text-plata-100">{info.level}</p>
          <div className="pb-1.5">
            <p className="font-serif text-2xl text-fuego-300 italic">{currentRank}</p>
            <p className="hint num">{formatHours(info.total_hours)} h estudiadas en total</p>
          </div>
        </div>
      </div>

      {/* Escalera de rangos: muestra dónde estás y qué rango sigue. */}
      <ol className="relative grid grid-cols-5 py-9" aria-label="Rangos">
        <span
          aria-hidden="true"
          className="absolute top-[calc(2.25rem+5px)] right-[10%] left-[10%] h-px bg-piedra-700"
        />
        {RANKS.map((rank, index) => {
          const reached = info.level >= rank.from
          const isCurrent = rank.name === currentRank
          return (
            <li
              key={rank.name}
              className="relative flex flex-col items-center gap-2 text-center"
              aria-current={isCurrent ? 'step' : undefined}
            >
              <span
                aria-hidden="true"
                className={`h-[11px] w-[11px] rotate-45 border ${
                  isCurrent
                    ? 'border-fuego-300 bg-fuego-400'
                    : reached
                      ? 'border-fuego-600 bg-fuego-600'
                      : 'border-piedra-600 bg-piedra-900'
                }`}
              />
              <span
                className={`font-serif text-sm leading-tight sm:text-base ${isCurrent ? 'text-plata-100' : reached ? 'text-plata-300' : 'text-plata-500'}`}
              >
                {rank.name}
              </span>
              <span className="num hidden text-xs text-plata-500 sm:block">
                {index === 0 ? 'Inicio' : `Nivel ${rank.from}`}
              </span>
            </li>
          )
        })}
      </ol>

      <div>
        <div className="mb-2 flex items-baseline justify-between gap-4 text-sm">
          <span className="text-plata-300">
            Nivel {info.level + 1} en{' '}
            <span className="num text-plata-100">{formatHours(remainingHours)} h</span>
          </span>
          <span className="num text-plata-500">{percent} %</span>
        </div>
        <div
          className="meter h-2"
          role="progressbar"
          aria-label={`Progreso hacia el nivel ${info.level + 1}`}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        {upcoming && (
          <p className="hint mt-3">
            En el nivel {upcoming.from} llegas al rango de{' '}
            <span className="font-serif text-plata-300 italic">{upcoming.name}</span>.
          </p>
        )}
      </div>
    </section>
  )
}

export default LevelCard