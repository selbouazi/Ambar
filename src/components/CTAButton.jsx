import { Link } from 'react-router-dom'
import Icon from './Icons'

const BASE =
  'group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-[2px] px-6 py-3 text-[14px] font-semibold leading-none tracking-[0.01em] transition-transform duration-200 active:translate-y-px'

const VARIANTES = {
  /* Acción principal sobre papel: el dorado del logotipo, en su tono oscuro para que el texto claro se lea. */
  primary: 'bg-gold-700 text-cream-50 hover:bg-gold-800',
  /* Acción principal sobre terracota. */
  amber: 'bg-amber-400 text-terra-900 hover:bg-amber-300',
  /* Secundaria sobre terracota. */
  onDark:
    'border border-cream-50/55 bg-night-950/25 text-cream-50 backdrop-blur-[2px] hover:border-gold-400 hover:text-gold-300',
  /* Secundaria sobre papel. */
  onCream: 'border border-ink/30 bg-paper/60 text-ink hover:border-gold-700 hover:text-gold-700',
}

/** Botón con forma de enlace: `to` para páginas de la web y `href` para todo lo demás. */
export default function CTAButton({ href, to, variant = 'primary', icon, external = false, children }) {
  const className = `${BASE} ${VARIANTES[variant]}`
  const contenido = (
    <>
      {children}
      {icon && (
        <Icon
          name={icon}
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
        />
      )}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={className}>
        {contenido}
      </Link>
    )
  }
  return (
    <a href={href} className={className} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
      {contenido}
    </a>
  )
}
