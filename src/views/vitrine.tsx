/**
 * Vitrine (página de categoria) de quadros decorativos: /quadros-decorativos/cozinha, /prints-artisticos...
 * Modelo único para todas as vitrines; textos e regra das obras vêm do painel (Portfólio e loja → Vitrines).
 * Vitrine fora do ar (desmarcada ou com menos obras que o mínimo) não existe: 404 e fora do sitemap.
 */
import { notFound } from 'next/navigation'
import React from 'react'

import { CollectionCard, Faq, PriceTable, Prose, ShopCard, ShopFilters, VitrineLinks } from '@/components/loja'
import { Breadcrumb, JsonLd, Page, PostCard, SectionHead } from '@/components/ui'
import { getObras, getSettings } from '@/lib/data'
import { HUB_PATH, getHub, getLiveVitrines, priceFromLabel } from '@/lib/loja'
import { absoluteUrl } from '@/lib/media'
import { breadcrumbLd, pageMetadata } from '@/lib/seo'
import { contactUrl, paragraphs, whatsappUrl } from '@/lib/text'
import type { Obra, Post, Produto } from '@/payload-types'

async function findLive(slug: string, root: boolean) {
  return (await getLiveVitrines()).find((v) => v.vitrine.slug === slug && Boolean(v.vitrine.root) === root)
}

/** Vitrines no ar dentro de /quadros-decorativos (geradas no build) */
export async function vitrineParams() {
  return (await getLiveVitrines()).filter((v) => !v.vitrine.root).map((v) => ({ vitrine: v.vitrine.slug }))
}

export async function vitrineMetadata(slug: string, root = false) {
  const live = await findLive(slug, root)
  if (!live) return {}
  const v = live.vitrine
  return pageMetadata({
    locale: 'pt',
    title: v.seo?.title || v.title,
    brand: true,
    description: v.seo?.description || v.intro,
    path: live.path,
    image: v.cover || live.items.works[0]?.image,
  })
}

