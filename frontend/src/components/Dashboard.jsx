import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getWeekStats } from '../api'
import { formatDuration } from '../utils/format'

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function Dashboard({ refreshKey }) {
  const [week, setWeek] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    getWeekStats()
      .then(setWeek)
      .catch(() => setError('No se pudieron cargar las estadísticas'))
  }, [refreshKey])

  const chartData = week.map((day, index) => ({
    name: WEEKDAYS[index],
    horas: Number((day.total_seconds / 3600).toFixed(2)),
    segundos: day.total_seconds,
  }))

  const totalWeek = week.reduce((sum, day) => sum + day.total_seconds, 0)

  const bySubject = week
    .flatMap((day) => day.by_subject)
    .reduce((totals, item) => {
      totals[item.subject] = (totals[item.subject] ?? 0) + item.seconds
      return totals
    }, {})

  const subjects = Object.entries(bySubject).sort((a, b) => b[1] - a[1])

  return (
    <section className="w-full max-w-2xl rounded-2xl border border-piedra-700 bg-piedra-800 p-6">
      <h2 className="text-xl font-semibold">Esta semana</h2>
      <p className="mt-1 text-plata-500">
        Total: <span className="font-semibold text-plata-100">{formatDuration(totalWeek)}</span>
      </p>

      <div className="mt-6 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid stroke="#44403c" strokeDasharray="3 3" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" unit=" h" />
            <Tooltip
              contentStyle={{ backgroundColor: '#292524', border: '1px solid #44403c' }}
              formatter={(value, name, item) => [formatDuration(item.payload.segundos), 'Estudio']}
            />
            <Bar dataKey="horas" fill="#f97316" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {subjects.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-lg font-semibold">Por materia</h3>
          <ul className="flex flex-col gap-2">
            {subjects.map(([subject, seconds]) => (
              <li key={subject} className="flex justify-between text-plata-300">
                <span>{subject}</span>
                <span className="font-semibold text-fuego-400">{formatDuration(seconds)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && <p className="mt-4 text-center text-sm text-brasa-400">{error}</p>}
    </section>
  )
}

export default Dashboard