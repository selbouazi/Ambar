import { site } from '../data/site'
import { useLang, useSiteText, useT } from '../i18n'
import { useEffect, useState } from 'react'
import { getMadridNow, getOpenState, prettyTime, upcomingSpecialDays, WEEK } from '../lib/hours'
import { textoDiaEspecial } from '../lib/resumen-horario'

/** Recalcula el estado cada minuto (hora de Madrid). */
function useOpenState() {
  // El HTML se genera al compilar: la hora real solo se conoce en el navegador.
  const lang = useLang()
  const [state, setState] = useState(null)
  useEffect(() => {
    setState(getOpenState(new Date(), lang))
    const id = window.setInterval(() => setState(getOpenState(new Date(), lang)), 60_000)
    return () => window.clearInterval(id)
  }, [lang])
  return state
}

/** Festivos y días especiales del panel en el próximo mes, ya en frases. */
function useSpecialDays() {
  // Depende del día de hoy: solo en el navegador.
  const lang = useLang()
  const [lineas, setLineas] = useState([])
  useEffect(() => setLineas(upcomingSpecialDays().map((dia) => textoDiaEspecial(dia, lang))), [lang])
  return lineas
}

/** Estado en vivo («Abierto ahora…») y, debajo, el horario resumido y los festivos que vienen. */
export function LiveStatus({ className = '', showDetail = false, tone = 'dark' }) {
  const light = tone === 'light'
  const state = useOpenState()
  const especiales = useSpecialDays()
  const t = useT()
  const { hoursSummary } = useSiteText()
  const dot = state?.open ? 'bg-open' : light ? 'bg-gold-700' : 'bg-gold-500'
  return (
    <div className={className}>
      <p
        role="status"
        className={`flex items-center gap-2.5 text-[15px] font-medium ${light ? 'text-ink' : 'text-cream-50'}`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-2 w-2 shrink-0 rounded-full ${dot}`}
        />
        {/* Hueco reservado hasta saber la hora: nada se mueve al rellenarlo. */}
        <span className={state ? undefined : 'invisible'}>
          {state ? state.label : t('Abierto ahora, cierra a las 24:00', 'Obert ara, tanca a les 24:00')}
        </span>
      </p>
      <p className={`mt-1 ps-[18px] text-[14px] ${light ? 'text-ink-mute' : 'text-cream-200'}`}>
        {hoursSummary}
      </p>
      {especiales.length > 0 && (
        <ul className={`mt-2 space-y-1 ps-[18px] text-[14px] font-semibold ${light ? 'text-gold-700' : 'text-amber-300'}`}>
          {especiales.map((linea) => (
            <li key={linea}>{linea}</li>
          ))}
        </ul>
      )}
      {showDetail && (
        <p className={`mt-1.5 text-[14px] ${light ? 'text-ink-mute' : 'text-cream-200'}`}>
          {t(
            'En festivos el horario puede cambiar. Llámanos si vienes desde lejos.',
            'Els festius l’horari pot canviar. Truca’ns si vens de lluny.',
          )}
        </p>
      )}
    </div>
  )
}

/** Tabla de horario con el día actual resaltado. */
export function HoursTable({ className = '', tone = 'dark' }) {
  const [today, setToday] = useState(null)
  useEffect(() => setToday(getMadridNow().dayKey), [])
  const t = useT()
  const { dayLabels } = useSiteText()
  const light = tone === 'light'

  return (
    <div className={className}>
      <table className="w-full border-collapse text-start">
        <caption className="sr-only">
          {t('Horario semanal de', 'Horari setmanal de')} {site.name}
        </caption>
        <tbody>
          {WEEK.map((key) => {
            const day = site.hours.find((d) => d.key === key)
            const isToday = key === today
            return (
              <tr
                key={key}
                className={
                  isToday
                    ? 'bg-gold-700 text-cream-50'
                    : `border-b last:border-0 ${light ? 'border-ink/12 text-ink' : 'border-cream-100/12 text-cream-100'}`
                }
              >
                <th
                  scope="row"
                  className={`py-3 ps-4 pe-3 text-start text-[15px] font-medium ${
                    isToday ? 'text-cream-50' : light ? 'text-ink' : 'text-cream-50'
                  }`}
                >
                  {dayLabels[key]}
                  {isToday && <span className="ms-2 text-[13px] font-medium">{t('hoy', 'avui')}</span>}
                </th>
                <td
                  className={`py-3 pe-4 text-end text-[14px] ${
                    isToday ? 'text-cream-50' : light ? 'text-ink-soft' : 'text-cream-200'
                  }`}
                >
                  {day.closed ? (
                    <span className={isToday ? 'text-cream-50' : light ? 'text-ink-mute' : 'text-cream-200'}>
                      {t('Cerrado', 'Tancat')}
                    </span>
                  ) : day.confirmed && day.opens && day.closes ? (
                    <>
                      {t('De', 'De')} {prettyTime(day.opens)} {t('a', 'a')} {prettyTime(day.closes)}
                    </>
                  ) : day.opens ? (
                    <>
                      {t('Desde las', 'Des de les')} {prettyTime(day.opens)},{' '}
                      {t('cierre por confirmar', 'tancament per confirmar')}
                    </>
                  ) : (
                    t('Por confirmar', 'Per confirmar')
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Aviso de cuscús, sin cálculo en vivo. */
export function CouscousNotice({ className = '', tone = 'dark' }) {
  const light = tone === 'light'
  const t = useT()
  return (
    <p className={className}>
      <span className={`font-semibold ${light ? 'text-gold-700' : 'text-gold-400'}`}>
        {t('Solo los viernes.', 'Només els divendres.')}
      </span>{' '}
      <span className={light ? 'text-ink-soft' : 'text-cream-200'}>
        {t('Se prepara ese día y se sirve mientras dure la olla.', 'Es prepara aquell dia i se serveix mentre en quedi.')}
      </span>
    </p>
  )
}
