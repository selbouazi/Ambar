import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icons'
import { LogoMark, Wordmark } from './Brand'
import { site, mapsHref, telHref, instagramHref, tiktokHref } from '../data/site'
import { StarPattern } from './Ornament'
import { useCopy, usePath, useSiteText, useT } from '../i18n'
import { formatoNota, useGoogle } from '../lib/google'

/** Año de la compilación; en el navegador se actualiza al real. */
const BUILD_YEAR = new Date().getFullYear()

export default function Footer() {
  const [year, setYear] = useState(BUILD_YEAR)
  useEffect(() => setYear(new Date().getFullYear()), [])
  const copy = useCopy()
  const t = useT()
  const path = usePath()
  const { hoursSummary, dateLabel } = useSiteText()
  // El pie no pide nada a Google (la carta se abre mucho desde el QR de la mesa):
  // solo se actualiza si otra parte de la página ya lo ha pedido.
  const google = useGoogle({ pedir: false })

  return (
    <footer className="relative bg-terra-900 text-cream-100">
      <span aria-hidden="true" className="borde-arcos absolute inset-x-0 -top-[21px] text-terra-900" />
      <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={170} />

      <div className="relative mx-auto max-w-[86rem] px-5 pt-16 sm:px-8 lg:px-12 lg:pt-24">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Wordmark className="block !text-cream-50 text-[clamp(3.6rem,10vw,6rem)]">Ambar</Wordmark>
            <p className="mt-4 max-w-md text-[16px] leading-relaxed text-cream-100">
              {copy.footer.description}
            </p>
          </div>
          <div className="flex items-center">
            <LogoMark className="h-16" alt="" />
          </div>
        </div>

        <div className="mt-14 grid gap-10 border-t border-cream-50/15 pt-10 md:grid-cols-3">
          <div>
            <h2 className="text-[14px] font-semibold text-cream-50">{t('Contacto', 'Contacte')}</h2>
            <ul className="mt-3 text-[15px]">
              <li>
                <a
                  href={telHref}
                  className="inline-flex min-h-11 items-center gap-2.5 text-cream-100 hover:text-amber-300"
                >
                  <Icon name="phone" className="h-4 w-4 text-amber-400" />
                  {site.phone.display}
                </a>
              </li>
              <li>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-start gap-2.5 py-2 text-cream-100 hover:text-amber-300"
                >
                  <Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    <span className="block">{site.addressLines[0]}</span>
                    <span className="block">{site.addressLines[1]}</span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2.5 text-cream-100 hover:text-amber-300"
                  aria-label={`@amb_ar2022 ${t('en', 'a')} Instagram`}
                >
                  <Icon name="instagram" className="h-4 w-4 text-amber-400" />
                  <bdi dir="ltr">@amb_ar2022</bdi>
                </a>
              </li>
              <li>
                <a
                  href={tiktokHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2.5 text-cream-100 hover:text-amber-300"
                  aria-label={`@restaurantambar ${t('en', 'a')} TikTok`}
                >
                  <Icon name="tiktok" className="h-4 w-4 text-amber-400" />
                  <bdi dir="ltr">@restaurantambar</bdi>
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-[14px] font-semibold text-cream-50">{t('Horario', 'Horari')}</h2>
            <p className="mt-5 text-[15px] text-cream-100">{hoursSummary}</p>
            <p className="mt-1 text-[13px] text-cream-200">{t('En festivos puede cambiar.', 'Els festius pot canviar.')}</p>
            <Link
              to={path('/el-local#horario')}
              className="gold-underline mt-2 inline-flex min-h-11 items-center text-[14px] font-semibold text-amber-400"
            >
              {t('Ver el horario completo', 'Veure l’horari complet')}
            </Link>
          </div>

          <div>
            <h2 className="text-[14px] font-semibold text-cream-50">{t('La casa', 'La casa')}</h2>
            <nav aria-label={t('Enlaces del pie', 'Enllaços del peu')} className="mt-3">
              <ul className="text-[15px]">
                {[
                  { to: '/carta', label: t('La carta', 'La carta') },
                  { to: '/el-local', label: t('El local y cómo llegar', 'El local i com arribar-hi') },
                  { to: '/resenas', label: t('Reseñas', 'Ressenyes') },
                  // Las páginas legales solo están en castellano.
                  { to: '/aviso-legal', label: t('Aviso legal', 'Avís legal (en castellà)'), lang: 'es' },
                  { to: '/politica-de-cookies', label: t('Política de cookies', 'Política de galetes (en castellà)'), lang: 'es' },
                ].map((link) => (
                  <li key={link.to}>
                    <Link
                      to={path(link.to)}
                      hrefLang={link.lang}
                      className="flex min-h-11 items-center text-cream-100 hover:text-amber-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-cream-50/15 py-7 text-[13px] text-cream-200 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <bdi dir="ltr">© {year} {site.name} · {site.address.city}</bdi>
          </p>
          <p className="tnum">
            {formatoNota(google.rating)} {t('sobre 5', 'sobre 5')} · {google.count}{' '}
            {t('reseñas en Google', 'ressenyes a Google')}
            {google.live ? '' : ` · ${dateLabel}`}
          </p>
        </div>
      </div>
    </footer>
  )
}
