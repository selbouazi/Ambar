import Icon from './Icons'
import { telHref, directionsHref } from '../data/site'
import { useT } from '../i18n'

/** Barra inferior fija solo en móvil: llamar y cómo llegar. */
export default function MobileBar() {
  const t = useT()
  return (
    <nav
      aria-label={t('Acciones rápidas', 'Accions ràpides')}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/12 bg-paper pb-[env(safe-area-inset-bottom,0px)] md:hidden"
    >
      <ul className="grid grid-cols-2">
        <li>
          <a
            href={telHref}
            className="flex min-h-16 flex-col items-center justify-center gap-1 text-[13px] font-medium text-ink"
          >
            <Icon name="phone" className="h-5 w-5 text-gold-700" />
            {t('Llamar', 'Trucar')}
          </a>
        </li>
        <li className="border-s border-ink/12">
          <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-16 flex-col items-center justify-center gap-1 text-[13px] font-medium text-ink"
          >
            <Icon name="pin" className="h-5 w-5 text-gold-700" />
            {t('Cómo llegar', 'Com arribar-hi')}
          </a>
        </li>
      </ul>
    </nav>
  )
}
