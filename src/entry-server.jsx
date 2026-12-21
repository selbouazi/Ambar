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

export { buildRestaurantJsonLd, buildMenuJsonLd, buildFaqJsonLd } from './components/Seo'
export { SITE_URL, site } from './data/site'
export { copy } from './data/copy'
export { copyFor, dirOf, LANGS, localizePath, OG_LOCALE } from './i18n'
