import { useEffect, useState } from 'react'
import { getLevel } from '../api'

function LevelCard({ refreshKey }) {
  const [info, setInfo] = useState(null)

  useEffect(() => {
    getLevel()
      .then(setInfo)
      .catch(() => setInfo(null))
  }, [refreshKey])

  if (!info) return null

  const remainingHours = Math.max(0, info.next_level_at - info.total_hours)

  return (
    <section className="w-full max-w-md rounded-2xl border border-piedra-700 bg-piedra-800 p-6 text-center">
      <p className="text-sm uppercase tracking-widest text-fuego-400">Nivel</p>
      <p className="font-medieval text-5xl">{info.level}</p>

      <div className="mx-auto mt-4 h-3 w-full overflow-hidden rounded-full bg-piedra-900">
        <div
          className="h-full rounded-full bg-fuego-500 transition-all"
          style={{ width: `${Math.round(info.progress * 100)}%` }}
        />
      </div>

      <p className="mt-3 text-sm text-plata-500">
        Te faltan {remainingHours.toFixed(1)} h para el nivel {info.level + 1}
      </p>
    </section>
  )
}

export default LevelCard