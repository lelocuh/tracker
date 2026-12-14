import { useEffect, useState } from 'react'
import { createMission, getMissions, updateMission } from '../api'

const inputClass =
  'rounded-xl border border-piedra-700 bg-piedra-950 px-4 py-3 outline-none focus:border-fuego-400'

function Insignias() {
  const [missions, setMissions] = useState([])
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [error, setError] = useState('')

  function loadMissions() {
    getMissions()
      .then(setMissions)
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    loadMissions()
  }, [])

  async function handleCreate(event) {
    event.preventDefault()
    if (!title.trim()) return

    try {
      await createMission(title.trim(), subject.trim() || null)
      setTitle('')
      setSubject('')
      setError('')
      loadMissions()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleToggle(mission) {
    try {
      await updateMission(mission.id, !mission.completed_at)
      setError('')
      loadMissions()
    } catch (err) {
      setError(err.message)
    }
  }

  const earned = missions.filter((mission) => mission.completed_at).length

  return (
    <section className="w-full max-w-md rounded-2xl border border-piedra-700 bg-piedra-800 p-8">
      <h2 className="text-xl font-semibold">Misiones e insignias</h2>
      <p className="mt-1 text-sm text-plata-500">
        Insignias ganadas: {earned} de {missions.length}
      </p>

      <ul className="mt-6 flex flex-col gap-3">
        {missions.map((mission) => (
          <li key={mission.id}>
            <button
              type="button"
              onClick={() => handleToggle(mission)}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                mission.completed_at
                  ? 'border-fuego-400 bg-piedra-900'
                  : 'border-piedra-700 bg-piedra-950 hover:border-plata-500'
              }`}
            >
              <span className={mission.completed_at ? 'text-fuego-400' : 'text-plata-500'}>
                {mission.completed_at ? '✓' : '○'}
              </span>
              <span className="flex flex-col">
                <span className={mission.completed_at ? 'font-semibold' : ''}>{mission.title}</span>
                {mission.subject && <span className="text-sm text-plata-500">{mission.subject}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleCreate} className="mt-8 flex flex-col gap-3">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Nueva misión (ej: Terminar curso de ciberseguridad)"
          className={inputClass}
        />
        <input
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="Materia (opcional)"
          className={inputClass}
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="rounded-xl bg-fuego-500 py-3 font-semibold text-piedra-950 transition hover:bg-fuego-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Agregar misión
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-brasa-400">{error}</p>}
    </section>
  )
}

export default Insignias