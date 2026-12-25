import { useEffect, useId, useState } from 'react'
import Icon from './Icons'
import { site, telHref } from '../data/site'
import { getMadridNow } from '../lib/hours'
import { enlaceWhatsapp, horasDeReserva, mensajeDeReserva, proximosDias } from '../lib/reservas'
import { useLang, useT } from '../i18n'

const PERSONAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'mas']

/** La hora que sale puesta, si ese día se puede. */
const HORA_HABITUAL = '21:00'

/** Lo que se ve en el HTML generado, antes de saber qué día es hoy. */
const UN_DIA_CUALQUIERA = { opens: '12:30', closes: '24:00' }

const conWhatsapp = Boolean(site.orders.whatsapp)

const CAMPO = 'mt-2 block min-h-12 w-full rounded-[2px] border border-ink-mute bg-cream-50 px-3.5 text-[16px] text-ink'
const BOTON = 'inline-flex min-h-12 items-center gap-2.5 rounded-[2px] px-6 text-[14px] font-semibold'
const DORADO = 'bg-gold-700 text-cream-50 hover:bg-gold-800'

/**
 * Prepara el mensaje de la reserva y abre WhatsApp con él escrito: el cliente
 * solo tiene que enviarlo. Sin WhatsApp en site.ts, enseña el mensaje para
 * decirlo al llamar.
 */
export default function Reserva() {
  const id = useId()
  const lang = useLang()
  const t = useT()
  // Las fechas dependen del día de hoy: se calculan en el navegador.
  const [dias, setDias] = useState([])
  useEffect(() => setDias(proximosDias(lang)), [lang])

  const [valorDia, setValorDia] = useState('')
  const [horaElegida, setHoraElegida] = useState(HORA_HABITUAL)
  const [mensaje, setMensaje] = useState('')

  // Las horas dependen del día. Sin elegirlo todavía, se enseñan las de un día entero.
  const dia = dias.find((d) => d.valor === valorDia)
  const { plan } = dia ?? dias.find((d) => !d.hoy) ?? { plan: UN_DIA_CUALQUIERA }
  const horas = horasDeReserva(plan, dia?.hoy ? getMadridNow().minutes : -1)
  const hora = [horaElegida, HORA_HABITUAL].find((h) => horas.includes(h)) ?? horas.at(-1) ?? ''

  function enviar(event) {
    event.preventDefault()
    const datos = new FormData(event.currentTarget)
    const texto = mensajeDeReserva(lang, {
      dia: dia.texto,
      hora,
      personas: datos.get('personas'),
      nombre: datos.get('nombre').trim(),
    })
    setMensaje(texto)
    // Si el navegador bloquea la ventana, queda debajo el enlace para abrirlo.
    if (conWhatsapp) window.open(enlaceWhatsapp(texto), '_blank', 'noopener,noreferrer')
  }

  return (
    <div>
      <form onSubmit={enviar} aria-labelledby={`${id}-titulo`}>
        <h3 id={`${id}-titulo`} className="font-display text-[26px] leading-tight text-ink">
          {t('Prepara tu reserva', 'Prepara la teva reserva')}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
          {conWhatsapp
            ? t(
                'Se abre WhatsApp con el mensaje escrito y solo tienes que enviarlo. La mesa queda reservada cuando te lo confirmamos.',
                'S’obre WhatsApp amb el missatge escrit i només l’has d’enviar. La taula queda reservada quan t’ho confirmem.',
              )
            : t(
                'Te escribimos lo que tienes que decirnos y nos llamas. La mesa queda reservada cuando te lo confirmamos por teléfono.',
                'T’escrivim el que ens has de dir i ens truques. La taula queda reservada quan t’ho confirmem per telèfon.',
              )}
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-[14px] text-ink-soft sm:col-span-2">
            {t('Día', 'Dia')}
            <select
              name="dia"
              required
              className={CAMPO}
              value={valorDia}
              onChange={(event) => setValorDia(event.target.value)}
            >
              <option value="" disabled>
                {t('Elige un día', 'Tria un dia')}
              </option>
              {dias.map((d) => (
                <option key={d.valor} value={d.valor}>
                  {d.etiqueta}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[14px] text-ink-soft">
            {t('Hora', 'Hora')}
            <select
              name="hora"
              required
              className={CAMPO}
              value={hora}
              onChange={(event) => setHoraElegida(event.target.value)}
            >
              {horas.map((h) => (
                <option key={h}>{h}</option>
              ))}
            </select>
          </label>
          <label className="block text-[14px] text-ink-soft">
            {t('Personas', 'Persones')}
            <select name="personas" required className={CAMPO} defaultValue="2">
              {PERSONAS.map((p) => (
                <option key={p} value={p}>
                  {p === 'mas' ? t('Más de 10', 'Més de 10') : p}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[14px] text-ink-soft sm:col-span-2">
            {t('Nombre', 'Nom')} <span className="text-ink-mute">{t('(opcional)', '(opcional)')}</span>
            <input
              type="text"
              name="nombre"
              autoComplete="name"
              placeholder={t('Por ejemplo, Fátima…', 'Per exemple, Fàtima…')}
              className={`${CAMPO} placeholder:text-ink-mute`}
            />
          </label>
        </div>
        <button type="submit" className={`mt-5 w-full justify-center sm:w-auto ${BOTON} ${DORADO}`}>
          {conWhatsapp && <Icon name="whatsapp" className="h-4 w-4" />}
          {conWhatsapp
            ? t('Reservar por WhatsApp', 'Reservar per WhatsApp')
            : t('Preparar la reserva', 'Preparar la reserva')}
        </button>
      </form>

      <div aria-live="polite">
        {mensaje && (
          <div className="mt-6 border-s-2 border-gold-700 ps-5">
            <p className="text-[14px] text-ink-mute">
              {conWhatsapp
                ? t('¿No se ha abierto WhatsApp? Ábrelo aquí:', 'No s’ha obert WhatsApp? Obre’l aquí:')
                : t('Llámanos y dinos esto:', 'Truca’ns i digues-nos això:')}
            </p>
            <p className="mt-2 text-[16px] leading-relaxed text-ink">{mensaje}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {conWhatsapp && (
                <a
                  href={enlaceWhatsapp(mensaje)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${BOTON} ${DORADO}`}
                >
                  <Icon name="whatsapp" className="h-4 w-4" />
                  {t('Abrir WhatsApp', 'Obrir WhatsApp')}
                </a>
              )}
              <a
                href={telHref}
                className={`${BOTON} ${
                  conWhatsapp ? 'border border-ink/30 text-ink hover:border-gold-700 hover:text-gold-700' : DORADO
                }`}
              >
                <Icon name="phone" className="h-4 w-4" />
                {t('Llamar al', 'Truca al')} {site.phone.display}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
