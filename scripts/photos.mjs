/**
 * Prepara las fotos para la web.
 *
 *   npm run photos              solo las nuevas o cambiadas
 *   npm run photos -- --todas   todas otra vez
 *
 * Lee los originales de `public/photos/`, hace sus variantes en avif, webp y
 * jpg dentro de `public/photos/gen/` y las apunta en `src/data/photo-manifest.json`,
 * que es lo que usa <Photo>. Cada foto lleva también una miniatura de 16 px que
 * se ve desenfocada mientras llega la buena.
 *
 * Para saber si una foto ha cambiado guarda la huella (sha1) del original. No
 * descarga nada: las fotos del panel (`cms-*`) las baja antes scripts/cms.mjs.
 */

import { createHash } from 'node:crypto'
import { access, mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = process.cwd()
const PHOTOS_DIR = path.join(ROOT, 'public', 'photos')
const OUT_DIR = path.join(PHOTOS_DIR, 'gen')
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'photo-manifest.json')
const SPECS_PATH = path.join(ROOT, 'src', 'data', 'photo-specs.json')

const WIDTHS = [640, 960, 1440, 1920]
const EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif'])
const FORMATOS = {
  avif: (imagen) => imagen.avif({ quality: 55, effort: 4 }),
  webp: (imagen) => imagen.webp({ quality: 74 }),
  jpg: (imagen) => imagen.jpeg({ quality: 80, mozjpeg: true }),
}

const TODAS = process.argv.includes('--todas')

const existe = (ruta) =>
  access(ruta).then(
    () => true,
    () => false,
  )

/** La foto a 16 px (unos 100 bytes): viaja dentro de la página, no se descarga aparte. */
async function miniatura(input) {
  const mini = await sharp(input)
    .rotate()
    .resize({ width: 16 })
    .blur(0.8) // sin esto, al agrandarla se ve cuadriculada
    .webp({ quality: 50, effort: 6, smartSubsample: true })
    .toBuffer()
  return mini.toString('base64')
}

/** ¿Siguen en su sitio todas las variantes que apunta el manifiesto? */
async function variantesEnSuSitio(entrada) {
  const srcs = Object.values(entrada.formats)
    .flat()
    .map((variante) => variante.src)
  const hay = await Promise.all(srcs.map((src) => existe(path.join(ROOT, 'public', src))))
  return hay.every(Boolean)
}

/** Los anchos que salen de un original. Nunca se amplía: el mayor es el suyo propio. */
function anchos(original) {
  const nativo = Math.min(original, WIDTHS.at(-1))
  return [...new Set([...WIDTHS.filter((width) => width <= original), nativo])]
}

/** Hace las variantes de una foto y devuelve lo que se apunta de ellas. */
async function variantes(input, base) {
  const { width: original } = await sharp(input).metadata()
  const formats = { avif: [], webp: [], jpg: [] }
  for (const width of anchos(original)) {
    for (const [formato, comprimir] of Object.entries(FORMATOS)) {
      const imagen = sharp(input).rotate().resize({ width, withoutEnlargement: true })
      const { data, info } = await comprimir(imagen).toBuffer({ resolveWithObject: true })
      const archivo = `${base}-${width}.${formato}`
      await writeFile(path.join(OUT_DIR, archivo), data)
      formats[formato].push({ width: info.width, height: info.height, src: `/photos/gen/${archivo}` })
    }
  }
  return formats
}

await mkdir(OUT_DIR, { recursive: true })

const specs = Object.values(JSON.parse(await readFile(SPECS_PATH, 'utf8')))
const encuadre = new Map(specs.map((spec) => [spec.file, spec.position]))
const previo = JSON.parse(await readFile(MANIFEST_PATH, 'utf8').catch(() => '{}'))

const manifest = {}
let procesadas = 0

for (const entry of (await readdir(PHOTOS_DIR)).sort()) {
  const ext = path.extname(entry)
  if (!EXTENSIONS.has(ext.toLowerCase())) continue

  const base = path.basename(entry, ext)
  const input = path.join(PHOTOS_DIR, entry)
  const hash = createHash('sha1')
    .update(await readFile(input))
    .digest('hex')
  const position = encuadre.get(base) || 'center'

  const anterior = previo[base]
  if (!TODAS && anterior?.hash === hash && (await variantesEnSuSitio(anterior))) {
    manifest[base] = { ...anterior, position }
    continue
  }

  const formats = await variantes(input, base)
  const { width, height } = formats.webp.at(-1)
  manifest[base] = { width, height, position, formats, hash, mini: await miniatura(input) }
  procesadas++
  console.log(`✓ ${entry} → ${formats.webp.length * 3} variantes`)
}

// Las variantes de fotos del panel que ya no están se borran.
for (const archivo of await readdir(OUT_DIR)) {
  const base = /^(cms-.+)-\d+\.(avif|webp|jpg)$/.exec(archivo)?.[1]
  if (base && !manifest[base]) await unlink(path.join(OUT_DIR, archivo))
}

await writeFile(
  MANIFEST_PATH,
  `${JSON.stringify({ _comment: 'Generado por npm run photos. No editar a mano.', ...manifest }, null, 2)}\n`,
)

const total = Object.keys(manifest).length
console.log(`Fotos: ${total} (${procesadas} procesadas, ${total - procesadas} sin cambios).`)

const sinFoto = specs.filter((spec) => !manifest[spec.file]).map((spec) => spec.file)
if (sinFoto.length) console.warn(`Faltan en public/photos: ${sinFoto.join(', ')}.`)
