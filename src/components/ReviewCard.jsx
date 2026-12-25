import { useEffect, useState } from 'react'
import Icon from './Icons'
import { CincoEstrellas } from './Ornament'
import { mapsHref } from '../data/site'
import { LOCALE_FECHAS } from '../lib/resumen-horario'
import { useLang, useT } from '../i18n'

/** «hace 2 meses» en el idioma de la página. */
function haceCuanto(iso, lang) {
  const dias = (Date.now() - new Date(iso).getTime()) / 86_400_000
  if (!Number.isFinite(dias)) return null
  const formato = new Intl.RelativeTimeFormat(LOCALE_FECHAS[lang], { numeric: 'auto' })
  if (dias < 7) return formato.format(-Math.max(0, Math.round(dias)), 'day')
  if (dias < 30) return formato.format(-Math.round(dias / 7), 'week')
  if (dias < 365) return formato.format(-Math.round(dias / 30.44), 'month')
  return formato.format(-Math.round(dias / 365.25), 'year')
}

const DE_CINCO = {
  es: (nota) => `${nota} de 5 estrellas`,
  ca: (nota) => `${nota} de 5 estrelles`,
  ar: (nota) => `${nota} من 5 نجوم`,
}

const TONOS = {
  /* Sobre la franja terracota. */
  dark: {
    caja: 'border-cream-100/15 bg-terra-800/70',
    destacada: 'border-amber-300/45 bg-terra-800',
    acento: 'text-amber-400',
    texto: 'text-cream-100',
    linea: 'border-cream-100/12',
    inicial: 'border-amber-400/60 text-amber-300',
    nombre: 'text-cream-50',
    enlace: 'text-cream-200',
  },
  /* Tarjeta ámbar. */
  amber: {
    caja: 'foco-oscuro border-transparent bg-amber-400',
    destacada: 'foco-oscuro border-transparent bg-amber-400',
    acento: 'text-terra-800',
    texto: 'font-display text-terra-900',
    linea: 'border-terra-800/25',
    inicial: 'border-terra-800/60 text-terra-800',
    nombre: 'text-terra-900',
    enlace: 'text-terra-900',
  },
}

/**
 * Una reseña de Google, con su texto tal cual. Las estrellas, la fecha y los
 * enlaces a quien la escribió solo salen con los datos en directo de Google:
 * la copia guardada no los tiene.
 */
export default function ReviewCard({ review, featured = false, tone = 'dark', link }) {
  const t = useT()
  const lang = useLang()
  // «hace 2 meses» depende del día de hoy: se calcula en el navegador.
  const [cuando, setCuando] = useState(null)
  useEffect(() => {
    setCuando(review.publishTime ? haceCuanto(review.publishTime, lang) : null)
  }, [review.publishTime, lang])

  const color = TONOS[tone]
  const nombre = review.author ? <bdi dir="auto">{review.author}</bdi> : t('Reseña de Google', 'Ressenya de Google')

  return (
    <figure
      className={`flex h-full flex-col justify-between border p-6 sm:p-8 ${featured ? color.destacada : color.caja}`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <Icon name="quote" className={`h-5 w-5 ${color.acento}`} />
          {typeof review.rating === 'number' && (
            <span role="img" aria-label={DE_CINCO[lang](review.rating)} className={color.acento}>
              <CincoEstrellas nota={review.rating} className="gap-0.5" tamano="h-3.5 w-3.5" />
            </span>
          )}
        </div>
        <blockquote
          lang={review.lang || 'es'}
          dir="auto"
          className={`mt-4 ${color.texto} ${
            featured ? 'text-[21px] leading-[1.45] sm:text-[24px]' : 'text-[16px] leading-[1.6] sm:text-[17px]'
          }`}
        >
          «{review.text}»
        </blockquote>
      </div>

      <figcaption className={`mt-7 flex items-center gap-3 border-t pt-4 ${color.linea}`}>
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border font-display text-sm ${color.inicial}`}
          aria-hidden="true"
        >
          {review.author ? review.author.charAt(0).toUpperCase() : 'G'}
        </span>
        <span className="min-w-0">
          <span className={`block truncate text-[14px] font-medium ${color.nombre}`}>
            {/* Google pide enlazar el nombre al perfil de quien escribió la reseña. */}
            {review.authorUri ? (
              <a
                href={review.authorUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 items-center hover:underline"
              >
                {nombre}
              </a>
            ) : (
              nombre
            )}
          </span>
          <a
            href={review.reviewUri || link || mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`gold-underline inline-flex min-h-11 items-center whitespace-nowrap text-[13px] ${color.enlace}`}
          >
            {review.live ? 'Google Maps' : t('Reseña de Google', 'Ressenya de Google')}
            {cuando ? ` · ${cuando}` : ''}
          </a>
        </span>
      </figcaption>
    </figure>
  )
}

/** Una frase del resumen de opiniones de Google, sin nombre. Va sobre la franja ámbar. */
export function HighlightCard({ text }) {
  const t = useT()
  return (
    <figure className="border-s-4 border-terra-800 bg-amber-300/40 px-5 py-4">
      <blockquote lang="es" dir="ltr" className="text-[17px] leading-[1.6] text-terra-900">
        «{text}»
      </blockquote>
      <figcaption className="mt-2 text-[13px] text-terra-800">{t('Resumen de Google', 'Resum de Google')}</figcaption>
    </figure>
  )
}
