/**
 * Hace todas las versiones del logotipo a partir de `scripts/logo.png`.
 *
 *   npm run brand
 *
 * - `public/brand/`: a 160 y 320 px, en webp y en png de respaldo.
 * - `public/favicon.png`, `favicon.ico` y `apple-touch-icon.png`.
 * - `public/icon-192.png` e `icon-512.png`, para el manifiesto.
 */

import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const LOGO = fileURLToPath(new URL('./logo.png', import.meta.url))
const PUBLIC = path.join(process.cwd(), 'public')

const TRANSPARENTE = { r: 0, g: 0, b: 0, alpha: 0 }
const OSCURO = { r: 7, g: 7, b: 6, alpha: 1 }

async function guardar(archivo, datos) {
  await writeFile(path.join(PUBLIC, archivo), datos)
  console.log(`✓ public/${archivo} (${Math.round(datos.length / 1024)} KB)`)
}

const logoA = (width) => sharp(LOGO).resize({ width, withoutEnlargement: true })

/** El logotipo centrado en un cuadrado. `ratio` es lo que ocupa a lo ancho. */
async function icono(size, ratio, background) {
  const { data, info } = await logoA(Math.round(size * ratio))
    .png()
    .toBuffer({ resolveWithObject: true })
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: data, left: Math.round((size - info.width) / 2), top: Math.round((size - info.height) / 2) }])
    .png({ compressionLevel: 9 })
    .toBuffer()
}

/** Un .ico con varios PNG dentro: cabecera, una ficha de 16 bytes por imagen y las imágenes. */
function ico(imagenes) {
  const cabecera = Buffer.alloc(6)
  cabecera.writeUInt16LE(1, 2) // tipo: icono
  cabecera.writeUInt16LE(imagenes.length, 4)

  const fichas = Buffer.alloc(imagenes.length * 16)
  let offset = cabecera.length + fichas.length
  imagenes.forEach(({ size, datos }, i) => {
    const ficha = fichas.subarray(i * 16, (i + 1) * 16)
    ficha.writeUInt8(size, 0)
    ficha.writeUInt8(size, 1)
    ficha.writeUInt16LE(1, 4) // planos
    ficha.writeUInt16LE(32, 6) // bits por píxel
    ficha.writeUInt32LE(datos.length, 8)
    ficha.writeUInt32LE(offset, 12)
    offset += datos.length
  })
  return Buffer.concat([cabecera, fichas, ...imagenes.map(({ datos }) => datos)])
}

await mkdir(path.join(PUBLIC, 'brand'), { recursive: true })

for (const width of [160, 320]) {
  await guardar(`brand/ambar-logo-${width}.png`, await logoA(width).png({ compressionLevel: 9 }).toBuffer())
  await guardar(`brand/ambar-logo-${width}.webp`, await logoA(width).webp({ quality: 84, alphaQuality: 90 }).toBuffer())
}

// El favicon es transparente para que se vea bien en pestañas claras y oscuras.
await guardar('favicon.png', await icono(192, 0.9, TRANSPARENTE))
await guardar(
  'favicon.ico',
  ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, datos: await icono(size, 0.92, TRANSPARENTE) })))),
)

// Los del móvil, sobre fondo oscuro y con margen: cada sistema recorta el icono a su manera.
await guardar('apple-touch-icon.png', await icono(180, 0.8, OSCURO))
for (const size of [192, 512]) await guardar(`icon-${size}.png`, await icono(size, 0.72, OSCURO))
