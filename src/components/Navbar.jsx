import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Icon from './Icons'
import { LogoMark, Wordmark } from './Brand'
import { site, telHref } from '../data/site'
import { esSoloEs, localizePath, stripLang, useCopy, useLang, usePath, useT } from '../i18n'

const NAV = [
  { to: '/', label: 'Inicio', ca: 'Inici' },
  { to: '/carta', label: 'Carta', ca: 'Carta' },
  { to: '/el-local', label: 'El local', ca: 'El local' },
  { to: '/resenas', label: 'Reseñas', ca: 'Ressenyes' },
]

/** Banderas en SVG: los emojis de bandera no se ven en Windows y la senyera no existe como emoji. */
function BanderaEs() {
  return (
    <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
      <rect width="30" height="20" fill="var(--color-bandera-rojo)" />
      <rect y="5" width="30" height="10" fill="var(--color-bandera-gualda)" />
    </svg>
  )
}

function BanderaCa() {
  return (
    <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
      <rect width="30" height="20" fill="var(--color-senyera-or)" />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} y={(2 * k + 1) * (20 / 9)} width="30" height={20 / 9} fill="var(--color-senyera-gules)" />
      ))}
    </svg>
  )
}

/** Marruecos, la cocina de la casa: campo rojo y estrella verde de cinco puntas. */
function BanderaMa() {
  return (
    <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
      <rect width="30" height="20" fill="var(--color-bandera-ma-rojo)" />
      <path
        d="M15 4.8 18.06 14.2 10.05 8.39H19.95L11.94 14.2Z"
        fill="none"
        stroke="var(--color-bandera-ma-verde)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const IDIOMAS = [
  { code: 'es', Bandera: BanderaEs, nombre: 'Castellano', titulo: 'Ver en castellano' },
  { code: 'ca', Bandera: BanderaCa, nombre: 'Català', titulo: 'Veure en català' },
  { code: 'ar', Bandera: BanderaMa, nombre: 'العربية', titulo: 'عرض بالعربية' },
]

/**
 * Cambio de idioma con banderas: España lleva al castellano, la senyera al
 * catalán y Marruecos al árabe. Cada una es un enlace normal a la misma página en ese idioma, con
 * hreflang y lang; la del idioma actual queda marcada con aria-current.
 */
function LangSwitch({ className = '' }) {
  const lang = useLang()
  const { pathname, hash } = useLocation()
  const base = stripLang(pathname)
  const soloEs = esSoloEs(base)
  return (
    <div className={`flex items-center ${className}`}>
      {IDIOMAS.map(({ code, Bandera, nombre, titulo }) => {
        const activo = lang === code
        const destino = code !== 'es' && soloEs ? '/' : base
        const href = localizePath(destino, code) + (code !== 'es' && soloEs ? '' : hash)
        return (
          <Link
            key={code}
            to={href}
            hrefLang={code}
            lang={code}
            title={titulo}
            aria-current={activo ? 'true' : undefined}
            className="group grid min-h-11 min-w-8 place-items-center sm:min-w-10"
          >
            <span
              className={`block h-[18px] w-[27px] overflow-hidden rounded-[2px] ring-1 transition duration-150 ${
                activo
                  ? 'ring-2 ring-gold-700 ring-offset-2 ring-offset-cream-50'
                  : 'opacity-55 ring-ink/20 group-hover:opacity-100'
              }`}
            >
              <Bandera />
            </span>
            <span className="sr-only">{nombre}</span>
          </Link>
        )
      })}
    </div>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const copy = useCopy()
  const t = useT()
  const path = usePath()
  const buttonRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const firstLink = panelRef.current?.querySelector('a, button')
    firstLink?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
        return
      }

      if (event.key !== 'Tab' || !panelRef.current) return

      const focusables = panelRef.current.querySelectorAll('a[href], button:not([disabled])')
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b ${
        // Con el menú abierto, sin backdrop-blur: el filtro convierte la barra en
        // el bloque contenedor del panel fijo y lo dejaba con 0 px de alto.
        open
          ? 'border-ink/10 bg-cream-50'
          : scrolled
            ? 'border-ink/10 bg-cream-50/95 backdrop-blur-md'
            : 'border-transparent bg-cream-50'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[86rem] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[76px] lg:px-12">
        <Link to={path('/')} className="flex shrink-0 items-center gap-2.5">
          {/* Con tres banderas, en pantallas de 320 px solo cabe el nombre. */}
          <LogoMark className="h-11 shrink-0 max-[359px]:hidden sm:h-12" alt="" />
          <span className="leading-none">
            <Wordmark className="block text-[26px] sm:text-[29px]">Ambar</Wordmark>
            <span className="mt-1 hidden text-[13px] font-medium text-ink-mute sm:block">
              {copy.nav.subtitle}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label={t('Navegación principal', 'Navegació principal')}>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={path(item.to)}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative inline-flex min-h-11 items-center py-2 text-[14px] font-medium ${
                  isActive ? 'text-gold-700' : 'text-ink-soft hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {t(item.label, item.ca)}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-0.5 bg-gold-700 transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LangSwitch />
          <a
            href={telHref}
            className="hidden min-h-11 items-center gap-2 px-2 text-[14px] font-medium text-ink-soft hover:text-gold-700 xl:inline-flex"
          >
            <Icon name="phone" className="h-4 w-4 text-gold-700" />
            <span className="tnum whitespace-nowrap">{site.phone.display}</span>
          </a>
          <Link
            to={path('/#reservar')}
            className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-[2px] bg-gold-700 px-5 text-[13px] font-semibold text-cream-50 hover:bg-gold-800 sm:inline-flex"
          >
            {t('Reservar mesa', 'Reservar taula')}
          </Link>
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? t('Cerrar menú', 'Tancar el menú') : t('Abrir menú', 'Obrir el menú')}
            className="grid h-11 w-11 place-items-center rounded-[2px] border border-ink/25 text-ink hover:border-gold-700 lg:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} className="h-5 w-5" />
          </button>
        </div>
      </div>

      {open && (
        <div
          id="menu-movil"
          ref={panelRef}
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-cream-50 lg:hidden"
        >
          <nav aria-label={t('Navegación móvil', 'Navegació mòbil')} className="mx-auto max-w-[86rem] px-5 py-8 sm:px-8">
            <ul className="space-y-1">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={path(item.to)}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex min-h-14 items-center justify-between border-b border-ink/10 py-3 font-display text-3xl ${
                        isActive ? 'text-gold-700' : 'text-ink hover:text-gold-700'
                      }`
                    }
                  >
                    {t(item.label, item.ca)}
                    <Icon name="arrow" className="h-5 w-5 opacity-40" />
                  </NavLink>
                </li>
              ))}
            </ul>

            <a
              href={telHref}
              className="mt-8 flex min-h-12 items-center justify-center gap-2 rounded-[2px] bg-gold-700 px-6 text-[14px] font-semibold text-cream-50"
            >
              <Icon name="phone" className="h-4 w-4" />
              {t('Llamar al', 'Truca al')} {site.phone.display}
            </a>

            <p className="mt-6 text-sm text-ink-mute">
              {site.addressLines[0]}, {site.addressLines[1]}
            </p>
          </nav>
        </div>
      )}
    </header>
  )
}
