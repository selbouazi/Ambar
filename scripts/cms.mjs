/**
 * Trae del panel (Sanity) el horario, los festivos y la carta antes de
 * compilar, y los deja donde la web los lee:
 *
 *   src/data/local.json       horario, días especiales y redes sociales
 *   src/data/menu.json        carta
 *   public/photos/cms-*.jpg   fotos nuevas subidas al panel (y su ficha en photo-specs.json)
 *
 *   public/publicado.json     de cuándo es lo último que lleva la web: el panel lo
 *                             mira para decir «ya está en la web»
 *
 * Las fotos que ya tenía la web no se bajan: se reconocen por su huella (sha1).
 * Después pasa scripts/photos.mjs, que solo procesa las nuevas.
 *
 * Si el panel no está configurado (studio/proyecto.json sin projectId) o no
 * responde, no toca nada y la web se compila con lo que ya hay en src/data/:
 * nunca hace fallar la compilación.
 *
 *   npm run cms
 */
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { REDES, leerUsuario } from '../src/lib/redes.js'

const ROOT = process.cwd()
const ruta = (...partes) => path.join(ROOT, ...partes)
const API = 'v2025-02-19'

/** Solo lo publicado: los borradores del panel no salen en la web. */
export const CONSULTA = `{
  "actualizado": *[_type in ["local", "categoria"]] | order(_updatedAt desc)[0]._updatedAt,
  "local": *[_id == "local"][0]{
    horario,
    redes,
    diasEspeciales[]{ desde, hasta, cerrado, abre, cierra, motivo, motivoCa, motivoAr }
  },
  "categorias": *[_type == "categoria"] | order(orden asc) {
    nombre, "id": identificador.current, intro, nota, extraMenu,
    nombreCa, nombreAr, introCa, introAr, notaCa, notaAr, extraMenuCa, extraMenuAr,
    platos[]{
      nombre, precio, variantes[]{ etiqueta, precio }, consultar, descripcion,
      fotoPorConfirmar, etiquetas, alergenos, oculto,
      nombreCa, nombreAr, descripcionCa, descripcionAr,
      foto{ hotspot{ x, y }, crop{ top, bottom, left, right },
        "asset": asset->{ url, sha1hash, "ancho": metadata.dimensions.width, "alto": metadata.dimensions.height } }
    }
  }
}`

const DIAS = {
  lunes: 'monday',
  martes: 'tuesday',
  miercoles: 'wednesday',
  jueves: 'thursday',
  viernes: 'friday',
  sabado: 'saturday',
  domingo: 'sunday',
}
const ETIQUETAS = new Set(['solo-viernes', 'menu-2', 'por-persona'])
const ALERGENOS = new Set([
  'gluten', 'crustaceos', 'huevo', 'pescado', 'cacahuetes', 'soja', 'lacteos',
  'frutos-cascara', 'apio', 'mostaza', 'sesamo', 'sulfitos', 'altramuces', 'moluscos',
])

/** Texto sin espacios de más, o nada. */
const texto = (valor) => (typeof valor === 'string' && valor.trim() ? valor.trim() : undefined)

/** Pone `clave: valor` solo si hay algo que poner: así el JSON queda como escrito a mano. */
function poner(objeto, clave, valor) {
  if (valor === undefined || valor === null || valor === false) return
  if (Array.isArray(valor) && valor.length === 0) return
  objeto[clave] = valor
}

const sumarDias = (ymd, n) => {
  const [a, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10)
}

