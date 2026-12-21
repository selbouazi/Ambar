import Seo from '../components/Seo'
import { StarPattern } from '../components/Ornament'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import CTAButton from '../components/CTAButton'
import Icon from '../components/Icons'
import MapEmbed from '../components/MapEmbed'
import Faq from '../components/Faq'
import { HoursTable, LiveStatus } from '../components/Hours'
import { site, mapsHref, telHref } from '../data/site'
import { useCopy, usePath, useSiteText, useT } from '../i18n'
import { findDishByTag, formatPrice, priceOf } from '../data/menu'

const n = site

export default function Informacion() {
  const copy = useCopy()
  const t = useT()
  // La cabecera se pinta sola; el resto de la página entra después.

  return (
    <>
      <Seo
        title={copy.seo.info.title}
        description={copy.seo.info.description}
        path="/el-local"
        withFaqJsonLd
      />

      {/* Cabecera */}
      <header className="relative overflow-hidden bg-terra-800 pb-14 pt-28 text-cream-50 sm:pb-16 lg:pt-36">
        <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
        <div className="relative mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
          <Reveal priority>
            <h1 className="max-w-3xl font-display text-[clamp(2.8rem,6.5vw,5.2rem)] leading-[1] tracking-[-0.015em] text-cream-50">
              {t('Todo lo práctico', 'Tot el que és pràctic')}
            </h1>
            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-cream-100">
              {copy.info.lead}
            </p>
          </Reveal>
          <Reveal priority delay={80}>
            <LiveStatus className="mt-7" />
          </Reveal>
        </div>
        <span aria-hidden="true" className="borde-arcos absolute inset-x-0 bottom-0 text-cream-50" />
      </header>

      {/* Horario y cuscús */}
      <Resto />
    </>
  )
}

/** Todo lo que va debajo de la cabecera. */
function Resto() {
  const copy = useCopy()
  const t = useT()
  const path = usePath()
  const { parkingNote } = useSiteText()
  const featured = findDishByTag('solo-viernes')
  const featuredPrice = featured?.variants?.length
    ? `${t('desde', 'des de')} ${formatPrice(Math.min(...featured.variants.map((v) => v.price)))}`
    : featured
      ? priceOf(featured)
      : null

  return (
    <>
      <section id="horario" className="scroll-mt-24 bg-cream-50 py-20 text-ink sm:py-24 lg:py-28">
        <div className="mx-auto grid max-w-[86rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-20 lg:px-12">
          <div className="lg:col-span-5">
            <SectionHeading title={t('Horario', 'Horari')} description={copy.info.horarioDesc} tone="light" />
            <Reveal delay={60}>
              <div className="mt-8 border border-ink/15">
                <HoursTable tone="light" />
              </div>
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-4 max-w-md text-[13px] leading-relaxed text-ink-mute">
                {copy.info.horarioNote}
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={60}>
              <div className="bg-paper border border-ink/12 px-6 py-9 text-ink sm:px-10 sm:py-11">
                <h2 className="max-w-xl font-display text-[clamp(2rem,3.8vw,3.1rem)] leading-[1.05] tracking-[-0.01em]">
                  {copy.info.couscousTitle}
                </h2>

                <div className="mt-6 grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div>
                    <p className="max-w-sm text-[15px] leading-relaxed text-ink-soft">
                      {copy.info.couscousText}
                    </p>
                  </div>
                  <p className="tnum font-display text-[clamp(3.4rem,6vw,5rem)] leading-none text-gold-700">
                    {featuredPrice}
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap gap-3 border-t border-ink/12 pt-6">
                  <CTAButton href={telHref} variant="primary" icon="phone">
                    {t('Llamar para reservar', 'Truca per reservar')}
                  </CTAButton>
                  <CTAButton to={path('/carta#platos')} variant="onCream" icon="arrow">
                    {t('Ver en la carta', 'Veure-ho a la carta')}
                  </CTAButton>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Cómo llegar */}
      <section id="llegar" className="scroll-mt-24 bg-paper py-20 text-ink sm:py-24 lg:py-28">
        <div className="mx-auto grid max-w-[86rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-20 lg:px-12">
          <div className="lg:col-span-5">
            <SectionHeading title={t('Cómo llegar', 'Com arribar-hi')} description={copy.info.llegarDesc} />

            <Reveal delay={60}>
              <address className="mt-8 not-italic">
                <p className="font-display text-[clamp(1.7rem,3vw,2.35rem)] leading-[1.08] text-ink">
                  <span className="block">{n.addressLines[0]}</span>
                  <span className="block text-ink-soft">{n.addressLines[1]}</span>
                  <span className="block text-ink-soft">{n.addressLines[2]}</span>
                </p>
                {n.address.plusCode && (
                  <p className="mt-3 text-[13px] text-ink-soft">Plus Code: {n.address.plusCode}</p>
                )}
              </address>
            </Reveal>

            <Reveal delay={100}>
              <p className="mt-5 max-w-md text-[14px] leading-relaxed text-ink-soft">{parkingNote}</p>
            </Reveal>

            <Reveal delay={140}>
              <div className="mt-8 flex flex-wrap gap-3">
                <CTAButton href={mapsHref} external variant="primary" icon="external">
                  {t('Abrir en Google Maps', 'Obrir a Google Maps')}
                </CTAButton>
                <CTAButton href={telHref} variant="onCream" icon="phone">
                  {n.phone.display}
                </CTAButton>
              </div>
            </Reveal>
          </div>

          <Reveal delay={80} className="lg:col-span-7">
            <MapEmbed className="h-full min-h-[360px]" />
          </Reveal>
        </div>
      </section>

      {/* Servicios */}
      <section id="servicios" className="scroll-mt-24 bg-cream-50 py-20 text-ink sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
          <SectionHeading
            title={copy.info.serviciosTitle}
            description={copy.info.serviciosDesc}
            tone="light"
          />

          <div className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {copy.info.servicios.map((service, i) => (
              <Reveal key={service.title} delay={i * 40}>
                <div className="border-t border-ink/15 pt-5">
                  <Icon name={service.icon} className="h-5 w-5 text-gold-700" />
                  <h3 className="mt-4 text-[18px] font-medium leading-snug text-ink">{service.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-ink-soft">{service.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className="mt-12 border-t border-ink/15 pt-6">
              <p className="max-w-2xl text-[15px] leading-relaxed text-ink-soft">{copy.info.reservaNote}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="preguntas" className="scroll-mt-24 bg-paper py-20 text-ink sm:py-24 lg:py-28">
        <div className="mx-auto grid max-w-[86rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-20 lg:px-12">
          <div className="lg:col-span-4">
            <SectionHeading title={copy.info.faqTitle} description={copy.info.faqDesc} />
            <Reveal delay={80}>
              <p className="mt-6 text-[15px] leading-relaxed text-ink-soft">
                {copy.info.faqHelp}{' '}
                <a href={telHref} className="gold-underline font-semibold text-gold-700">
                  {n.phone.display}
                </a>
                .
              </p>
            </Reveal>
            <Reveal delay={120}>
              <div className="mt-8">
                <CTAButton href={telHref} variant="primary" icon="phone">
                  {t('Llamar', 'Trucar')}
                </CTAButton>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <Reveal delay={60}>
              <Faq items={copy.info.faq} />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}
