/**
 * Página de Natal (/natal, /en/christmas): os prints e as coleções com os preços, o prazo e como pedir.
 * Todo o texto e os preços vêm do painel (Páginas → Página de Natal); os cartões vêm dos prints cadastrados.
 */
import { notFound } from 'next/navigation'
import React from 'react'

import { DigitalCard, Page, Picture, SectionHead } from '@/components/ui'
import { getGlobal, getProdutos, getSettings } from '@/lib/data'
import { getHub, productPath } from '@/lib/loja'
import { dict, localizePath, type Locale } from '@/lib/i18n'
import { pageMetadata } from '@/lib/seo'
import { paragraphs, whatsappUrl } from '@/lib/text'

export async function natalMetadata(locale: Locale) {
  const g = await getGlobal('pagina-natal', locale)
  return pageMetadata({ locale, title: g.seo?.title || g.title, description: g.seo?.description, path: '/natal' })
}

/** https://www.instagram.com/marinunesarts/ → https://ig.me/m/marinunesarts (abre o Direct) */
function directUrl(instagram?: string | null): string | null {
  const user = instagram?.match(/instagram\.com\/([^/?#]+)/)?.[1]
  return user ? `https://ig.me/m/${user}` : null
}

export async function NatalView({ locale }: { locale: Locale }) {
  const [settings, g, produtos, hub] = await Promise.all([getSettings(locale), getGlobal('pagina-natal', locale), getProdutos(locale), getHub(locale)])
  // preços: tabela única em Páginas → Quadros decorativos
  const prices = hub.prices || []
  if (!g.enabled) notFound()
  const t = dict(locale)
  const n = t.natal
  const prints = produtos.filter((p) => p.type === 'print')
  const colecoes = prints.filter((p) => (p.includes || []).length > 0)
  const avulsos = prints.filter((p) => !(p.includes || []).length)
  const whatsapp = settings.social?.whatsapp ? whatsappUrl(settings.social.whatsapp, g.whatsappText || t.whatsappHello) : null
  const direct = directUrl(settings.social?.instagram)
  const slides = (g.heroSlides || []).filter((s) => s.image)
  /** preço em promoção: o de antes riscado, o novo em destaque ("De R$ 39,90 por R$ 34,90" para leitores de tela) */
  const price = (now?: string | null, before?: string | null) =>
    now && before ? (
      <span className="price-promo">
        <span className="visually-hidden">{n.was} </span>
        <s>{before}</s> <span className="visually-hidden">{n.now} </span>
        <strong>{now}</strong>
      </span>
    ) : (
      now || '—'
    )
  const buttons = (
    <div className="natal-actions">
      {whatsapp ? (
        <a className="btn btn-primary" href={whatsapp} target="_blank" rel="noopener">
          {n.orderWhatsapp}
        </a>
      ) : null}
      {direct ? (
        <a className="btn btn-outline" href={direct} target="_blank" rel="noopener">
          {n.orderDirect}
        </a>
      ) : null}
    </div>
  )

  return (
    <Page settings={settings} locale={locale} path="/natal" whatsappText={g.whatsappText || undefined}>
      <section className="page-intro">
        <div className={slides.length ? 'container natal-hero' : 'container natal-intro'}>
          <div className="natal-intro">
            <h1>{g.title}</h1>
            {g.promo ? <p className="natal-promo">{g.promo.replace(/R\$ /g, 'R$\u00a0')}</p> : null}
            {g.lede ? <p className="page-lede">{g.lede}</p> : null}
            {g.deadline ? (
              <p className="natal-deadline" role="note">
                {g.deadline}
              </p>
            ) : null}
            {buttons}
          </div>
          {slides.length ? (
            <div className="hero-carousel" role="region" aria-roledescription={n.carousel} aria-label={n.carouselLabel}>
              <div className="hc-track" tabIndex={0}>
                {slides.map((s, i) => {
                  const product = typeof s.product === 'object' && s.product ? s.product : null
                  const caption = s.caption || product?.name || ''
                  const img = <Picture media={s.image} sizes="(max-width: 900px) 92vw, 46vw" eager={i === 0} maxFallback={1200} />
                  return (
                    <figure className="hc-slide" key={s.id || i} aria-roledescription={n.slide} aria-label={n.slideOf(i + 1, slides.length)}>
                      {product ? <a href={localizePath(productPath(product), locale)}>{img}</a> : img}
                      {caption ? <figcaption>{caption}</figcaption> : null}
                    </figure>
                  )
                })}
              </div>
              {slides.length > 1 ? (
                <div className="hc-controls">
                  <button type="button" className="hc-prev" aria-label={n.previous}>
                    <span aria-hidden="true">←</span>
                  </button>
                  <div className="hc-dots">
                    {slides.map((s, i) => (
                      <button type="button" key={s.id || i} className="hc-dot" aria-label={n.slideOf(i + 1, slides.length)} />
                    ))}
                  </div>
                  <button type="button" className="hc-next" aria-label={n.next}>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {prices.length ? (
        <section className="section section--tight" aria-labelledby="natal-precos">
          <div className="container">
            <SectionHead id="natal-precos" locale={locale} title={g.pricesTitle || n.prices} />
            <table className="price-table">
              <thead>
                <tr>
                  <th scope="col">{n.item}</th>
                  <th scope="col">{n.plain}</th>
                  <th scope="col">{n.acetate}</th>
                  <th scope="col">{n.glass}</th>
                </tr>
              </thead>
              <tbody>
                {prices.map((row, i) => (
                  <tr key={row.id || i}>
                    <th scope="row">{row.item}</th>
                    <td data-label={n.plain}>{price(row.plain, row.plainBefore)}</td>
                    <td data-label={n.acetate}>{price(row.acetate, row.acetateBefore)}</td>
                    <td data-label={n.glass}>{price(row.glass, row.glassBefore)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {paragraphs(g.pricesNote).map((p, i) => (
              <p key={i} className="price-note">
                {p}
              </p>
            ))}
          </div>
        </section>
      ) : null}

      {colecoes.length ? (
        <section className="section section--tight" aria-labelledby="natal-colecoes">
          <div className="container">
            <SectionHead id="natal-colecoes" locale={locale} title={g.collectionsTitle || n.collections} />
            <div className="grid grid--4">
              {colecoes.map((p) => (
                <DigitalCard key={p.id} product={p} locale={locale} priceLabel={g.collectionFrom} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {avulsos.length ? (
        <section className="section section--tight" aria-labelledby="natal-prints">
          <div className="container">
            <SectionHead id="natal-prints" locale={locale} title={g.printsTitle || n.prints} />
            <div className="grid grid--4">
              {avulsos.map((p) => (
                <DigitalCard key={p.id} product={p} locale={locale} priceLabel={g.printFrom} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {(g.steps || []).length ? (
        <section className="section" aria-labelledby="natal-pedido">
          <div className="container natal-order">
            <h2 id="natal-pedido">{g.stepsTitle || n.steps}</h2>
            <ol className="natal-steps">
              {(g.steps || []).map((s, i) => (
                <li key={s.id || i}>{s.text}</li>
              ))}
            </ol>
            {buttons}
          </div>
        </section>
      ) : null}
    </Page>
  )
}