/** Horario y festivos del panel, como los lee la web. null si el panel aún no tiene horario. */
export function aLocal(local, hoy) {
  if (!local?.horario) return null
  const hours = {}
  for (const [es, en] of Object.entries(DIAS)) {
    const dia = local.horario[es]
    const abre = texto(dia?.abre)
    const cierra = texto(dia?.cierra)
    hours[en] = dia?.cerrado || !abre || !cierra ? { closed: true } : { closed: false, opens: abre, closes: cierra }
  }
  const haceUnaSemana = sumarDias(hoy, -7)
  const specialDays = (local.diasEspeciales ?? [])
    .filter((d) => texto(d?.desde))
    .map((d) => {
      const abre = texto(d.abre)
      const cierra = texto(d.cierra)
      // Un festivo se crea cerrado; sin horas, también se da por cerrado.
      const closed = d.cerrado !== false || !abre || !cierra
      const dia = { from: d.desde, to: d.hasta && d.hasta >= d.desde ? d.hasta : d.desde, closed }
      if (!closed) Object.assign(dia, { opens: abre, closes: cierra })
      const reason = {}
      poner(reason, 'es', texto(d.motivo))
      poner(reason, 'ca', texto(d.motivoCa))
      poner(reason, 'ar', texto(d.motivoAr))
      if (Object.keys(reason).length) dia.reason = reason
      return dia
    })
    // Los que acabaron hace más de una semana ya no hacen falta.
    .filter((d) => d.to >= haceUnaSemana)
    .sort((a, b) => a.from.localeCompare(b.from))
  return { hours, specialDays }
}

/** Usuarios de las redes. null si en el panel aún no se han tocado: se dejan las que ya tiene la web. */
export function aRedes(redes) {
  if (!redes) return null
  const limpias = {}
  for (const { id, nombre } of REDES) {
    const { usuario, error } = leerUsuario(id, redes[id])
    if (error) console.warn(`· Panel: ${nombre} no sale en la web. ${error}`)
    else poner(limpias, id, usuario || undefined)
  }
  return limpias
}

function aPlato(p, fotoDe) {
  const item = { name: texto(p.nombre) }
  poner(item, 'description', texto(p.descripcion))
  if (typeof p.precio === 'number' && !p.consultar) item.price = p.precio
  const variantes = (p.variantes ?? []).filter((v) => texto(v?.etiqueta) && typeof v?.precio === 'number')
  if (variantes.length) item.variants = variantes.map((v) => ({ label: texto(v.etiqueta), price: v.precio }))
  if (p.consultar) item.pricePending = true
  const etiquetas = [...(p.consultar ? ['a-consultar'] : []), ...(p.etiquetas ?? []).filter((e) => ETIQUETAS.has(e))]
  poner(item, 'tags', [...new Set(etiquetas)])
  const foto = fotoDe(p.foto, p)
  if (foto) {
    item.photo = foto
    poner(item, 'photoPending', Boolean(p.fotoPorConfirmar))
  }
  poner(item, 'allergens', [...new Set((p.alergenos ?? []).filter((a) => ALERGENOS.has(a)))])
  poner(item, 'hidden', Boolean(p.oculto))
  poner(item, 'nameCa', texto(p.nombreCa))
  poner(item, 'nameAr', texto(p.nombreAr))
  poner(item, 'descriptionCa', texto(p.descripcionCa))
  poner(item, 'descriptionAr', texto(p.descripcionAr))
  return item
}

/** Carta del panel, con la forma de src/data/menu.json. */
export function aCarta(categorias, fotoDe) {
  const vistas = new Set()
  return categorias
    .filter((c) => texto(c?.id) && texto(c?.nombre))
    .map((c) => {
      // Dos secciones con el mismo identificador romperían los enlaces /carta#…
      let id = texto(c.id)
      for (let n = 2; vistas.has(id); n++) id = `${texto(c.id)}-${n}`
      vistas.add(id)
      const categoria = { id, name: texto(c.nombre) }
      poner(categoria, 'intro', texto(c.intro))
      poner(categoria, 'note', texto(c.nota))
      poner(categoria, 'menuExtra', texto(c.extraMenu))
      for (const [campo, clave] of [
        ['nombreCa', 'nameCa'], ['nombreAr', 'nameAr'],
        ['introCa', 'introCa'], ['introAr', 'introAr'],
        ['notaCa', 'noteCa'], ['notaAr', 'noteAr'],
        ['extraMenuCa', 'menuExtraCa'], ['extraMenuAr', 'menuExtraAr'],
      ]) {
        poner(categoria, clave, texto(c[campo]))
      }
      categoria.items = (c.platos ?? []).filter((p) => texto(p?.nombre)).map((p) => aPlato(p, fotoDe))
      return categoria
    })
}

const huella = (valor) => createHash('sha1').update(valor).digest('hex')

