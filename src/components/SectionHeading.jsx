import Reveal from './Reveal'

/**
 * Titular de sección: Inter en negrita (token text-h3). Sin mayúsculas forzadas, sin etiqueta encima:
 * el peso lo lleva el titular y el texto describe sin competir.
 */
/** Etiqueta editorial sobre el titular: «01 — La casa», con una raya. */
export function Eyebrow({ children, tone = 'dark', className = '' }) {
  const color = tone === 'light' ? 'text-gold-700' : tone === 'gold' ? 'text-ink' : 'text-gold-400'
  return (
    <p
      className={`flex items-center gap-3 text-label font-semibold uppercase tracking-label ${color} ${className}`}
    >
      <span aria-hidden="true" className="h-px w-10 bg-current" />
      {children}
    </p>
  )
}

export default function SectionHeading({
  title,
  eyebrow,
  description,
  align = 'left',
  tone = 'dark',
  as: Tag = 'h2',
  className = '',
  id,
}) {
  const centered = align === 'center'
  const titleColor = tone === 'light' ? 'text-ink' : 'text-cream-50'
  const descColor = tone === 'light' ? 'text-ink-soft' : 'text-cream-200'

  return (
    <div className={`${centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}>
      <Reveal>
        {eyebrow && <Eyebrow tone={tone} className="mb-5">{eyebrow}</Eyebrow>}
        <Tag
          id={id}
          className={`font-display text-h3 ${titleColor}`}
        >
          {title}
        </Tag>
      </Reveal>
      {description && (
        <Reveal delay={60}>
          <p className={`mt-5 text-body leading-relaxed sm:text-lg ${descColor}`}>{description}</p>
        </Reveal>
      )}
    </div>
  )
}
