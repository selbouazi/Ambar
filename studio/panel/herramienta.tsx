import { useMemo } from 'react'
import { useClient, useWorkspace, type NavbarProps, type Tool } from 'sanity'
import { route, useRouter, useRouterState } from 'sanity/router'
import { Icono } from './Iconos'
import { esPantalla, Panel } from './Panel'
import { puenteSanity, VERSION_API } from './sanity'
import { HABLA, idiomaGuardado } from './textos'
import { Tienda } from './tienda'

const NOMBRE = 'panel'

function PanelEnSanity() {
  const cliente = useClient({ apiVersion: VERSION_API })
  const { auth, basePath } = useWorkspace()
  const router = useRouter()
  const pantalla = useRouterState((s) => s.pantalla)
  const tienda = useMemo(() => new Tienda(puenteSanity(cliente)), [cliente])
  return (
    <Panel
      tienda={tienda}
      pantalla={esPantalla(pantalla) ? pantalla : 'carta'}
      onPantalla={(p) => router.navigate({ pantalla: p })}
      extras={[
        {
          texto: 'Modo avanzado',
          accion: () => router.navigateUrl({ path: `${basePath.replace(/\/$/, '')}/structure` }),
        },
        { texto: 'Cerrar sesión', accion: () => void auth.logout?.() },
      ]}
    />
  )
}

/** Lo primero que se abre. El panel completo de Sanity queda como «modo avanzado». */
export const panel: Tool = {
  name: NOMBRE,
  title: 'Panel',
  component: PanelEnSanity,
  router: route.create('/', [route.create('/:pantalla')]),
}

/** En el panel no sale la barra de Sanity; en el modo avanzado, sale con la vuelta. */
export function Barra(props: NavbarProps) {
  const router = useRouter()
  const activa = useRouterState((s) => s.tool)
  if (!activa || activa === NOMBRE) return null
  const { t, lang, dir } = HABLA[idiomaGuardado()]
  return (
    <>
      <button
        type="button"
        className="volver-al-panel"
        lang={lang}
        dir={dir}
        onClick={() => router.navigate({ tool: NOMBRE })}
      >
        <Icono de="atras" />
        {t('Volver al panel')}
      </button>
      {props.renderDefault(props)}
    </>
  )
}
