import Icon from './Icons'
import { mapsHref } from '../data/site'
import { useT } from '../i18n'

/**
 * Reseña de Google. Texto fiel, sin mayúsculas forzadas y con comillas
 * tipográficas. No se pintan estrellas por reseña: no se verificó la
 * puntuación individual en Maps.
 */
export default function ReviewCard({ review, featured = false, tone = 'dark', className = '' }) {
  const light = tone === 'light'
  const amber = tone === 'amber'
  const t = useT()
  const border = amber
    ? 'foco-oscuro border-transparent bg-amber-400'
    : light
    ? featured
      ? 'border-gold-700/55 bg-cream-100'
      : 'border-ink/15'
    : featured
      ? 'border-amber-300/45 bg-terra-800'
      : 'border-cream-100/15 bg-terra-800/70'

  return (
    <figure className={`flex h-full flex-col justify-between border p-6 sm:p-8 ${border} ${className}`}>
      <div>
        <Icon name="quote" className={`h-5 w-5 ${amber ? 'text-terra-800' : light ? 'text-gold-700' : 'text-amber-400'}`} />
        <blockquote
          lang="es"
          dir="ltr"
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
          {review.author ? review.author.charAt(0) : 'G'}
        </span>
        <span className="min-w-0">
          <span className={`block truncate text-[14px] font-medium ${amber ? 'text-terra-900' : light ? 'text-ink' : 'text-cream-50'}`}>
            {review.author ? <bdi dir="ltr">{review.author}</bdi> : t('Reseña de Google', 'Ressenya de Google')}
          </span>
          <a
            href={mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`gold-underline inline-flex min-h-11 items-center whitespace-nowrap text-[13px] ${amber ? 'text-terra-900' : light ? 'text-ink-mute' : 'text-cream-200'}`}
          >
            {t(review.sourceLabel, review.sourceLabel.replace('Reseña de', 'Ressenya de'))}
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
