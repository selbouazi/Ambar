/**
 * Estado del panel: lo publicado, lo que se está tocando y el envío. Sin React
 * ni Sanity dentro: Sanity entra por el «puente», y así se puede probar aparte.
 */
import { faltaAlgo, fusionarContenido, listarCambios, mutacionesDe, type Cambio, type Mutacion } from './cambios'
import { claveNueva, type Contenido, type Foto, type Plato } from './tipos'

export interface Puente {
  /** Para guardar en este móvil los cambios a medias. */
  clave: string
  /** Dirección de la web pública. */
  web: string
  leer: () => Promise<Contenido>
  enviar: (mutaciones: Mutacion[]) => Promise<void>
  /** Sube la foto y devuelve su referencia. */
  subirFoto: (foto: Blob) => Promise<string>
  urlFoto: (foto: Foto, ancho: number) => string | null
  /** De cuándo es lo último que enseña la web, o null si no se puede saber. */
  enLaWeb: () => Promise<string | null>
}

/** Por qué no se ha publicado. El texto lo pone el panel, en su idioma. */
export type Motivo = 'sesion' | 'cuenta' | 'internet' | 'otro' | 'nombre' | 'precio'

export type Envio =
  | { fase: 'nada' }
  | { fase: 'enviando' }
  /** `plato`: al que le falta el nombre o el precio. */
  | { fase: 'error'; motivo: Motivo; plato?: Plato }
  /** Publicado; la web pública se está volviendo a generar. */
  | { fase: 'esperando'; deshecho: boolean }
  /** Comprobado: la web ya lo enseña. */
  | { fase: 'hecho'; deshecho: boolean }
  | { fase: 'tarda' }

export interface Estado {
  fase: 'cargando' | 'fallo' | 'listo'
  publicado?: Contenido
  borrador?: Contenido
  cambios: Cambio[]
  envio: Envio
}

const espera = (ms: number) => new Promise((listo) => setTimeout(listo, ms))
const vacio = (v: unknown) =>
  v === undefined || v === null || v === false || v === '' || (Array.isArray(v) && v.length === 0)
const ultimaFecha = (c: Contenido) =>
  [c.local, ...c.secciones]
    .map((d) => d._updatedAt ?? '')
    .sort()
    .at(-1) ?? ''

export class Tienda {
  #estado: Estado = { fase: 'cargando', cambios: [], envio: { fase: 'nada' } }
  #oyentes = new Set<() => void>()
  /** Se está recargando a propósito: no hace falta avisar de que quedan cambios. */
  recargando = false
  /** Cada publicación tiene su turno: si llega otra, la espera de la anterior se deja. */
  #turno = 0
  #ultima: { antes: Contenido; despues: Contenido } | null = null
  #leido = 0
  /** Fotos recién subidas: se enseñan desde el móvil, sin esperar a Sanity. */
  #locales = new Map<string, string>()

  constructor(
    readonly puente: Puente,
    private ritmo = { cada: 4000, maximo: 180_000 },
  ) {}

  suscribir = (oyente: () => void) => {
    this.#oyentes.add(oyente)
    return () => void this.#oyentes.delete(oyente)
  }

  leer = () => this.#estado

  #poner(parte: Partial<Estado>) {
    const e = { ...this.#estado, ...parte }
    if ('publicado' in parte || 'borrador' in parte) {
      e.cambios = e.publicado && e.borrador ? listarCambios(e.publicado, e.borrador) : []
      this.#guardar(e)
    }
    this.#estado = e
    for (const oyente of this.#oyentes) oyente()
  }

  // ── Cambios a medias, en este móvil ──────────────────────────────────────

  get #cajon() {
    return `ambar-panel:${this.puente.clave}`
  }

