import HeatMap from '../components/HeatMap'
import LevelCard from '../components/LevelCard'
import { formatDuration } from '../utils/format'

function Inicio({ todaySeconds, refreshKey }) {
  return (
    <section className="flex w-full flex-col items-center gap-8">
      <LevelCard refreshKey={refreshKey} />

      <p className="text-plata-500">
        Hoy llevas <span className="font-semibold text-plata-100">{formatDuration(todaySeconds)}</span>
      </p>

      <HeatMap refreshKey={refreshKey} />
    </section>
  )
}

export default Inicio