/** Centro marcado en el panel (0–1) → encuadre CSS de la foto. */
function encuadre(hotspot, recorte) {
  if (typeof hotspot?.x !== 'number' || typeof hotspot?.y !== 'number') return null
  const r = recorte ?? { left: 0, right: 0, top: 0, bottom: 0 }
  const x = (hotspot.x - r.left) / (1 - r.left - r.right || 1)
  const y = (hotspot.y - r.top) / (1 - r.top - r.bottom || 1)
  const por = (v) => Math.round(Math.min(1, Math.max(0, v)) * 100)
  return por(x) === 50 && por(y) === 50 ? 'center' : `${por(x)}% ${por(y)}%`
}

/**
 * Lo que trae el panel → menu.json, local.json y fichas de fotos, sin tocar
 * ningún archivo. `nuevas`: fotos que hay que bajar (clave → dirección).
 */
export function procesar(datos, { specs, manifest, hoy }) {
  const fichas = structuredClone(specs)
  const claveDeArchivo = new Map(Object.entries(fichas).map(([clave, spec]) => [spec.file, clave]))
  const porHuella = new Map()
  for (const [archivo, entrada] of Object.entries(manifest)) {
    const clave = claveDeArchivo.get(archivo)
    if (clave && entrada?.hash) porHuella.set(entrada.hash, clave)
  }
  const nuevas = new Map()
  const usadas = new Set()

  const fotoDe = (foto, plato) => {
    const asset = foto?.asset
    if (!asset?.sha1hash || !asset.url) return undefined
    const c = foto.crop
    const recortada = c && ['top', 'bottom', 'left', 'right'].some((lado) => (c[lado] ?? 0) > 0.001) && asset.ancho
    let clave = recortada ? undefined : porHuella.get(asset.sha1hash)
    if (!clave) {
      let url = `${asset.url}?w=1600&fit=max&fm=jpg&q=90`
      clave = `cms-${asset.sha1hash.slice(0, 12)}`
      if (recortada) {
        // El recorte del panel se aplica al bajarla.
        const x = Math.round(c.left * asset.ancho)
        const y = Math.round(c.top * asset.alto)
        const rect = `${x},${y},${Math.round(asset.ancho * (1 - c.left - c.right))},${Math.round(asset.alto * (1 - c.top - c.bottom))}`
        url += `&rect=${rect}`
        clave = `cms-${asset.sha1hash.slice(0, 10)}-${huella(rect).slice(0, 6)}`
      }
      nuevas.set(clave, url)
      const nombre = texto(plato.nombre)
      fichas[clave] ??= {
        file: clave,
        alt: nombre,
        ratio: '4/3',
        section: `Carta, ${nombre} (foto subida al panel)`,
        position: 'center',
        sizes: '96px',
        altCa: texto(plato.nombreCa) ?? nombre,
        altAr: texto(plato.nombreAr) ?? nombre,
      }
    }
    usadas.add(clave)
    const posicion = encuadre(foto.hotspot, recortada ? c : null)
    if (posicion) fichas[clave].position = posicion
    return clave
  }

  const categorias = Array.isArray(datos?.categorias) ? aCarta(datos.categorias, fotoDe) : []
  const local = aLocal(datos?.local, hoy)
  // Fotos del panel que ya no usa ningún plato (solo si hay carta: si no, se deja todo como está).
  if (categorias.length) {
    for (const clave of Object.keys(fichas)) {
      if (clave.startsWith('cms-') && !usadas.has(clave)) delete fichas[clave]
    }
  }
  return { categorias, local, redes: aRedes(datos?.local?.redes), specs: fichas, nuevas, usadas }
}

const leerJson = (archivo) => JSON.parse(readFileSync(archivo, 'utf8'))

/** Escribe el JSON con los mismos finales de línea que tenía. Devuelve si ha cambiado. */
function escribirJson(archivo, datos) {
  const antes = existsSync(archivo) ? readFileSync(archivo, 'utf8') : ''
  let nuevo = `${JSON.stringify(datos, null, 2)}\n`
  if (antes.includes('\r\n')) nuevo = nuevo.replace(/\n/g, '\r\n')
  if (nuevo === antes) return false
  writeFileSync(archivo, nuevo)
  return true
}

