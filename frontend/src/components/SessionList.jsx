import { useEffect, useState } from 'react'
import { deleteSession, getSessions, updateSession } from '../api'
import { formatDuration } from '../utils/format'

function SessionList({ refreshKey, onChange }) {
  const [sessions, setSessions] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState({ subject: '', topic: '', notes: '' })
  const [error, setError] = useState('')

  useEffect(() => {
    getSessions()
      .then(setSessions)
      .catch(() => setError('No se pudieron cargar las sesiones'))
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
    if (!window.confirm('¿Borrar esta sesión?')) return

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
    const seconds = Math.floor(
      (new Date(session.ended_at) - new Date(session.started_at)) / 1000
    )
    return formatDuration(seconds)
  }

  return (
    <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="mb-4 text-xl font-semibold">Últimas sesiones</h2>

      {sessions.length === 0 && <p className="text-slate-400">Aún no hay sesiones.</p>}

      <ul className="flex flex-col gap-3">
        {sessions.slice(0, 10).map((session) => (
          <li key={session.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            {editingId === session.id ? (
              <div className="flex flex-col gap-2">
                <input
                  value={draft.subject}
                  onChange={(event) => setDraft({ ...draft, subject: event.target.value })}
                  placeholder="Materia"
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 outline-none focus:border-emerald-400"
                />
                <input
                  value={draft.topic}
                  onChange={(event) => setDraft({ ...draft, topic: event.target.value })}
                  placeholder="Tema"
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 outline-none focus:border-emerald-400"
                />
                <textarea
                  value={draft.notes}
                  onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
                  placeholder="Notas"
                  rows={2}
                  className="resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 outline-none focus:border-emerald-400"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => saveEdit(session.id)}
                    className="flex-1 rounded-lg bg-emerald-500 py-2 font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="flex-1 rounded-lg border border-slate-700 py-2 hover:bg-slate-800"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">{session.subject}</p>
                  {session.topic && <p className="text-sm text-slate-400">{session.topic}</p>}
                  <p className="mt-1 text-sm text-slate-500">{durationOf(session)}</p>
                  {session.notes && <p className="mt-2 text-sm italic text-slate-400">{session.notes}</p>}
                </div>
                <div className="flex shrink-0 gap-2 text-sm">
                  <button
                    type="button"
                    onClick={() => startEditing(session)}
                    className="rounded-lg border border-slate-700 px-3 py-1 hover:bg-slate-800"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(session.id)}
                    className="rounded-lg border border-rose-900 px-3 py-1 text-rose-400 hover:bg-rose-950"
                  >
                    Borrar
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>

      {error && <p className="mt-4 text-center text-sm text-rose-400">{error}</p>}
    </section>
  )
}

export default SessionList