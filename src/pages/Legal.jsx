import Seo from '../components/Seo'
import { StarPattern } from '../components/Ornament'
import Reveal from '../components/Reveal'
import { site, telHref } from '../data/site'
import { legalName, legalNif } from '../data/business'
import { copy } from '../data/copy'

function LegalLayout({ title, description, path, children }) {
  return (
    <>
      <Seo title={`${title} · ${site.name}`} description={description} path={path} />

      <header className="relative overflow-hidden bg-terra-800 pb-12 pt-28 text-cream-50 sm:pb-14 lg:pt-36">
        <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
        <div className="relative mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
          <Reveal priority>
            <h1 className="max-w-3xl font-display text-[clamp(2.4rem,5.5vw,4.2rem)] leading-[1] tracking-[-0.015em] text-cream-50">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-cream-100">
              {description}
            </p>
          </Reveal>
        </div>
        <span aria-hidden="true" className="borde-arcos absolute inset-x-0 bottom-0 text-cream-50" />
      </header>

      <section className="bg-cream-50 py-16 text-ink sm:py-20">
        <div className="mx-auto max-w-[48rem] px-5 sm:px-8">
          <div className="space-y-9 text-[16px] leading-relaxed text-ink-soft [&_a]:font-medium [&_a]:text-gold-700 [&_a]:underline [&_a]:underline-offset-4 [&_h2]:text-[22px] [&_h2]:font-medium [&_h2]:leading-tight [&_h2]:text-ink [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
            {children}
          </div>
        </div>
      </section>
    </>
  )
}

export function AvisoLegal() {
  return (
    <LegalLayout
      title="Aviso legal"
      description="Datos del titular, condiciones de uso y propiedad intelectual del sitio web del Restaurante Halal Ambar."
      path="/aviso-legal"
    >
      <section>
        <h2>1. Titular del sitio</h2>
        <ul>
          <li>Denominación: {site.name}</li>
          <li>Domicilio: {site.address.full}</li>
          <li>
            Teléfono: <a href={telHref}>{site.phone.display}</a>
          </li>
          {legalName ? <li>Razón social: {legalName}</li> : null}
          {legalNif ? <li>NIF/CIF: {legalNif}</li> : null}
        </ul>
      </section>

      <section>
        <h2>2. Objeto</h2>
        <p>
          Este sitio web tiene una finalidad informativa: dar a conocer el restaurante,
          su carta, su horario y sus formas de contacto. La información publicada no
          constituye una oferta contractual.
        </p>
      </section>

      <section>
        <h2>3. Precios y disponibilidad</h2>
        <p>{copy.legal.prices}</p>
      </section>

      <section>
        <h2>4. Propiedad intelectual</h2>
        <p>
          Los textos, el diseño y las fotografías de este sitio pertenecen al titular
          del restaurante o se usan con su autorización. No se permite su reproducción,
          distribución ni transformación sin permiso expreso.
        </p>
      </section>

      <section>
        <h2>5. Responsabilidad</h2>
        <p>
          El titular procura que la información esté actualizada, pero no garantiza la
          ausencia de errores. No se responsabiliza de los daños derivados del uso del
          sitio ni del contenido de páginas de terceros enlazadas.
        </p>
      </section>

      <section>
        <h2>6. Legislación aplicable</h2>
        <p>
          Este sitio se rige por la legislación española. Cualquier controversia se
          someterá a los juzgados y tribunales de {copy.legal.jurisdictionCity}.
        </p>
      </section>
    </LegalLayout>
  )
}

export function Cookies() {
  return (
    <LegalLayout
      title="Política de cookies"
      description={copy.legal.cookiesDescription}
      path="/politica-de-cookies"
    >
      <section>
        <h2>1. Qué son las cookies</h2>
        <p>
          Una cookie es un archivo pequeño que un sitio web guarda en tu navegador para
          recordar información. También existen tecnologías similares, como el
          almacenamiento local.
        </p>
      </section>

      <section>
        <h2>2. Cookies que usa este sitio</h2>
        <p>
          <strong>Ninguna cookie propia.</strong> No usamos cookies publicitarias, ni de
          analítica, ni de perfilado. No hay banner de cookies porque no hay nada que
          consentir al entrar.
        </p>
      </section>

      <section>
        <h2>3. Servicios de terceros</h2>
        <ul>
          <li>
            <strong>Google Maps:</strong> {copy.legal.cookiesMap}
          </li>
          <li>
            <strong>Redes sociales:</strong> los enlaces a nuestros perfiles abren una pestaña
            nueva. Al visitarlos, se aplica la política de cookies y privacidad de cada red.
          </li>
        </ul>
        <p className="mt-4">
          Las tipografías se sirven desde este mismo dominio, así que no se envía
          ninguna petición a Google para cargar la página.
        </p>
      </section>

      <section>
        <h2>4. Cómo desactivarlas</h2>
        <p>
          Puedes borrar o bloquear las cookies desde la configuración de tu navegador
          (Chrome, Safari, Firefox, Edge). Si bloqueas las de Google, el mapa incrustado
          puede no funcionar; el resto de la web seguirá funcionando con normalidad.
        </p>
      </section>

      <section>
        <h2>5. Cambios</h2>
        <p>
          Si en el futuro se añade analítica o publicidad, esta política se actualizará
          y se pedirá consentimiento antes de instalar cookies no esenciales.
        </p>
      </section>
    </LegalLayout>
  )
}
