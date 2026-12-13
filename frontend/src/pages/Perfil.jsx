import { useEffect, useState } from 'react'
import { API_URL, getProfile, updateProfile, uploadProfilePhoto } from '../api'

const inputClass =
  'rounded-xl border border-piedra-700 bg-piedra-950 px-4 py-3 outline-none focus:border-fuego-400'

function Perfil() {
  const [profile, setProfile] = useState(null)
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
      .catch(() => setError('No se pudo cargar el perfil'))
  }, [])

  async function handleSave(event) {
    event.preventDefault()
    try {
      const updated = await updateProfile({ name: name.trim(), weekly_goal_hours: Number(goal) })
      setProfile(updated)
      setMessage('Perfil guardado')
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
    return <p className="text-plata-500">{error || 'Cargando perfil...'}</p>
  }

  return (
    <section className="w-full max-w-md rounded-2xl border border-piedra-700 bg-piedra-800 p-8">
      <h2 className="text-xl font-semibold">Mi perfil</h2>

      <div className="my-6 flex flex-col items-center gap-4">
        {profile.photo_path ? (
          <img
            src={`${API_URL}${profile.photo_path}?v=${photoVersion}`}
            alt="Foto de perfil"
            className="h-32 w-32 rounded-full border-2 border-fuego-400 object-cover"
          />
        ) : (
          <div className="flex h-32 w-32 items-center justify-center rounded-full border-2 border-piedra-700 text-plata-500">
            Sin foto
          </div>
        )}
        <label className="cursor-pointer rounded-xl border border-piedra-700 px-4 py-2 transition hover:border-fuego-400">
          Cambiar foto
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handlePhoto}
            className="hidden"
          />
        </label>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-4">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Tu nombre"
          className={inputClass}
        />
        <label className="flex flex-col gap-2 text-sm text-plata-500">
          Meta semanal (horas)
          <input
            type="number"
            min="1"
            max="168"
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            className={inputClass}
          />
        </label>
        <button
          type="submit"
          disabled={!name.trim()}
          className="rounded-xl bg-fuego-500 py-3 font-semibold text-piedra-950 transition hover:bg-fuego-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Guardar
        </button>
      </form>

      {message && <p className="mt-4 text-sm text-fuego-400">{message}</p>}
      {error && <p className="mt-4 text-sm text-brasa-400">{error}</p>}
    </section>
  )
}

export default Perfil