async function consultar(projectId, dataset) {
  const token = process.env.SANITY_READ_TOKEN
  const respuesta = await fetch(`https://${projectId}.api.sanity.io/${API}/data/query/${dataset}?perspective=published`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ query: CONSULTA }),
    signal: AbortSignal.timeout(20_000),
  })
  if (!respuesta.ok) throw new Error(`Sanity respondió ${respuesta.status}: ${(await respuesta.text()).slice(0, 200)}`)
  return (await respuesta.json()).result
}

async function main() {
  const proyecto = leerJson(ruta('studio', 'proyecto.json'))
  const projectId = process.env.SANITY_PROJECT_ID || proyecto.projectId
  const dataset = process.env.SANITY_DATASET || proyecto.dataset || 'production'
  if (!projectId) {
    console.log('· Panel: falta el projectId en studio/proyecto.json; se usan los datos de src/data/.')
    return
  }

  console.log(`· Panel: leyendo ${projectId}/${dataset}…`)
  const datos = await consultar(projectId, dataset)
  const archivos = {
    menu: ruta('src', 'data', 'menu.json'),
    local: ruta('src', 'data', 'local.json'),
    specs: ruta('src', 'data', 'photo-specs.json'),
    manifest: ruta('src', 'data', 'photo-manifest.json'),
  }
  const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date())
  const resultado = procesar(datos, {
    specs: leerJson(archivos.specs),
    manifest: leerJson(archivos.manifest),
    hoy,
  })

  if (resultado.categorias.length) {
    const platos = resultado.categorias.reduce((total, c) => total + c.items.length, 0)
    const cambio = escribirJson(archivos.menu, { ...leerJson(archivos.menu), categories: resultado.categorias })
    console.log(`· Panel: carta con ${resultado.categorias.length} secciones y ${platos} platos${cambio ? '' : ' (sin cambios)'}.`)
  } else {
    console.warn('· Panel: la carta está vacía; se deja la de src/data/menu.json.')
  }

  if (resultado.local) {
    const { _comment, redes } = leerJson(archivos.local)
    const cambio = escribirJson(archivos.local, { _comment, ...resultado.local, redes: resultado.redes ?? redes })
    console.log(`· Panel: horario, ${resultado.local.specialDays.length} días especiales y redes${cambio ? '' : ' (sin cambios)'}.`)
  } else {
    console.warn('· Panel: aún no hay horario; se deja el de src/data/local.json.')
  }

  // Fotos nuevas: se bajan una vez (si ya están en public/photos, no).
  let cambiosFotos = false
  for (const [clave, url] of resultado.nuevas) {
    const destino = ruta('public', 'photos', `${clave}.jpg`)
    if (existsSync(destino)) continue
    try {
      const respuesta = await fetch(url, { signal: AbortSignal.timeout(30_000) })
      if (!respuesta.ok) throw new Error(`respuesta ${respuesta.status}`)
      writeFileSync(destino, Buffer.from(await respuesta.arrayBuffer()))
      cambiosFotos = true
      console.log(`· Panel: foto nueva ${clave}.jpg`)
    } catch (error) {
      console.warn(`· Panel: no se pudo bajar ${clave} (${error.message}); ese plato sale sin foto.`)
    }
  }
  if (resultado.categorias.length) {
    for (const archivo of readdirSync(ruta('public', 'photos'))) {
      const foto = /^(cms-[a-z0-9-]+)\.(jpe?g|png|webp|avif)$/i.exec(archivo)
      if (foto && !resultado.usadas.has(foto[1])) {
        unlinkSync(ruta('public', 'photos', archivo))
        cambiosFotos = true
        console.log(`· Panel: fuera la foto ${archivo}, ya no la usa ningún plato`)
      }
    }
  }
  const fichasCambiadas = escribirJson(archivos.specs, resultado.specs)
  if (cambiosFotos || fichasCambiadas) {
    execFileSync(process.execPath, [ruta('scripts', 'photos.mjs')], { cwd: ROOT, stdio: 'inherit' })
  }
  if (datos?.actualizado) writeFileSync(ruta('public', 'publicado.json'), `${JSON.stringify({ hasta: datos.actualizado })}\n`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.warn(`· Panel: no se ha podido leer (${error.message}). Se usan los datos de src/data/.`)
  })
}
