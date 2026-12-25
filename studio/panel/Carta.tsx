import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { ALERGENOS } from '../schemas/alergenos'
import { buscarPlato, useContenido, useHabla, useTienda } from './contexto'
import { centroDe, conCentro, prepararFoto } from './foto'
import { Icono } from './Iconos'
import { BotonConIcono, Elegir, Ficha, Hoja, PrecioGrande } from './piezas'
import { euros, type Frase } from './textos'
import type { Plato, Seccion } from './tipos'

const encuadre = (p: Plato) => {
  const { x, y } = centroDe(p.foto)
  return { objectPosition: `${x}% ${y}%` }
}

// ── La carta, como la ve el cliente ────────────────────────────────────────

export function Carta({
  activa,
  onActiva,
  onPlato,
}: {
  activa?: string
  onActiva: (id: string) => void
  onPlato: (clave: string) => void
}) {
  const tienda = useTienda()
  const { t } = useHabla()
  const { borrador } = useContenido()
  const secciones = borrador.secciones
  const actual = secciones.find((s) => s._id === activa) ?? secciones[0]
  const siguiente = secciones[secciones.indexOf(actual) + 1]
  const redonda = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    redonda.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [actual?._id])

  if (!actual) return <p className="nota">{t('La carta está vacía.')}</p>

  return (
    <>
      <nav className="secciones" aria-label={t('Secciones de la carta')}>
        <ul>
          {secciones.map((s) => (
            <li key={s._id}>
              <button
                type="button"
                ref={s === actual ? redonda : undefined}
                aria-current={s === actual || undefined}
                onClick={() => onActiva(s._id)}
              >
                <Retrato seccion={s} />
                <bdi>{s.nombre}</bdi>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <p className="nota">{t('Toca un plato para cambiarle el precio o la foto, o para esconderlo.')}</p>
      <ul className="platos">
        {(actual.platos ?? []).map((p) => (
          <Tarjeta key={p._key} plato={p} onAbrir={() => onPlato(p._key)} />
        ))}
        <li>
          <button type="button" className="tarjeta nueva" onClick={() => onPlato(tienda.nuevoPlato(actual._id))}>
            <Icono de="mas" lado={34} />
            {t('Añadir un plato')}
          </button>
        </li>
      </ul>
      {siguiente && (
        <button type="button" className="siguiente" onClick={() => onActiva(siguiente._id)}>
          <Retrato seccion={siguiente} />
          <span>
            {t('Siguiente')}
            <b>
              <bdi>{siguiente.nombre}</bdi>
            </b>
          </span>
          <Icono de="adelante" />
        </button>
      )}
    </>
  )
}

/** La primera foto de la sección, en redondo. */
function Retrato({ seccion }: { seccion: Seccion }) {
  const tienda = useTienda()
  const plato = seccion.platos?.find((p) => p.foto && !p.oculto) ?? seccion.platos?.find((p) => p.foto)
  const url = tienda.urlFoto(plato?.foto, 160)
  return (
    <span className="retrato">
      {url && plato ? <img src={url} alt="" style={encuadre(plato)} /> : <Icono de="cubiertos" />}
    </span>
  )
}

function Tarjeta({ plato, onAbrir }: { plato: Plato; onAbrir: () => void }) {
  const tienda = useTienda()
  const { t, precioDe } = useHabla()
  const { tocado } = useContenido()
  const cambiado = tocado(`plato:${plato._key}`)
  const url = tienda.urlFoto(plato.foto, 480)
  return (
    <li>
      <button
        type="button"
        className="tarjeta"
        data-cambiado={cambiado || undefined}
        data-escondido={plato.oculto || undefined}
        onClick={onAbrir}
      >
        <span className="marco">
          {url ? (
            <img src={url} alt="" loading="lazy" style={encuadre(plato)} />
          ) : (
            <span className="sin-foto">
              <Icono de="camara" lado={30} />
              {t('Sin foto')}
            </span>
          )}
          {plato.oculto && <span className="cartel">{t('Escondido')}</span>}
        </span>
        <span className="nombre">
          <bdi>{plato.nombre || t('Sin nombre')}</bdi>
        </span>
        <span className="precios">
          {plato.variantes?.length && !plato.consultar ? (
            plato.variantes.map((v) => (
              <span key={v._key}>
                <small>
                  <bdi>{v.etiqueta}</bdi>
                </small>
                <b className="precio">{typeof v.precio === 'number' ? euros(v.precio) : '?'}</b>
              </span>
            ))
          ) : (
            <b className="precio">{precioDe(plato)}</b>
          )}
        </span>
        {cambiado && <span className="pendiente">{t('Sin publicar')}</span>}
      </button>
    </li>
  )
}

// ── Un plato, para tocarlo ─────────────────────────────────────────────────

export function HojaPlato({ clave, onCerrar }: { clave: string; onCerrar: () => void }) {
  const tienda = useTienda()
  const { t, alergeno, titulo } = useHabla()
  const { publicado, borrador } = useContenido()
  const plato = buscarPlato(borrador, clave)
  const antes = buscarPlato(publicado, clave)
  const esNuevo = !antes
  if (!plato) return null

  const cambiar = (receta: (p: Plato) => void) => tienda.cambiarPlato(clave, receta)
  const escribir = (campo: 'nombre' | 'descripcion', texto: string) =>
    cambiar((p) => {
      p[campo] = texto
      // Si había traducción, era del texto de antes: con otro texto ya no vale.
      for (const idioma of ['Ca', 'Ar'] as const) {
        if (texto === antes?.[campo]) p[`${campo}${idioma}`] = antes[`${campo}${idioma}`]
        else delete p[`${campo}${idioma}`]
      }
    })
  const cerrada = () => {
    // Un plato nuevo que se deja en blanco no se queda por ahí.
    if (esNuevo && !plato.nombre?.trim() && !plato.foto && plato.precio === undefined) tienda.borrarPlato(clave)
    onCerrar()
  }

  const nombre = (
    <label className="campo">
      {t('Nombre')}
      <input
        type="text"
        dir="auto"
        value={plato.nombre ?? ''}
        autoComplete="off"
        enterKeyHint="done"
        placeholder={t('Por ejemplo, Taco de cordero')}
        onChange={(e) => escribir('nombre', e.target.value)}
      />
    </label>
  )

  return (
    <Hoja titulo={<bdi>{plato.nombre || t('Plato nuevo')}</bdi>} onCerrar={cerrada} de={`plato:${clave}`}>
      {(cerrar) => (
        <>
          <FotoDelPlato plato={plato} />
          {esNuevo && nombre}
          <Precios plato={plato} antes={antes} onCambiar={cambiar} />
          <Elegir
            titulo={t('¿Sale en la carta?')}
            enFila
            opciones={[
              { valor: 'si', nombre: t('Sí, sale') },
              { valor: 'no', nombre: t('Escondido') },
            ]}
            valor={plato.oculto ? 'no' : 'si'}
            onElegir={(v) => cambiar((p) => void (p.oculto = v === 'no'))}
          />
          <p className="ayuda">{t('Escóndelo si se ha acabado. No se borra: lo vuelves a sacar cuando quieras.')}</p>

          <details className="mas-cosas">
            <summary>
              {t(esNuevo ? 'Descripción y alérgenos' : 'Nombre, descripción y alérgenos')}
              <Icono de="adelante" />
            </summary>
            <div>
              {!esNuevo && nombre}
              <label className="campo">
                {t('Descripción')}
                <textarea
                  rows={2}
                  dir="auto"
                  value={plato.descripcion ?? ''}
                  placeholder={t('Qué lleva, en una frase')}
                  onChange={(e) => escribir('descripcion', e.target.value)}
                />
              </label>
              <fieldset className="fichas">
                <legend>{t('Alérgenos que lleva')}</legend>
                <div>
                  {ALERGENOS.map(({ value }) => {
                    const lleva = plato.alergenos?.includes(value) ?? false
                    return (
                      <Ficha
                        key={value}
                        encendida={lleva}
                        onCambiar={() =>
                          cambiar(
                            (p) =>
                              void (p.alergenos = lleva
                                ? p.alergenos?.filter((a) => a !== value)
                                : [...(p.alergenos ?? []), value]),
                          )
                        }
                      >
                        {titulo(alergeno(value))}
                      </Ficha>
                    )
                  })}
                </div>
              </fieldset>
              <button
                type="button"
                className="boton de-texto peligro"
                onClick={() => {
                  tienda.borrarPlato(clave)
                  cerrar()
                }}
              >
                <Icono de="papelera" />
                {t('Borrar este plato de la carta')}
              </button>
            </div>
          </details>
        </>
      )}
    </Hoja>
  )
}

function Precios({
  plato,
  antes,
  onCambiar,
}: {
  plato: Plato
  antes?: Plato
  onCambiar: (receta: (p: Plato) => void) => void
}) {
  const { t } = useHabla()
  if (plato.variantes?.length) {
    return (
      <div className="precios-grandes">
        {plato.variantes.map((v) => (
          <div key={v._key}>
            <h3>
              <bdi>{v.etiqueta}</bdi>
            </h3>
            <PrecioGrande
              etiqueta={t('Precio, {0}', v.etiqueta ?? '')}
              valor={v.precio}
              antes={antes?.variantes?.find((x) => x._key === v._key)?.precio}
              onCambiar={(n) =>
                onCambiar((p) => {
                  const una = p.variantes?.find((x) => x._key === v._key)
                  if (una) una.precio = n
                })
              }
            />
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="precios-grandes">
      <div>
        <h3>{t('Precio')}</h3>
        <PrecioGrande
          etiqueta={t('Precio')}
          valor={plato.precio}
          antes={antes?.precio}
          onCambiar={(n) =>
            onCambiar((p) => {
              p.precio = n
              p.consultar = false
            })
          }
        />
        {plato.consultar && (
          <p className="ayuda">
            {t('Ahora en la web pone «Consultar». En cuanto pongas un precio, saldrá el precio.')}
          </p>
        )}
      </div>
    </div>
  )
}

// ── La foto ────────────────────────────────────────────────────────────────

function FotoDelPlato({ plato }: { plato: Plato }) {
  const tienda = useTienda()
  const { t } = useHabla()
  const [subiendo, setSubiendo] = useState<string | null>(null)
  const [fallo, setFallo] = useState<Frase | null>(null)
  const [centrando, setCentrando] = useState(false)
  const [holgura, setHolgura] = useState({ x: 0, y: 0 })
  const foto = useRef<HTMLImageElement>(null)
  const dedo = useRef<{ x: number; y: number } | null>(null)
  const url = subiendo ?? tienda.urlFoto(plato.foto, 900)
  const { x, y } = centroDe(plato.foto)
  const sobra = holgura.x > 6 || holgura.y > 6

  /** Lo que sobra de la foto por cada lado al llenar el marco: es lo que se puede mover. */
  const medir = () => {
    const img = foto.current
    if (!img?.naturalWidth) return
    const escala = Math.max(img.clientWidth / img.naturalWidth, img.clientHeight / img.naturalHeight)
    setHolgura({ x: img.naturalWidth * escala - img.clientWidth, y: img.naturalHeight * escala - img.clientHeight })
  }

  const elegida = async (e: ChangeEvent<HTMLInputElement>) => {
    const campo = e.currentTarget
    const archivo = campo.files?.[0]
    campo.value = ''
    if (!archivo) return
    setFallo(null)
    setCentrando(false)
    const lista = await prepararFoto(archivo)
    if (!lista) return setFallo('Ese archivo no es una foto. Elige otro.')
    const vista = URL.createObjectURL(lista)
    setSubiendo(vista)
    try {
      await tienda.subirFoto(plato._key, lista)
      setCentrando(true)
    } catch (error) {
      console.error(error)
      setFallo('No se ha podido subir la foto. Mira si tienes internet y prueba otra vez.')
    } finally {
      setSubiendo(null)
      URL.revokeObjectURL(vista)
    }
  }

  const mover = (dx: number, dy: number) => {
    const limite = (v: number) => Math.min(100, Math.max(0, v))
    tienda.cambiarPlato(plato._key, (p) => {
      if (!p.foto) return
      const c = centroDe(p.foto)
      p.foto = conCentro(
        p.foto,
        holgura.x > 1 ? limite(c.x - (dx / holgura.x) * 100) : c.x,
        holgura.y > 1 ? limite(c.y - (dy / holgura.y) * 100) : c.y,
      )
    })
  }

  const activo = centrando && sobra && !subiendo
  return (
    <div className="foto">
      <div
        className="marco grande"
        data-centrando={activo || undefined}
        {...(activo && {
          tabIndex: 0,
          role: 'group',
          'aria-label': t('Mueve la foto con el dedo o con las flechas'),
          onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            dedo.current = { x: e.clientX, y: e.clientY }
          },
          onPointerMove: (e: PointerEvent) => {
            if (!dedo.current) return
            mover(e.clientX - dedo.current.x, e.clientY - dedo.current.y)
            dedo.current = { x: e.clientX, y: e.clientY }
          },
          onPointerUp: () => void (dedo.current = null),
          onPointerCancel: () => void (dedo.current = null),
          onKeyDown: (e: KeyboardEvent) => {
            const paso = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]
            if (!paso) return
            e.preventDefault()
            mover(paso[0], paso[1])
          },
        })}
      >
        {url ? (
          <img ref={foto} src={url} alt="" draggable={false} onLoad={medir} style={{ objectPosition: `${x}% ${y}%` }} />
        ) : (
          <span className="sin-foto">
            <Icono de="camara" lado={44} />
            {t('Este plato no tiene foto')}
          </span>
        )}
        {subiendo && <span className="cartel">{t('Subiendo la foto…')}</span>}
        {activo && <span className="pista">{t('Muévela con el dedo para centrar el plato')}</span>}
      </div>
      <div className="foto-botones">
        <label className="boton suave">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="solo-lector"
            disabled={Boolean(subiendo)}
            onChange={(e) => void elegida(e)}
          />
          <Icono de="camara" />
          {t('Hacer foto')}
        </label>
        <label className="boton suave">
          <input
            type="file"
            accept="image/*"
            className="solo-lector"
            disabled={Boolean(subiendo)}
            onChange={(e) => void elegida(e)}
          />
          <Icono de="galeria" />
          {t('Del móvil')}
        </label>
        {sobra && !subiendo && (
          <BotonConIcono icono={activo ? 'bien' : 'centrar'} pulsado={activo} onClick={() => setCentrando(!centrando)}>
            {t(activo ? 'Ya está' : 'Centrar')}
          </BotonConIcono>
        )}
      </div>
      {fallo && (
        <p className="error" role="alert">
          {t(fallo)}
        </p>
      )}
    </div>
  )
}
