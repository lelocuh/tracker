// Nombres de rango según el nivel. El nivel sigue saliendo solo de las horas de estudio:
// esto es únicamente el nombre que se muestra.
export const RANKS = [
  { from: 0, name: 'Aprendiz' },
  { from: 3, name: 'Escudero' },
  { from: 6, name: 'Caballero' },
  { from: 10, name: 'Maestre' },
  { from: 15, name: 'Gran maestre' },
]

export function rankFor(level) {
  let current = RANKS[0]
  for (const rank of RANKS) {
    if (level >= rank.from) current = rank
  }
  return current.name
}

export function nextRank(level) {
  return RANKS.find((rank) => rank.from > level) ?? null
}