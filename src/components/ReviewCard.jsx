import { useEffect, useState } from 'react'
import Icon from './Icons'
import { StarMotif } from './Ornament'
import { mapsHref } from '../data/site'
import { LOCALE_FECHAS } from '../lib/resumen-horario'
import { useLang, useT } from '../i18n'

/** «hace 2 meses» en el idioma de la página. */
function haceCuanto(iso, lang) {
  const dias = (Date.now() - new Date(iso).getTime()) / 86_400_000
  if (!Number.isFinite(dias)) return null
  const rtf = new Intl.RelativeTimeFormat(LOCALE_FECHAS[lang] ?? 'es-ES', { numeric: 'auto' })
  if (dias < 7) return rtf.format(-Math.max(0, Math.round(dias)), 'day')
  if (dias < 30) return rtf.format(-Math.round(dias / 7), 'week')
  if (dias < 365) return rtf.format(-Math.round(dias / 30.44), 'month')
  return rtf.format(-Math.round(dias / 365.25), 'year')
}

/** Las estrellas que puso quien escribió la reseña (solo con datos de Google). */
function Estrellas({ nota, className = '' }) {
  const lang = useLang()
  const texto = { ca: `${nota} de 5 estrelles`, ar: `${nota} من 5 نجوم` }[lang] ?? `${nota} de 5 estrellas`
  return (
    <span role="img" aria-label={texto} className={`flex items-center gap-0.5 ${className}`}>
      {[1, 2, 3, 4, 5].map((k) => (
        <StarMotif key={k} className={`h-3.5 w-3.5 ${k <= Math.round(nota) ? '' : 'opacity-25'}`} filled />
      ))}
    </span>
  )
}

/**
 * Reseña de Google. Texto fiel, sin mayúsculas forzadas y con comillas
 * tipográficas. Las estrellas, la fecha y los enlaces al autor solo salen con
 * los datos en directo de Google (/api/resenas); la copia no los tiene.
 */
export default function ReviewCard({ review, featured = false, tone = 'dark', className = '', link = null }) {
  const light = tone === 'light'
  const amber = tone === 'amber'
  const t = useT()
  const lang = useLang()
  // «hace 2 meses» depende del día de hoy: se calcula en el navegador.
  const [cuando, setCuando] = useState(null)
  useEffect(() => {
    setCuando(review.publishTime ? haceCuanto(review.publishTime, lang) : null)
  }, [review.publishTime, lang])

  const acento = amber ? 'text-terra-800' : light ? 'text-gold-700' : 'text-amber-400'
  const border = amber
    ? 'foco-oscuro border-transparent bg-amber-400'
    : light
    ? featured
      ? 'border-gold-700/55 bg-cream-100'
      : 'border-ink/15'
    : featured
      ? 'border-amber-300/45 bg-terra-800'
      : 'border-cream-100/15 bg-terra-800/70'
  const nombre = review.author ? <bdi dir="auto">{review.author}</bdi> : t('Reseña de Google', 'Ressenya de Google')

  return (
    <figure className={`flex h-full flex-col justify-between border p-6 sm:p-8 ${border} ${className}`}>
      <div>
        <div className="flex items-center justify-between gap-3">
          <Icon name="quote" className={`h-5 w-5 ${acento}`} />
          {typeof review.rating === 'number' && <Estrellas nota={review.rating} className={acento} />}
        </div>
        <blockquote
          lang={review.lang || 'es'}
          dir="auto"
          className={`mt-4 ${amber ? 'font-display text-terra-900' : light ? 'text-ink' : 'text-cream-100'} ${
            featured
              ? 'text-[21px] leading-[1.45] sm:text-[24px]'
              : 'text-[16px] leading-[1.6] sm:text-[17px]'
          }`}
        >
          «{review.text}»
        </blockquote>
      </div>

      <figcaption className={`mt-7 flex items-center gap-3 border-t pt-4 ${amber ? 'border-terra-800/25' : light ? 'border-ink/12' : 'border-cream-100/12'}`}>
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border font-display text-sm ${
            amber ? 'border-terra-800/60 text-terra-800' : light ? 'border-gold-700/50 text-gold-700' : 'border-amber-400/60 text-amber-300'
          }`}
          aria-hidden="true"
        >
          {review.author ? review.author.charAt(0).toUpperCase() : 'G'}
        </span>
        <span className="min-w-0">
          <span className={`block truncate text-[14px] font-medium ${amber ? 'text-terra-900' : light ? 'text-ink' : 'text-cream-50'}`}>
            {/* Google pide enlazar el nombre al perfil de quien escribió la reseña. */}
            {review.authorUri ? (
              <a href={review.authorUri} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-center hover:underline">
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
            className={`gold-underline inline-flex min-h-11 items-center whitespace-nowrap text-[13px] ${amber ? 'text-terra-900' : light ? 'text-ink-mute' : 'text-cream-200'}`}
          >
            {review.live ? 'Google Maps' : t('Reseña de Google', 'Ressenya de Google')}
            {cuando ? ` · ${cuando}` : ''}
          </a>
        </span>
      </figcaption>
    </figure>
  )
}

/** Frase del resumen de Google, sin nombre. */
export function HighlightCard({ text, tone = 'dark', className = '' }) {
  const light = tone === 'light'
  const amber = tone === 'amber'
  const t = useT()
  const borde = amber ? 'border-terra-800 bg-amber-300/40' : light ? 'border-gold-700' : 'border-gold-500'
  const texto = amber ? 'text-terra-900' : light ? 'text-ink' : 'text-cream-100'
  const pie = amber ? 'text-terra-800' : light ? 'text-ink-mute' : 'text-cream-200'
  return (
    <figure className={`border-s-4 px-5 py-4 ${borde} ${className}`}>
      <blockquote lang="es" dir="ltr" className={`text-[17px] leading-[1.6] ${texto}`}>
        «{text}»
      </blockquote>
      <figcaption className={`mt-2 text-[13px] ${pie}`}>
        {t('Resumen de Google', 'Resum de Google')}
      </figcaption>
    </figure>
  )
}
