import { getPhoto, photoSpecs } from '../data/photos'
import { altFor, useLang } from '../i18n'

const RATIOS = {
  '16/9': 'aspect-[16/9]',
  '4/5': 'aspect-[4/5]',
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '1/1': 'aspect-square',
}

const srcSet = (variantes) => variantes.map((v) => `${v.src} ${v.width}w`).join(', ')

/**
 * Una foto en avif, webp y jpg, con el tamaño que pide cada pantalla y el hueco
 * reservado para que nada salte al cargar. Mientras llega se ve ella misma,
 * desenfocada: es una miniatura de 16 px que va dentro de la página, sin una
 * segunda descarga que compita con la buena.
 *
 * - `ratio`: proporción de la caja, o `h-full` para llenar la de fuera.
 * - `eager`: se pide ya, sin esperar a que se acerque a la pantalla.
 * - `segundoPlano`: foto de fondo que no debe quitarle sitio en la descarga a la principal.
 */
export default function Photo({
  photoKey,
  alt,
  ratio,
  sizes,
  className = '',
  imgClassName = '',
  eager = false,
  segundoPlano = false,
  fondo = 'bg-cream-100',
}) {
  const lang = useLang()
  const spec = photoSpecs[photoKey]
  const asset = getPhoto(photoKey)
  if (!asset) return null

  const { avif, webp, jpg } = asset.formats
  const aspecto = ratio === 'h-full' ? '' : RATIOS[ratio ?? spec.ratio]
  const tamanos = sizes ?? spec.sizes ?? '100vw'
  const encuadre = asset.position ?? 'center'
  const miniatura = asset.mini && {
    backgroundImage: `url(data:image/webp;base64,${asset.mini})`,
    backgroundPosition: encuadre,
  }

  return (
    <div className={`relative overflow-hidden ${fondo} ${aspecto} ${className}`}>
      <picture>
        <source type="image/avif" srcSet={srcSet(avif)} sizes={tamanos} />
        <source type="image/webp" srcSet={srcSet(webp)} sizes={tamanos} />
        <img
          src={jpg.at(-1).src}
          srcSet={srcSet(jpg)}
          sizes={tamanos}
          width={asset.width}
          height={asset.height}
          alt={alt ?? altFor(spec, lang) ?? ''}
          loading={eager ? 'eager' : 'lazy'}
          fetchpriority={segundoPlano ? 'low' : eager ? 'high' : 'auto'}
          decoding="async"
          className={`absolute inset-0 h-full w-full bg-cover object-cover ${imgClassName}`}
          style={{ objectPosition: encuadre, ...miniatura }}
        />
      </picture>
    </div>
  )
}
