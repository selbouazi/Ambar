import Seo from '../components/Seo'
import Photo from '../components/Photo'
import SectionHeading from '../components/SectionHeading'
import ReviewCard, { HighlightCard } from '../components/ReviewCard'
import CTAButton from '../components/CTAButton'
import { CincoEstrellas, StarPattern } from '../components/Ornament'
import { site, mapsHref, telHref } from '../data/site'
import { useCopy, usePath, useSiteText, useT } from '../i18n'
import { formatoNota, useGoogle } from '../lib/google'

export default function Resenas() {
  const copy = useCopy()
  const google = useGoogle()
  return (
    <>
      <Seo title={copy.seo.resenas.title} description={copy.seo.resenas.description} path="/resenas" />
      <Cabecera google={google} />
      <Opiniones google={google} />
      <LoQueSeRepite />
      <Cierre />
    </>
  )
}

/** El título y la nota de Google, sobre una foto del comedor. */
function Cabecera({ google }) {
  const copy = useCopy()
  const t = useT()
  const { dateLabel } = useSiteText()
  return (
    <header className="relative overflow-hidden bg-terra-800 pb-14 pt-28 text-cream-50 sm:pb-16 lg:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Photo photoKey="heroInterior" alt="" ratio="h-full" sizes="100vw" eager className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-terra-900/90 via-terra-900/70 to-terra-900/40 rtl:bg-gradient-to-l" />
      </div>
      <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />

      <div className="relative mx-auto grid max-w-[86rem] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-end lg:gap-20 lg:px-12">
        <div className="lg:col-span-7">
          <h1 className="max-w-3xl font-display text-[clamp(2.8rem,6.5vw,5.2rem)] leading-[1] tracking-[-0.015em] text-cream-50">
            {t('Quien viene, repite', 'Qui hi ve, hi torna')}
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-cream-100">{copy.resenasPage.lead}</p>
        </div>

        <div className="border border-cream-50/20 p-6 lg:col-span-5">
          <div className="flex items-end gap-4">
            <p className="tnum font-display text-7xl leading-none text-amber-300">{formatoNota(google.rating)}</p>
            <div className="pb-2">
              <CincoEstrellas className="gap-1 text-amber-400" />
              <p className="mt-1.5 text-[14px] text-cream-100">
                {google.count} {t('reseñas en Google', 'ressenyes a Google')}
              </p>
            </div>
          </div>
          {/* Con los datos en directo no hace falta la fecha: se esconde sin mover nada. */}
          <p className={`mt-2 text-[13px] text-cream-100 ${google.live ? 'invisible' : ''}`}>
            {t('Datos de', 'Dades de')} {dateLabel}
          </p>
          <div className="mt-5 border-t border-cream-50/20 pt-4">
            <a
              href={google.reviewsUri || mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="gold-underline inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-amber-300"
            >
              {t('Ver la ficha en Google', 'Veure la fitxa a Google')}
            </a>
          </div>
        </div>
      </div>
      <span aria-hidden="true" className="borde-arcos absolute inset-x-0 bottom-0 text-terra-900" />
    </header>
  )
}

function Opiniones({ google }) {
  const copy = useCopy()
  const [primera, ...otras] = google.reviews
  return (
    <section className="relative bg-terra-900 py-20 text-cream-50 sm:py-24 lg:py-28">
      <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
      <div className="relative mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
          <div className="sm:col-span-2">
            <ReviewCard review={primera} featured tone="amber" link={google.reviewsUri} />
          </div>
          {otras.map((review) => (
            <ReviewCard key={review.id} review={review} link={google.reviewsUri} />
          ))}
        </div>

        <p className="mt-10 max-w-2xl text-[14px] leading-relaxed text-cream-200">
          {google.live ? copy.resenasPage.footnoteLive : copy.resenasPage.footnote}
        </p>
      </div>
    </section>
  )
}

function LoQueSeRepite() {
  const copy = useCopy()
  const t = useT()
  return (
    <section className="relative bg-amber-400 py-20 text-terra-900 sm:py-24 lg:py-28">
      <span aria-hidden="true" className="borde-arcos absolute inset-x-0 -top-[21px] text-amber-400" />
      <div className="relative mx-auto grid max-w-[86rem] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-20 lg:px-12">
        <div className="lg:col-span-5">
          <SectionHeading
            tone="amber"
            title={copy.resenasPage.highlightsTitle}
            description={t(
              'Frases del resumen de opiniones de Google. Sin nombres: son las ideas que más se repiten.',
              'Frases del resum d’opinions de Google, en castellà. Sense noms: són les idees que més es repeteixen.',
            )}
          />
        </div>

        <div className="grid gap-5 lg:col-span-7">
          {site.reviewHighlights.map((text) => (
            <HighlightCard key={text} text={text} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Cierre() {
  const copy = useCopy()
  const t = useT()
  const path = usePath()
  return (
    <section className="bg-cream-100 py-16 text-ink sm:py-20">
      <div className="mx-auto flex max-w-[86rem] flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
        <div>
          <h2 className="max-w-2xl font-display text-[clamp(2rem,4vw,3.1rem)] leading-[1.05] tracking-[-0.01em]">
            {copy.resenasPage.closingTitle}
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink-soft">{copy.resenasPage.closingText}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <CTAButton href={telHref} variant="primary" icon="phone">
            {t('Llamar', 'Trucar')}
          </CTAButton>
          <CTAButton to={path('/carta')} variant="onCream" icon="arrow">
            {t('Ver la carta', 'Veure la carta')}
          </CTAButton>
        </div>
      </div>
    </section>
  )
}
