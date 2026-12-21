/**
 * Contenedor de bloque. Antes animaba la entrada de cada sección al hacer
 * scroll; se quitó porque animar todas las secciones es uno de los
 * antipatrones del kit de diseño (entra todo con el mismo fundido, sin
 * motivo). Se mantiene para no tocar cada página: `delay` y `priority` ya no
 * hacen nada.
 */
export default function Reveal({ children, as: Tag = 'div', delay, priority, className = '', ...rest }) {
  return (
    <Tag className={className || undefined} {...rest}>
      {children}
    </Tag>
  )
}

export function RevealGroup({ children, className = '', step, ...rest }) {
  return (
    <div className={className || undefined} {...rest}>
      {children}
    </div>
  )
}
