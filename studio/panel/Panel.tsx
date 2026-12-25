import { useEffect, useState } from 'react'
import logo from '../../public/brand/ambar-logo-160.webp'
import { Carta, HojaPlato } from './Carta'
import type { Pantalla } from './cambios'
import { HablaContext, TiendaContext, useEstado, useHabla, useTienda } from './contexto'
import { Dias, HojaFecha } from './Dias'
import { HojaDia, Horario } from './Horario'
import { Icono, type NombreIcono } from './Iconos'
import { FranjaPublicar, Hoja } from './piezas'
import { HojaRed, Redes } from './Redes'
import { guardarIdioma, HABLA, idiomaGuardado, type Frase, type Idioma } from './textos'
import type { Tienda } from './tienda'
import type { DiaId } from './tipos'
import './panel.css'

const PANTALLAS: { id: Pantalla; nombre: Frase; icono: NombreIcono; enLaWeb: string }[] = [
  { id: 'carta', nombre: 'Carta', icono: 'cubiertos', enLaWeb: '/carta' },
  { id: 'horario', nombre: 'Horario', icono: 'reloj', enLaWeb: '/el-local#horario' },
  { id: 'dias', nombre: 'Días cerrados', icono: 'calendario', enLaWeb: '/el-local#horario' },
  { id: 'redes', nombre: 'Redes', icono: 'redes', enLaWeb: '/' },
]

export const esPantalla = (v: unknown): v is Pantalla => PANTALLAS.some((p) => p.id === v)

/** Lo que hay abierto encima de la pantalla. */
type Abierto =
  | { que: 'plato'; clave: string }
  | { que: 'dia'; dia: DiaId }
  | { que: 'fecha'; fecha: string }
  | { que: 'red'; id: string }
  | { que: 'cambios' }
  | null

interface PanelProps {
  tienda: Tienda
  pantalla: Pantalla
  onPantalla: (p: Pantalla) => void
  /** Enlaces pequeños del final: el panel completo de Sanity y salir. */
  extras?: { texto: Frase; accion: () => void }[]
}

export function Panel({ tienda, ...resto }: PanelProps) {
  const [idioma, setIdioma] = useState(idiomaGuardado)
  useEffect(() => {
    void tienda.cargar()
    const alVolver = () => document.visibilityState === 'visible' && tienda.refrescar()
    document.addEventListener('visibilitychange', alVolver)
    return () => document.removeEventListener('visibilitychange', alVolver)
  }, [tienda])
  return (
    <TiendaContext.Provider value={tienda}>
      <HablaContext.Provider value={HABLA[idioma]}>
        <Dentro
          {...resto}
          onIdioma={(nuevo) => {
            guardarIdioma(nuevo)
            setIdioma(nuevo)
          }}
        />
      </HablaContext.Provider>
    </TiendaContext.Provider>
  )
}

