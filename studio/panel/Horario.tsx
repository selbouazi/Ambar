import { useState } from 'react'
import { useContenido, useHabla, useTienda } from './contexto'
import { Icono } from './Iconos'
import { Elegir, Ficha, Hoja, Hora } from './piezas'
import { diaDeLaSemana, estaCerrado, hoy } from './textos'
import { DIAS, type DiaId, type Horas } from './tipos'

const minutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3))
/** La raya de cada día va de las 8 de la mañana a las 12 de la noche. */
const [INICIO, FIN] = [8 * 60, 24 * 60]
const enRaya = (h: string) => Math.min(100, Math.max(0, ((minutos(h) - INICIO) / (FIN - INICIO)) * 100))

export function Horario({ onDia, onDias }: { onDia: (d: DiaId) => void; onDias: () => void }) {
  const { t, horasDe } = useHabla()
  const { borrador, tocado } = useContenido()
  const deHoy = diaDeLaSemana(hoy())
  return (
    <>
      <p className="nota">{t('El horario de cada semana. Toca un día para cambiarlo.')}</p>
      <ul className="semana">
        {DIAS.map(({ id, nombre }) => {
          const h = borrador.local.horario?.[id]
          const cerrado = estaCerrado(h)
          const cambiado = tocado(`horario:${id}`)
          return (
            <li key={id}>
              <button
                type="button"
                data-hoy={id === deHoy || undefined}
                data-cerrado={cerrado || undefined}
                data-cambiado={cambiado || undefined}
                onClick={() => onDia(id)}
              >
                <b>
                  {t(nombre)}
                  {id === deHoy && <small>{t('hoy')}</small>}
                  {cambiado && <small className="pendiente">{t('Sin publicar')}</small>}
                </b>
                <span>{horasDe(h)}</span>
                <i aria-hidden="true">
                  {!cerrado && (
                    <i
                      style={{
                        insetInlineStart: `${enRaya(h!.abre!)}%`,
                        insetInlineEnd: `${100 - enRaya(h!.cierra!)}%`,
                      }}
                    />
                  )}
                </i>
              </button>
            </li>
          )
        })}
      </ul>
      <button type="button" className="atajo" onClick={onDias}>
        <Icono de="calendario" />
        <span>
          {t('¿Cierras por fiesta o vacaciones?')}
          <b>{t('Ponlo en Días cerrados')}</b>
        </span>
        <Icono de="adelante" />
      </button>
    </>
  )
}

export function HojaDia({ dia, onCerrar }: { dia: DiaId; onCerrar: () => void }) {
  const tienda = useTienda()
  const { t, losDias, letraDe } = useHabla()
  const { publicado, borrador } = useContenido()
  const [tambien, setTambien] = useState<ReadonlySet<DiaId>>(new Set())
  const h = borrador.local.horario?.[dia]
  const cerrado = estaCerrado(h)
  const este = DIAS.find((d) => d.id === dia)!
  // Al abrir un día que estaba cerrado, se propone el horario de otro que abra.
  const modelo = DIAS.map((d) => borrador.local.horario?.[d.id]).find((x) => !estaCerrado(x))
  const abre = h?.abre ?? modelo?.abre ?? '12:30'
  const cierra = h?.cierra ?? modelo?.cierra ?? '24:00'

  const poner = (nuevo: Horas, dias: Iterable<DiaId> = [dia, ...tambien]) =>
    tienda.cambiar((c) => {
      c.local.horario ??= {}
      for (const d of dias) c.local.horario[d] = { ...c.local.horario[d], _type: 'diaHorario', ...nuevo }
    })

  const juntar = (d: DiaId) => {
    const otros = new Set(tambien)
    if (otros.delete(d)) {
      // Se quita: ese día vuelve a como está publicado.
      tienda.cambiar((c) => {
        c.local.horario = { ...c.local.horario, [d]: structuredClone(publicado.local.horario?.[d]) }
      })
    } else {
      otros.add(d)
      poner(cerrado ? { cerrado: true } : { cerrado: false, abre, cierra }, [d])
    }
    setTambien(otros)
  }

  return (
    <Hoja titulo={t(este.nombre)} onCerrar={onCerrar} de="horario:">
      <Elegir
        titulo={t('¿Abres los {0}?', losDias(este))}
        enFila
        opciones={[
          { valor: 'abierto', nombre: t('Abierto') },
          { valor: 'cerrado', nombre: t('Cerrado') },
        ]}
        valor={cerrado ? 'cerrado' : 'abierto'}
        onElegir={(v) => poner(v === 'cerrado' ? { cerrado: true } : { cerrado: false, abre, cierra })}
      />
      {!cerrado && (
        <div className="horas">
          <Hora
            etiqueta={t('Abre')}
            valor={abre}
            hasta={cierra}
            onCambiar={(v) => poner({ cerrado: false, abre: v, cierra })}
          />
          <Hora
            etiqueta={t('Cierra')}
            valor={cierra}
            desde={abre}
            onCambiar={(v) => poner({ cerrado: false, abre, cierra: v })}
          />
        </div>
      )}
      <fieldset className="fichas de-dias">
        <legend>{t('Poner lo mismo en otros días')}</legend>
        <div>
          {DIAS.map((d) => (
            <Ficha
              key={d.id}
              etiqueta={t(d.nombre)}
              encendida={d.id === dia || tambien.has(d.id)}
              fija={d.id === dia}
              onCambiar={() => juntar(d.id)}
            >
              {letraDe(d)}
            </Ficha>
          ))}
        </div>
      </fieldset>
    </Hoja>
  )
}
