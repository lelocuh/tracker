import { useEffect, useState } from 'react'
import { API_URL, getLevel, getProfile, updateProfile, uploadProfilePhoto } from '../api'
import { rankFor } from '../utils/ranks'

function Perfil() {
  const [profile, setProfile] = useState(null)
  const [level, setLevel] = useState(null)
  const [name, setName] = useState('')
  const [goal, setGoal] = useState(20)
  const [photoVersion, setPhotoVersion] = useState(0)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    getProfile()
      .then((data) => {
        setProfile(data)
        setName(data.name)
        setGoal(data.weekly_goal_hours)
      })
      .catch(() => setError('No se pudo cargar el perfil. Revisa la conexión y recarga la página.'))

    getLevel()
      .then((data) => setLevel(data.level))
      .catch(() => setLevel(null))
  }, [])

  async function handleSave(event) {
    event.preventDefault()
    try {
      const updated = await updateProfile({ name: name.trim(), weekly_goal_hours: Number(goal) })
      setProfile(updated)
      setMessage('Cambios guardados')
      setError('')
    } catch (err) {
      setError(err.message)
      setMessage('')
    }
  }

  async function handlePhoto(event) {
    const file = event.target.files[0]
    if (!file) return
    try {
      const updated = await uploadProfilePhoto(file)
      setProfile(updated)
      setPhotoVersion(Date.now())
      setMessage('Foto actualizada')
      setError('')
    } catch (err) {
      setError(err.message)
      setMessage('')
    }
  }

  if (!profile) {
    return <p className={error ? 'error-text' : 'hint'}>{error || 'Cargando perfil…'}</p>
  }

  const initial = (profile.name || '?').charAt(0).toUpperCase()

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <header>
        <h1 className="page-title">Perfil</h1>
        <p className="page-lead">Tu nombre y tu meta de horas por semana.</p>
      </header>

      <section className="card flex flex-col gap-6 p-7 sm:flex-row sm:items-center">
        {profile.photo_path ? (
          <img
            src={`${API_URL}${profile.photo_path}?v=${photoVersion}`}
            alt="Foto de perfil"
            className="h-24 w-24 shrink-0 rounded-full border border-piedra-600 object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-piedra-600 bg-piedra-850 font-serif text-4xl text-plata-300"
          >
            {initial}
          </div>
        )}

        <div className="flex-1">
          <p className="font-serif text-2xl text-plata-100">{profile.name}</p>
          {level !== null && (
            <p className="text-plata-300">
              <span className="font-serif text-fuego-300 italic">{rankFor(level)}</span>
              <span className="text-plata-500">, nivel {level}</span>
            </p>
          )}
          <label className="btn btn-quiet mt-4 cursor-pointer focus-within:outline-2 focus-within:outline-fuego-400">
            Cambiar foto
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhoto}
              className="sr-only"
            />
          </label>
          <p className="hint mt-2">PNG, JPG o WEBP de hasta 2 MB.</p>
        </div>
      </section>

      <form onSubmit={handleSave} className="card flex flex-col gap-5 p-7">
        <div>
          <label htmlFor="profile-name" className="label">
            Nombre
          </label>
          <input
            id="profile-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="profile-goal" className="label">
            Meta semanal
          </label>
          <div className="flex items-center gap-3">
            <input
              id="profile-goal"
              type="number"
              min="1"
              max="168"
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              className="field num w-28"
            />
            <span className="text-plata-500">horas por semana</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <button type="submit" disabled={!name.trim()} className="btn btn-primary">
            Guardar cambios
          </button>
          {message && (
            <p role="status" className="text-sm text-fuego-300">
              {message}
            </p>
          )}
        </div>
        {error && <p className="error-text">{error}</p>}
      </form>
    </div>
  )
}

export default Perfil