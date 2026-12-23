import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import SectionHeading from '../components/SectionHeading'
import CTAButton from '../components/CTAButton'
import Photo from '../components/Photo'
import ReviewCard from '../components/ReviewCard'
import Gallery from '../components/Gallery'
import Icon from '../components/Icons'
import Reserva from '../components/Reserva'
import { StarMotif, HalalSeal, StarPattern } from '../components/Ornament'
import { CouscousNotice, LiveStatus } from '../components/Hours'
import { site, mapsHref, telHref, instagramHref, tiktokHref } from '../data/site'
import { formatPrice, priceOf } from '../data/menu'
import { useCopy, useMenu, usePath, useSiteText, useT } from '../i18n'
import { formatoNota, useGoogle } from '../lib/google'

const n = site

/** Textos y utilidades de idioma que usan todas las secciones. */
function useI18n() {
  return { copy: useCopy(), t: useT(), path: usePath(), siteText: useSiteText() }
}

/** Precio corto para las tarjetas: con variantes, «desde» el más barato. */
function precioCorto(item, t) {
  if (item.variants?.length) {
    const minimo = Math.min(...item.variants.map((v) => v.price))
    return `${t('desde', 'des de')} ${formatPrice(minimo)}`
  }
  return t(priceOf(item))
}

/** Sello redondo con el texto alrededor de la estrella. Gira con el scroll. */
function Sello({ className = '' }) {
  const { t } = useI18n()
  const texto = t(
    'Cocina marroquí · Halal · El Vendrell ·',
    'Cuina marroquina · Halal · el Vendrell ·',
  )
  return (
    <div aria-hidden="true" className={`grid place-items-center rounded-full bg-amber-400 text-terra-900 ${className}`}>
      <svg viewBox="0 0 120 120" className="sello-gira col-start-1 row-start-1 h-full w-full">
        <defs>
          <path id="sello-circulo" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
        </defs>
        <text className="fill-current text-[12px] font-semibold">
          <textPath href="#sello-circulo" textLength="272" lengthAdjust="spacing">
            {texto}
          </textPath>
        </text>
      </svg>
      <StarMotif className="col-start-1 row-start-1 h-[34%] w-[34%]" filled />
    </div>
  )
}

/**
 * Portada en terracota: el nombre en grande, el tajín de la casa en un arco
 * marroquí y dos platos más servidos alrededor, como en la mesa.
 */
