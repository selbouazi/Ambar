import Seo from '../components/Seo'
import Photo from '../components/Photo'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import ReviewCard, { HighlightCard } from '../components/ReviewCard'
import CTAButton from '../components/CTAButton'
import { StarMotif, StarPattern } from '../components/Ornament'
import { site, mapsHref, telHref } from '../data/site'
import { useCopy, usePath, useSiteText, useT } from '../i18n'
import { formatoNota, useGoogle } from '../lib/google'

const n = site

function Stars({ className = 'h-4 w-4' }) {
  return (
    <span className="flex items-center gap-1 text-amber-400" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <StarMotif key={i} className={className} filled />
      ))}
    </span>
  )
}

export default function Resenas() {
  const google = useGoogle()
  const [first, ...rest] = google.reviews
  const copy = useCopy()
  const t = useT()
  const path = usePath()
  const { dateLabel } = useSiteText()

  return (
    <>
      <Seo
        title={copy.seo.resenas.title}
        description={copy.seo.resenas.description}
        path="/resenas"
      />

      {/* Cabecera */}
      <header className="relative overflow-hidden bg-terra-800 pb-14 pt-28 text-cream-50 sm:pb-16 lg:pt-36">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Photo photoKey="heroInterior" alt="" ratio="h-full" sizes="100vw" eager className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-terra-900/90 via-terra-900/70 to-terra-900/40" />
      </div>
      <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
        <div className="relative mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-20">
            <div className="lg:col-span-7">
              <Reveal priority>
                <h1 className="max-w-3xl font-display text-[clamp(2.8rem,6.5vw,5.2rem)] leading-[1] tracking-[-0.015em] text-cream-50">
                  {t('Quien viene, repite', 'Qui hi ve, hi torna')}
                </h1>
                <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-cream-100">
                  {copy.resenasPage.lead}
                </p>
              </Reveal>
            </div>

            <Reveal priority delay={80} className="lg:col-span-5">
              <div className="border border-cream-50/20 p-6">
                <div className="flex items-end gap-4">
                  <p className="tnum font-display text-7xl leading-none text-amber-300">
                    {formatoNota(google.rating)}
                  </p>
                  <div className="pb-2">
                    <Stars />
                    <p className="mt-1.5 text-[14px] text-cream-100">
                      {google.count} {t('reseñas en Google', 'ressenyes a Google')}
                    </p>
                  </div>
                </div>
                {/* Con los datos en directo de Google no hace falta la fecha. */}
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
            </Reveal>
          </div>
        </div>
        <span aria-hidden="true" className="borde-arcos absolute inset-x-0 bottom-0 text-terra-900" />
      </header>

      {/* Reseñas */}
      <section className="relative bg-terra-900 py-20 text-cream-50 sm:py-24 lg:py-28">
        <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
        <div className="relative mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
            <Reveal className="sm:col-span-2">
              <ReviewCard review={first} featured tone="amber" link={google.reviewsUri} />
            </Reveal>

            {rest.map((review, i) => (
              <Reveal key={review.id} delay={60 + i * 40}>
                <ReviewCard review={review} className="h-full" link={google.reviewsUri} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <p className="mt-10 max-w-2xl text-[14px] leading-relaxed text-cream-200">
              {google.live ? copy.resenasPage.footnoteLive : copy.resenasPage.footnote}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Lo que más se repite */}
      <section className="relative bg-amber-400 py-20 text-terra-900 sm:py-24 lg:py-28">
        <span aria-hidden="true" className="borde-arcos absolute inset-x-0 -top-[21px] text-amber-400" />
        <div className="relative mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-20">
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
              {n.reviewHighlights.map((text, i) => (
                <Reveal key={text} delay={i * 40}>
                  <HighlightCard text={text} tone="amber" />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Cierre */}
      <section className="bg-cream-100 py-16 text-ink sm:py-20">
        <div className="mx-auto flex max-w-[86rem] flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          <div>
            <h2 className="max-w-2xl font-display text-[clamp(2rem,4vw,3.1rem)] leading-[1.05] tracking-[-0.01em]">
              {copy.resenasPage.closingTitle}
            </h2>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink-soft">
              {copy.resenasPage.closingText}
            </p>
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
    </>
  )
}
