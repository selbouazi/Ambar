import { useEffect, useId, useMemo, useState } from 'react'
import Icon from './Icons'
import { site, telHref } from '../data/site'
import { addDays, getMadridNow, scheduleFor, toMinutes } from '../lib/hours'
import { useLang, useT } from '../i18n'

const formatoDia = (lang) =>
  // «ar-MA»: meses como se dicen en Marruecos y cifras 1, 2, 3.
  new Intl.DateTimeFormat({ ca: 'ca-ES', ar: 'ar-MA' }[lang] ?? 'es-ES', {
    timeZone: 'Europe/Madrid',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

/** Los próximos 10 días en que abre el local, con el horario de la semana y los festivos del panel. */
function proximosDias(lang, hoy = new Date()) {
  const formato = formatoDia(lang)
  const ahora = getMadridNow(hoy)
  const dias = []
  for (let i = 0; dias.length < 10 && i < 30; i++) {
    const valor = addDays(ahora.ymd, i)
    const plan = scheduleFor(valor)
    if (plan.closed) continue
    // Hoy, solo si aún queda alguna hora para reservar.
    if (i === 0 && horas(plan, ahora.minutes).length === 0) continue
    const texto = formato.format(new Date(`${valor}T12:00:00Z`))
    const [hoyTxt, mananaTxt] = { ca: ['Avui,', 'Demà,'], ar: ['اليوم،', 'غدًا،'] }[lang] ?? ['Hoy,', 'Mañana,']
    const etiqueta = i === 0 ? `${hoyTxt} ${texto}` : i === 1 ? `${mananaTxt} ${texto}` : texto
    dias.push({ valor, texto, etiqueta, plan, hoy: i === 0 })
  }
  return dias
}

/** Horas de reserva cada media hora, desde la apertura hasta una hora antes del cierre (hoy, solo las que quedan). */
function horas(plan, desdeMinuto = -1) {
  const lista = []
  const abre = toMinutes(plan?.opens)
  const cierra = toMinutes(plan?.closes)
  if (abre === null || cierra === null) return lista
  for (let m = abre; m <= cierra - 60; m += 30) {
    if (m <= desdeMinuto) continue
    lista.push(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`)
  }
  return lista
}

const conWhatsapp = site.orders.whatsappConfirmed

const enlaceWhatsapp = (texto) =>
  `https://wa.me/${site.orders.whatsapp}?text=${encodeURIComponent(texto)}`

const PERSONAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'mas']

const campo =
  'mt-2 block min-h-12 w-full rounded-[2px] border border-ink-mute bg-cream-50 px-3.5 text-[16px] text-ink'

/**
 * Prepara el mensaje de la reserva (día, hora, personas, nombre). No guarda
 * nada ni lo envía a ningún servidor: al enviar el formulario se abre WhatsApp
 * con el mensaje escrito y el cliente pulsa enviar. Con `whatsappConfirmed` en
 * false, solo enseña el mensaje para decirlo al llamar.
 */
export default function Reserva({ className = '' }) {
  const id = useId()
  const lang = useLang()
  const t = useT()
  // Las fechas dependen del día de hoy: se calculan en el navegador.
  const [dias, setDias] = useState([])
  useEffect(() => setDias(proximosDias(lang)), [lang])
  const [mensaje, setMensaje] = useState('')
  const [dia, setDia] = useState('')
  const [hora, setHora] = useState('21:00')
  // Las horas dependen del día elegido: festivos y horarios especiales incluidos.
  const listaHoras = useMemo(() => {
    const elegido = dias.find((d) => d.valor === dia) ?? dias.find((d) => !d.hoy) ?? dias[0]
    if (!elegido) return horas({ opens: '12:30', closes: '24:00' })
    return horas(elegido.plan, elegido.hoy && elegido.valor === dia ? getMadridNow().minutes : -1)
  }, [dias, dia])
  useEffect(() => {
    if (listaHoras.length && !listaHoras.includes(hora)) {
      setHora(listaHoras.includes('21:00') ? '21:00' : listaHoras[listaHoras.length - 1])
    }
  }, [listaHoras, hora])

  function enviar(event) {
    event.preventDefault()
    const texto = componer(new FormData(event.currentTarget))
    setMensaje(texto)
    // Si el navegador bloquea la ventana, queda debajo el enlace para abrirlo.
    if (conWhatsapp) window.open(enlaceWhatsapp(texto), '_blank', 'noopener,noreferrer')
  }

  function componer(datos) {
    const dia = dias.find((d) => d.valor === datos.get('dia'))
    const personas = datos.get('personas')
    const nombre = String(datos.get('nombre') || '').trim()
    const hora = datos.get('hora')
    if (lang === 'ar') {
      const num = Number(personas)
      const kam =
        personas === 'mas' ? 'لأكثر من 10 أشخاص' : num === 1 ? 'لشخص واحد' : num === 2 ? 'لشخصين' : `لـ ${num} أشخاص`
      return (
        `السلام عليكم، أود حجز طاولة في ${site.shortName} ${kam} يوم ${dia?.texto ?? ''} في الساعة ${hora}.` +
          (nombre ? ` باسم ${nombre}.` : '')
      )
    }
    if (lang === 'ca') {
      const qui = personas === '1' ? '1 persona' : personas === 'mas' ? 'més de 10 persones' : `${personas} persones`
      return (
        `Hola, voldria reservar taula a ${site.shortName} per a ${qui} el ${dia?.texto ?? 'dia que triï'} a les ${hora}.` +
          (nombre ? ` A nom de ${nombre}.` : '')
      )
    }
    const quien = personas === '1' ? '1 persona' : personas === 'mas' ? 'más de 10 personas' : `${personas} personas`
    return (
      `Hola, quería reservar mesa en ${site.shortName} para ${quien} el ${dia?.texto ?? 'día que elija'} a las ${hora}.` +
        (nombre ? ` A nombre de ${nombre}.` : '')
    )
  }

  return (
    <div className={className}>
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
            <select name="dia" required className={campo} value={dia} onChange={(event) => setDia(event.target.value)}>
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
            <select name="hora" required className={campo} value={hora} onChange={(event) => setHora(event.target.value)}>
              {listaHoras.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[14px] text-ink-soft">
            {t('Personas', 'Persones')}
            <select name="personas" required className={campo} defaultValue="2">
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
              className={`${campo} placeholder:text-ink-mute`}
            />
          </label>
        </div>
        <button
          type="submit"
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-[2px] bg-gold-700 px-6 text-[14px] font-semibold text-cream-50 hover:bg-gold-800 sm:w-auto"
        >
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
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-[2px] bg-gold-700 px-6 text-[14px] font-semibold text-cream-50 hover:bg-gold-800"
                >
                  <Icon name="whatsapp" className="h-4 w-4" />
                  {t('Abrir WhatsApp', 'Obrir WhatsApp')}
                </a>
              )}
              <a
                href={telHref}
                className={`inline-flex min-h-12 items-center gap-2.5 rounded-[2px] px-6 text-[14px] font-semibold ${
                  conWhatsapp
                    ? 'border border-ink/30 text-ink hover:border-gold-700 hover:text-gold-700'
                    : 'bg-gold-700 text-cream-50 hover:bg-gold-800'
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