function Hero() {
  const { copy, t, path } = useI18n()
  const google = useGoogle()
  return (
    <section className="relative overflow-clip bg-terra-800 pb-16 pt-24 text-cream-50 sm:pb-20 sm:pt-24 lg:pb-20 lg:pt-28">
      {/* El comedor de Ambar de fondo, con un velo terracota que deja leer el texto. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Photo photoKey="heroInterior" alt="" ratio="h-full" sizes="100vw" eager segundoPlano fondo="bg-terra-800" className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-b from-terra-900/90 via-terra-900/80 to-terra-900/90 lg:bg-gradient-to-r rtl:lg:bg-gradient-to-l lg:from-terra-900/92 lg:via-terra-900/70 lg:to-terra-900/25" />
      </div>
      <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
      <div className="relative mx-auto grid max-w-[86rem] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-12">
        <div className="lg:col-span-6">
          <p className="flex items-center gap-2.5 text-[15px] font-medium text-amber-300">
            <HalalSeal className="h-7 w-7 shrink-0" />
            {t('Cocina marroquí halal en El Vendrell', 'Cuina marroquina halal al Vendrell')}
          </p>
          <h1 className="latino mt-5 font-display text-[clamp(4.6rem,13vw,10rem)] leading-[0.86] tracking-[-0.025em] text-cream-50">
            Ambar
            <span className="sr-only">
              {t(', restaurante halal en El Vendrell', ', restaurant halal al Vendrell')}
            </span>
          </h1>
          <div aria-hidden="true" className="mt-6 flex max-w-md items-center gap-3 text-amber-400">
            <StarMotif className="h-4 w-4" filled />
            <span className="h-px flex-1 bg-amber-400/40" />
          </div>
          <p className="mt-6 max-w-md text-[18px] leading-relaxed text-cream-100 sm:text-[20px]">{copy.hero.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <CTAButton href="#reservar" variant="amber" icon="arrow">
              {t('Reservar mesa', 'Reservar taula')}
            </CTAButton>
            <CTAButton to={path('/carta')} variant="onDark">
              {t('Ver la carta', 'Veure la carta')}
            </CTAButton>
          </div>

          <div className="mt-10 grid gap-5 border-t border-cream-50/20 pt-6 sm:grid-cols-2">
            <LiveStatus />
            <div className="flex items-start gap-3">
              <StarMotif className="mt-1 h-4 w-4 shrink-0 text-amber-400" filled />
              <p className="text-[15px] leading-snug text-cream-50">
                <span className="tnum font-medium">
                  {formatoNota(google.rating)} {t('sobre 5', 'sobre 5')}
                </span>
                <span className="block text-[14px] text-cream-200">
                  {google.count} {t('reseñas en Google', 'ressenyes a Google')}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-[30rem] lg:max-w-[34rem]">
            <Photo
              photoKey="tajine"
              ratio="4/5"
              eager
              fondo="bg-terra-700"
              sizes="(min-width: 1024px) 34rem, 80vw"
              className="arco mx-auto max-h-[46svh] w-[78%] ring-[6px] ring-amber-400/90 sm:w-[82%] lg:max-h-[calc(100svh-12rem)] lg:w-[84%]"
            />
            <div className="flota absolute -left-1 bottom-[8%] w-[34%] sm:left-0">
              <Photo
                photoKey="cuscus"
                fondo="bg-terra-700"
                alt=""
                ratio="1/1"
                sizes="12rem"
                className="rounded-full ring-[5px] ring-terra-800 shadow-plato"
              />
            </div>
            <div className="flota absolute -right-1 top-[16%] w-[26%] sm:right-0">
              <Photo
                photoKey="galeria01"
                fondo="bg-terra-700"
                alt=""
                ratio="1/1"
                sizes="9rem"
                className="rounded-full ring-[5px] ring-terra-800 shadow-plato"
              />
            </div>
            <Sello className="absolute top-1 left-[2%] sm:-top-3 h-[24%] w-[24%] sm:h-28 sm:w-28" />
          </div>
          <p className="mt-4 text-center text-[14px] text-cream-200">
            {t('Tajín de carne con ciruelas, cuscús y té verde, en Ambar.', 'Tagine de carn amb prunes, cuscús i te verd, a Ambar.')}
          </p>
        </div>
      </div>
    </section>
  )
}

/** Cinta ámbar con lo que se come en Ambar. Decorativa: todo está en la carta. */
const CINTA = [
  ['Tajín', 'Tagine'],
  ['Cuscús los viernes', 'Cuscús els divendres'],
  ['Parrilla', 'Graella'],
  ['Pescado y marisco', 'Peix i marisc'],
  ['Tacos', 'Tacos'],
  ['Pizzas', 'Pizzes'],
  ['Batidos', 'Batuts'],
  ['Té verde', 'Te verd'],
  ['100 % halal', '100 % halal'],
]

function Cinta() {
  const { t } = useI18n()
  const fila = (clave) => (
    <span key={clave} className="flex shrink-0 items-center">
      {CINTA.map((par) => (
        <span key={par[0]} className="flex items-center">
          <span className="whitespace-nowrap px-6 font-display text-[clamp(1.5rem,2.6vw,2.2rem)] leading-none">
            {t(...par)}
          </span>
          <StarMotif className="h-5 w-5 shrink-0 text-terra-700" filled />
        </span>
      ))}
    </span>
  )
  return (
    <div aria-hidden="true" className="relative overflow-clip bg-amber-400 py-5 text-terra-900">
      <div className="cinta-pista flex w-max">{[fila('a'), fila('b')]}</div>
    </div>
  )
}

/** Tres puertas a la carta, cada una con su foto real y precios de la carta. */
const PUERTAS = [
  {
    id: 'platos',
    foto: 'galeria05',
    titulo: ['Tajines y cuscús', 'Tagines i cuscús'],
    platos: [['platos', 0], ['platos', 1], ['platos', 10]],
  },
  {
    id: 'pescado',
    foto: 'marisco',
    titulo: ['Pescado y marisco', 'Peix i marisc'],
    platos: [['pescado', 0], ['pescado', 4], ['pescado', 2]],
  },
  {
    id: 'batidos',
    foto: 'galeria06',
    titulo: ['Batidos y té', 'Batuts i te'],
    platos: [['batidos', 0], ['batidos', 3], ['bebidas', 0]],
  },
]

function LaCarta() {
  const { copy, t, path } = useI18n()
  const menu = useMenu()
  const plato = (cat, i) => menu.find((c) => c.id === cat)?.items[i]

  return (
    <section className="bg-cream-50 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            className="lg:col-span-8"
            title={copy.cartaDestacada.title}
            description={copy.cartaDestacada.description}
          />
          <div className="lg:col-span-4 lg:justify-self-end">
            <CTAButton to={path('/carta')} variant="primary" icon="arrow">
              {t('Ver toda la carta', 'Veure tota la carta')}
            </CTAButton>
          </div>
        </div>

        <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-8">
          {PUERTAS.map((puerta, i) => (
            <li key={puerta.id} className="sube" style={{ animationRangeEnd: `entry ${70 + i * 12}%` }}>
              <Link
                to={path(`/carta#${puerta.id}`)}
                className="group block h-full rounded-[6px] border border-terra-700/15 bg-paper p-4 shadow-carta transition-transform duration-300 ease-out hover:-translate-y-1 sm:p-5"
              >
                <div className="arco overflow-hidden ring-4 ring-amber-400/70">
                  <Photo
                    photoKey={puerta.foto}
                    ratio="4/5"
                    sizes="(min-width: 768px) 30vw, 100vw"
                    className="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                </div>
                <h3 className="mt-5 flex items-center justify-between gap-3 font-display text-[28px] leading-tight text-terra-800">
                  {t(...puerta.titulo)}
                  <Icon
                    name="arrow"
                    className="h-5 w-5 shrink-0 text-terra-700 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                  />
                </h3>
                <ul className="mt-3">
                  {puerta.platos.map(([cat, idx]) => {
                    const item = plato(cat, idx)
                    if (!item) return null
                    return (
                      <li key={item.name} className="flex items-center gap-3 border-t border-dashed border-terra-700/25 py-2.5">
                        <span className="text-[16px] text-ink">{item.name}</span>
                        <span aria-hidden="true" className="menu-leader mb-1 min-w-4 flex-1 self-end" />
                        <span className="tnum shrink-0 rounded-full bg-terra-800 px-2.5 py-1 text-[14px] font-semibold leading-none text-amber-300">
                          {precioCorto(item, t)}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </Link>
            </li>
          ))}
        </ul>

        <CouscousNotice tone="light" className="mt-10 max-w-xl text-[16px] leading-relaxed" />
      </div>
    </section>
  )
}

/** La historia de la casa junto a sus fotos. */
function ElLocal() {
  const { copy, t } = useI18n()
  return (
    <section className="bg-paper py-20 sm:py-24 lg:py-32">
      <div className="mx-auto grid max-w-[86rem] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
        <div className="lg:col-span-5">
          <SectionHeading title={copy.historia.title} />
          <p className="mt-5 text-[17px] leading-relaxed text-ink-soft">{copy.historia.body}</p>
        </div>
        <div className="lg:col-span-7">
          <h3 className="sr-only">{copy.gallery.title}</h3>
          <Gallery />
          <p className="mt-3 text-[14px] text-ink-mute">
            {t('Fotos reales del restaurante.', 'Fotos reals del restaurant.')}
          </p>
        </div>
      </div>
    </section>
  )
}

function Resenas() {
  const { copy, t, path } = useI18n()
  const google = useGoogle()
  // Con datos de Google, en el orden de Google; con la copia, la de Ayoub delante, como siempre.
  const resenaPortada = google.reviews.find((r) => r.id === 'ayoub') ?? google.reviews[0]
  const otrasResenas = google.reviews.filter((r) => r !== resenaPortada).slice(0, 2)
  return (
    <section className="relative bg-terra-900 pb-20 text-cream-50 sm:pb-24 lg:pb-32">
      <span aria-hidden="true" className="borde-arcos absolute inset-x-0 -top-[21px] text-terra-900" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Photo photoKey="historiaInterior" alt="" ratio="h-full" sizes="100vw" className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-b from-terra-900/90 via-terra-900/70 to-terra-900/90" />
      </div>
      <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
      <div className="relative mx-auto max-w-[86rem] px-5 pt-20 sm:px-8 sm:pt-24 lg:px-12 lg:pt-28">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="flex items-end gap-5 lg:col-span-4">
            <p className="tnum font-display text-[clamp(5rem,9vw,7.5rem)] leading-[0.8] text-amber-300">
              {formatoNota(google.rating)}
            </p>
            <p className="whitespace-nowrap pb-1 text-[14px] leading-snug text-cream-200">
              <span aria-hidden="true" className="mb-1.5 flex gap-1 text-amber-400">
                {[0, 1, 2, 3, 4].map((k) => (
                  <StarMotif key={k} className="h-4 w-4" filled />
                ))}
              </span>
              {t('sobre 5 en Google', 'sobre 5 a Google')}
              <br />
              {google.count} {t('reseñas', 'ressenyes')}
            </p>
          </div>
          <SectionHeading
            className="lg:col-span-5"
            tone="dark"
            title={copy.resenas.title}
            description={copy.resenas.description(formatoNota(google.rating), google.count)}
          />
          <div className="lg:col-span-3 lg:justify-self-end">
            <CTAButton to={path('/resenas')} variant="amber" icon="arrow">
              {t('Leer las reseñas', 'Llegir les ressenyes')}
            </CTAButton>
          </div>
        </div>
        {/* La destacada a todo el ancho y las otras dos debajo, para que ninguna quede medio vacía. */}
        <div className="sube mt-12 grid gap-4 sm:grid-cols-2 lg:gap-5">
          <div className="sm:col-span-2">
            <ReviewCard review={resenaPortada} featured link={google.reviewsUri} />
          </div>
          {otrasResenas.map((review) => (
            <ReviewCard key={review.id} review={review} link={google.reviewsUri} />
          ))}
        </div>
      </div>
    </section>
  )
}

/** Cómo llegar y reservar en un solo sitio. */
function Visita() {
  const { copy, t } = useI18n()
  return (
    <section id="reservar" className="scroll-mt-20 bg-cream-100 py-20 sm:py-24 lg:py-28">
      <div
        id="llegar"
        className="mx-auto grid max-w-[86rem] scroll-mt-20 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-20 lg:px-12"
      >
        <div className="lg:col-span-6">
          <h2 className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] tracking-[-0.015em] text-ink">
            {copy.cierre.titleA} {copy.cierre.titleB}
          </h2>
          <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-ink-soft">{copy.cierre.body}</p>

          <a
            href={telHref}
            className="mt-8 inline-flex min-h-11 items-center gap-3 font-display text-[clamp(1.9rem,3.4vw,2.6rem)] leading-none text-ink hover:text-gold-700"
          >
            <Icon name="phone" className="h-6 w-6 text-gold-700" />
            {n.phone.display}
          </a>

          <dl className="mt-10 grid gap-6 border-t border-ink/12 pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-[14px] font-semibold text-ink">{t('Dónde', 'On')}</dt>
              <dd className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
                {n.addressLines[0]}
                <br />
                {n.addressLines[1]}
              </dd>
              <dd>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-underline mt-1 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-terra-800"
                >
                  {t('Abrir en Google Maps', 'Obrir a Google Maps')}
                  <Icon name="external" className="h-3.5 w-3.5" />
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[14px] font-semibold text-ink">{t('Cuándo', 'Quan')}</dt>
              <dd className="mt-1.5">
                <LiveStatus tone="light" />
              </dd>
            </div>
          </dl>

          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-[14px]">
            {n.orders.deliveryUrl && (
              <a
                href={n.orders.deliveryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-underline inline-flex min-h-11 items-center font-semibold text-gold-700"
              >
                {t('Pedir en', 'Demana a')} {n.orders.deliveryPlatform}
              </a>
            )}
            <a
              href={instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-ink-soft hover:text-ink"
            >
              <Icon name="instagram" className="h-4 w-4 text-gold-700" />
              Instagram
            </a>
            <a
              href={tiktokHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-ink-soft hover:text-ink"
            >
              <Icon name="tiktok" className="h-4 w-4 text-gold-700" />
              TikTok
            </a>
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-[3px] border border-ink/12 bg-paper p-6 sm:p-8">
            <Reserva />
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Inicio() {
  const copy = useCopy()
  return (
    <>
      <Seo title={copy.seo.home.title} description={copy.seo.home.description} path="/" />
      <Hero />
      <Cinta />
      <LaCarta />
      <ElLocal />
      <Resenas />
      <Visita />
    </>
  )
}
