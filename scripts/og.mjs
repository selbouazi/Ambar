/**
 * Hace la imagen que sale al compartir un enlace de la web (1200 × 630).
 *
 *   npm run og
 *
 * Es una página pequeña con las letras, los colores y las fotos de la web:
 * Playwright la pinta y se guarda en `public/og.jpg`.
 */

import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'

const PUBLIC = path.join(process.cwd(), 'public')

/** Un archivo de `public/` metido dentro de la propia página. */
const dentro = async (archivo, tipo) =>
  `data:${tipo};base64,${(await readFile(path.join(PUBLIC, archivo))).toString('base64')}`

const [gloock, inter, comedor, tajine, cuscus] = await Promise.all([
  dentro('fonts/gloock-latin.woff2', 'font/woff2'),
  dentro('fonts/inter-normal.woff2', 'font/woff2'),
  dentro('photos/hero-interior.jpg', 'image/jpeg'),
  dentro('photos/tajine.jpg', 'image/jpeg'),
  dentro('photos/cuscus.jpg', 'image/jpeg'),
])

const html = `<!doctype html>
<meta charset="utf-8" />
<style>
  @font-face { font-family: Gloock; src: url(${gloock}) format('woff2'); }
  @font-face { font-family: Inter; font-weight: 400 600; src: url(${inter}) format('woff2'); }
  * { box-sizing: border-box; margin: 0; }
  body {
    position: relative;
    width: 1200px;
    height: 630px;
    overflow: hidden;
    padding-inline-start: 72px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    color: #f4e6cc;
    font: 34px/1.35 Inter;
    background: linear-gradient(to right, rgb(92 38 20 / 0.95), rgb(92 38 20 / 0.82) 55%, rgb(92 38 20 / 0.45)),
      url(${comedor}) center / cover;
  }
  h1 { font: 204px/0.86 Gloock; letter-spacing: -0.025em; margin-inline-start: -7px; }
  p { margin-top: 44px; }
  img { position: absolute; object-fit: cover; }
  .tajine {
    top: 48px;
    right: 76px;
    width: 392px;
    height: 534px;
    border-radius: 999px 999px 6px 6px;
    box-shadow: 0 0 0 8px #e8a93f;
  }
  .cuscus {
    right: 384px;
    bottom: 66px;
    width: 184px;
    height: 184px;
    border-radius: 50%;
    box-shadow: 0 0 0 7px #74301a, 0 18px 40px -12px rgb(0 0 0 / 0.5);
  }
</style>
<h1>Ambar</h1>
<p>Cocina marroquí halal<br />en El Vendrell</p>
<img class="tajine" src="${tajine}" alt="" />
<img class="cuscus" src="${cuscus}" alt="" />`

const navegador = await chromium.launch()
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } })
await pagina.setContent(html, { waitUntil: 'load' })
await pagina.evaluate(() => document.fonts.ready)
await pagina.screenshot({ path: path.join(PUBLIC, 'og.jpg'), type: 'jpeg', quality: 84 })
await navegador.close()
console.log('✓ public/og.jpg')