  #guardar({ publicado, borrador, cambios }: Estado) {
    try {
      if (cambios.length) localStorage.setItem(this.#cajon, JSON.stringify({ publicado, borrador }))
      else localStorage.removeItem(this.#cajon)
    } catch {
      // Navegación privada o sin sitio: se sigue sin guardar.
    }
  }

  #guardado(): { publicado: Contenido; borrador: Contenido } | null {
    try {
      const g = JSON.parse(localStorage.getItem(this.#cajon) ?? 'null')
      return g?.publicado?.secciones && g?.borrador?.secciones ? g : null
    } catch {
      return null
    }
  }

  // ── Leer ─────────────────────────────────────────────────────────────────

  /** Trae lo publicado y pone encima lo que haya a medias. */
  async cargar() {
    if (!this.#estado.publicado) this.#poner({ fase: 'cargando' })
    try {
      await this.#releer()
      this.#poner({ fase: 'listo' })
    } catch (error) {
      console.error(error)
      if (!this.#estado.publicado) this.#poner({ fase: 'fallo' })
    }
  }

  async #releer() {
    const nuevo = await this.puente.leer()
    this.#leido = Date.now()
    // Se miran después de leer: mientras tanto se puede haber tocado algo.
    const previo =
      this.#estado.publicado && this.#estado.borrador
        ? { publicado: this.#estado.publicado, borrador: this.#estado.borrador }
        : this.#guardado()
    const borrador = previo ? fusionarContenido(previo.publicado, previo.borrador, nuevo) : nuevo
    this.#poner({ publicado: nuevo, borrador: structuredClone(borrador) })
  }

  /** Al volver al panel, por si alguien ha cambiado algo desde otro sitio. */
  refrescar() {
    if (this.#estado.fase === 'listo' && this.#estado.envio.fase !== 'enviando' && Date.now() - this.#leido > 15_000)
      void this.cargar()
  }

  // ── Tocar ────────────────────────────────────────────────────────────────

  cambiar(receta: (borrador: Contenido) => void) {
    if (!this.#estado.borrador) return
    const borrador = structuredClone(this.#estado.borrador)
    receta(borrador)
    const { envio } = this.#estado
    this.#poner({ borrador, envio: envio.fase === 'enviando' || envio.fase === 'esperando' ? envio : { fase: 'nada' } })
  }

  cambiarPlato(clave: string, receta: (plato: Plato) => void) {
    const original = this.#estado.publicado?.secciones.flatMap((s) => s.platos ?? []).find((p) => p._key === clave) as
      Record<string, unknown> | undefined
    this.cambiar((c) => {
      const plato = c.secciones.flatMap((s) => s.platos ?? []).find((p) => p._key === clave)
      if (!plato) return
      receta(plato)
      // «Sin marcar» y «no puesto» son lo mismo: que no cuente como cambio.
      const campos = plato as unknown as Record<string, unknown>
      for (const k of Object.keys(campos)) {
        if (!vacio(campos[k]) || !vacio(original?.[k])) continue
        if (original && k in original) campos[k] = original[k]
        else delete campos[k]
      }
    })
  }

  nuevoPlato(seccion: string): string {
    const _key = claveNueva()
    this.cambiar((c) => {
      const s = c.secciones.find((x) => x._id === seccion)
      if (s) s.platos = [...(s.platos ?? []), { _key, _type: 'plato' }]
    })
    return _key
  }

  borrarPlato(clave: string) {
    this.cambiar((c) => {
      for (const s of c.secciones)
        if (s.platos?.some((p) => p._key === clave)) s.platos = s.platos.filter((p) => p._key !== clave)
    })
  }

  deshacer(cambio: Cambio) {
    this.cambiar(cambio.deshacer)
  }

  deshacerTodo() {
    this.#poner({ borrador: structuredClone(this.#estado.publicado), envio: { fase: 'nada' } })
  }

  // ── Fotos ────────────────────────────────────────────────────────────────

  async subirFoto(clave: string, foto: Blob) {
    const ref = await this.puente.subirFoto(foto)
    if (!this.#locales.has(ref)) this.#locales.set(ref, URL.createObjectURL(foto))
    this.cambiarPlato(clave, (p) => {
      p.foto = { _type: 'image', asset: { _type: 'reference', _ref: ref } }
    })
  }

  urlFoto(foto: Foto | undefined, ancho: number) {
    if (!foto?.asset) return null
    return this.#locales.get(foto.asset._ref) ?? this.puente.urlFoto(foto, ancho)
  }

  // ── Publicar ─────────────────────────────────────────────────────────────

  async publicar(deshecho = false): Promise<boolean> {
    if (this.#estado.envio.fase === 'enviando' || !this.#estado.cambios.length) return false
    const falta = faltaAlgo(this.#estado.borrador!)
    if (falta) {
      this.#poner({ envio: { fase: 'error', ...falta } })
      return false
    }
    this.#poner({ envio: { fase: 'enviando' } })
    try {
      // Se parte de lo último: si un intento anterior llegó a Sanity sin que
      // el móvil se enterara, no se manda dos veces.
      await this.#releer()
      const { publicado: antes, borrador: despues } = this.#estado as Required<Estado>
      const lista = mutacionesDe(antes, despues)
      if (lista.length) await this.puente.enviar(lista)
      this.#ultima = { antes, despues }
      // Lo tocado mientras se enviaba se queda como cambio pendiente.
      this.#poner({ publicado: despues, borrador: this.#estado.borrador, envio: { fase: 'esperando', deshecho } })
    } catch (error) {
      console.error(error)
      this.#poner({ envio: { fase: 'error', motivo: motivoDelFallo(error) } })
      return false
    }
    // Sin la fecha de lo publicado no se puede asegurar que la web ya lo enseña.
    const leido = await this.#releer().then(
      () => true,
      () => false,
    )
    void this.#esperarWeb(leido ? ultimaFecha(this.#estado.publicado!) : '', deshecho)
    return true
  }

  /** Mira la web pública hasta que enseña lo que se acaba de publicar. */
  async #esperarWeb(fecha: string, deshecho: boolean) {
    const turno = ++this.#turno
    const inicio = Date.now()
    while (Date.now() - inicio < this.ritmo.maximo) {
      await espera(this.ritmo.cada)
      const web = await this.puente.enLaWeb().catch(() => null)
      if (turno !== this.#turno) return
      if (web && fecha && web >= fecha) {
        if (this.#estado.envio.fase === 'esperando') this.#poner({ envio: { fase: 'hecho', deshecho } })
        return
      }
    }
    if (this.#estado.envio.fase === 'esperando') this.#poner({ envio: { fase: 'tarda' } })
  }

  get sePuedeDeshacer() {
    return Boolean(this.#ultima)
  }

  /** «Me he equivocado»: deja como estaba lo último que se publicó. */
  async deshacerPublicacion() {
    if (!this.#ultima) return false
    const { antes, despues } = this.#ultima
    this.cambiar((c) => void Object.assign(c, fusionarContenido(despues, antes, c)))
    const hecho = await this.publicar(true)
    if (hecho) this.#ultima = null
    return hecho
  }

  /** Al recargar, Sanity pide la cuenta. Los cambios a medias están guardados. */
  volverAEntrar() {
    this.recargando = true
    location.reload()
  }

  cerrarAviso() {
    this.#turno++
    this.#poner({ envio: { fase: 'nada' } })
  }
}

function motivoDelFallo(error: unknown): Motivo {
  const codigo = (error as { statusCode?: number } | null)?.statusCode
  if (codigo === 401) return 'sesion'
  if (codigo === 403) return 'cuenta'
  // Sin conexión no hay código: Chrome dice «Failed to fetch»; Safari, «Load failed»; Firefox, «NetworkError».
  const sinRed =
    !codigo && /failed to fetch|load failed|networkerror|timed? ?out/i.test(String((error as Error | null)?.message))
  return sinRed || navigator.onLine === false ? 'internet' : 'otro'
}
