import { useEffect, useState } from 'react'
import { getActiveSession, startSession, stopSession } from '../api'
import { formatClock } from '../utils/format'

const ENERGY_LEVELS = [
  { value: 1, label: 'Agotado' },
  { value: 2, label: 'Cansado' },
  { value: 3, label: 'Normal' },
  { value: 4, label: 'Con ganas' },
  { value: 5, label: 'Con mucha energía' },
]

function Timer({ onSessionChange, onTick }) {
  const [activeSession, setActiveSession] = useState(null)
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [energy, setEnergy] = useState(null)
  const [notes, setNotes] = useState('')
  const [now, setNow] = useState(() => Date.now())
  const [error, setError] = useState('')

  useEffect(() => {
    getActiveSession()
      .then(setActiveSession)
      .catch(() => setError('No se pudo conectar con la API'))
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
    <section className="w-full max-w-md rounded-2xl border border-piedra-700 bg-piedra-800 p-8">
      {activeSession ? (
        <div className="text-center">
          <p className="text-sm uppercase tracking-widest text-fuego-400">Estudiando</p>
          <h2 className="mt-2 text-2xl font-semibold">{activeSession.subject}</h2>
          {activeSession.topic && <p className="text-plata-500">{activeSession.topic}</p>}
          {activeEnergyLabel && <p className="mt-1 text-sm text-plata-500">Energía: {activeEnergyLabel}</p>}

          <p className="my-8 font-mono text-6xl tabular-nums">{formatClock(elapsedSeconds)}</p>

          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="¿Cómo te fue?"
            rows={3}
            className="mb-6 w-full resize-none rounded-xl border border-piedra-700 bg-piedra-950 px-4 py-3 outline-none focus:border-fuego-400"
          />

          <button
            type="button"
            onClick={handleStop}
            className="w-full rounded-xl bg-brasa-700 py-3 font-semibold text-white transition hover:bg-brasa-400"
          >
            Detener
          </button>
        </div>
      ) : (
        <form onSubmit={handleStart} className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">Nueva sesión</h2>

          <input
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            placeholder="Materia (ej: Cálculo)"
            className="rounded-xl border border-piedra-700 bg-piedra-950 px-4 py-3 outline-none focus:border-fuego-400"
          />
          <input
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="Tema (opcional)"
            className="rounded-xl border border-piedra-700 bg-piedra-950 px-4 py-3 outline-none focus:border-fuego-400"
          />

          <div>
            <p className="mb-2 text-sm text-plata-500">¿Cómo te sientes para estudiar?</p>
            <div className="flex flex-col gap-2">
              {ENERGY_LEVELS.map((level) => (
                <button
                  key={level.value}
                  type="button"
                  aria-pressed={energy === level.value}
                  onClick={() => setEnergy(level.value)}
                  className={`rounded-xl border px-4 py-2 text-left transition ${
                    energy === level.value
                      ? 'border-fuego-400 bg-fuego-500 font-semibold text-piedra-950'
                      : 'border-piedra-700 bg-piedra-950 hover:border-plata-500'
                  }`}
                >
                  {level.value} · {level.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!subject.trim() || energy === null}
            className="rounded-xl bg-fuego-500 py-3 font-semibold text-piedra-950 transition hover:bg-fuego-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Iniciar
          </button>
        </form>
      )}

      {error && <p className="mt-4 text-center text-sm text-brasa-400">{error}</p>}
    </section>
  )
}

export default Timer