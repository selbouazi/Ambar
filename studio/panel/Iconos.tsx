/** Iconos a trazo, con el mismo grosor que los de la web (src/components/Icons.jsx). */
const TRAZOS = {
  cubiertos:
    'M7 3v7.5M4.5 3v4.5a2.5 2.5 0 0 0 5 0V3M7 10.5V21M17 21v-7M17 14c-1.900 0-3-1.700-3-4.800C14 5.600 15.200 3 17 3v11Z',
  reloj: 'M12 7v5.200l3.200 1.900M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
  calendario:
    'M4 9.500h16M8 3v4M16 3v4M5.500 5h13A1.500 1.500 0 0 1 20 6.500v12a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500v-12A1.500 1.500 0 0 1 5.500 5ZM9.500 13l5 4.500M14.500 13l-5 4.500',
  redes:
    'M8.300 10.900l7.400-3.800M8.300 13.100l7.400 3.800M6 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM18 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM18 20.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  mas: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  cerrar: 'M6 6l12 12M18 6 6 18',
  camara:
    'M4.500 8h3l1.600-2.500h5.800L16.500 8h3A1.500 1.500 0 0 1 21 9.500v8a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 17.500v-8A1.500 1.500 0 0 1 4.500 8ZM12 16.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600Z',
  galeria:
    'M5 4h14a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 19 20H5a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 5 4ZM4 16.500l4.500-4.500 3.500 3.500 2.500-2.500 5.500 5M15.500 9.500v.1',
  centrar: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 14.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400Z',
  bien: 'M5 12.500l4.500 4.500L19 7.500',
  fuera:
    'M14 4h6v6M20 4l-9 9M18 14v4.500A1.500 1.500 0 0 1 16.500 20h-11A1.500 1.500 0 0 1 4 18.500v-11A1.500 1.500 0 0 1 5.500 6H10',
  atras: 'M14.500 6l-6 6 6 6',
  adelante: 'M9.500 6l6 6-6 6',
  papelera:
    'M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.8 12a1.500 1.500 0 0 0 1.500 1.400h6.400a1.500 1.500 0 0 0 1.500-1.400l.8-12M10 11v5.500M14 11v5.500',
  aviso: 'M12 8v5M12 16.200v.1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
} as const

export type NombreIcono = keyof typeof TRAZOS

export function Icono({ de, lado = 24 }: { de: NombreIcono; lado?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={lado}
      height={lado}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.700"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-icono={de}
      aria-hidden="true"
      focusable="false"
    >
      <path d={TRAZOS[de]} />
    </svg>
  )
}

/** Cada red con el aspecto de su aplicación en el móvil: se reconoce sin leer. */
export function IconoRed({ de }: { de: string }) {
  return (
    <span className="app" data-red={de} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill={de === 'instagram' ? 'none' : 'currentColor'}
        stroke={de === 'instagram' ? 'currentColor' : 'none'}
        strokeWidth="1.800"
        focusable="false"
      >
        {de === 'instagram' && (
          <>
            <rect x="4" y="4" width="16" height="16" rx="5" />
            <circle cx="12" cy="12" r="3.700" />
            <circle cx="16.700" cy="7.300" r="0.600" fill="currentColor" />
          </>
        )}
        {de === 'tiktok' && (
          <path d="M16.6 3h-2.9v11.3a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V8.7a5.6 5.6 0 1 0 4.7 5.5V9.6a6.7 6.7 0 0 0 3.9 1.2V7.8a3.8 3.8 0 0 1-3.900-3.800V3Z" />
        )}
        {de === 'facebook' && (
          <path d="M13.7 21v-7.6h2.6l.5-3.2h-3.1V8.3c0-.9.4-1.6 1.7-1.6h1.5V4a17 17 0 0 0-2.4-.2c-2.5 0-4.100 1.500-4.100 4.200v2.200H7.600v3.200h2.800V21h3.300Z" />
        )}
        {de === 'x' && (
          <path d="M17.6 4h2.9l-6.400 7.300L21.600 20h-5.900l-4.600-6-5.300 6H2.900l6.900-7.800L2.600 4h6l4.200 5.500L17.600 4Zm-1 14.300h1.600L7.700 5.600H6l10.600 12.700Z" />
        )}
      </svg>
    </span>
  )
}
