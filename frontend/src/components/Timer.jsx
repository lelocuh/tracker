import { useEffect, useState } from 'react'
import { getActiveSession, startSession, stopSession } from '../api'
import { formatClock } from '../utils/format'
import EnergyPips from './EnergyPips'

const ENERGY_LEVELS = [
  { value: 1, label: 'Agotado' },
  { value: 2, label: 'Cansado' },
  { value: 3, label: 'Normal' },
  { value: 4, label: 'Con ganas' },
  { value: 5, label: 'Con mucha energía' },
]

function Timer({ onSessionChange, onTick }) {
  const [activeSession, setActiveSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [energy, setEnergy] = useState(null)
  const [notes, setNotes] = useState('')
  const [now, setNow] = useState(() => Date.now())
  const [error, setError] = useState('')

  useEffect(() => {
    getActiveSession()
      .then(setActiveSession)
      .catch(() => setError('No se pudo conectar con el servidor.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!activeSession) return

    const intervalId = setInterval(() => {
      setNow(Date.now())
      onTick()
    }, 1000)

    return () => clearInterval(intervalId)
  }, [activeSession, onTick])

  async function handleStart(event) {
    event.preventDefault()
    if (!subject.trim() || energy === null) return

    try {
      const session = await startSession(subject.trim(), topic.trim(), energy)
      setActiveSession(session)
      setNow(Date.now())
      setError('')
      onSessionChange()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleStop() {
    try {
      await stopSession(notes.trim())
      setActiveSession(null)
      setNotes('')
      setEnergy(null)
      setError('')
      onSessionChange()
    } catch (err) {
      setError(err.message)
    }
  }

  const elapsedSeconds = activeSession
    ? Math.max(0, Math.floor((now - new Date(activeSession.started_at).getTime()) / 1000))
    : 0

  const activeEnergyLabel = ENERGY_LEVELS.find((level) => level.value === activeSession?.energy)?.label

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <header>
        <h1 className="page-title">Sesión de estudio</h1>
        <p className="page-lead">
          {activeSession
            ? 'El tiempo sigue contando aunque cambies de página.'
            : 'Elige qué vas a estudiar y cómo llegas. El tiempo empieza al pulsar el botón.'}
        </p>
      </header>

      {loading ? (
        <p className="hint">Buscando si hay una sesión en curso…</p>
      ) : activeSession ? (
        <section className="card p-7 sm:p-9" aria-live="polite">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl">{activeSession.subject}</h2>
              {activeSession.topic && <p className="mt-1 text-plata-300">{activeSession.topic}</p>}
            </div>
            {activeEnergyLabel && (
              <div className="text-right">
                <EnergyPips value={activeSession.energy} />
                <p className="hint mt-1.5">{activeEnergyLabel}</p>
              </div>
            )}
          </div>

          <p
            className="num my-10 text-center text-[clamp(3.5rem,12vw,6.5rem)] leading-none font-medium tracking-tight text-plata-100"
            aria-label={`Tiempo transcurrido: ${formatClock(elapsedSeconds)}`}
          >
            {formatClock(elapsedSeconds)}
          </p>

          <label htmlFor="session-notes" className="label">
            Notas de la sesión
          </label>
          <textarea
            id="session-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Qué avanzaste, qué te costó, qué sigue"
            rows={3}
            className="field resize-none"
          />

          <button type="button" onClick={handleStop} className="btn btn-quiet mt-6 w-full">
            Terminar sesión
          </button>
        </section>
      ) : (
        <form onSubmit={handleStart} className="card flex flex-col gap-6 p-7 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="subject" className="label">
                Materia
              </label>
              <input
                id="subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Cálculo"
                autoComplete="off"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="topic" className="label">
                Tema <span className="text-plata-500">(opcional)</span>
              </label>
              <input
                id="topic"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="Integrales por partes"
                autoComplete="off"
                className="field"
              />
            </div>
          </div>

          <fieldset>
            <legend className="label">¿Con cuánta energía llegas?</legend>
            <div className="grid gap-2 sm:grid-cols-5">
              {ENERGY_LEVELS.map((level) => {
                const selected = energy === level.value
                return (
                  <button
                    key={level.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setEnergy(level.value)}
                    className={`flex items-center gap-3 rounded-[4px] border px-3.5 py-3 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.97] sm:flex-col sm:items-start sm:gap-1 ${
                      selected
                        ? 'border-fuego-400 bg-fuego-500/12 text-plata-100'
                        : 'border-piedra-700 bg-piedra-950 text-plata-300 hover:border-piedra-600'
                    }`}
                  >
                    <span
                      className={`num font-serif text-2xl leading-none ${selected ? 'text-fuego-300' : 'text-plata-500'}`}
                    >
                      {level.value}
                    </span>
                    <span className="text-sm leading-tight">{level.label}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={!subject.trim() || energy === null}
            className="btn btn-primary w-full"
          >
            Empezar sesión
          </button>
        </form>
      )}

      {error && <p className="error-text text-center">{error}</p>}
    </div>
  )
}

export default Timer