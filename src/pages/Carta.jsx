import { useEffect, useMemo, useRef, useState } from 'react'
import Seo from '../components/Seo'
import CTAButton from '../components/CTAButton'
import MenuCategory from '../components/MenuCategory'
import Icon from '../components/Icons'
import { LiveStatus } from '../components/Hours'
import { StarPattern } from '../components/Ornament'
import { scrollToHash } from '../components/SmoothScroll'
import { platosAr } from '../data/ui.ar'
import { site, directionsHref, mapsHref, telHref } from '../data/site'
import { useCopy, useLang, useMenu, useT } from '../i18n'

/** Sección de la carta que se está viendo, para marcarla en la barra. */
function useScrollSpy(ids, enabled) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    if (!enabled) return

    const onScroll = () => {
      const pasadas = ids.filter((id) => document.getElementById(id)?.getBoundingClientRect().top <= 190)
      setActive(pasadas.at(-1) ?? ids[0])
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [ids, enabled])

  return active
}

/**
 * Con la página ya cargada, pide también las fotos de más abajo: al bajar
 * deprisa o saltar de sección ya están. Con ahorro de datos o mala conexión
 * no: ahí cada una se pide al acercarse a ella.
 */
function useFotosPorAdelantado() {
  useEffect(() => {
    const red = navigator.connection
    if (red?.saveData || /[23]g/.test(red?.effectiveType ?? '')) return

    let espera
    const pedir = () => {
      espera = window.setTimeout(() => {
        document.querySelectorAll('main img[loading="lazy"]').forEach((img) => {
          img.loading = 'eager'
        })
      }, 600)
    }

    if (document.readyState === 'complete') pedir()
    else window.addEventListener('load', pedir, { once: true })
    return () => {
      window.removeEventListener('load', pedir)
      window.clearTimeout(espera)
    }
  }, [])
}

/** Para buscar sin que importen las mayúsculas, los acentos ni cómo se escriba en árabe. */
function normalize(text) {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      // Árabe: sin vocales ni hamza, y con ة/ه y ى/ي como la misma letra.
      .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0649/g, '\u064a')
  )
}

/** La carta con solo los platos que coinciden con la búsqueda. */
function filtrar(menu, query) {
  const term = normalize(query.trim())
  if (!term) return menu
  return menu
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => normalize(`${item.name} ${item.description ?? ''}`).includes(term)),
    }))
    .filter((category) => category.items.length > 0)
}

export default function Carta() {
  const copy = useCopy()
  const menu = useMenu()
  const [query, setQuery] = useState('')
  const searching = query.trim().length > 0

  const categorias = useMemo(() => filtrar(menu, query), [menu, query])
  const ids = useMemo(() => categorias.map((category) => category.id), [categorias])
  const active = useScrollSpy(ids, !searching)
  useFotosPorAdelantado()

  return (
    <>
      <Seo title={copy.seo.carta.title} description={copy.seo.carta.description} path="/carta" withMenuJsonLd />
      <Cabecera />
      <BarraCategorias
        categorias={categorias}
        active={active}
        searching={searching}
        onElegir={(id) => {
          setQuery('')
          window.setTimeout(() => scrollToHash(id), 0)
        }}
      />
      <Buscador
        query={query}
        onQuery={setQuery}
        resultados={categorias.reduce((total, category) => total + category.items.length, 0)}
      />
      <Platos categorias={categorias} />
      <Cierre />
    </>
  )
}

function Cabecera() {
  const copy = useCopy()
  const t = useT()
  return (
    <header className="relative overflow-hidden bg-terra-800 pb-10 pt-24 text-cream-50 sm:pb-16 sm:pt-28 lg:pt-36">
      <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
      <div className="relative mx-auto grid max-w-[86rem] gap-5 px-5 sm:gap-10 sm:px-8 lg:grid-cols-12 lg:items-end lg:gap-14 lg:px-12 xl:gap-20">
        <div className="lg:col-span-7 xl:col-span-8">
          <h1 className="font-display text-[clamp(3.2rem,8.5vw,6.5rem)] leading-[0.96] tracking-[-0.02em] text-cream-50">
            {t('La carta', 'La carta')}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-cream-100 sm:mt-5 sm:text-[17px]">
            {copy.carta.headerLead}
          </p>
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <div className="border-t border-cream-50/20 pt-4 sm:pt-5 lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0">
            <LiveStatus />
            {/* En móvil ya están en la barra inferior: no se repiten aquí. */}
            <div className="mt-5 hidden flex-wrap gap-3 md:flex">
              <CTAButton href={telHref} variant="amber" icon="phone">
                {t('Llamar para pedir', 'Truca per demanar')}
              </CTAButton>
              <CTAButton href={mapsHref} external variant="onDark" icon="pin">
                {t('Cómo llegar', 'Com arribar-hi')}
              </CTAButton>
            </div>
          </div>
        </div>
      </div>
      <span aria-hidden="true" className="borde-arcos absolute inset-x-0 bottom-0 text-cream-50" />
    </header>
  )
}

