import { lazy, Suspense } from 'react'
import Seo from '../components/Seo'
import Reveal from '../components/Reveal'
import SectionHeading, { Eyebrow } from '../components/SectionHeading'
import CTAButton from '../components/CTAButton'
import Photo from '../components/Photo'
import PhotoFrame from '../components/PhotoFrame'
import ReviewCard from '../components/ReviewCard'
import Gallery from '../components/Gallery'
import InstagramReels from '../components/InstagramReels'
import MapEmbed from '../components/MapEmbed'
import Icon from '../components/Icons'
import { StarMotif, HalalSeal } from '../components/Ornament'
import { site, mapsHref, telHref, instagramHref, tiktokHref } from '../data/site'
import { copy } from '../data/copy'
import { instagramHandle } from '../data/instagram'
import { findDishByTag, priceOf } from '../data/menu'
import useListoTrasPintar from '../useListoTrasPintar'

const n = site

function Hero() {
  return (
    <section className="relative flex min-h-svh flex-col overflow-hidden bg-night-950 text-cream-50">
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <Photo
          photoKey="heroInterior"
          mobilePhotoKey="galeria03"
          ratio="h-full"
          className="hero-breathe h-full"
          alt=""
          eager
          position="center 72%"
          sizes="100vw"
        />
        <div className="photo-scrim absolute inset-0" />
      </div>

      <div className="relative mx-auto flex w-full max-w-page flex-1 flex-col px-gutter pb-24 pt-28 md:pb-8 lg:pt-36">
        <div className="flex flex-1 flex-col justify-end pb-12 lg:justify-center lg:pb-20">
          <div className="max-w-4xl">
            <h1 className="font-display text-hero text-cream-50" aria-label="Ambar">
              <span className="hero-letters" aria-hidden="true">
                {'Ambar'.split('').map((letter, i) => (
                  <span key={i} style={{ '--i': i }}>
                    {letter}
                  </span>
                ))}
              </span>
            </h1>
            <div className="hero-fade mt-7 grid gap-7 lg:grid-cols-12 lg:items-end">
              <p className="max-w-xl text-body leading-relaxed text-cream-200 sm:text-lead lg:col-span-7">
                {copy.hero.lead}
              </p>
              <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                <CTAButton to="/carta" variant="primary" icon="arrow">
                  Ver la carta
                </CTAButton>
                <CTAButton href={telHref} variant="onDark" icon="phone">
                  Llamar
                </CTAButton>
              </div>
            </div>
          </div>
        </div>

        <div
          className="hero-fade grid gap-5 border-t border-cream-100/25 pt-6 text-meta sm:grid-cols-3 sm:gap-8"
          style={{ '--d': '650ms' }}
        >
          <div className="flex items-center gap-3">
            <HalalSeal className="h-9 w-9 shrink-0 text-gold-400" />
            <p className="text-cream-200">
              <span className="text-cream-50">Cocina halal</span>
              <span className="block text-label">Tajín, parrilla y pescado</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StarMotif className="h-6 w-6 shrink-0 text-gold-400" filled />
            <p className="text-cream-200">
              <span className="tnum text-cream-50">
                {n.rating.score.toString().replace('.', ',')} sobre 5
              </span>
              <span className="block text-label">{n.rating.count} reseñas en Google</span>
            </p>
          </div>
          <div className="flex items-center gap-3 sm:justify-end">
            <Icon name="clock" className="h-5 w-5 shrink-0 text-gold-400" />
            <p className="text-cream-200">
              <span className="text-cream-50">Martes a domingo</span>
              <span className="block text-label">12:30 – 24:00</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Historia() {
  return (
    <section className="bg-cream-50 py-section text-ink">
      <div className="mx-auto grid max-w-page gap-12 px-gutter lg:grid-cols-12 lg:items-center lg:gap-20">
        <Reveal className="lg:col-span-5">
          <PhotoFrame
            photoKey="historiaInterior"
            ratio="4/5"
            caption="El comedor de Ambar, tranquilo y climatizado."
            tone="light"
            sizes="(min-width: 1024px) 38vw, 100vw"
            className="mx-auto max-w-md lg:max-w-none"
          />
        </Reveal>

        <div className="lg:col-span-7">
          <SectionHeading
            eyebrow="01 — La casa"
            title={copy.historia.title}
            description={copy.historia.description}
            tone="light"
          />

          <Reveal delay={80}>
            <p className="mt-5 max-w-xl text-body leading-relaxed text-ink-soft">
              {copy.historia.body}
            </p>
          </Reveal>

          <Reveal delay={120}>
            <dl className="mt-10 flex max-w-xl flex-wrap gap-x-10 gap-y-6 border-t border-ink/15 pt-6">
              <div>
                <dt className="text-label text-ink-mute">Google</dt>
                <dd className="tnum mt-1 font-display text-4xl font-bold tracking-tighter leading-none text-gold-700">
                  {n.rating.score.toString().replace('.', ',')}
                </dd>
              </div>
              <div>
                <dt className="text-label text-ink-mute">Reseñas</dt>
                <dd className="tnum mt-1 font-display text-4xl font-bold tracking-tighter leading-none text-gold-700">
                  {n.rating.count}
                </dd>
              </div>
              <div>
                <dt className="text-label text-ink-mute">Cuscús</dt>
                <dd className="mt-1 font-display text-4xl font-bold tracking-tighter leading-none text-gold-700">Viernes</dd>
              </div>
            </dl>
          </Reveal>

          <Reveal delay={160}>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <CTAButton to="/carta" variant="onCream" icon="arrow">
                La carta completa
              </CTAButton>
              <p className="max-w-xs text-meta leading-relaxed text-ink-mute">
                {copy.historia.reserveNote}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* La carta en 3D (Framer Motion). Se carga aparte: la portada no descarga
   la librería de animación hasta que entran las secciones. */
const CartaGiratoria = lazy(() => import('../components/CartaGiratoria'))

function CartaDestacada() {
  return (
    <Suspense
      fallback={<div className="min-h-[60rem] bg-night-950 sm:min-h-[66rem]" aria-hidden="true" />}
    >
      <CartaGiratoria
        title={copy.cartaDestacada.title}
        description={copy.cartaDestacada.description}
      />
    </Suspense>
  )
}

/** Cinta infinita bajo el hero: lo que se come en Ambar, en grande. */
const MARQUEE = ['Tajín', 'Cuscús los viernes', 'Parrilla', 'Pescado fresco', 'Cocina halal', 'El Vendrell']

function Marquee() {
  const row = (copyIndex) =>
    MARQUEE.map((word, i) => (
      <span key={`${copyIndex}-${i}`} className="flex items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
        <span className={i % 2 ? 'text-outline' : 'text-cream-50'}>{word}</span>
        <StarMotif className="h-6 w-6 shrink-0 text-gold-500 sm:h-9 sm:w-9" filled />
      </span>
    ))

  return (
    <div
      aria-hidden="true"
      className="marquee overflow-hidden border-y border-cream-100/15 bg-night-950 py-5 sm:py-7"
    >
      <div className="marquee-track font-display text-h2 whitespace-nowrap">
        {row(0)}
        {row(1)}
      </div>
    </div>
  )
}

/** Sello circular que gira: texto sobre un círculo, estrella en el centro. */
function SelloViernes({ className = '', children }) {
  return (
    <div className={`grid place-items-center rounded-full bg-night-950 text-cream-50 ${className}`}>
      <svg viewBox="0 0 200 200" aria-hidden="true" className="spin-slow col-start-1 row-start-1 h-full w-full">
        <defs>
          <path id="sello-circulo" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <text className="fill-current text-[19px] font-bold uppercase tracking-[0.32em]">
          <textPath href="#sello-circulo">Solo los viernes · Cuscús ·</textPath>
        </text>
      </svg>
      <div className="col-start-1 row-start-1">{children}</div>
    </div>
  )
}

function CouscousBanner() {
  const featured = findDishByTag('solo-viernes')
  const featuredPrice = featured ? priceOf(featured) : '7,00 €'

  return (
    <section className="relative overflow-hidden bg-gold-500 py-section text-ink [--focus-ring:var(--color-focus-on-light)]">
      <div className="mx-auto grid max-w-page gap-12 px-gutter lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className="lg:col-span-7">
          <Reveal>
            <Eyebrow tone="gold">03 — Una vez por semana</Eyebrow>
            <h2 className="mt-6 max-w-3xl font-display text-h1 text-ink">{copy.couscous.title}</h2>
            <p className="mt-6 max-w-lg text-lead leading-relaxed text-ink">
              <strong className="font-semibold">Solo los viernes.</strong> Se prepara ese día y se
              sirve mientras dure la olla.
            </p>
          </Reveal>

          <Reveal delay={100}>
            <div className="mt-10 border-t border-ink/25 pt-8">
              <div className="flex flex-wrap gap-3">
                <CTAButton href={telHref} variant="onGold" icon="phone">
                  Reservar ración
                </CTAButton>
                <CTAButton to="/carta#platos" variant="onGoldOutline" icon="arrow">
                  Ver en la carta
                </CTAButton>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Sin foto real de cuscús todavía (ver docs/FOTOS.md): el sello con
            el precio hace de imagen, en vez de una foto que no corresponde. */}
        <Reveal delay={80} className="flex justify-center lg:col-span-5 lg:justify-end">
          <SelloViernes className="aspect-square w-64 sm:w-80 lg:w-[26rem]">
            <p className="text-center">
              <span className="tnum block font-display text-h1 text-gold-500">{featuredPrice}</span>
              <span className="mt-1 block text-meta text-cream-200">la ración</span>
            </p>
          </SelloViernes>
        </Reveal>
      </div>
    </section>
  )
}

function Instagram() {
  return (
    <section className="bg-night-950 pb-section pt-4 text-cream-50">
      <div className="mx-auto max-w-page px-gutter">
        <div className="grid gap-8 border-t border-cream-100/15 pt-14 lg:grid-cols-12 lg:items-end lg:gap-16">
          <div className="lg:col-span-8">
            <Eyebrow>04 — Instagram</Eyebrow>
            <h2 className="mt-3 max-w-2xl font-display text-h3 text-cream-50">
              Lo último, en vídeo
            </h2>
            <p className="mt-4 max-w-xl text-body-sm leading-relaxed text-cream-200">
              Los tres últimos vídeos que publicamos en {instagramHandle}: platos, el local y el
              día a día. Se reproducen aquí mismo, sin salir de la web.
            </p>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <CTAButton href={instagramHref} external variant="onDark" icon="instagram">
              Seguir en Instagram
            </CTAButton>
          </div>
        </div>

        <Reveal delay={80} className="mt-10">
          <InstagramReels />
        </Reveal>
      </div>
    </section>
  )
}

function Resenas() {
  return (
    <section className="bg-cream-50 pb-section pt-4 text-ink">
      <div className="mx-auto max-w-page px-gutter">
        <div className="grid gap-10 border-t border-ink/15 pt-16 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-4">
            <SectionHeading
            eyebrow="05 — Reseñas"
              title={copy.resenas.title}
              description={copy.resenas.description}
              tone="light"
            />
            <Reveal delay={100}>
              <div className="mt-8 flex items-end gap-4">
                <p className="tnum font-display text-7xl font-bold tracking-tighter leading-none text-gold-700">
                  {n.rating.score.toString().replace('.', ',')}
                </p>
                <div className="pb-1">
                  <div className="flex items-center gap-1 text-gold-700" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <StarMotif key={i} className="h-4 w-4" filled />
                    ))}
                  </div>
                  <p className="mt-1 text-meta text-ink-mute">
                    {n.rating.count} reseñas · {n.rating.dateLabel}
                  </p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={140}>
              <div className="mt-8">
                <CTAButton to="/resenas" variant="onCream" icon="arrow">
                  Leer las reseñas
                </CTAButton>
              </div>
            </Reveal>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {n.reviews.map((review, i) => (
              <Reveal key={review.id} delay={i * 50} className={i === 0 ? 'sm:col-span-2' : ''}>
                <ReviewCard review={review} featured={i === 0} tone="light" />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Familias() {
  return (
    <section className="relative overflow-hidden bg-night-900 py-section text-cream-50">
      <div className="relative mx-auto grid max-w-page gap-12 px-gutter lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <SectionHeading
            eyebrow="06 — En familia" title={copy.familias.title} description={copy.familias.description} />
          <Reveal delay={80}>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3">
              {copy.familias.services.map((service) => (
                <span key={service.label} className="flex items-center gap-2 text-meta text-cream-200">
                  <Icon name={service.icon} className="h-4 w-4 text-gold-400" />
                  {service.label}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {n.familyFacts.map((fact, i) => (
              <Reveal as="li" key={fact} delay={i * 40}>
                <div className="flex gap-3 border-t border-cream-100/15 pt-4">
                  <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-gold-500" />
                  <p className="text-body-sm leading-relaxed text-cream-200">{fact}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Llegar() {
  return (
    <section id="llegar" className="scroll-mt-24 bg-cream-50 py-section text-ink">
      <div className="mx-auto grid max-w-page gap-12 px-gutter lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <SectionHeading
            eyebrow="07 — Cómo llegar" title={copy.llegar.title} description={copy.llegar.description} tone="light" />

          <Reveal delay={80}>
            <address className="mt-8 not-italic">
              <p className="font-display text-h4 text-ink">
                <span className="block">{n.addressLines[0]}</span>
                <span className="block text-ink-mute">{n.addressLines[1]}</span>
              </p>
              <p className="mt-3 text-label text-ink-mute">Plus Code: {n.address.plusCode}</p>
            </address>
          </Reveal>

          <Reveal delay={120}>
            <p className="mt-5 max-w-md text-meta leading-relaxed text-ink-soft">{n.parking.note}</p>
          </Reveal>

          <Reveal delay={160}>
            <div className="mt-8 flex flex-wrap gap-3">
              <CTAButton href={mapsHref} external variant="primary" icon="external">
                Abrir en Google Maps
              </CTAButton>
              <CTAButton href={telHref} variant="onCream" icon="phone">
                Llamar
              </CTAButton>
            </div>
          </Reveal>
        </div>

        <Reveal delay={80} className="lg:col-span-7">
          <MapEmbed className="h-full min-h-[340px]" />
        </Reveal>
      </div>
    </section>
  )
}

function Cierre() {
  return (
    <section className="relative overflow-hidden bg-night-950 py-section-compact text-cream-50">
      <div className="relative mx-auto max-w-page px-gutter">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-20">
          <div className="lg:col-span-7">
            <Reveal>
              <h2 className="max-w-2xl font-display text-h2">
                {copy.cierre.titleA}
                <br />
                {copy.cierre.titleB}
              </h2>
            </Reveal>
            <Reveal delay={60}>
              <p className="mt-5 max-w-lg text-body leading-relaxed text-cream-200">
                {copy.cierre.body}
              </p>
            </Reveal>
          </div>

          <Reveal delay={100} className="lg:col-span-5">
            <div className="border-t border-cream-100/20 pt-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <a
                href={telHref}
                className="inline-flex items-center gap-3 font-display text-h4 leading-none text-cream-50 hover:text-gold-300"
              >
                <Icon name="phone" className="h-6 w-6 text-gold-400" />
                {n.phone.display}
              </a>
              <div className="mt-6 flex flex-wrap gap-3">
                <CTAButton href={telHref} variant="primary" icon="phone">
                  Llamar ahora
                </CTAButton>
                <CTAButton href={instagramHref} external variant="onDark">
                  Instagram
                </CTAButton>
                <CTAButton href={tiktokHref} external variant="onDark">
                  TikTok
                </CTAButton>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export default function Inicio() {
  // En la portada abierta directamente, el hero ya viene pintado en el HTML
  // (#hero-estatico): React lo deja tal cual y no lo vuelve a renderizar.
  const heroEstatico = typeof window !== 'undefined' && window.__heroEstatico === true
  // El hero se pinta en el primer compromiso; las secciones entran después.
  const seccionesListas = useListoTrasPintar()

  return (
    <>
      <Seo title={copy.seo.home.title} description={copy.seo.home.description} path="/" />
      {!heroEstatico && <Hero />}
      {seccionesListas ? (
        <>
          <Marquee />
          <Historia />
          <CartaDestacada />
          <CouscousBanner />
          <section className="bg-night-950 pb-section pt-4 text-cream-50">
            <div className="mx-auto max-w-page px-gutter">
              <div className="mb-9 flex items-end justify-between gap-6">
                <h2 className="font-display text-h3 text-cream-50">
                  {copy.gallery.title}
                </h2>
                <p className="hidden pb-1 text-meta text-cream-200 sm:block">
                  Fotos reales del restaurante
                </p>
              </div>
              <Gallery />
            </div>
          </section>
          <Instagram />
          <Resenas />
          <Familias />
          <Llegar />
          <Cierre />
        </>
      ) : (
        /* Reserva de alto mientras entran las secciones: nadie de lo ya pintado
           se mueve cuando llegan (CLS 0). */
        <div className="min-h-[85vh] bg-cream-50" aria-hidden="true" />
      )}
    </>
  )
}
