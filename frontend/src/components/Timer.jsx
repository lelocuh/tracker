import { useEffect, useState } from 'react'
import { getActiveSession, startSession, stopSession } from '../api'
import { formatClock } from '../utils/format'

function Timer({ onSessionChange, onTick }) {
  const [activeSession, setActiveSession] = useState(null)
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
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
    if (!subject.trim()) return

    try {
      const session = await startSession(subject.trim(), topic.trim())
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
      setError('')
      onSessionChange()
    } catch (err) {
      setError(err.message)
    }
  }

  const elapsedSeconds = activeSession
    ? Math.max(0, Math.floor((now - new Date(activeSession.started_at).getTime()) / 1000))
    : 0

  return (
    <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8">
      {activeSession ? (
        <div className="text-center">
          <p className="text-sm uppercase tracking-widest text-emerald-400">Estudiando</p>
          <h2 className="mt-2 text-2xl font-semibold">{activeSession.subject}</h2>
          {activeSession.topic && <p className="text-slate-400">{activeSession.topic}</p>}

          <p className="my-8 font-mono text-6xl tabular-nums">{formatClock(elapsedSeconds)}</p>

          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="¿Cómo te fue?"
            rows={3}
            className="mb-6 w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400"
          />

          <button
            type="button"
            onClick={handleStop}
            className="w-full rounded-xl bg-rose-500 py-3 font-semibold text-white transition hover:bg-rose-400"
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
            className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400"
          />
          <input
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="Tema (opcional)"
            className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400"
          />

          <button
            type="submit"
            disabled={!subject.trim()}
            className="rounded-xl bg-emerald-500 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Iniciar
          </button>
        </form>
      )}

      {error && <p className="mt-4 text-center text-sm text-rose-400">{error}</p>}
    </section>
  )
}

export default Timer