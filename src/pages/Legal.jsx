import Seo from '../components/Seo'
import { StarPattern } from '../components/Ornament'
import { site, telHref } from '../data/site'
import { titular } from '../data/titular'

/** Las dos páginas legales. Solo están en castellano, así que sus textos van aquí y no en copy.ts. */
function LegalLayout({ title, description, path, children }) {
  return (
    <>
      <Seo title={`${title} · ${site.name}`} description={description} path={path} />

      <header className="relative overflow-hidden bg-terra-800 pb-12 pt-28 text-cream-50 sm:pb-14 lg:pt-36">
        <StarPattern className="pointer-events-none absolute inset-0 h-full w-full star-texture-terra" tile={150} />
        <div className="relative mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
          <h1 className="max-w-3xl font-display text-[clamp(2.4rem,5.5vw,4.2rem)] leading-[1] tracking-[-0.015em] text-cream-50">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-cream-100">{description}</p>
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
      title="Aviso legal y privacidad"
      description="Quién es el titular del sitio web del Restaurante Halal Ambar, sus condiciones de uso y qué pasa con tus datos."
      path="/aviso-legal"
    >
      <section>
        <h2>1. Titular del sitio</h2>
        <ul>
          <li>Denominación: {site.name}</li>
          {titular.nombre && <li>Titular: {titular.nombre}</li>}
          {titular.nif && <li>NIF: {titular.nif}</li>}
          <li>Domicilio: {site.address.full}</li>
          <li>
            Teléfono: <a href={telHref}>{site.phone.display}</a>
          </li>
          {titular.correo && (
            <li>
              Correo: <a href={`mailto:${titular.correo}`}>{titular.correo}</a>
            </li>
          )}
        </ul>
      </section>

      <section>
        <h2>2. Objeto</h2>
        <p>
          Este sitio web tiene una finalidad informativa: dar a conocer el restaurante, su carta, su horario y sus
          formas de contacto. La información publicada no constituye una oferta contractual.
        </p>
      </section>

      <section>
        <h2>3. Precios, fotos y disponibilidad</h2>
        <p>
          Los precios de la carta están expresados en euros e incluyen el IVA. Pueden variar por temporada o
          disponibilidad de producto fresco; para alérgenos, consulta al personal.
        </p>
        <p className="mt-4">Las fotos de los platos son orientativas: la presentación puede cambiar.</p>
      </section>

      <section>
        <h2>4. Propiedad intelectual</h2>
        <p>
          Los textos, el diseño y las fotografías de este sitio son del titular o de sus autores. No se permite
          copiarlos, distribuirlos ni modificarlos sin el permiso de quien tenga los derechos.
        </p>
      </section>

      <section>
        <h2>5. Responsabilidad</h2>
        <p>
          El titular procura que la información esté actualizada, pero no garantiza la ausencia de errores. No se
          responsabiliza de los daños derivados del uso del sitio ni del contenido de páginas de terceros enlazadas.
        </p>
      </section>

      <section>
        <h2>6. Protección de datos</h2>
        <p>
          El responsable de tus datos es el titular del sitio, con el contacto del punto 1. Esta web no tiene registro
          de usuarios ni guarda lo que escribes: el formulario de reserva solo prepara un mensaje de WhatsApp, y no
          recibimos nada hasta que lo envías.
        </p>
        <p className="mt-4">
          Si nos llamas o nos escribes, usamos tu nombre, tu teléfono y lo que nos cuentes solo para atenderte y
          gestionar tu reserva, porque tú nos lo pides. Los conservamos el tiempo necesario para ello y no los cedemos a
          nadie, salvo que la ley nos obligue.
        </p>
        <ul className="mt-4">
          <li>
            <strong>WhatsApp</strong> es un servicio de Meta y trata tus mensajes según su propia política de
            privacidad.
          </li>
          <li>
            <strong>Cloudflare</strong> aloja esta web y trata datos técnicos, como tu dirección IP, para mostrarla y
            protegerla.
          </li>
        </ul>
        <p className="mt-4">
          Puedes pedirnos ver, corregir o borrar tus datos, limitar su uso, oponerte a él o recibirlos para llevártelos
          a otro sitio. Basta con que nos escribas, nos llames o nos lo digas en el restaurante. Si crees que no los
          tratamos bien, puedes reclamar ante la{' '}
          <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
            Agencia Española de Protección de Datos
          </a>
          .
        </p>
      </section>

      <section>
        <h2>7. Legislación aplicable</h2>
        <p>
          Este sitio se rige por la legislación española. Cualquier controversia se someterá a los juzgados y tribunales
          de {site.address.city}, salvo que la ley fije otros. Si eres consumidor, puedes acudir a los de tu domicilio.
        </p>
      </section>
    </LegalLayout>
  )
}

export function Cookies() {
  return (
    <LegalLayout
      title="Política de cookies"
      description="Este sitio no usa cookies publicitarias ni de analítica. Solo Google puede usar cookies si decides cargar el mapa."
      path="/politica-de-cookies"
    >
      <section>
        <h2>1. Qué son las cookies</h2>
        <p>
          Una cookie es un archivo pequeño que un sitio web guarda en tu navegador para recordar información. También
          existen tecnologías similares, como el almacenamiento local.
        </p>
      </section>

      <section>
        <h2>2. Cookies que usa este sitio</h2>
        <p>
          <strong>Ninguna cookie propia.</strong> No usamos cookies publicitarias, ni de analítica, ni de perfilado. No
          hay banner de cookies porque no hay nada que consentir al entrar.
        </p>
      </section>

      <section>
        <h2>3. Servicios de terceros</h2>
        <ul>
          <li>
            <strong>Google Maps:</strong> el mapa no se carga al abrir la página. Solo se incrusta si pulsas «Cargar
            mapa». En ese momento Google puede instalar sus propias cookies. Si no quieres, usa el botón «Abrir en
            Google Maps», que abre una pestaña nueva.
          </li>
          <li>
            <strong>Redes sociales y WhatsApp:</strong> los enlaces abren una pestaña nueva o la aplicación. Al usarlos,
            se aplica la política de cookies y privacidad de cada servicio.
          </li>
        </ul>
        <p className="mt-4">
          Las tipografías se sirven desde este mismo dominio, así que no se envía ninguna petición a Google para cargar
          la página.
        </p>
      </section>

      <section>
        <h2>4. Cómo desactivarlas</h2>
        <p>
          Puedes borrar o bloquear las cookies desde la configuración de tu navegador (Chrome, Safari, Firefox, Edge).
          Si bloqueas las de Google, el mapa incrustado puede no funcionar; el resto de la web seguirá funcionando con
          normalidad.
        </p>
      </section>

      <section>
        <h2>5. Cambios</h2>
        <p>
          Si en el futuro se añade analítica o publicidad, esta política se actualizará y se pedirá consentimiento antes
          de instalar cookies no esenciales.
        </p>
      </section>
    </LegalLayout>
  )
}
