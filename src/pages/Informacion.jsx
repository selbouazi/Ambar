import Seo from '../components/Seo'
import SectionHeading from '../components/SectionHeading'
import CTAButton from '../components/CTAButton'
import Icon from '../components/Icons'
import MapEmbed from '../components/MapEmbed'
import Faq from '../components/Faq'
import { HoursTable, LiveStatus } from '../components/Hours'
import { StarPattern } from '../components/Ornament'
import { site, mapsHref, telHref } from '../data/site'
import { platoDelViernes, precioCorto } from '../data/menu'
import { useCopy, usePath, useT } from '../i18n'

export default function Informacion() {
  const copy = useCopy()
  return (
    <>
      <Seo title={copy.seo.info.title} description={copy.seo.info.description} path="/el-local" withFaqJsonLd />
      <Cabecera />
      <Horario />
      <ComoLlegar />
      <Servicios />
      <Preguntas />
    </>
  )
}

function Cabecera() {
  const copy = useCopy()
  const t = useT()
  return (
    <header className="relative overflow-hidden bg-terra-800 pb-14 pt-28 text-cream-50 sm:pb-16 lg:pt-36">
      <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
      <div className="relative mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <h1 className="max-w-3xl font-display text-[clamp(2.8rem,6.5vw,5.2rem)] leading-[1] tracking-[-0.015em] text-cream-50">
          {t('Todo lo práctico', 'Tot el que és pràctic')}
        </h1>
        <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-cream-100">{copy.info.lead}</p>
        <LiveStatus className="mt-7" />
      </div>
      <span aria-hidden="true" className="borde-arcos absolute inset-x-0 bottom-0 text-cream-50" />
    </header>
  )
}

/** El horario de la semana y, al lado, el cuscús de los viernes. */
function Horario() {
  const copy = useCopy()
  const t = useT()
  const path = usePath()
  const cuscus = platoDelViernes()
  return (
    <section id="horario" className="scroll-mt-24 bg-cream-50 py-20 text-ink sm:py-24 lg:py-28">
      <div className="mx-auto grid max-w-[86rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-20 lg:px-12">
        <div className="lg:col-span-5">
          <SectionHeading title={t('Horario', 'Horari')} description={copy.info.horarioDesc} />
          <div className="mt-8 border border-ink/15">
            <HoursTable />
          </div>
          <p className="mt-4 max-w-md text-[13px] leading-relaxed text-ink-mute">{copy.info.horarioNote}</p>
        </div>

        <div className="lg:col-span-7">
          <div className="border border-ink/12 bg-paper px-6 py-9 text-ink sm:px-10 sm:py-11">
            <h2 className="max-w-xl font-display text-[clamp(2rem,3.8vw,3.1rem)] leading-[1.05] tracking-[-0.01em]">
              {copy.info.couscousTitle}
            </h2>

            <div className="mt-6 grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
              <p className="max-w-sm text-[15px] leading-relaxed text-ink-soft">{copy.info.couscousText}</p>
              <p className="tnum font-display text-[clamp(3.4rem,6vw,5rem)] leading-none text-gold-700">
                {cuscus && precioCorto(cuscus, t)}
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
        </div>
      </div>
    </section>
  )
}

function ComoLlegar() {
  const copy = useCopy()
  const t = useT()
  const [calle, ciudad, provincia] = site.addressLines
  return (
    <section id="llegar" className="scroll-mt-24 bg-paper py-20 text-ink sm:py-24 lg:py-28">
      <div className="mx-auto grid max-w-[86rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-20 lg:px-12">
        <div className="lg:col-span-5">
          <SectionHeading title={t('Cómo llegar', 'Com arribar-hi')} description={copy.info.llegarDesc} />

          <address className="mt-8 not-italic">
            <p className="font-display text-[clamp(1.7rem,3vw,2.35rem)] leading-[1.08] text-ink">
              <span className="block">{calle}</span>
              <span className="block text-ink-soft">{ciudad}</span>
              <span className="block text-ink-soft">{provincia}</span>
            </p>
            <p className="mt-3 text-[13px] text-ink-soft">Plus Code: {site.address.plusCode}</p>
          </address>

          <p className="mt-5 max-w-md text-[14px] leading-relaxed text-ink-soft">{copy.info.parkingNote}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <CTAButton href={mapsHref} external variant="primary" icon="external">
              {t('Abrir en Google Maps', 'Obrir a Google Maps')}
            </CTAButton>
            <CTAButton href={telHref} variant="onCream" icon="phone">
              {site.phone.display}
            </CTAButton>
          </div>
        </div>

        <div className="lg:col-span-7">
          <MapEmbed className="h-full min-h-[360px]" />
        </div>
      </div>
    </section>
  )
}

function Servicios() {
  const copy = useCopy()
  return (
    <section id="servicios" className="scroll-mt-24 bg-cream-50 py-20 text-ink sm:py-24 lg:py-28">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <SectionHeading title={copy.info.serviciosTitle} description={copy.info.serviciosDesc} />

        <ul className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {copy.info.servicios.map((service) => (
            <li key={service.title} className="border-t border-ink/15 pt-5">
              <Icon name={service.icon} className="h-5 w-5 text-gold-700" />
              <h3 className="mt-4 text-[18px] font-medium leading-snug text-ink">{service.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-soft">{service.detail}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12 border-t border-ink/15 pt-6">
          <p className="max-w-2xl text-[15px] leading-relaxed text-ink-soft">{copy.info.reservaNote}</p>
        </div>
      </div>
    </section>
  )
}

function Preguntas() {
  const copy = useCopy()
  const t = useT()
  return (
    <section id="preguntas" className="scroll-mt-24 bg-paper py-20 text-ink sm:py-24 lg:py-28">
      <div className="mx-auto grid max-w-[86rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-20 lg:px-12">
        <div className="lg:col-span-4">
          <SectionHeading title={copy.info.faqTitle} description={copy.info.faqDesc} />
          <p className="mt-6 text-[15px] leading-relaxed text-ink-soft">
            {copy.info.faqHelp}{' '}
            <a href={telHref} className="gold-underline font-semibold text-gold-700">
              {site.phone.display}
            </a>
            .
          </p>
          <div className="mt-8">
            <CTAButton href={telHref} variant="primary" icon="phone">
              {t('Llamar', 'Trucar')}
            </CTAButton>
          </div>
        </div>

        <div className="lg:col-span-8">
          <Faq items={copy.info.faq} />
        </div>
      </div>
    </section>
  )
}
