import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { HORAS } from '../schemas/horas'
import { useEstado, useHabla, useTienda } from './contexto'
import { Icono, type NombreIcono } from './Iconos'
import { cifra, euros, leerPrecio, type Frase } from './textos'
import type { Motivo } from './tienda'

// ── La hoja que sube al tocar algo ─────────────────────────────────────────

/** Safari no cierra al tocar fuera: se comprueba a mano dónde se ha tocado. */
const sinCierreFuera = typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)

function fueraDe(e: PointerEvent<HTMLDialogElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
}

interface HojaProps {
  titulo: ReactNode
  onCerrar: () => void
  /** Recibe la función que cierra la hoja con su animación. */
  children: ReactNode | ((cerrar: () => void) => ReactNode)
  /** Qué se cambia aquí («plato:…», «horario:»): con algo de eso sin publicar, se enciende «Publicar». */
  de: string
}

export function Hoja({ titulo, onCerrar, children, de }: HojaProps) {
  const { t } = useHabla()
  const ref = useRef<HTMLDialogElement>(null)
  const tocadoFuera = useRef(false)
  const id = useId()

  useEffect(() => {
    const hoja = ref.current
    if (hoja && !hoja.open) hoja.showModal()
    return () => hoja?.close()
  }, [])

  const cerrar = () => {
    const hoja = ref.current
    if (!hoja?.open || hoja.dataset.cerrando !== undefined) return
    hoja.dataset.cerrando = ''
    void Promise.allSettled(hoja.getAnimations().map((a) => a.finished)).then(() => hoja.close())
  }

  return (
    <dialog
      ref={ref}
      className="hoja"
      aria-labelledby={id}
      {...{ closedby: 'any' }}
      onCancel={(e) => {
        // También los cierres del selector de archivos llegan aquí como «cancel».
        if (e.target !== ref.current) return
        e.preventDefault()
        cerrar()
      }}
      onClose={(e) => {
        if (e.target === ref.current && !ref.current?.open) onCerrar()
      }}
      onPointerDown={(e) => {
        tocadoFuera.current = sinCierreFuera && e.target === e.currentTarget && fueraDe(e)
      }}
      onPointerUp={(e) => {
        if (tocadoFuera.current && fueraDe(e)) cerrar()
      }}
    >
      <header className="hoja-cabeza">
        <h2 id={id}>{titulo}</h2>
        <button type="button" className="redondo pequeno" aria-label={t('Volver')} onClick={cerrar}>
          <Icono de="cerrar" />
        </button>
      </header>
      <div className="hoja-cuerpo">{typeof children === 'function' ? children(cerrar) : children}</div>
      <PiePublicar cerrar={cerrar} de={de} />
    </dialog>
  )
}

const FALLOS: Record<Motivo, Frase> = {
  sesion: 'Se ha cerrado la sesión. Tus cambios siguen guardados.',
  cuenta: 'Esta cuenta no puede publicar. Entra con el correo del restaurante.',
  internet: 'No hay internet. Tus cambios siguen aquí: dale a Publicar cuando vuelva.',
  otro: 'No se ha podido publicar. Tus cambios siguen aquí: prueba otra vez.',
  nombre: 'Falta el nombre del plato.',
  precio: 'Falta el precio de «{0}».',
}

/** Por qué no se ha publicado, con el botón que lo arregla si lo hay. */
function Fallo({ onPlato }: { onPlato?: (clave: string) => void }) {
  const tienda = useTienda()
  const { t } = useHabla()
  const { envio } = useEstado()
  if (envio.fase !== 'error') return null
  const { motivo, plato } = envio
  return (
    <p className="error" role="alert">
      {t(FALLOS[motivo], plato?.nombre ?? '')}{' '}
      {motivo === 'sesion' && (
        <button type="button" onClick={() => tienda.volverAEntrar()}>
          {t('Volver a entrar')}
        </button>
      )}
      {plato && onPlato && (
        <button type="button" onClick={() => onPlato(plato._key)}>
          {t('Arreglarlo')}
        </button>
      )}
    </p>
  )
}

/** Está desde el principio, apagado, para que al cambiar algo no se mueva nada bajo el dedo. */
function PiePublicar({ cerrar, de }: { cerrar: () => void; de: string }) {
  const tienda = useTienda()
  const { t } = useHabla()
  const { cambios, envio } = useEstado()
  const enviando = envio.fase === 'enviando'
  const listo = cambios.some((c) => c.id.startsWith(de))
  return (
    <footer className="franja en-hoja" data-apagada={!listo || undefined}>
      {listo && <Fallo />}
      <button type="button" className="boton de-texto" disabled={enviando} onClick={cerrar}>
        {t(listo ? 'Seguir cambiando' : 'Volver')}
      </button>
      <button
        type="button"
        className="boton principal"
        disabled={!listo || enviando}
        onClick={() => void tienda.publicar().then((bien) => bien && cerrar())}
      >
        {t(enviando ? 'Publicando…' : listo && cambios.length > 1 ? 'Publicar todo' : 'Publicar')}
      </button>
    </footer>
  )
}