/** Barra fija con las secciones de la carta. */
function BarraCategorias({ categorias, active, searching, onElegir }) {
  const t = useT()
  const navRef = useRef(null)

  // En móvil la barra se desborda: la sección activa se desplaza a la vista
  // para que siempre se vea dónde estás.
  useEffect(() => {
    const nav = navRef.current
    const chip = nav?.querySelector(`[data-cat="${active}"]`)
    if (!nav || !chip || nav.scrollWidth <= nav.clientWidth) return
    // Distancia entre centros: vale igual de izquierda a derecha que al revés.
    const n = nav.getBoundingClientRect()
    const c = chip.getBoundingClientRect()
    const left = c.left + c.width / 2 - (n.left + n.width / 2)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    nav.scrollBy({ left, behavior: reduce ? 'auto' : 'smooth' })
  }, [active])

  return (
    <div className="sticky top-16 z-30 border-b border-terra-700/15 bg-cream-50/95 backdrop-blur-md lg:top-[76px]">
      <div className="relative mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <nav
          ref={navRef}
          aria-label={t('Categorías de la carta', 'Categories de la carta')}
          className="no-scrollbar -mx-5 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12"
        >
          <ul className="flex w-max items-center gap-1.5 py-2.5">
            {categorias.map((category) => {
              const isActive = !searching && category.id === active
              return (
                <li key={category.id}>
                  <button
                    type="button"
                    data-cat={category.id}
                    onClick={() => onElegir(category.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`chip-categoria flex min-h-11 items-center whitespace-nowrap rounded-full px-4 text-[14px] font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-terra-800 text-amber-300'
                        : 'text-ink-soft hover:bg-terra-700/10 hover:text-terra-800'
                    }`}
                  >
                    {category.name}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 end-0 w-8 bg-gradient-to-l from-cream-50 to-transparent rtl:bg-gradient-to-r lg:hidden"
        />
      </div>
    </div>
  )
}

function Buscador({ query, onQuery, resultados }) {
  const copy = useCopy()
  const t = useT()
  const lang = useLang()
  const inputRef = useRef(null)

  const cuantos = () => {
    if (resultados === 0) {
      return t(
        'No hay platos que coincidan. Prueba con otra palabra.',
        'Cap plat coincideix. Prova amb una altra paraula.',
      )
    }
    if (lang === 'ar') return `${platosAr(resultados)}.`
    return resultados === 1
      ? `1 ${t('plato encontrado', 'plat trobat')}.`
      : `${resultados} ${t('platos encontrados', 'plats trobats')}.`
  }

  return (
    <div className="border-b border-terra-700/10 bg-cream-100/70">
      <div className="mx-auto max-w-[44rem] px-5 py-5 sm:px-8">
        <label htmlFor="buscar-plato" className="sr-only">
          {t('Buscar un plato en la carta', 'Cerca un plat a la carta')}
        </label>
        <div className="flex items-center gap-3 border border-ink-mute bg-cream-50 px-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold-700">
          <Icon name="search" className="h-4 w-4 shrink-0 text-ink-mute" />
          <input
            ref={inputRef}
            id="buscar-plato"
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder={copy.carta.searchPlaceholder}
            className="min-h-11 w-full bg-transparent text-[15px] text-ink placeholder:text-ink-mute outline-none!"
          />
          {query.trim() && (
            <button
              type="button"
              onClick={() => {
                onQuery('')
                inputRef.current?.focus()
              }}
              className="flex min-h-11 items-center gap-1 text-[13px] text-ink-mute hover:text-ink"
            >
              {t('Limpiar', 'Esborrar')}
              <Icon name="close" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {query.trim() && (
          <p className="mt-2 text-[13px] text-ink-mute" role="status">
            {cuantos()}
          </p>
        )}
      </div>
    </div>
  )
}

function Platos({ categorias }) {
  const copy = useCopy()
  return (
    <div className="relative bg-cream-50 pb-20 pt-10 text-ink sm:pb-24 sm:pt-14">
      <div className="relative mx-auto max-w-[78rem] px-4 sm:px-8">
        {categorias.length === 0 ? (
          <p className="py-16 text-center text-[17px] text-ink-soft">{copy.carta.empty}</p>
        ) : (
          <div className="space-y-14 sm:space-y-20">
            {categorias.map((category) => (
              <MenuCategory key={category.id} category={category} />
            ))}
          </div>
        )}

        <div className="mt-12 border-t border-terra-700/20 pt-7">
          <p className="text-[14px] leading-relaxed text-ink-soft">
            {copy.carta.footnotePrefix}
            <a href={telHref} className="gold-underline font-semibold text-gold-700">
              {site.phone.display}
            </a>
            .
          </p>
          <p className="mt-2 text-[14px] text-ink-mute">{copy.carta.hoursNote}</p>
        </div>
      </div>
    </div>
  )
}

function Cierre() {
  const copy = useCopy()
  const t = useT()
  return (
    <section className="relative overflow-hidden bg-terra-800 py-16 text-cream-50 sm:py-20">
      <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
      <div className="relative mx-auto flex max-w-[86rem] flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
        <div>
          <h2 className="max-w-2xl font-display text-[clamp(1.9rem,3.6vw,2.8rem)] leading-[1.08] tracking-[-0.01em] text-cream-50">
            {copy.carta.closingTitle}
          </h2>
          <p className="mt-2 text-[15px] text-cream-100">{copy.carta.closingText}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <CTAButton href={telHref} variant="amber" icon="phone">
            {t('Llamar', 'Trucar')}
          </CTAButton>
          <CTAButton href={directionsHref} external variant="onDark" icon="pin">
            {t('Cómo llegar', 'Com arribar-hi')}
          </CTAButton>
        </div>
      </div>
    </section>
  )
}
