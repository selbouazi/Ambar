/**
 * Prepara la primera carga del panel con lo que ya tiene la web: horario,
 * festivos, redes sociales, secciones de la carta y platos con sus fotos.
 *
 *   npm run carga-sanity           → escribe studio/carga/ambar.ndjson
 *   cd studio && npm run cargar    → lo sube al panel
 *
 * El archivo lleva las rutas de las fotos de este ordenador, así que no va a
 * git. `npm run cargar` usa --missing: lo que ya exista en el panel no se toca,
 * así que repetirlo no borra lo que se haya cambiado allí.
 *
 * Las traducciones no se cargan: la web ya las tiene (menu.ca.ts, menu.ar.ts) y
 * en el panel solo hacen falta para platos nuevos o para cambiar alguna.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = process.cwd()
const leer = (...partes) => JSON.parse(readFileSync(path.join(ROOT, ...partes), 'utf8'))
const menu = leer('src', 'data', 'menu.json')
const local = leer('src', 'data', 'local.json')
const specs = leer('src', 'data', 'photo-specs.json')

const DIAS = {
  monday: 'lunes',
  tuesday: 'martes',
  wednesday: 'miercoles',
  thursday: 'jueves',
  friday: 'viernes',
  saturday: 'sabado',
  sunday: 'domingo',
}

/** Solo lo que tiene valor, para no llenar el panel de campos vacíos. */
const con = (objeto) => Object.fromEntries(Object.entries(objeto).filter(([, v]) => v !== undefined && v !== null))

/** «0-patatas-bravas»: identificador del plato dentro de su sección. */
const claveDe = (texto, i) =>
  `${i}-${texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`.slice(0, 40)

let fotos = 0
function foto(item) {
  const spec = item.photo && specs[item.photo]
  if (!spec) return undefined
  const archivo = ['jpg', 'jpeg', 'png', 'webp', 'avif']
    .map((ext) => path.join(ROOT, 'public', 'photos', `${spec.file}.${ext}`))
    .find((ruta) => existsSync(ruta))
  if (!archivo) return undefined
  fotos++
  return { _type: 'image', _sanityAsset: `image@${pathToFileURL(archivo).href}` }
}

const documentos = [
  {
    _id: 'local',
    _type: 'local',
    horario: Object.fromEntries(
      Object.entries(DIAS).map(([en, es]) => {
        const dia = local.hours[en] ?? { closed: true }
        return [
          es,
          con({
            _type: 'diaHorario',
            cerrado: Boolean(dia.closed),
            abre: dia.closed ? undefined : dia.opens,
            cierra: dia.closed ? undefined : dia.closes,
          }),
        ]
      }),
    ),
    diasEspeciales: (local.specialDays ?? []).map((d, i) =>
      con({
        _key: `dia-${i}`,
        _type: 'diaEspecial',
        desde: d.from,
        hasta: d.to !== d.from ? d.to : undefined,
        cerrado: Boolean(d.closed),
        abre: d.closed ? undefined : d.opens,
        cierra: d.closed ? undefined : d.closes,
        motivo: d.reason?.es,
        motivoCa: d.reason?.ca,
        motivoAr: d.reason?.ar,
      }),
    ),
    redes: local.redes,
  },
  ...menu.categories.map((c, i) =>
    con({
      _id: `categoria-${c.id}`,
      _type: 'categoria',
      nombre: c.name,
      identificador: { _type: 'slug', current: c.id },
      orden: (i + 1) * 10,
      intro: c.intro,
      nota: c.note,
      extraMenu: c.menuExtra,
      nombreCa: c.nameCa,
      nombreAr: c.nameAr,
      introCa: c.introCa,
      introAr: c.introAr,
      notaCa: c.noteCa,
      notaAr: c.noteAr,
      extraMenuCa: c.menuExtraCa,
      extraMenuAr: c.menuExtraAr,
      platos: c.items.map((item, j) =>
        con({
          _key: claveDe(item.name, j),
          _type: 'plato',
          nombre: item.name,
          precio: typeof item.price === 'number' ? item.price : undefined,
          variantes: item.variants?.map((v, k) => ({
            _key: `v${k}`,
            _type: 'variante',
            etiqueta: v.label,
            precio: v.price,
          })),
          consultar: Boolean(item.pricePending || item.tags?.includes('a-consultar')),
          descripcion: item.description,
          foto: foto(item),
          etiquetas: (item.tags ?? []).filter((t) => t !== 'a-consultar'),
          alergenos: item.allergens ?? [],
          oculto: Boolean(item.hidden),
          nombreCa: item.nameCa,
          nombreAr: item.nameAr,
          descripcionCa: item.descriptionCa,
          descripcionAr: item.descriptionAr,
        }),
      ),
    }),
  ),
]

mkdirSync(path.join(ROOT, 'studio', 'carga'), { recursive: true })
const destino = path.join(ROOT, 'studio', 'carga', 'ambar.ndjson')
writeFileSync(destino, `${documentos.map((d) => JSON.stringify(d)).join('\n')}\n`)
const platos = menu.categories.reduce((total, c) => total + c.items.length, 0)
console.log(
  `studio/carga/ambar.ndjson: horario, ${menu.categories.length} secciones, ${platos} platos y ${fotos} fotos.`,
)
