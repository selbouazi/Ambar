const TONOS = {
  light: { titulo: 'text-ink', texto: 'text-ink-soft' },
  dark: { titulo: 'text-cream-50', texto: 'text-cream-200' },
  amber: { titulo: 'text-terra-900', texto: 'text-terra-900' },
}

/** Título de sección y su frase. `tone` dice sobre qué fondo va: claro, terracota o ámbar. */
export default function SectionHeading({ title, description, tone = 'light', className = '' }) {
  const { titulo, texto } = TONOS[tone]
  return (
    <div className={`max-w-2xl ${className}`}>
      <h2 className={`font-display text-[clamp(2rem,3.8vw,3.1rem)] leading-[1.08] tracking-[-0.01em] ${titulo}`}>
        {title}
      </h2>
      {description && <p className={`mt-5 text-[17px] leading-relaxed sm:text-[18px] ${texto}`}>{description}</p>}
    </div>
  )
}
