/**
 * Peças da loja de quadros decorativos: cartões de obra com preço, cartões de vitrine, tabela de preços,
 * perguntas frequentes e textos com subtítulos. Seguem o mesmo visual dos cartões do portfólio.
 */
import React from 'react'

import type { Obra } from '@/payload-types'
import {
  OFFER_LABELS,
  ORIENTATION_LABELS,
  TECHNIQUE_LABELS,
  isOriginalForSale,
  offerKey,
  orientation,
  techniqueKey,
  type LiveVitrine,
  type PaginaQuadros,
} from '@/lib/loja'
import { asMedia } from '@/lib/media'
import { paragraphs, shortTechnique } from '@/lib/text'
import { Picture } from './ui'

/** Faixa de tamanho do original, pelo texto das dimensões */
export function sizeKey(w: Obra): string | null {
  const d = w.dimensions || ''
  if (/A6/.test(d)) return 'pequeno'
  if (/A4/.test(d)) return 'medio'
  if (/A3|\d{2} × \d{2}/.test(d)) return 'grande'
  return null
}

/** Cartão de obra na loja: técnica, tamanho, preço do print e se o original está à venda */
export function ShopCard({ work, priceLabel, list, position }: { work: Obra; priceLabel?: string | null; list?: string; position?: number }) {
  const original = isOriginalForSale(work)
  const attrs = {
    'data-tecnica': techniqueKey(work),
    'data-tipo': offerKey(work),
    'data-orientacao': orientation(work) || '',
  }
  return (
    <article className="card" {...attrs}>
      <a
        className="card-link"
        href={`/obras/${work.slug}`}
        data-item-id={work.slug}
        data-item-name={work.title}
        data-item-category={shortTechnique(work.technique)}
        data-item-list={list}
        data-item-index={position}
      >
        <div className="card-mat">
          <Picture media={work.image} maxSrc={800} sizes="(max-width: 600px) 46vw, (max-width: 1000px) 30vw, 22vw" />
        </div>
        <div className="card-body">
          <h3 className="card-title">{work.title}</h3>
          <p className="card-meta">
            {shortTechnique(work.technique)}
            {original && work.dimensions ? (
              <>
                <br />
                Original {work.dimensions}
              </>
            ) : null}
          </p>
          <p className="card-foot">
            <span className="card-price">{priceLabel || 'Valor sob consulta'}</span>
            <span className="card-tag">{original ? 'Original e print' : 'Print'}</span>
          </p>
        </div>
      </a>
    </article>
  )
}

/** Cartão de uma vitrine (ambiente, tema, técnica ou tipo), com a imagem da primeira obra */
export function VitrineCard({ item }: { item: LiveVitrine }) {
  const { vitrine, items, path } = item
  const cover = asMedia(vitrine.cover) || asMedia(items.works[0]?.image) || asMedia(items.collections[0]?.images?.[0]?.image)
  const count = items.works.length + items.collections.length
  return (
    <article className="card vitrine-card">
      <a className="card-link" href={path}>
        <div className="card-mat">{cover ? <Picture media={cover} alt="" maxSrc={800} sizes="(max-width: 600px) 46vw, (max-width: 1000px) 30vw, 22vw" /> : null}</div>
        <div className="card-body">
          <h3 className="card-title">{vitrine.label}</h3>
          {count ? <p className="card-meta">{count === 1 ? '1 obra' : `${count} obras`}</p> : <p className="card-meta">Sob encomenda</p>}
        </div>
      </a>
    </article>
  )
}