export async function VitrineView({ slug, root = false }: { slug: string; root?: boolean }) {
  const [settings, hub, obras, all, live] = await Promise.all([getSettings('pt'), getHub(), getObras('pt'), getLiveVitrines(), findLive(slug, root)])
  if (!live) notFound()
  const { vitrine: v, items, path } = live
  const printFrom = priceFromLabel(hub.prices, 'print')
  const collectionFrom = priceFromLabel(hub.prices, 'colecao')
  const byId = new Map(obras.map((o) => [o.id, o]))
  const worksOf = (p: Produto) => (p.works || []).map((w) => (typeof w === 'object' && w ? w : byId.get(w as number))).filter(Boolean) as Obra[]
  const relatedIds = new Set((v.related || []).map((r) => (typeof r === 'object' && r ? r.id : r)))
  const related = all.filter((x) => relatedIds.has(x.vitrine.id))
  const sameGroup = all.filter((x) => x.vitrine.group === v.group && x.vitrine.id !== v.id)
  const posts = (v.posts || []).filter((p): p is Post => typeof p === 'object' && p !== null && p._status === 'published')
  const isCommission = v.rule?.type === 'encomenda'
  const isPrints = v.rule?.type === 'prints'
  const whatsText = isCommission ? 'Oi! Quero fazer um orçamento de quadro personalizado.' : `Oi! Vi a página ${v.title} no site e quero fazer um pedido.`
  const whatsapp = settings.social?.whatsapp ? whatsappUrl(settings.social.whatsapp, whatsText) : null
  const listId = `vitrine-${v.slug}`
  const crumbs: [string, string][] = [
    ['/', 'Início'],
    [HUB_PATH, 'Quadros decorativos'],
    [path, v.label],
  ]
  const url = (p: string) => absoluteUrl(p, settings.siteUrl)
  const pintados = all.find((x) => x.vitrine.slug === 'pintados-a-mao')

  return (
    <Page settings={settings} locale="pt" path={path} current="quadros" whatsappText={whatsText}>
      <div className="container">
        <Breadcrumb items={crumbs} locale="pt" />
      </div>
      <section className="page-intro page-intro--shop">
        <div className="container">
          <h1>{v.title}</h1>
          {paragraphs(v.intro).map((p, i) => (
            <p key={i} className="page-lede">
              {p}
            </p>
          ))}
          {sameGroup.length ? (
            <nav className="vitrine-siblings" aria-label="Outras opções">
              <VitrineLinks items={[live, ...sameGroup].sort((a, b) => (a.vitrine.order ?? 0) - (b.vitrine.order ?? 0))} current={path} />
            </nav>
          ) : null}
        </div>
      </section>

      {items.works.length ? (
        <section className="section section--tight" aria-labelledby="obras-title">
          <div className="container">
            <h2 id="obras-title" className="visually-hidden">
              Obras
            </h2>
            <ShopFilters works={items.works} id={listId} />
            <div className="grid grid--4" data-shop-grid={listId} data-item-list={listId} data-item-list-name={v.title}>
              {items.works.map((w, i) => (
                <ShopCard key={w.id} work={w} priceLabel={printFrom} list={listId} position={i + 1} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {items.collections.length ? (
        <section className="section section--tight" aria-labelledby="colecoes-title">
          <div className="container">
            <SectionHead id="colecoes-title" title="Coleções com 2 prints" lede="Duas obras que fazem par, para pendurar juntas." />
            <div className="grid grid--2">
              {items.collections.map((p) => (
                <CollectionCard key={p.id} product={p} works={worksOf(p)} locale="pt" priceLabel={collectionFrom} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* tamanhos, papel e molduras (não se aplica à encomenda) */}
      {!isCommission && (hub.prices || []).length ? (
        <section className="section section--tight section--mist" aria-labelledby="precos-title">
          <div className="container">
            <SectionHead
              id="precos-title"
              title={isPrints ? 'Tamanhos, molduras e preços' : 'Prints: tamanhos, molduras e preços'}
              lede={`${hub.paper ? `${hub.paper}, ` : ''}em A4 (21 × 29,7 cm) ou A3 (29,7 × 42 cm). Molduras branca ou de madeira, com acetato ou vidro.`}
            />
            <PriceTable rows={hub.prices} labels={{ item: 'Produto', plain: 'Sem moldura', acetate: 'Moldura e acetato', glass: 'Moldura e vidro' }} />
            {paragraphs(hub.pricesNote).map((p, i) => (
              <p key={i} className="price-note">
                {p}
              </p>
            ))}
            {items.works.some((w) => w.status === 'disponivel') && pintados && v.rule?.type !== 'originais' ? (
              <p className="price-note">
                As obras marcadas como &quot;Original e print&quot; também estão à venda como pintura original, sob encomenda.{' '}
                <a className="text-link" href={pintados.path}>
                  Ver os originais
                </a>
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {v.content ? (
        <section className="section section--tight" aria-label={`Sobre ${v.label.toLowerCase()}`}>
          <div className="container">
            <Prose text={v.content} />
          </div>
        </section>
      ) : null}

      <Faq items={v.faq} />

      {posts.length ? (
        <section className="section section--tight section--mist" aria-labelledby="blog-title">
          <div className="container">
            <SectionHead id="blog-title" title="Para ler no blog" />
            <div className="grid grid--3">
              {posts.map((p) => (
                <PostCard key={p.id} post={p} locale="pt" />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className="section section--tight" aria-labelledby="relacionadas-title">
          <div className="container">
            <SectionHead id="relacionadas-title" title="Veja também" link={[HUB_PATH, 'Todos os quadros decorativos']} />
            <VitrineLinks items={related} />
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="container commission">
          <h2>{isCommission ? 'Peça seu orçamento' : 'Gostou de alguma obra?'}</h2>
          <p>
            {isCommission
              ? 'Conte qual paisagem, lembrança ou cor você gostaria de ver na sua parede e eu respondo com prazos e valores.'
              : 'Escolha a obra, o tamanho e a moldura e me chame para fechar o pedido. O frete é calculado pelo CEP.'}
          </p>
          <div className="shop-actions shop-actions--center">
            {whatsapp ? (
              <a className="btn btn-primary" href={whatsapp} target="_blank" rel="noopener" data-lead="whatsapp" data-lead-item={v.title}>
                {isCommission ? 'Pedir orçamento pelo WhatsApp' : 'Pedir pelo WhatsApp'}
              </a>
            ) : null}
            <a className="btn btn-outline" href={contactUrl({ assunto: isCommission ? 'Solicitar uma encomenda' : 'Comprar um print' })} data-lead="contato" data-lead-item={v.title}>
              Formulário de contato
            </a>
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: v.title,
            description: v.seo?.description || v.intro,
            url: url(path),
            inLanguage: 'pt-BR',
            isPartOf: { '@type': 'CollectionPage', name: 'Quadros decorativos', url: url(HUB_PATH) },
            about: { '@id': url('/#organization') },
            ...(items.works.length || items.collections.length
              ? {
                  mainEntity: {
                    '@type': 'ItemList',
                    numberOfItems: items.works.length + items.collections.length,
                    itemListElement: [
                      ...items.works.map((w) => ({ url: url(`/obras/${w.slug}`), name: w.title })),
                      ...items.collections.map((p) => ({ url: url(`/produtos/${p.slug}`), name: p.name })),
                    ].map((x, i) => ({ '@type': 'ListItem', position: i + 1, ...x })),
                  },
                }
              : {}),
          },
          await breadcrumbLd(crumbs, 'pt'),
        ]}
      />
    </Page>
  )
}
