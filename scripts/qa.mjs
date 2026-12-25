/**
 * Revisa la web ya montada con un navegador de verdad.
 *
 *   npm run build
 *   npm run preview     (en otra terminal)
 *   npm run qa
 *
 * Abre todas las páginas, en los tres idiomas y a tres anchos, y comprueba que
 * responden lo que toca, que tienen un solo h1, que nada se sale por los lados
 * y que no hay fotos rotas, errores, enlaces a páginas que no existen ni
 * peticiones a otros sitios. Después usa el buscador, las preguntas, el mapa y
 * la reserva. Deja una captura de cada página en docs/qa/.
 */

import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'

const BASE = process.env.QA_BASE || 'http://localhost:4173'
const OUT = path.join(process.cwd(), 'docs', 'qa')

const ANCHOS = [375, 768, 1440]
const A_LA_VEZ = 6

const NO_EXISTE = '/esta-pagina-no-existe'
const RUTAS = [
  ...['/', '/ca', '/ar'].flatMap((inicio) => {
    const idioma = inicio === '/' ? '' : inicio
    return [inicio, `${idioma}/carta`, `${idioma}/el-local`, `${idioma}/resenas`]
  }),
  '/aviso-legal',
  '/politica-de-cookies',
  NO_EXISTE,
]

const problemas = []
const navegador = await chromium.launch()
await mkdir(OUT, { recursive: true })

/** Abre una página nueva y va apuntando sus errores y lo que pide a otros sitios. */
async function abrir(ruta, ancho) {
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: ancho < 768 ? 812 : 900 } })
  const pagina = await contexto.newPage()
  const apuntar = (problema) => problemas.push(`${ruta} a ${ancho} px: ${problema}`)

  pagina.on('pageerror', (error) => apuntar(`error → ${error.message}`))
  pagina.on('console', (mensaje) => {
    // El navegador apunta como error el propio 404 de la página que no existe.
    if (mensaje.type() === 'error' && ruta !== NO_EXISTE) apuntar(`consola → ${mensaje.text()}`)
  })
  pagina.on('request', (peticion) => {
    const url = new URL(peticion.url())
    if (url.protocol.startsWith('http') && url.origin !== BASE) apuntar(`pide algo a ${url.origin} al cargar`)
  })

  const respuesta = await pagina.goto(BASE + ruta, { waitUntil: 'load' })
  return { pagina, apuntar, estado: respuesta.status(), cerrar: () => contexto.close() }
}

async function revisar(ruta, ancho) {
  const { pagina, apuntar, estado, cerrar } = await abrir(ruta, ancho)

  const esperado = ruta === NO_EXISTE ? 404 : 200
  if (estado !== esperado) apuntar(`responde ${estado} en vez de ${esperado}`)

  const visto = await pagina.evaluate(async () => {
    // Las fotos se piden al acercarse a ellas: aquí se piden todas ya.
    const fotos = [...document.images]
    fotos.forEach((foto) => (foto.loading = 'eager'))
    const cargadas = await Promise.all(
      fotos.map((foto) =>
        foto.decode().then(
          () => true,
          () => false,
        ),
      ),
    )
    return {
      titulo: document.title,
      h1: document.querySelectorAll('h1').length,
      sobra: document.documentElement.scrollWidth - window.innerWidth,
      rotas: fotos.filter((_, i) => !cargadas[i]).map((foto) => foto.currentSrc || foto.src),
      enlaces: [...document.querySelectorAll('a[href^="/"]')].map((a) => new URL(a.href).pathname),
    }
  })

  if (!visto.titulo) apuntar('no tiene título')
  if (visto.h1 !== 1) apuntar(`tiene ${visto.h1} h1`)
  if (visto.sobra > 1) apuntar(`se sale ${visto.sobra} px por los lados`)
  if (visto.rotas.length) apuntar(`fotos rotas → ${visto.rotas.join(', ')}`)
  const perdidos = [...new Set(visto.enlaces)].filter((enlace) => !RUTAS.includes(enlace))
  if (perdidos.length && ruta !== NO_EXISTE) apuntar(`enlaces a páginas que no existen → ${perdidos.join(', ')}`)

  const nombre = ruta === '/' ? 'inicio' : ruta.slice(1).replaceAll('/', '-')
  await pagina.screenshot({ path: path.join(OUT, `${nombre}-${ancho}.jpg`), fullPage: true, quality: 78 })
  await cerrar()
}

/** Lo que hace un cliente: buscar un plato, leer una pregunta, cargar el mapa y reservar. */
async function usar() {
  const carta = await abrir('/carta', 1280)
  await carta.pagina.getByLabel('Buscar un plato en la carta').fill('tajin')
  const platos = await carta.pagina.locator('main h3').allTextContents()
  if (!platos.length || platos.some((plato) => !plato.includes('Tajín'))) {
    carta.apuntar(`«tajin», sin acento, encuentra: ${platos.join(', ') || 'nada'}`)
  }
  await carta.cerrar()

  const local = await abrir('/el-local', 1280)
  const pregunta = local.pagina.getByRole('button', { name: /hace falta reservar/i })
  await pregunta.click()
  if ((await pregunta.getAttribute('aria-expanded')) !== 'true') local.apuntar('las preguntas no se abren')
  const datos = await local.pagina.locator('script[type="application/ld+json"]').allTextContents()
  if (!datos.some((texto) => JSON.parse(texto)['@type'] === 'FAQPage'))
    local.apuntar('faltan los datos de las preguntas')
  if (await local.pagina.locator('iframe').count()) local.apuntar('el mapa se carga sin pedirlo')
  await local.pagina.route(/google\.com/, (peticion) => peticion.abort())
  local.pagina.removeAllListeners('request').removeAllListeners('console')
  await local.pagina.getByRole('button', { name: 'Cargar mapa' }).click()
  if ((await local.pagina.locator('iframe').count()) !== 1) local.apuntar('el mapa no se carga al pedirlo')
  await local.cerrar()

  const inicio = await abrir('/', 1280)
  await inicio.pagina.evaluate(() => {
    window.open = (direccion) => (window.abierto = direccion)
  })
  await inicio.pagina.locator('select[name=dia] option:nth-child(3)').waitFor({ state: 'attached' })
  await inicio.pagina.locator('select[name=dia]').selectOption({ index: 2 })
  await inicio.pagina.locator('select[name=personas]').selectOption('4')
  await inicio.pagina.getByRole('button', { name: 'Reservar por WhatsApp' }).click()
  const abierto = new URL(await inicio.pagina.evaluate(() => window.abierto ?? 'about:blank'))
  if (abierto.host !== 'wa.me' || !abierto.searchParams.get('text')?.includes('para 4 personas')) {
    inicio.apuntar(`la reserva abre ${decodeURIComponent(abierto.href)}`)
  }
  await inicio.cerrar()
}

const pendientes = RUTAS.flatMap((ruta) => ANCHOS.map((ancho) => [ruta, ancho]))
const total = pendientes.length
const fallo = (que) => (error) => problemas.push(`${que}: ${error.message}`)

async function trabajar() {
  for (let tarea; (tarea = pendientes.shift());) await revisar(...tarea).catch(fallo(tarea.join(' a ')))
}

await Promise.all([...Array.from({ length: A_LA_VEZ }, trabajar), usar().catch(fallo('Al usarla'))])
await navegador.close()

console.log(`${total} páginas revisadas. Capturas en docs/qa/.`)
if (problemas.length) {
  console.log(`\n${problemas.length} problemas:\n${problemas.map((problema) => `  · ${problema}`).join('\n')}`)
  process.exitCode = 1
} else {
  console.log('Todo bien.')
}
