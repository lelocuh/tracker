import { useEffect, useState } from 'react'
import { deleteSession, getSessions, updateSession } from '../api'
import { formatDuration } from '../utils/format'
import EnergyPips from './EnergyPips'

function SessionList({ refreshKey, onChange }) {
  const [sessions, setSessions] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState({ subject: '', topic: '', notes: '' })
  const [error, setError] = useState('')

  useEffect(() => {
    getSessions()
      .then((data) => {
        setSessions(data)
        setLoaded(true)
      })
      .catch(() => setError('No se pudieron cargar las sesiones. Revisa la conexión y recarga la página.'))
  }, [refreshKey])

  function startEditing(session) {
    setEditingId(session.id)
    setDraft({
      subject: session.subject,
      topic: session.topic ?? '',
      notes: session.notes ?? '',
    })
  }

  async function saveEdit(id) {
    if (!draft.subject.trim()) return

    try {
      await updateSession(id, {
        subject: draft.subject.trim(),
        topic: draft.topic.trim() || null,
        notes: draft.notes.trim() || null,
      })
      setEditingId(null)
      setError('')
      onChange()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('¿Borrar esta sesión? No se puede deshacer.')) return

    try {
      await deleteSession(id)
      setError('')
      onChange()
    } catch (err) {
      setError(err.message)
    }
  }

  function durationOf(session) {
    if (!session.ended_at) return 'En curso'
    const seconds = Math.floor((new Date(session.ended_at) - new Date(session.started_at)) / 1000)
    return formatDuration(seconds)
  }

  const recent = sessions.slice(0, 20)

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header>
        <h1 className="page-title">Historial</h1>
        <p className="page-lead">
          Tus últimas {recent.length || ''} sesiones, de la más reciente a la más antigua.
        </p>
      </header>

      <section className="card p-0">
        {loaded && sessions.length === 0 && (
          <p className="px-6 py-10 text-center text-plata-500">
            Aún no hay sesiones. Empieza una desde la página Sesión y aparecerá aquí.
          </p>
        )}

        <ul className="divide-y divide-piedra-700">
          {recent.map((session) => {
            const start = new Date(session.started_at)
            const weekday = start.toLocaleDateString('es-CO', { weekday: 'short' })
            const month = start.toLocaleDateString('es-CO', { month: 'short' })
            const time = start.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })

            return (
              <li key={session.id} className="flex gap-5 px-5 py-4 sm:px-6">
                <div className="w-12 shrink-0 pt-0.5 text-center">
                  <p className="num font-serif text-2xl leading-none text-plata-100">{start.getDate()}</p>
                  <p className="mt-1 text-xs text-plata-500">
                    {weekday} {month}
                  </p>
                </div>

                {editingId === session.id ? (
                  <div className="flex flex-1 flex-col gap-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor={`subject-${session.id}`} className="label">
                          Materia
                        </label>
                        <input
                          id={`subject-${session.id}`}
                          value={draft.subject}
                          onChange={(event) => setDraft({ ...draft, subject: event.target.value })}
                          className="field"
                        />
                      </div>
                      <div>
                        <label htmlFor={`topic-${session.id}`} className="label">
                          Tema
                        </label>
                        <input
                          id={`topic-${session.id}`}
                          value={draft.topic}
                          onChange={(event) => setDraft({ ...draft, topic: event.target.value })}
                          className="field"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor={`notes-${session.id}`} className="label">
                        Notas
                      </label>
                      <textarea
                        id={`notes-${session.id}`}
                        value={draft.notes}
                        onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
                        rows={2}
                        className="field resize-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(session.id)}
                        disabled={!draft.subject.trim()}
                        className="btn btn-primary"
                      >
                        Guardar cambios
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} className="btn btn-quiet">
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-medium text-plata-100">
                        {session.subject}
                        {session.topic && (
                          <span className="font-normal text-plata-500"> — {session.topic}</span>
                        )}
                      </p>
                      <p className="num mt-0.5 flex items-center gap-3 text-sm text-plata-500">
                        <span>{time}</span>
                        <span className={session.ended_at ? 'text-plata-300' : 'text-fuego-300'}>
                          {durationOf(session)}
                        </span>
                        <EnergyPips value={session.energy} />
                      </p>
                      {session.notes && (
                        <p className="mt-2 max-w-prose text-[0.9375rem] text-plata-300">{session.notes}</p>
                      )}
                    </div>

                    <div className="-ml-2.5 flex shrink-0 gap-1 sm:ml-0">
                      <button
                        type="button"
                        onClick={() => startEditing(session)}
                        className="btn btn-text text-sm"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(session.id)}
                        className="btn btn-text btn-danger text-sm"
                      >
                        Borrar
                      </button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      {error && <p className="error-text text-center">{error}</p>}
    </div>
  )
}

export default SessionList