function Dentro({
  pantalla,
  onPantalla,
  onIdioma,
  extras = [],
}: Omit<PanelProps, 'tienda'> & { onIdioma: (i: Idioma) => void }) {
  const tienda = useTienda()
  const { t, idioma, lang, dir } = useHabla()
  const { fase, cambios } = useEstado()
  const [abierto, setAbierto] = useState<Abierto>(null)
  const [seccion, setSeccion] = useState<string>()
  const actual = PANTALLAS.find((p) => p.id === pantalla)!
  const cerrar = () => setAbierto(null)

  // Al cambiar de pantalla o de sección se empieza por arriba.
  useEffect(() => {
    document.querySelector('.panel > .cuerpo')?.scrollTo(0, 0)
  }, [pantalla, seccion])

  // Si cierra el navegador con cosas sin publicar, se avisa (y se guardan igualmente).
  const aMedias = cambios.length > 0
  useEffect(() => {
    if (!aMedias) return
    const avisar = (e: BeforeUnloadEvent) => {
      if (!tienda.recargando) e.preventDefault()
    }
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [aMedias, tienda])

  return (
    <div className="panel" lang={lang} dir={dir} data-pantalla={pantalla}>
      <div className="cuerpo">
        <header className="cabecera">
          <img src={logo} alt="" width="160" height="118" />
          <h1>{t(actual.nombre)}</h1>
          <a
            href={`${tienda.puente.web}${actual.enLaWeb}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('Ver la web')}
          >
            <span className="largo">{t('Ver la web')}</span>
            <span className="corto">{t('Web')}</span>
            <Icono de="fuera" lado={18} />
          </a>
          {idioma === 'ar' ? (
            <button type="button" className="idioma" lang="es" onClick={() => onIdioma('es')}>
              Español
            </button>
          ) : (
            <button type="button" className="idioma" lang="ar-MA" onClick={() => onIdioma('ar')}>
              عربي
            </button>
          )}
        </header>
        <main>
          {fase === 'cargando' && (
            <p className="espera" role="status">
              {t('Abriendo tu carta…')}
            </p>
          )}
          {fase === 'fallo' && (
            <div className="espera" role="alert">
              <p>{t('No se ha podido abrir tu carta. Mira si tienes internet.')}</p>
              <button type="button" className="boton principal" onClick={() => void tienda.cargar()}>
                {t('Probar otra vez')}
              </button>
            </div>
          )}
          {fase === 'listo' && (
            <>
              {pantalla === 'carta' && (
                <Carta
                  activa={seccion}
                  onActiva={setSeccion}
                  onPlato={(clave) => setAbierto({ que: 'plato', clave })}
                />
              )}
              {pantalla === 'horario' && (
                <Horario onDia={(dia) => setAbierto({ que: 'dia', dia })} onDias={() => onPantalla('dias')} />
              )}
              {pantalla === 'dias' && <Dias onFecha={(fecha) => setAbierto({ que: 'fecha', fecha })} />}
              {pantalla === 'redes' && <Redes onRed={(id) => setAbierto({ que: 'red', id })} />}
            </>
          )}
        </main>
        {extras.length > 0 && (
          <footer className="extras">
            {extras.map((e) => (
              <button key={e.texto} type="button" onClick={e.accion}>
                {t(e.texto)}
              </button>
            ))}
          </footer>
        )}
      </div>

      <FranjaPublicar
        onVer={() => setAbierto({ que: 'cambios' })}
        onPlato={(clave) => setAbierto({ que: 'plato', clave })}
      />
      <nav className="pestanas" aria-label={t('Partes del panel')}>
        {PANTALLAS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-current={p.id === pantalla ? 'page' : undefined}
            onClick={() => onPantalla(p.id)}
          >
            <span>
              <Icono de={p.icono} lado={26} />
            </span>
            {t(p.nombre)}
          </button>
        ))}
      </nav>

      {abierto?.que === 'plato' && <HojaPlato key={abierto.clave} clave={abierto.clave} onCerrar={cerrar} />}
      {abierto?.que === 'dia' && <HojaDia dia={abierto.dia} onCerrar={cerrar} />}
      {abierto?.que === 'fecha' && <HojaFecha fecha={abierto.fecha} onCerrar={cerrar} />}
      {abierto?.que === 'red' && <HojaRed id={abierto.id} onCerrar={cerrar} />}
      {abierto?.que === 'cambios' && <HojaCambios onCerrar={cerrar} />}
    </div>
  )
}

/** Repaso de lo que se va a publicar. Cada cosa se puede deshacer aparte. */
function HojaCambios({ onCerrar }: { onCerrar: () => void }) {
  const tienda = useTienda()
  const habla = useHabla()
  const { t } = habla
  const { cambios } = useEstado()
  return (
    <Hoja titulo={t('Cambios sin publicar')} onCerrar={onCerrar} de="">
      {cambios.length === 0 && <p className="nota">{t('No queda nada por publicar.')}</p>}
      <ul className="cambios">
        {cambios.map((c) => (
          <li key={c.id}>
            <div>
              <b>
                <bdi>{c.titulo(habla)}</bdi>
              </b>
              {c.detalles(habla).map((d, i) => (
                <p key={i}>
                  {d.texto}
                  {d.ahora && (
                    <>
                      {d.antes && (
                        <>
                          <del>
                            <span className="solo-lector">{t('Antes:')} </span>
                            <bdi>{d.antes}</bdi>
                          </del>{' '}
                        </>
                      )}
                      <ins>
                        <span className="solo-lector">{t('Ahora:')} </span>
                        <bdi>{d.ahora}</bdi>
                      </ins>
                    </>
                  )}
                </p>
              ))}
            </div>
            <button type="button" className="boton suave" onClick={() => tienda.deshacer(c)}>
              {t('Deshacer')}
            </button>
          </li>
        ))}
      </ul>
      {cambios.length > 1 && (
        <button type="button" className="boton de-texto peligro" onClick={() => tienda.deshacerTodo()}>
          {t('Deshacer todo')}
        </button>
      )}
    </Hoja>
  )
}
