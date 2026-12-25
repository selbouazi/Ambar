/**
 * Las fotos de la web. Los originales están en `public/photos/`; `npm run
 * photos` hace las variantes en avif, webp y jpg (`public/photos/gen/`) y las
 * apunta en photo-manifest.json. El componente <Photo> sirve la que toca.
 */
import manifest from './photo-manifest.json'
import specData from './photo-specs.json'

/** Ficha de una foto: de qué archivo sale y cómo se enseña. */
export interface PhotoSpec {
  /** Nombre del original, sin extensión. */
  file: string
  alt: string
  altCa?: string
  altAr?: string
  ratio: '16/9' | '4/5' | '4/3' | '3/2' | '1/1'
  /** Encuadre, en CSS: «center 55%». */
  position?: string
  sizes?: string
}

export interface PhotoVariant {
  width: number
  height: number
  src: string
}

export interface PhotoAsset {
  width: number
  height: number
  position?: string
  formats: Record<'avif' | 'webp' | 'jpg', PhotoVariant[]>
  /** Huella del original. */
  hash: string
  /** La foto a 16 px, en webp y base64: se ve desenfocada mientras llega la buena. */
  mini: string
}

export const photoSpecs = specData as Record<string, PhotoSpec>

const { _comment, ...assets } = manifest as unknown as Record<string, PhotoAsset>

/**
 * Cada variante lleva en su dirección la huella del original («?v=…»): el
 * navegador enseña lo que tiene guardado (`public/_headers`), y así una foto
 * cambiada con el mismo nombre sale nueva desde la primera visita.
 */
function conHuella(asset: PhotoAsset): PhotoAsset {
  const v = asset.hash.slice(0, 8)
  const marcar = (variantes: PhotoVariant[]) => variantes.map((foto) => ({ ...foto, src: `${foto.src}?v=${v}` }))
  const { avif, webp, jpg } = asset.formats
  return { ...asset, formats: { avif: marcar(avif), webp: marcar(webp), jpg: marcar(jpg) } }
}

/** La foto lista para pintar, o undefined si no está. */
export function getPhoto(key: string): PhotoAsset | undefined {
  const asset = assets[photoSpecs[key]?.file]
  return asset && conHuella(asset)
}

export const hasPhoto = (key: string): boolean => Boolean(getPhoto(key))
