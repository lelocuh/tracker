// Cinco barras que muestran la energía (1 a 5) con la que empezó una sesión.
function EnergyPips({ value }) {
  if (!value) return null

  return (
    <span className="inline-flex items-end gap-[3px]" role="img" aria-label={`Energía ${value} de 5`}>
      {[1, 2, 3, 4, 5].map((step) => (
        <span
          key={step}
          className={`w-[5px] rounded-[1px] ${step <= value ? 'bg-fuego-400' : 'bg-piedra-700'}`}
          style={{ height: `${6 + step * 2}px` }}
        />
      ))}
    </span>
  )
}

export default EnergyPips