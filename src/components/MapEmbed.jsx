import { useState } from 'react'
import Icon from './Icons'
import Photo from './Photo'
import { site, mapsHref, directionsHref } from '../data/site'
import { useT } from '../i18n'

/**
 * Mapa de Google con carga diferida por interacción.
 * No se incrusta nada de Google hasta que el visitante pulsa «Cargar mapa»:
 * así no se instalan cookies de terceros en la primera visita.
 */
export default function MapEmbed({ className = '' }) {
  const [loaded, setLoaded] = useState(false)
  const t = useT()

  return (
    <div className={`relative overflow-hidden border border-cream-100/15 bg-night-800 ${className}`}>
      {loaded ? (
        <iframe
          src={site.links.mapsEmbed}
          title={`${t('Mapa para llegar a', 'Mapa per arribar a')} ${site.name}, ${site.address.full}`}
          className="h-full min-h-[340px] w-full border-0 lg:min-h-[400px]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="relative flex h-full min-h-[340px] flex-col justify-between p-6 lg:min-h-[400px] lg:p-8">
          <Photo
            photoKey="galeria04"
            ratio="h-full"
            className="absolute inset-0 h-full"
            imgClassName="opacity-25"
            sizes="(min-width: 1024px) 45vw, 100vw"
          />
          <div className="absolute inset-0 bg-night-950/65" aria-hidden="true" />

          <div className="relative flex items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-500 text-night-950">
              <Icon name="pin" className="h-5 w-5" />
            </span>
            <address className="not-italic">
              <p className="font-display text-[22px] leading-tight text-cream-50">
                {t('Restaurante Halal Ambar', 'Restaurant Halal Ambar')}
              </p>
              {site.addressLines.map((line) => (
                <span key={line} className="block text-[14px] leading-relaxed text-cream-200">
                  {line}
                </span>
              ))}
              <span className="mt-1 block text-[13px] text-cream-200">
                Plus Code {site.address.plusCode}
              </span>
            </address>
          </div>

          <div className="relative mt-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setLoaded(true)}
                className="min-h-11 rounded-[2px] bg-gold-500 px-5 text-[13px] font-semibold text-night-950 hover:bg-gold-400"
              >
                {t('Cargar mapa', 'Carregar el mapa')}
              </button>
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[2px] border border-cream-100/35 px-4 text-[13px] font-medium text-cream-50 hover:border-gold-400 hover:text-gold-300"
              >
                <Icon name="arrow" className="h-4 w-4" />
                {t('Cómo llegar', 'Com arribar-hi')}
              </a>
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-underline inline-flex min-h-11 items-center text-[13px] text-cream-200 hover:text-gold-300"
              >
                {t('Abrir en Google Maps', 'Obrir a Google Maps')}
              </a>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-cream-200">
              {t(
                'Al cargarlo, Google puede usar cookies. Si no quieres, abre el mapa en una pestaña nueva.',
                'En carregar-lo, Google pot fer servir galetes. Si no vols, obre el mapa en una pestanya nova.',
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export function MapsLink({ children, className = '' }) {
  return (
    <a href={mapsHref} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  )
}
