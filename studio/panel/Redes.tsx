import { useState } from 'react'
import { REDES, enlaceDe, etiquetaDe, leerUsuario } from '../../src/lib/redes.js'
import { useContenido, useHabla, useTienda } from './contexto'
import { Icono, IconoRed } from './Iconos'
import { Hoja } from './piezas'
import { rellenar, type Frase } from './textos'
import { FALLOS_RED_AR } from './textos.ar'

export function Redes({ onRed }: { onRed: (id: string) => void }) {
  const { t } = useHabla()
  const { borrador, tocado } = useContenido()
  return (
    <>
      <p className="nota">{t('Salen abajo del todo en la web. Toca una para ponerla o para cambiar de cuenta.')}</p>
      <ul className="lista-redes">
        {REDES.map(({ id, nombre }) => {
          const usuario = borrador.local.redes?.[id]
          return (
            <li key={id}>
              <button
                type="button"
                data-puesta={Boolean(usuario) || undefined}
                data-cambiado={tocado(`red:${id}`) || undefined}
                onClick={() => onRed(id)}
              >
                <IconoRed de={id} />
                <span>
                  <b>{nombre}</b>
                  {usuario ? <bdi>{etiquetaDe(id, usuario)}</bdi> : t('No está en la web')}
                </span>
                <em>{t(usuario ? 'Cambiar' : 'Poner')}</em>
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

const AYUDA: Partial<Record<string, Frase>> = {
  facebook:
    'Lo más fácil es pegar el enlace de tu página. En la aplicación de Facebook, entra en ella, toca Compartir y luego Copiar enlace.',
}

export function HojaRed({ id, onCerrar }: { id: string; onCerrar: () => void }) {
  const tienda = useTienda()
  const { t, idioma } = useHabla()
  const { publicado, borrador } = useContenido()
  const { nombre } = REDES.find((r) => r.id === id)!
  const puesto = borrador.local.redes?.[id] ?? ''
  const antes = publicado.local.redes?.[id] ?? ''
  const [escrito, setEscrito] = useState(puesto)
  const [avisar, setAvisar] = useState(false)
  const leido = leerUsuario(id, escrito)
  const porque =
    idioma === 'ar' && leido.fallo
      ? rellenar(FALLOS_RED_AR[leido.fallo as keyof typeof FALLOS_RED_AR], [nombre, leido.dato ?? ''], idioma)
      : leido.error

  const guardar = (usuario: string) =>
    tienda.cambiar((c) => {
      const redes = { ...c.local.redes }
      if (usuario) redes[id] = usuario
      else delete redes[id]
      c.local.redes = redes
    })

  const escribir = (texto: string) => {
    setEscrito(texto)
    setAvisar(false)
    const { usuario, error } = leerUsuario(id, texto)
    // Mientras esté a medias o mal escrito, se queda la cuenta que hay publicada.
    guardar(error ? antes : (usuario ?? ''))
  }

  return (
    <Hoja
      titulo={
        <span className="titulo-red">
          <IconoRed de={id} />
          {nombre}
        </span>
      }
      onCerrar={onCerrar}
      de={`red:${id}`}
    >
      <label className="campo">
        {t('Tu usuario de {0}, o el enlace', nombre)}
        <span className="con-arroba">
          <span aria-hidden="true">@</span>
          <input
            type="text"
            inputMode="url"
            enterKeyHint="done"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="restauranteambar"
            value={escrito}
            aria-invalid={(avisar && Boolean(leido.error)) || undefined}
            aria-describedby={`ayuda-${id}`}
            onChange={(e) => escribir(e.target.value)}
            onBlur={() => {
              setAvisar(true)
              // Un enlace pegado se queda en el usuario que lleva dentro.
              if (!leido.error) setEscrito(leido.usuario ?? '')
            }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
        </span>
      </label>
      {avisar && leido.error ? (
        <p className="error" role="alert" id={`ayuda-${id}`}>
          {porque}
        </p>
      ) : (
        <p className="ayuda" id={`ayuda-${id}`}>
          {t(AYUDA[id] ?? 'También puedes pegar el enlace de tu perfil de {0}.', nombre)}
        </p>
      )}

      {puesto && !leido.error && (
        <a className="comprobar" href={enlaceDe(id, puesto)} target="_blank" rel="noopener noreferrer">
          <span>
            {t('En la web saldrá')}{' '}
            <b>
              <bdi>{etiquetaDe(id, puesto)}</bdi>
            </b>
            <small>{t('Tócalo y mira si se abre tu cuenta')}</small>
          </span>
          <Icono de="fuera" />
        </a>
      )}
      {puesto && (
        <button type="button" className="boton de-texto peligro" onClick={() => escribir('')}>
          <Icono de="papelera" />
          {t('Quitar {0} de la web', nombre)}
        </button>
      )}
    </Hoja>
  )
}
