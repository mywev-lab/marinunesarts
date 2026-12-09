/**
 * Quadros decorativos (/quadros-decorativos): página principal da loja (hub).
 * Vitrine primeiro (categorias e obras), texto depois. Liga para todas as vitrines no ar, e cada vitrine liga de volta.
 * Só em português.
 */
import React from 'react'

import { CollectionCard, Faq, PriceTable, Prose, ShopCard, VitrineCard, VitrineLinks } from '@/components/loja'
import { Breadcrumb, JsonLd, Page, SectionHead } from '@/components/ui'
import { getObras, getSettings } from '@/lib/data'
import { HUB_PATH, getHub, getLiveVitrines, isOriginalForSale, isShopWork, priceFromLabel, type LiveVitrine } from '@/lib/loja'
import { absoluteUrl } from '@/lib/media'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'
import { paragraphs, whatsappUrl } from '@/lib/text'
import type { Obra, Produto } from '@/payload-types'

export async function quadrosMetadata() {
  const g = await getHub()
  return pageMetadata({ locale: 'pt', title: g.seo?.title || g.title, brand: Boolean(g.seo?.title), description: g.seo?.description, path: HUB_PATH })
}

const GROUPS: [string, string][] = [
  ['ambiente', 'Por ambiente'],
  ['tema', 'Por tema'],
  ['tecnica', 'Por técnica'],
  ['tipo', 'Por tipo'],
]

