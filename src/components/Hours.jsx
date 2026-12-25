import { useEffect, useState } from 'react'
import { site } from '../data/site'
import { useLang, useSiteText, useT } from '../i18n'
import { getMadridNow, getOpenState, prettyTime, upcomingSpecialDays } from '../lib/hours'
import { textoDiaEspecial } from '../lib/resumen-horario'

// El HTML se genera al compilar: lo que depende de la hora o del día se calcula en el navegador.

/** Si está abierto ahora mismo. Se vuelve a mirar cada minuto. */
function useOpenState() {
  const lang = useLang()
  const [state, setState] = useState(null)
  useEffect(() => {
    const mirar = () => setState(getOpenState(new Date(), lang))
    mirar()
    const id = window.setInterval(mirar, 60_000)
    return () => window.clearInterval(id)
  }, [lang])
  return state
}

/** Festivos y días especiales del próximo mes, ya en frases. */
function useSpecialDays() {
  const lang = useLang()
  const [frases, setFrases] = useState([])
  useEffect(() => setFrases(upcomingSpecialDays().map((dia) => textoDiaEspecial(dia, lang))), [lang])
  return frases
}

const TONOS = {
  dark: { punto: 'bg-gold-500', estado: 'text-cream-50', horario: 'text-cream-200', especiales: 'text-amber-300' },
  light: { punto: 'bg-gold-700', estado: 'text-ink', horario: 'text-ink-mute', especiales: 'text-gold-700' },
}

/** «Abierto ahora, cierra a las 24:00» y, debajo, el horario resumido y los festivos que vienen. */
export function LiveStatus({ className = '', tone = 'dark' }) {
  const t = useT()
  const state = useOpenState()
  const especiales = useSpecialDays()
  const { hoursSummary } = useSiteText()
  const color = TONOS[tone]
  return (
    <div className={className}>
      <p role="status" className={`flex items-center gap-2.5 text-[15px] font-medium ${color.estado}`}>
        <span
          aria-hidden="true"
          className={`inline-block h-2 w-2 shrink-0 rounded-full ${state?.open ? 'bg-open' : color.punto}`}
        />
        {/* Hueco reservado hasta saber la hora: nada se mueve al rellenarlo. */}
        <span className={state ? undefined : 'invisible'}>
          {state ? state.label : t('Abierto ahora, cierra a las 24:00', 'Obert ara, tanca a les 24:00')}
        </span>
      </p>
      <p className={`mt-1 ps-[18px] text-[14px] ${color.horario}`}>{hoursSummary}</p>
      {especiales.length > 0 && (
        <ul className={`mt-2 space-y-1 ps-[18px] text-[14px] font-semibold ${color.especiales}`}>
          {especiales.map((frase) => (
            <li key={frase}>{frase}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Tabla con el horario de la semana y el día de hoy resaltado. */
export function HoursTable() {
  const t = useT()
  const { dayLabels } = useSiteText()
  const [today, setToday] = useState(null)
  useEffect(() => setToday(getMadridNow().dayKey), [])

  return (
    <table className="w-full border-collapse text-start">
      <caption className="sr-only">
        {t('Horario semanal de', 'Horari setmanal de')} {site.name}
      </caption>
      <tbody>
        {site.hours.map(({ key, closed, opens, closes }) => {
          const isToday = key === today
          return (
            <tr
              key={key}
              className={isToday ? 'bg-gold-700 text-cream-50' : 'border-b border-ink/12 text-ink last:border-0'}
            >
              <th scope="row" className="py-3 ps-4 pe-3 text-start text-[15px] font-medium">
                {dayLabels[key]}
                {isToday && <span className="ms-2 text-[13px] font-medium">{t('hoy', 'avui')}</span>}
              </th>
              <td
                className={`py-3 pe-4 text-end text-[14px] ${
                  isToday ? 'text-cream-50' : closed ? 'text-ink-mute' : 'text-ink-soft'
                }`}
              >
                {closed
                  ? t('Cerrado', 'Tancat')
                  : `${t('De', 'De')} ${prettyTime(opens)} ${t('a', 'a')} ${prettyTime(closes)}`}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** «Solo los viernes»: el aviso del cuscús. */
export function CouscousNotice({ className = '' }) {
  const t = useT()
  return (
    <p className={className}>
      <span className="font-semibold text-gold-700">{t('Solo los viernes.', 'Només els divendres.')}</span>{' '}
      <span className="text-ink-soft">
        {t(
          'Se prepara ese día y se sirve mientras dure la olla.',
          'Es prepara aquell dia i se serveix mentre en quedi.',
        )}
      </span>
    </p>
  )
}
