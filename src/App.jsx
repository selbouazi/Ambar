import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { uiAr } from './data/ui.ar'
import { LangContext, langOf, stripLang } from './i18n'
import SmoothScroll from './components/SmoothScroll'
import Navbar from './components/Navbar'
import MobileBar from './components/MobileBar'
import Footer from './components/Footer'
import Inicio from './pages/Inicio'
import Carta from './pages/Carta'
import Resenas from './pages/Resenas'
import Informacion from './pages/Informacion'
import { AvisoLegal, Cookies } from './pages/Legal'
import NoMatch from './pages/NoMatch'

const SALTAR = {
  es: 'Saltar al contenido',
  ca: 'Salta al contingut',
  ar: uiAr['Saltar al contenido'],
}

export default function App() {
  const location = useLocation()
  // El idioma sale de la ruta; las rutas de abajo se escriben sin el prefijo /ca o /ar.
  const lang = langOf(location.pathname)
  const rutaSinIdioma = { ...location, pathname: stripLang(location.pathname) }

  return (
    <LangContext.Provider value={lang}>
      <SmoothScroll>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-[2px] focus:bg-gold-500 focus:px-5 focus:py-3 focus:text-[14px] focus:font-semibold focus:text-night-950"
        >
          {SALTAR[lang]}
        </a>

        <div className="flex min-h-screen flex-col bg-cream-50 text-ink">
          <Navbar />

          <main id="contenido" key={location.pathname} className="flex-1">
            <Routes location={rutaSinIdioma}>
              <Route path="/" element={<Inicio />} />
              <Route path="/carta" element={<Carta />} />
              <Route path="/el-local" element={<Informacion />} />
              <Route path="/resenas" element={<Resenas />} />
              <Route path="/aviso-legal" element={<AvisoLegal />} />
              <Route path="/politica-de-cookies" element={<Cookies />} />
              {/* Rutas de la web anterior: se conservan para no romper enlaces. */}
              <Route path="/informacion" element={<Navigate to="/el-local" replace />} />
              <Route path="/contacto" element={<Navigate to="/el-local#llegar" replace />} />
              <Route path="/cookies" element={<Navigate to="/politica-de-cookies" replace />} />
              <Route path="*" element={<NoMatch />} />
            </Routes>
          </main>

          <Footer />
          <MobileBar />
        </div>
      </SmoothScroll>
    </LangContext.Provider>
  )
}