/** Links em texto para vitrines (navegação por ambiente, tema, técnica) */
export function VitrineLinks({ items, current }: { items: LiveVitrine[]; current?: string }) {
  return (
    <ul className="vitrine-links">
      {items.map(({ vitrine, path }) => (
        <li key={vitrine.id}>
          <a href={path} aria-current={path === current ? 'page' : undefined}>
            {vitrine.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** Filtros da vitrine (funcionam na própria página, sem mudar o endereço) */
export function ShopFilters({ works, id }: { works: Obra[]; id: string }) {
  const groups: [string, string, Record<string, string>, (w: Obra) => string | null][] = [
    ['tecnica', 'Técnica', TECHNIQUE_LABELS, techniqueKey],
    ['tipo', 'Tipo', OFFER_LABELS, offerKey],
    ['orientacao', 'Orientação', ORIENTATION_LABELS, orientation],
  ]
  const usable = groups
    .map(([key, label, labels, get]) => {
      const values = [...new Set(works.map(get).filter(Boolean) as string[])]
      return { key, label, labels, values }
    })
    .filter((g) => g.values.length > 1)
  if (works.length < 5 || !usable.length) return null
  return (
    <div className="shop-filters" data-shop-filters={id} role="group" aria-label="Filtrar obras">
      {usable.map((g) => (
        <div className="shop-filter" key={g.key}>
          <span className="shop-filter-label">{g.label}</span>
          <div className="filters filters--compact">
            <button type="button" className="filter-btn" data-filter-key={g.key} data-filter-value="" aria-pressed="true">
              Todas
            </button>
            {g.values.map((v) => (
              <button key={v} type="button" className="filter-btn" data-filter-key={g.key} data-filter-value={v} aria-pressed="false">
                {g.labels[v] || v}
              </button>
            ))}
          </div>
        </div>
      ))}
      <p className="gallery-empty" data-filter-empty hidden>
        Nenhuma obra com essa combinação. Tente outro filtro.
      </p>
    </div>
  )
}

/** "R$ 34,90" com o preço antes riscado, quando há promoção */
function Price({ now, before }: { now?: string | null; before?: string | null }) {
  if (!now) return <>—</>
  if (!before) return <>{now}</>
  return (
    <span className="price-promo">
      <span className="visually-hidden">De </span>
      <s>{before}</s> <span className="visually-hidden">por </span>
      <strong>{now}</strong>
    </span>
  )
}

/** Tabela de preços dos prints (fonte única: Páginas → Quadros decorativos) */
export function PriceTable({
  rows,
  labels = { item: 'Tamanho', plain: 'Sem moldura', acetate: 'Moldura e acetato', glass: 'Moldura e vidro' },
  kind,
}: {
  rows: PaginaQuadros['prices']
  labels?: { item: string; plain: string; acetate: string; glass: string }
  kind?: 'print' | 'colecao'
}) {
  const list = (rows || []).filter((r) => !kind || r.kind === kind)
  if (!list.length) return null
  return (
    <table className="price-table">
      <thead>
        <tr>
          <th scope="col">{labels.item}</th>
          <th scope="col">{labels.plain}</th>
          <th scope="col">{labels.acetate}</th>
          <th scope="col">{labels.glass}</th>
        </tr>
      </thead>
      <tbody>
        {list.map((row, i) => (
          <tr key={row.id || i}>
            <th scope="row">{row.item}</th>
            <td data-label={labels.plain}>
              <Price now={row.plain} before={row.plainBefore} />
            </td>
            <td data-label={labels.acetate}>
              <Price now={row.acetate} before={row.acetateBefore} />
            </td>
            <td data-label={labels.glass}>
              <Price now={row.glass} before={row.glassBefore} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Texto com parágrafos; "## " no começo do parágrafo vira subtítulo */
export function Prose({ text, level = 2 }: { text?: string | null; level?: 2 | 3 }) {
  const blocks = paragraphs(text)
  if (!blocks.length) return null
  return (
    <div className="prose">
      {blocks.map((p, i) =>
        p.startsWith('## ') ? (
          level === 2 ? (
            <h2 key={i}>{p.slice(3)}</h2>
          ) : (
            <h3 key={i}>{p.slice(3)}</h3>
          )
        ) : (
          <p key={i}>{p}</p>
        ),
      )}
    </div>
  )
}

/** Perguntas frequentes (abrem e fecham; o texto fica no HTML para os buscadores) */
export function Faq({ items, id = 'faq-title', title = 'Perguntas frequentes' }: { items?: { id?: string | null; question: string; answer: string }[] | null; id?: string; title?: string }) {
  if (!items?.length) return null
  return (
    <section className="section section--tight" aria-labelledby={id}>
      <div className="container faq">
        <h2 id={id}>{title}</h2>
        {items.map((f, i) => (
          <details key={f.id || i} className="faq-item">
            <summary>{f.question}</summary>
            {paragraphs(f.answer).map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </details>
        ))}
      </div>
    </section>
  )
}

/** Coleção de prints na vitrine: mesmo cartão largo da página inicial, com o preço da tabela */
export { CollectionCard } from './ui'