// ── «− valor +»: con esto se cambia todo ───────────────────────────────────

/** Mantener pulsado repite, como en un mando. */
function useRepetir(accion: () => void) {
  const ultima = useRef(accion)
  useEffect(() => {
    ultima.current = accion
  })
  const reloj = useRef(0)
  const repetido = useRef(false)
  const parar = () => window.clearTimeout(reloj.current)
  useEffect(() => () => window.clearTimeout(reloj.current), [])
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return
      repetido.current = false
      const otra = () => {
        repetido.current = true
        ultima.current()
        reloj.current = window.setTimeout(otra, 120)
      }
      reloj.current = window.setTimeout(otra, 450)
    },
    onPointerUp: parar,
    onPointerLeave: parar,
    onPointerCancel: parar,
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
    onClick: () => {
      if (!repetido.current) ultima.current()
      repetido.current = false
    },
  }
}

interface MasMenosProps {
  menos: string
  mas: string
  onMenos: () => void
  onMas: () => void
  sinMenos?: boolean
  sinMas?: boolean
  children: ReactNode
}

export function MasMenos({ menos, mas, onMenos, onMas, sinMenos, sinMas, children }: MasMenosProps) {
  const quitar = useRepetir(onMenos)
  const poner = useRepetir(onMas)
  return (
    <div className="masmenos">
      <button type="button" className="redondo" aria-label={menos} disabled={sinMenos} {...quitar}>
        <Icono de="menos" lado={28} />
      </button>
      {children}
      <button type="button" className="redondo" aria-label={mas} disabled={sinMas} {...poner}>
        <Icono de="mas" lado={28} />
      </button>
    </div>
  )
}

const PASO = 0.5
const redondear = (n: number) => Math.round(n * 100) / 100

/** El precio, en la misma píldora que en la carta pero en grande. Se toca el número para escribirlo. */
export function PrecioGrande({
  etiqueta,
  valor,
  antes,
  onCambiar,
}: {
  etiqueta: string
  valor?: number
  antes?: number
  onCambiar: (n: number) => void
}) {
  const { t } = useHabla()
  const [escrito, setEscrito] = useState<string | null>(null)
  const texto = escrito ?? (typeof valor === 'number' ? cifra(valor) : '')
  const sumar = (d: number) => {
    setEscrito(null)
    onCambiar(Math.min(9999, Math.max(0, redondear((valor ?? 0) + d))))
  }
  const cambiado = typeof antes === 'number' && antes !== valor
  return (
    <div className="precio-grande">
      <MasMenos
        menos={t('{0}: 50 céntimos menos', etiqueta)}
        mas={t('{0}: 50 céntimos más', etiqueta)}
        onMenos={() => sumar(-PASO)}
        onMas={() => sumar(PASO)}
        sinMenos={!valor}
      >
        <label className="pildora" style={{ '--cifras': Math.max(1, texto.length) } as CSSProperties}>
          <span className="solo-lector">{t('{0}, en euros', etiqueta)}</span>
          {/* El hueco mide lo mismo que lo escrito: así el € va siempre pegado. */}
          <span className="hueco" data-texto={texto || '0'}>
            <input
              type="text"
              inputMode="decimal"
              enterKeyHint="done"
              autoComplete="off"
              placeholder="0"
              size={1}
              value={texto}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                setEscrito(e.currentTarget.value)
                const n = leerPrecio(e.currentTarget.value)
                if (n !== null) onCambiar(n)
              }}
              onBlur={() => setEscrito(null)}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            />
          </span>
          <span aria-hidden="true">€</span>
        </label>
      </MasMenos>
      <p className="antes" aria-live="polite">
        {cambiado ? t('Antes: {0}', euros(antes)) : t('Toca el número para escribirlo')}
      </p>
    </div>
  )
}

const minutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3))

/** Una hora con «− +» de media en media hora. Tocando la hora sale la lista entera. */
export function Hora({
  etiqueta,
  valor,
  desde,
  hasta,
  onCambiar,
}: {
  etiqueta: string
  valor: string
  desde?: string
  hasta?: string
  onCambiar: (h: string) => void
}) {
  const { t } = useHabla()
  const vale = (h: string) => (!desde || h > desde) && (!hasta || h < hasta)
  const lista = [...new Set([...HORAS, valor])].filter((h) => h === valor || vale(h)).sort()
  const mover = (d: number) => {
    const meta = minutos(valor) + d
    const candidatas = lista.filter((h) => (d < 0 ? h < valor : h > valor))
    const cerca = candidatas.sort((a, b) => Math.abs(minutos(a) - meta) - Math.abs(minutos(b) - meta))[0]
    if (cerca) onCambiar(cerca)
  }
  return (
    <div className="hora">
      <span className="hora-nombre" aria-hidden="true">
        {etiqueta}
      </span>
      <MasMenos
        menos={t('{0} media hora antes', etiqueta)}
        mas={t('{0} media hora después', etiqueta)}
        onMenos={() => mover(-30)}
        onMas={() => mover(30)}
        sinMenos={lista[0] === valor}
        sinMas={lista.at(-1) === valor}
      >
        <select
          className="valor"
          aria-label={etiqueta}
          value={valor}
          onChange={(e) => onCambiar(e.currentTarget.value)}
        >
          {lista.map((h) => (
            <option key={h}>{h}</option>
          ))}
        </select>
      </MasMenos>
    </div>
  )
}

