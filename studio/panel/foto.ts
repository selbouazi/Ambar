import type { Foto } from './tipos'

const LADO_MAXIMO = 2000

/**
 * Encoge la foto del móvil antes de subirla (de 5–10 MB a menos de 1 MB) y la
 * pasa a JPG, también las HEIC del iPhone. Devuelve null si no es una foto.
 */
export async function prepararFoto(archivo: File): Promise<Blob | null> {
  try {
    const mapa = await createImageBitmap(archivo, { imageOrientation: 'from-image' })
    const escala = Math.min(1, LADO_MAXIMO / Math.max(mapa.width, mapa.height))
    if (escala === 1 && archivo.type === 'image/jpeg' && archivo.size < 1_500_000) return archivo
    const lienzo = document.createElement('canvas')
    lienzo.width = Math.round(mapa.width * escala)
    lienzo.height = Math.round(mapa.height * escala)
    const pincel = lienzo.getContext('2d')
    if (!pincel) return archivo
    // Un PNG con fondo transparente saldría negro en JPG.
    pincel.fillStyle = '#fff'
    pincel.fillRect(0, 0, lienzo.width, lienzo.height)
    pincel.drawImage(mapa, 0, 0, lienzo.width, lienzo.height)
    mapa.close()
    return (await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, 'image/jpeg', 0.88))) ?? archivo
  } catch {
    // Las fotos que este navegador no sabe abrir (las HEIC, en Android) se suben tal cual: Sanity sí sabe.
    return archivo.type.startsWith('image/') || /\.hei[cf]$/i.test(archivo.name) ? archivo : null
  }
}

const recorte = (foto: Foto) => foto.crop ?? { top: 0, bottom: 0, left: 0, right: 0 }

/** image-<huella>-<ancho>x<alto>-<tipo> → dirección de la foto en Sanity, con su recorte. */
export function direccionFoto(proyecto: string, datos: string, foto: Foto, ancho: number): string | null {
  const m = /^image-([a-f0-9]+)-(\d+)x(\d+)-(\w+)$/.exec(foto.asset?._ref ?? '')
  if (!m) return null
  const [, id, w, h, tipo] = m
  const c = recorte(foto)
  const rect = [c.top, c.bottom, c.left, c.right].some((v) => v > 0.001)
    ? `&rect=${[c.left * Number(w), c.top * Number(h), (1 - c.left - c.right) * Number(w), (1 - c.top - c.bottom) * Number(h)].map(Math.round).join(',')}`
    : ''
  return `https://cdn.sanity.io/images/${proyecto}/${datos}/${id}-${w}x${h}.${tipo}?w=${ancho}&fit=max&auto=format&q=75${rect}`
}

/** Centro de la foto en %, igual que lo calcula la web (scripts/cms.mjs, `encuadre`). */
export function centroDe(foto: Foto | undefined): { x: number; y: number } {
  if (!foto?.hotspot) return { x: 50, y: 50 }
  const c = recorte(foto)
  const por = (v: number, antes: number, despues: number) =>
    Math.min(100, Math.max(0, ((v - antes) / (1 - antes - despues || 1)) * 100))
  return { x: por(foto.hotspot.x, c.left, c.right), y: por(foto.hotspot.y, c.top, c.bottom) }
}

/** Guarda un centro nuevo (en %) como el punto de interés de Sanity. */
export function conCentro(foto: Foto, x: number, y: number): Foto {
  const c = recorte(foto)
  const a = (v: number, antes: number, despues: number) =>
    Math.round((antes + (v / 100) * (1 - antes - despues)) * 1000) / 1000
  return {
    ...foto,
    hotspot: {
      _type: 'sanity.imageHotspot',
      x: a(x, c.left, c.right),
      y: a(y, c.top, c.bottom),
      width: 0.3,
      height: 0.3,
    },
  }
}