export async function QuadrosView() {
  const [settings, g, obras, live] = await Promise.all([getSettings('pt'), getHub(), getObras('pt'), getLiveVitrines()])
  const shop = obras.filter(isShopWork)
  const printFrom = priceFromLabel(g.prices, 'print')
  const collectionFrom = priceFromLabel(g.prices, 'colecao')
  const featured = ((g.featured || []).filter((w) => typeof w === 'object' && w) as Obra[]).filter(isShopWork)
  const destaque = (featured.length ? featured : shop).slice(0, 8)
  const collections = (g.collections || []).filter((p) => typeof p === 'object' && p) as Produto[]
  const byId = new Map(obras.map((o) => [o.id, o]))
  const worksOf = (p: Produto) => (p.works || []).map((w) => (typeof w === 'object' && w ? w : byId.get(w as number))).filter(Boolean) as Obra[]
  const groups = GROUPS.map(([key, title]) => [key, title, live.filter((v) => v.vitrine.group === key)] as [string, string, LiveVitrine[]]).filter(
    ([, , list]) => list.length,
  )
  const originals = shop.filter(isOriginalForSale)
  const find = (slug: string) => live.find((v) => v.vitrine.slug === slug)
  const pintados = find('pintados-a-mao')
  const prints = find('prints-artisticos')
  const personalizados = find('quadros-personalizados')
  const whatsapp = settings.social?.whatsapp ? whatsappUrl(settings.social.whatsapp, 'Oi! Vi os quadros decorativos no site e quero fazer um pedido.') : null
  const crumbs: [string, string][] = [
    ['/', 'Início'],
    [HUB_PATH, 'Quadros decorativos'],
  ]
  const url = (p: string) => absoluteUrl(p, settings.siteUrl)

  return (
    <Page settings={settings} locale="pt" path={HUB_PATH} current="quadros" whatsappText="Oi! Vi os quadros decorativos no site e quero fazer um pedido.">
      <div className="container">
        <Breadcrumb items={crumbs} locale="pt" />
      </div>
      <section className="page-intro page-intro--shop">
        <div className="container">
          <h1>{g.title}</h1>
          {g.lede ? <p className="page-lede">{g.lede}</p> : null}
          <div className="shop-actions">
            <a className="btn btn-primary" href="#categorias">
              {g.ctaLabel || 'Ver os quadros'}
            </a>
            {printFrom ? <p className="shop-from">Prints {printFrom.toLowerCase()}</p> : null}
          </div>
        </div>
      </section>

      {/* 1. Categorias em cartões: o caminho mais curto até as obras */}
      <section className="section section--tight" id="categorias" aria-labelledby="categorias-title">
        <div className="container">
          <SectionHead id="categorias-title" title="Escolha por onde começar" />
          <div className="grid grid--4">
            {live
              .filter((v) => v.vitrine.group === 'ambiente' || v.vitrine.group === 'tema')
              .map((v) => (
                <VitrineCard key={v.vitrine.id} item={v} />
              ))}
          </div>
        </div>
      </section>

      {/* 2. Obras em destaque */}
      <section className="section section--tight section--mist" aria-labelledby="destaque-title">
        <div className="container">
          <SectionHead id="destaque-title" title="Obras em destaque" link={['/prints-artisticos', 'Ver todos os prints']} />
          <div className="grid grid--4" data-item-list="quadros-destaque" data-item-list-name="Quadros decorativos: destaque">
            {destaque.map((w, i) => (
              <ShopCard key={w.id} work={w} priceLabel={printFrom} list="quadros-destaque" position={i + 1} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Coleções */}
      {collections.length ? (
        <section className="section section--tight" aria-labelledby="colecoes-title">
          <div className="container">
            <SectionHead id="colecoes-title" title="Coleções" lede="Dois prints que fazem par, para pendurar juntos." link={['/quadros-decorativos/conjuntos', 'Ver conjuntos']} />
            <div className="grid grid--2">
              {collections.map((p) => (
                <CollectionCard key={p.id} product={p} works={worksOf(p)} locale="pt" priceLabel={collectionFrom} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. Navegação por ambiente, tema, técnica e tipo (links em texto) */}
      <section className="section section--tight section--mist" aria-labelledby="navegar-title">
        <div className="container">
          <h2 id="navegar-title" className="visually-hidden">
            Navegue pelos quadros
          </h2>
          <div className="vitrine-groups">
            {groups.map(([key, title, list]) => (
              <nav key={key} aria-label={title}>
                <h3>{title}</h3>
                <VitrineLinks items={list} />
              </nav>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Original ou print, com a tabela de preços */}
      <section className="section section--tight" aria-labelledby="formatos-title">
        <div className="container formats">
          <div>
            <h2 id="formatos-title">{g.formats?.title || 'Pintura original ou print?'}</h2>
            <div className="formats-grid">
              {g.formats?.original ? (
                <div>
                  <h3>Pinturas originais</h3>
                  {paragraphs(g.formats.original).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  {pintados ? (
                    <a className="text-link" href={pintados.path}>
                      Ver os {originals.length} originais pintados à mão
                    </a>
                  ) : null}
                </div>
              ) : null}
              {g.formats?.print ? (
                <div>
                  <h3>Prints artísticos</h3>
                  {paragraphs(g.formats.print).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  {prints ? (
                    <a className="text-link" href={prints.path}>
                      Ver os prints artísticos
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
          <div>
            <h3 className="h3">Preços dos prints</h3>
            <PriceTable rows={g.prices} labels={{ item: 'Produto', plain: 'Sem moldura', acetate: 'Moldura e acetato', glass: 'Moldura e vidro' }} />
            {paragraphs(g.pricesNote).map((p, i) => (
              <p key={i} className="price-note">
                {p}
              </p>
            ))}
            {g.paper ? <p className="price-note">{g.paper}.</p> : null}
          </div>
        </div>
      </section>

      {/* 6. Diferenciais */}
      {(g.differentials || []).length ? (
        <section className="section section--tight section--mist" aria-labelledby="diferenciais-title">
          <div className="container">
            <SectionHead id="diferenciais-title" title="Por que a Efúgio Atelier" />
            <ul className="differentials">
              {(g.differentials || []).map((d, i) => (
                <li key={d.id || i}>
                  <h3>{d.title}</h3>
                  <p>{d.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* 7. Texto */}
      {g.content ? (
        <section className="section section--tight" aria-label="Sobre quadros decorativos">
          <div className="container">
            <Prose text={g.content} />
          </div>
        </section>
      ) : null}

      <Faq items={g.faq} />

      {/* 8. Encomenda e pedido */}
      <section className="section">
        <div className="container commission">
          <h2>{g.commission?.title || 'Quer um quadro feito para você?'}</h2>
          {g.commission?.text ? <p>{g.commission.text}</p> : null}
          <div className="shop-actions shop-actions--center">
            {whatsapp ? (
              <a className="btn btn-primary" href={whatsapp} target="_blank" rel="noopener" data-lead="whatsapp" data-lead-item="Quadros decorativos">
                Pedir pelo WhatsApp
              </a>
            ) : null}
            {personalizados ? (
              <a className="btn btn-outline" href={personalizados.path}>
                Quadros personalizados
              </a>
            ) : null}
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: g.title,
            description: g.seo?.description || undefined,
            url: url(HUB_PATH),
            inLanguage: 'pt-BR',
            isPartOf: { '@id': url('/#website') },
            about: { '@id': url('/#organization') },
            hasPart: live.map((v) => ({ '@type': 'CollectionPage', name: v.vitrine.title, url: url(v.path) })),
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: destaque.map((w, i) => ({ '@type': 'ListItem', position: i + 1, url: url(`/obras/${w.slug}`), name: w.title })),
            },
          },
          await breadcrumbLd(crumbs, 'pt'),
        ]}
      />
    </Page>
  )
}