// ── Elegir ─────────────────────────────────────────────────────────────────

interface Opcion<T extends string> {
  valor: T
  nombre: string
  ayuda?: string
}

/** Dos o tres opciones grandes, siempre a la vista. */
export function Elegir<T extends string>({
  titulo,
  opciones,
  valor,
  onElegir,
  enFila,
}: {
  titulo: string
  opciones: Opcion<T>[]
  valor: T
  onElegir: (v: T) => void
  enFila?: boolean
}) {
  const grupo = useId()
  return (
    <fieldset className="elegir" data-en-fila={enFila || undefined}>
      <legend>{titulo}</legend>
      <div>
        {opciones.map((o) => (
          <label key={o.valor}>
            <input type="radio" name={grupo} checked={valor === o.valor} onChange={() => onElegir(o.valor)} />
            <span>
              <b>{o.nombre}</b>
              {o.ayuda && <small>{o.ayuda}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Fichas que se encienden y se apagan: alérgenos, días, motivos. */
export function Ficha({
  encendida,
  fija,
  onCambiar,
  children,
  etiqueta,
}: {
  encendida: boolean
  fija?: boolean
  onCambiar: () => void
  children: ReactNode
  etiqueta?: string
}) {
  return (
    <button
      type="button"
      className="ficha"
      aria-pressed={encendida}
      aria-label={etiqueta}
      disabled={fija}
      onClick={onCambiar}
    >
      {children}
    </button>
  )
}

export function BotonConIcono({
  icono,
  children,
  onClick,
  pulsado,
}: {
  icono: NombreIcono
  children: ReactNode
  onClick: () => void
  pulsado?: boolean
}) {
  return (
    <button type="button" className="boton suave" aria-pressed={pulsado} onClick={onClick}>
      <Icono de={icono} />
      {children}
    </button>
  )
}

// ── La franja de abajo, en las pantallas ───────────────────────────────────

export function FranjaPublicar({ onVer, onPlato }: { onVer: () => void; onPlato: (clave: string) => void }) {
  const tienda = useTienda()
  const { t, cambios: cuantos, sinPublicar } = useHabla()
  const { cambios, envio } = useEstado()
  const enviando = envio.fase === 'enviando'
  const n = cambios.length

  return (
    <div aria-live="polite">
      {n > 0 || enviando ? (
        <section className="franja" aria-label={t('Cambios sin publicar')}>
          <Fallo onPlato={onPlato} />
          <button type="button" className="resumen" onClick={onVer} disabled={enviando}>
            <b>{cuantos(n)}</b> {sinPublicar(n)}
          </button>
          <button type="button" className="boton principal" disabled={enviando} onClick={() => void tienda.publicar()}>
            {t(enviando ? 'Publicando…' : 'Publicar')}
          </button>
        </section>
      ) : envio.fase === 'esperando' || envio.fase === 'hecho' || envio.fase === 'tarda' ? (
        <section className="aviso" data-fase={envio.fase} aria-label={t('Publicado')}>
          <span className="aviso-icono" aria-hidden="true">
            <Icono de={envio.fase === 'tarda' ? 'aviso' : 'bien'} />
          </span>
          <p>
            {envio.fase === 'esperando' && (
              <>
                <b>{t(envio.deshecho ? 'Deshecho.' : 'Publicado.')}</b>{' '}
                {t('La web se está actualizando, tarda un minuto más o menos.')}
              </>
            )}
            {envio.fase === 'hecho' && <b>{t(envio.deshecho ? 'La web está como antes.' : 'Ya está en la web.')}</b>}
            {envio.fase === 'tarda' && (
              <>
                <b>{t('Publicado')}</b>
                {t(', pero la web tarda más de lo normal. Mírala dentro de un rato.')}
              </>
            )}
          </p>
          <div className="aviso-botones">
            {tienda.sePuedeDeshacer && (
              <button type="button" className="boton de-texto" onClick={() => void tienda.deshacerPublicacion()}>
                {t('Deshacer')}
              </button>
            )}
            {envio.fase !== 'esperando' && (
              <button
                type="button"
                className="redondo pequeno"
                aria-label={t('Cerrar el aviso')}
                onClick={() => tienda.cerrarAviso()}
              >
                <Icono de="cerrar" />
              </button>
            )}
          </div>
          {envio.fase === 'esperando' && <span className="avance" aria-hidden="true" />}
        </section>
      ) : null}
    </div>
  )
}
