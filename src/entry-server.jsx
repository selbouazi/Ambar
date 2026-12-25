import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App from './App.jsx'
import { HeadCollector } from './components/Seo'

/** HTML de una ruta y los datos de cabecera que ha dejado su <Seo>. */
export function render(url) {
  const head = {}
  const html = renderToString(
    <StrictMode>
      <HeadCollector.Provider value={head}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HeadCollector.Provider>
    </StrictMode>,
  )
  return { html, head }
}

// Lo que necesita scripts/prerender.mjs para escribir la cabecera de cada página.
export { SITE_URL } from './data/direccion'
export { site } from './data/site'
export { copyFor, dirOf, LANGS, localizePath, OG_LOCALE } from './i18n'
export { buildFaqJsonLd, buildMenuJsonLd, buildRestaurantJsonLd, OG_IMAGE } from './lib/jsonld'
