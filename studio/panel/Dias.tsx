import { useState } from 'react'
import { useContenido, useHabla, useTienda } from './contexto'
import { Icono } from './Iconos'
import { Elegir, Ficha, Hoja, Hora, MasMenos } from './piezas'
import { diaDeLaSemana, diasEntre, estaCerrado, hoy, sumarDias } from './textos'
import { claveNueva, DIAS, type Contenido, type DiaEspecial } from './tipos'

/** Con su traducción, para que la web en catalán y en árabe también lo diga bien. */
const MOTIVOS = [
  { motivo: 'Navidad', motivoCa: 'Nadal', motivoAr: 'عيد الميلاد' },
  { motivo: 'Año Nuevo', motivoCa: 'Any Nou', motivoAr: 'رأس السنة' },
  { motivo: 'Vacaciones', motivoCa: 'Vacances', motivoAr: 'عطلة' },
  { motivo: 'Ramadán', motivoCa: 'Ramadà', motivoAr: 'رمضان' },
  { motivo: 'Fin del Ramadán', motivoCa: 'Final del Ramadà', motivoAr: 'عيد الفطر' },
  { motivo: 'Fiesta del Cordero', motivoCa: 'Festa del Xai', motivoAr: 'عيد الأضحى' },
  { motivo: 'Fiesta local', motivoCa: 'Festa local', motivoAr: 'عيد محلي' },
] as const

const finDe = (d: DiaEspecial) => (d.hasta && d.desde && d.hasta > d.desde ? d.hasta : d.desde) ?? ''
/** El día especial que toca en una fecha, si lo hay. */
const especialDe = (c: Contenido, ymd: string) =>
  c.local.diasEspeciales?.find((d) => d.desde && d.desde <= ymd && ymd <= finDe(d))
