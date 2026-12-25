import { useId } from 'react'

/**
 * Los adornos de la carta impresa: la estrella de ocho puntas, su trama y el
 * sello halal. Todos son decorativos y toman el color del texto.
 */

/** Puntos de una estrella de ocho puntas. */
function octagramPoints(cx, cy, outer, inner) {
  const points = []
  for (let i = 0; i < 16; i += 1) {
    const radius = i % 2 === 0 ? outer : inner
    const angle = (-90 + i * 22.5) * (Math.PI / 180)
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`)
  }
  return points.join(' ')
}

/** Identificador para usar dentro de `url(#…)`, sin los dos puntos de useId. */
const useSvgId = (prefijo) => `${prefijo}-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

/** Trama de estrellas que llena la caja. `tile` es el tamaño del dibujo que se repite. */
export function StarPattern({ className = '', tile = 150 }) {
  const id = useSvgId('stars')
  const half = tile / 2

  return (
    <svg className={className} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <defs>
        <pattern id={id} width={tile} height={tile} patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round">
            <polygon points={octagramPoints(half, half, tile * 0.34, tile * 0.145)} />
            <polygon points={octagramPoints(half, half, tile * 0.17, tile * 0.073)} opacity="0.65" />
            {[
              [0, 0],
              [tile, 0],
              [0, tile],
              [tile, tile],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={tile * 0.035} />
            ))}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

/** Una estrella suelta, para viñetas y divisores. */
export function StarMotif({ className = 'h-6 w-6', filled = false }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <polygon points={octagramPoints(24, 24, 21, 9)} />
      <polygon points={octagramPoints(24, 24, 12.5, 5.2)} opacity="0.55" />
    </svg>
  )
}

/** Cinco estrellas en fila; las que pasan de `nota` salen apagadas. La nota se dice al lado, en texto. */
export function CincoEstrellas({ nota = 5, className = 'gap-1', tamano = 'h-4 w-4' }) {
  return (
    <span aria-hidden="true" className={`flex items-center ${className}`}>
      {[1, 2, 3, 4, 5].map((k) => (
        <StarMotif key={k} className={`${tamano} ${k <= Math.round(nota) ? '' : 'opacity-25'}`} filled />
      ))}
    </span>
  )
}

/** Sello halal: la estrella con el texto en curva. */
export function HalalSeal({ className = 'h-16 w-16' }) {
  const pathId = useSvgId('seal')

  return (
    <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="37" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="40" cy="40" r="32.5" stroke="currentColor" strokeWidth="0.5" opacity="0.55" />
      <path id={pathId} d="M40 9.5a30.5 30.5 0 0 1 30.5 30.5" fill="none" stroke="none" />
      <text fontSize="6.2" letterSpacing="1.7" fill="currentColor" fontWeight="600">
        <textPath href={`#${pathId}`} startOffset="0">
          HALAL FOOD · REST. AMBAR ·
        </textPath>
      </text>
      <polygon points={octagramPoints(40, 40, 15, 6.4)} fill="currentColor" stroke="none" />
      <polygon points={octagramPoints(40, 40, 7.5, 3.2)} fill="none" stroke="var(--color-night-950)" strokeWidth="1" />
    </svg>
  )
}
