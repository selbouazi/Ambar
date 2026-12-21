import { useEffect, useRef, useState } from 'react'
import Icon from './Icons'
import Photo from './Photo'
import { galleryPhotos, photoSpecs } from '../data/photos'
import { altFor, useLang, useT } from '../i18n'

const ORDER = ['galeria04', 'galeria03', 'galeria05', 'galeria06', 'galeria01', 'galeria02']

/**
 * Galería de fotos reales del restaurante. La primera ocupa el doble para dar
 * un punto de entrada. Al pulsar una foto se abre en un <dialog> nativo: el
 * navegador se encarga del foco, de Esc, del gesto de atrás y de devolver el
 * foco a la foto pulsada.
 */
export default function Gallery({ className = '' }) {
  const t = useT()
  const lang = useLang()
  const altDe = (key) => altFor(photoSpecs[key], lang)
  // En árabe se avanza hacia la izquierda: flechas y gesto van al revés.
  const avance = lang === 'ar' ? -1 : 1
  const found = galleryPhotos()
  const photos = [...found].sort((a, b) => {
    const ai = ORDER.indexOf(a)
    const bi = ORDER.indexOf(b)
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
  })
  const [index, setIndex] = useState(0)
  // La foto grande solo se pinta con la ventana abierta: así no se descarga
  // al entrar en la página y, al abrir, se pide al momento.
  const [abierta, setAbierta] = useState(false)
  const dialogRef = useRef(null)
  const touchStart = useRef(null)

  const open = (i) => {
    setIndex(i)
    setAbierta(true)
    dialogRef.current?.showModal()
  }
  const step = (delta) => setIndex((i) => (i + delta + photos.length) % photos.length)

  // Cierre con clic fuera donde el navegador no tiene `closedby`.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return
    const fuera = (e) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    let pulsadoFuera = false
    const down = (e) => (pulsadoFuera = fuera(e))
    const up = (e) => pulsadoFuera && fuera(e) && dialog.close()
    dialog.addEventListener('pointerdown', down)
    dialog.addEventListener('pointerup', up)
    return () => {
      dialog.removeEventListener('pointerdown', down)
      dialog.removeEventListener('pointerup', up)
    }
  }, [])

  if (photos.length < 4) return null

  const current = photos[index]

  return (
    <div className={className}>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        {photos.map((key, i) => (
          <li
            key={key}
            className={
              i === 0
                ? 'col-span-2 md:row-span-2'
                : i === photos.length - 1 && photos.length % 2 === 0
                  ? 'col-span-2 md:col-span-1'
                  : ''
            }
          >
            <button
              type="button"
              onClick={() => open(i)}
              className="group relative block w-full overflow-hidden text-start"
              aria-label={`${t('Ampliar foto', 'Ampliar la foto')}: ${altDe(key)}`}
            >
              <Photo
                photoKey={key}
                ratio="4/3"
                className="transition-transform duration-200 ease-out group-hover:scale-[1.015]"
                sizes={i === 0 ? '(min-width: 768px) 40vw, 100vw' : '(min-width: 768px) 20vw, 50vw'}
              />
              <span className="pointer-events-none absolute bottom-3 end-3 grid h-8 w-8 place-items-center rounded-full bg-night-950/80 text-gold-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                <Icon name="plus" className="h-4 w-4" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-label={t('Galería de fotos del restaurante', 'Galeria de fotos del restaurant')}
        data-lenis-prevent=""
        onClose={() => setAbierta(false)}
        className="galeria-dialog m-0 h-full max-h-none w-full max-w-none bg-night-950/97 p-0 text-cream-50"
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') step(avance)
          if (event.key === 'ArrowLeft') step(-avance)
        }}
        onTouchStart={(event) => {
          touchStart.current = event.touches[0]?.clientX ?? null
        }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return
          const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStart.current
          if (Math.abs(delta) > 48) step(delta < 0 ? avance : -avance)
          touchStart.current = null
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 py-4 text-cream-100 sm:px-8">
            <p className="tnum text-sm text-cream-200">
              {index + 1} {t('de', 'de')} {photos.length}
            </p>
            <form method="dialog">
              <button
                type="submit"
                autoFocus
                className="grid h-11 w-11 place-items-center border border-cream-100/30 hover:border-gold-400"
                aria-label={t('Cerrar galería', 'Tancar la galeria')}
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
            </form>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center gap-4 px-4 pb-6 sm:px-8">
            <button
              type="button"
              onClick={() => step(-1)}
              className="grid h-12 w-12 shrink-0 place-items-center border border-cream-100/30 text-cream-100 hover:border-gold-400 max-sm:hidden"
              aria-label={t('Foto anterior', 'Foto anterior')}
            >
              <Icon name="arrow" className="h-5 w-5 rotate-180" />
            </button>

            <figure className="max-h-full min-w-0 flex-1">
              {abierta && (
                <Photo
                  key={current}
                  photoKey={current}
                  ratio="4/3"
                  className="mx-auto max-h-[75vh] max-w-5xl"
                  sizes="90vw"
                  eager
                />
              )}
              <figcaption className="mx-auto mt-4 max-w-3xl text-center text-sm text-cream-200">
                {altDe(current)}
              </figcaption>
            </figure>

            <button
              type="button"
              onClick={() => step(1)}
              className="grid h-12 w-12 shrink-0 place-items-center border border-cream-100/30 text-cream-100 hover:border-gold-400 max-sm:hidden"
              aria-label={t('Foto siguiente', 'Foto següent')}
            >
              <Icon name="arrow" className="h-5 w-5" />
            </button>
          </div>
        </div>
      </dialog>
    </div>
  )
}