const mesDe = (ymd: string) => `${ymd.slice(0, 7)}-01`
const otroMes = (mes: string, n: number) => {
  const total = Number(mes.slice(0, 4)) * 12 + Number(mes.slice(5, 7)) - 1 + n
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}-01`
}

export function Dias({ onFecha }: { onFecha: (ymd: string) => void }) {
  const { t, coma, fechaLarga, fechasDe, horasDe, motivoDe, nombreMes, letraDe } = useHabla()
  const { borrador, tocado } = useContenido()
  const deHoy = hoy()
  const [mes, setMes] = useState(mesDe(deHoy))
  const [primero, ultimo] = [mes, sumarDias(otroMes(mes, 1), -1)]
  const huecos = DIAS.findIndex((d) => d.id === diaDeLaSemana(primero))
  const fechas = Array.from({ length: diasEntre(primero, ultimo) + 1 }, (_, i) => sumarDias(primero, i))
  const proximos = (borrador.local.diasEspeciales ?? [])
    .filter((d) => d.desde && finDe(d) >= deHoy)
    .sort((a, b) => a.desde!.localeCompare(b.desde!))
  const hoyCerrado = (() => {
    const e = especialDe(borrador, deHoy)
    return e ? estaCerrado(e, true) : estaCerrado(borrador.local.horario?.[diaDeLaSemana(deHoy)])
  })()

  return (
    <>
      <p className="nota">{t('Toca un día para cerrarlo o para ponerle otro horario.')}</p>
      <section className="calendario" aria-label={t('Calendario')}>
        <header>
          <button
            type="button"
            className="redondo pequeno"
            aria-label={t('Mes anterior')}
            disabled={mes <= mesDe(deHoy)}
            onClick={() => setMes(otroMes(mes, -1))}
          >
            <Icono de="atras" />
          </button>
          <h2 aria-live="polite">{nombreMes(mes)}</h2>
          <button
            type="button"
            className="redondo pequeno"
            aria-label={t('Mes siguiente')}
            onClick={() => setMes(otroMes(mes, 1))}
          >
            <Icono de="adelante" />
          </button>
        </header>
        <div className="letras" aria-hidden="true">
          {DIAS.map((d) => (
            <span key={d.id}>{letraDe(d)}</span>
          ))}
        </div>
        <div className="fechas">
          {fechas.map((f, i) => {
            const e = especialDe(borrador, f)
            const semanal = borrador.local.horario?.[diaDeLaSemana(f)]
            const tipo = e
              ? estaCerrado(e, true)
                ? 'cerrado'
                : 'distinto'
              : estaCerrado(semanal)
                ? 'siempre-cerrado'
                : 'abierto'
            const dice = e ? `${horasDe(e, true)}${e.motivo ? coma + motivoDe(e) : ''}` : horasDe(semanal)
            return (
              <button
                key={f}
                type="button"
                style={i === 0 ? { gridColumnStart: huecos + 1 } : undefined}
                data-tipo={tipo}
                data-hoy={f === deHoy || undefined}
                data-sigue={(e && e.desde! < f && diaDeLaSemana(f) !== 'lunes') || undefined}
                disabled={f < deHoy}
                aria-label={`${fechaLarga(f)}: ${dice}`}
                onClick={() => onFecha(f)}
              >
                {Number(f.slice(8))}
              </button>
            )
          })}
        </div>
        <ul className="leyenda">
          <li data-tipo="cerrado">{t('Cerrado')}</li>
          <li data-tipo="distinto">{t('Otro horario')}</li>
          {DIAS.some((d) => estaCerrado(borrador.local.horario?.[d.id])) && (
            <li data-tipo="siempre-cerrado">{t('Cierra cada semana')}</li>
          )}
        </ul>
      </section>

      <button type="button" className="atajo" onClick={() => onFecha(deHoy)}>
        <Icono de="reloj" />
        <span>
          {t(hoyCerrado ? 'Hoy está cerrado' : '¿Hoy no abres?')}
          <b>{t(hoyCerrado ? 'Cambiar el día de hoy' : 'Cerrar hoy')}</b>
        </span>
        <Icono de="adelante" />
      </button>

      {proximos.length > 0 && (
        <section className="proximos">
          <h2>{t('Lo que viene')}</h2>
          <ul>
            {proximos.map((d) => (
              <li key={d._key}>
                <button
                  type="button"
                  data-cambiado={tocado(`dia:${d._key}`) || undefined}
                  onClick={() => onFecha(d.desde! < deHoy ? deHoy : d.desde!)}
                >
                  <b>{fechasDe(d)}</b>
                  <span>
                    {horasDe(d, true)}
                    {d.motivo && (
                      <>
                        {coma}
                        <bdi>{motivoDe(d)}</bdi>
                      </>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

type Tipo = 'normal' | 'cerrado' | 'distinto'

export function HojaFecha({ fecha, onCerrar }: { fecha: string; onCerrar: () => void }) {
  const tienda = useTienda()
  const { t, dias, fechaCorta, fechaLarga, horasDe } = useHabla()
  const { borrador } = useContenido()
  // La clave se fija al abrir: mover el final de unas vacaciones no cambia de día especial.
  const [clave] = useState(() => especialDe(borrador, fecha)?._key ?? claveNueva())
  const dia = borrador.local.diasEspeciales?.find((d) => d._key === clave)
  const [otro, setOtro] = useState(Boolean(dia?.motivo && !MOTIVOS.some((m) => m.motivo === dia.motivo)))
  const semanal = borrador.local.horario?.[diaDeLaSemana(fecha)]
  const tipo: Tipo = !dia ? 'normal' : estaCerrado(dia, true) ? 'cerrado' : 'distinto'
  const desde = dia?.desde ?? fecha
  const hasta = dia ? finDe(dia) : fecha
  const largo = diasEntre(desde, hasta) + 1
  // Unas vacaciones no pueden pisar el siguiente día especial.
  const tope = (borrador.local.diasEspeciales ?? [])
    .filter((d) => d._key !== clave && d.desde && d.desde > desde)
    .map((d) => d.desde!)
    .sort()[0]

  const cambiar = (receta: (d: DiaEspecial) => void) =>
    tienda.cambiar((c) => {
      c.local.diasEspeciales ??= []
      let d = c.local.diasEspeciales.find((x) => x._key === clave)
      if (!d) c.local.diasEspeciales.push((d = { _key: clave, _type: 'diaEspecial', desde: fecha, cerrado: true }))
      receta(d)
    })

  const elegir = (t: Tipo) => {
    if (t === 'normal')
      tienda.cambiar((c) => void (c.local.diasEspeciales = c.local.diasEspeciales?.filter((d) => d._key !== clave)))
    else if (t === 'cerrado') cambiar((d) => void (d.cerrado = true))
    else
      cambiar((d) => {
        d.cerrado = false
        d.abre ??= semanal?.abre ?? '12:30'
        d.cierra ??= semanal?.cierra ?? '24:00'
      })
  }

  const alargar = (n: number) =>
    cambiar((d) => {
      const fin = sumarDias(finDe(d), n)
      if (fin > d.desde!) d.hasta = fin
      else delete d.hasta
    })

  const ponerMotivo = (m: Pick<DiaEspecial, 'motivo' | 'motivoCa' | 'motivoAr'>) =>
    cambiar((d) => {
      for (const k of ['motivo', 'motivoCa', 'motivoAr'] as const) {
        if (m[k]) d[k] = m[k]
        else delete d[k]
      }
    })

  return (
    <Hoja
      titulo={largo > 1 ? t('Desde el {0}', fechaCorta(desde)) : fechaLarga(desde)}
      onCerrar={onCerrar}
      de={`dia:${clave}`}
    >
      <Elegir
        titulo={t(largo > 1 ? '¿Qué pasa esos días?' : '¿Qué pasa ese día?')}
        opciones={[
          { valor: 'normal', nombre: t('Como siempre'), ayuda: horasDe(semanal) },
          { valor: 'cerrado', nombre: t('Cerrado') },
          { valor: 'distinto', nombre: t('Otro horario') },
        ]}
        valor={tipo}
        onElegir={elegir}
      />
      {tipo === 'distinto' && dia && (
        <div className="horas">
          <Hora
            etiqueta={t('Abre')}
            valor={dia.abre!}
            hasta={dia.cierra}
            onCambiar={(v) => cambiar((d) => void (d.abre = v))}
          />
          <Hora
            etiqueta={t('Cierra')}
            valor={dia.cierra!}
            desde={dia.abre}
            onCambiar={(v) => cambiar((d) => void (d.cierra = v))}
          />
        </div>
      )}
      {tipo !== 'normal' && (
        <>
          <div className="hora">
            <span className="hora-nombre">{t('¿Hasta qué día?')}</span>
            <MasMenos
              menos={t('Un día menos')}
              mas={t('Un día más')}
              sinMenos={largo <= 1}
              sinMas={Boolean(tope && sumarDias(hasta, 1) >= tope)}
              onMenos={() => alargar(-1)}
              onMas={() => alargar(1)}
            >
              <output className="valor texto">
                {largo === 1 ? t('Solo ese día') : fechaCorta(hasta)}
                {largo > 1 && <small>{dias(largo)}</small>}
              </output>
            </MasMenos>
          </div>
          <fieldset className="fichas">
            <legend>{t('¿Por qué? Si lo pones, sale en la web')}</legend>
            <div>
              {MOTIVOS.map((m) => {
                const puesto = !otro && dia?.motivo === m.motivo
                return (
                  <Ficha
                    key={m.motivo}
                    encendida={puesto}
                    onCambiar={() => {
                      setOtro(false)
                      ponerMotivo(puesto ? {} : m)
                    }}
                  >
                    {t(m.motivo)}
                  </Ficha>
                )
              })}
              <Ficha
                encendida={otro}
                onCambiar={() => {
                  setOtro(!otro)
                  ponerMotivo({})
                }}
              >
                {t('Otra cosa')}
              </Ficha>
            </div>
          </fieldset>
          {otro && (
            <label className="campo">
              {t('Escribe el motivo')}
              <input
                type="text"
                dir="auto"
                value={dia?.motivo ?? ''}
                autoComplete="off"
                enterKeyHint="done"
                maxLength={60}
                placeholder={t('Por ejemplo, reforma')}
                onChange={(e) => ponerMotivo({ motivo: e.target.value })}
              />
            </label>
          )}
        </>
      )}
    </Hoja>
  )
}
