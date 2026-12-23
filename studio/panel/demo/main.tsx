import { useState } from 'react'
// @ts-expect-error Sanity no trae los tipos de react-dom, y solo hacen falta aquí.
import { createRoot } from 'react-dom/client'
import type { Pantalla } from '../cambios'
import { Panel } from '../Panel'
import { Tienda } from '../tienda'
import { puentePrueba } from './puente'

const tienda = new Tienda(puentePrueba(), { cada: 1000, maximo: 20_000 })

function Prueba() {
  const [pantalla, setPantalla] = useState<Pantalla>('carta')
  return <Panel tienda={tienda} pantalla={pantalla} onPantalla={setPantalla} />
}

createRoot(document.getElementById('panel')!).render(<Prueba />)
