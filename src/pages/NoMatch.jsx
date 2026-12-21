import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import Reveal from '../components/Reveal'
import CTAButton from '../components/CTAButton'
import { telHref } from '../data/site'
import { useCopy, usePath, useT } from '../i18n'

export default function NoMatch() {
  const copy = useCopy()
  const t = useT()
  const path = usePath()
  return (
    <>
      <Seo
        title={copy.seo.notFound.title}
        description={copy.seo.notFound.description}
        path="/404"
      />

      <section className="relative flex min-h-[85svh] items-center overflow-hidden bg-paper py-24 text-ink">
        <div className="relative mx-auto w-full max-w-[86rem] px-5 sm:px-8 lg:px-12">
          <Reveal priority>
            <p className="tnum font-display text-[clamp(6rem,20vw,14rem)] leading-[0.78] text-gold-700/15">
              404
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.02] tracking-[-0.015em]">
              {t('Esta página no está en la carta', 'Aquesta pàgina no és a la carta')}
            </h1>
            <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-ink-soft">
              {copy.noMatch.lead}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <CTAButton to={path('/')} variant="primary" icon="arrow">
                {t('Volver al inicio', 'Tornar a l’inici')}
              </CTAButton>
              <CTAButton to={path('/carta')} variant="onCream">
                {t('Ver la carta', 'Veure la carta')}
              </CTAButton>
              <CTAButton href={telHref} variant="onCream" icon="phone">
                {t('Llamar', 'Trucar')}
              </CTAButton>
            </div>

            <p className="mt-10 text-[14px] text-ink-soft">
              {t('También puedes', 'També pots')}{' '}
              <Link to={path('/el-local#llegar')} className="gold-underline text-gold-700">
                {t('ver cómo llegar', 'veure com arribar-hi')}
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </section>
    </>
  )
}
