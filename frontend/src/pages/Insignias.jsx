import { useEffect, useState } from 'react'
import { createMission, getMissions, updateMission } from '../api'
import Icon from '../components/Icon'

// Sello de la insignia: un escudo con la inicial de la misión.
function Seal({ title }) {
  const initial = title.trim().charAt(0).toUpperCase()
  return (
    <svg width="56" height="64" viewBox="0 0 56 64" aria-hidden="true" className="shrink-0">
      <path
        d="M28 3 6 11v15c0 15.5 9.3 27.4 22 34 12.7-6.6 22-18.5 22-34V11z"
        fill="var(--color-piedra-850)"
        stroke="var(--color-fuego-400)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M28 9.5 12 15.3v10.9c0 11.6 6.6 20.8 16 26.3 9.4-5.5 16-14.7 16-26.3V15.3z"
        fill="none"
        stroke="var(--color-fuego-600)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <text
        x="28"
        y="37"
        textAnchor="middle"
        fontFamily="Alegreya, Georgia, serif"
        fontSize="20"
        fontWeight="500"
        fill="var(--color-fuego-300)"
      >
        {initial}
      </text>
    </svg>
  )
}

function formatEarnedDate(iso) {
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
}

function Insignias() {
  const [missions, setMissions] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [error, setError] = useState('')

  function loadMissions() {
    getMissions()
      .then((data) => {
        setMissions(data)
        setLoaded(true)
      })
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

  const earned = missions
    .filter((mission) => mission.completed_at)
    .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
  const pending = missions.filter((mission) => !mission.completed_at)

  return (
    <div className="flex flex-col gap-10">
      <header>
        <h1 className="page-title">Insignias</h1>
        <p className="page-lead">
          Cada misión que completas te da una insignia.{' '}
          {missions.length > 0 && (
            <span className="num text-plata-300">
              Llevas {earned.length} de {missions.length}.
            </span>
          )}
        </p>
      </header>

      <section aria-labelledby="ganadas">
        <h2 id="ganadas" className="card-title mb-4">
          Ganadas
        </h2>
        {loaded && earned.length === 0 ? (
          <p className="card text-plata-500">
            Todavía no tienes insignias. Completa tu primera misión y su sello aparecerá aquí.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {earned.map((mission) => (
              <li key={mission.id} className="card flex items-center gap-4 p-4">
                <Seal title={mission.title} />
                <div className="min-w-0">
                  <p className="font-serif text-lg leading-snug text-plata-100">{mission.title}</p>
                  <p className="hint mt-1">
                    {mission.subject ? `${mission.subject}, ` : ''}
                    {formatEarnedDate(mission.completed_at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <section className="card p-0" aria-labelledby="misiones">
          <h2 id="misiones" className="card-title px-6 pt-6">
            Misiones
          </h2>
          <p className="hint px-6 pt-1 pb-4">
            Marca una misión cuando la termines. Puedes desmarcarla si te equivocaste.
          </p>

          {loaded && missions.length === 0 && (
            <p className="border-t border-piedra-700 px-6 py-8 text-plata-500">
              No tienes misiones. Escribe la primera en el formulario.
            </p>
          )}

          <ul className="divide-y divide-piedra-700 border-t border-piedra-700">
            {[...pending, ...earned].map((mission) => {
              const done = Boolean(mission.completed_at)
              return (
                <li key={mission.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    onClick={() => handleToggle(mission)}
                    className="flex w-full items-center gap-4 px-6 py-3.5 text-left transition-colors duration-150 hover:bg-piedra-850"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border transition-colors duration-150 ${
                        done ? 'border-fuego-500 bg-fuego-500 text-piedra-950' : 'border-piedra-600'
                      }`}
                    >
                      {done && <Icon name="check" size={14} />}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block ${done ? 'text-plata-500 line-through decoration-piedra-600' : 'text-plata-100'}`}
                      >
                        {mission.title}
                      </span>
                      {mission.subject && <span className="hint block">{mission.subject}</span>}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        <form onSubmit={handleCreate} className="card flex flex-col gap-4">
          <h2 className="card-title">Nueva misión</h2>
          <div>
            <label htmlFor="mission-title" className="label">
              Qué quieres lograr
            </label>
            <input
              id="mission-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Terminar el curso de redes"
              maxLength={120}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="mission-subject" className="label">
              Materia <span className="text-plata-500">(opcional)</span>
            </label>
            <input
              id="mission-subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Ciberseguridad"
              className="field"
            />
          </div>
          <button type="submit" disabled={!title.trim()} className="btn btn-primary">
            Agregar misión
          </button>
          {error && <p className="error-text">{error}</p>}
        </form>
      </div>
    </div>
  )
}

export default Insignias