/**
 * Loja de quadros decorativos (Hub & Spoke): vitrines, obras de cada vitrine, preços dos prints e atributos
 * usados nos filtros. Tudo calculado a partir dos dados que já existem (obras, prints e vitrines),
 * sem duplicar registros: uma obra aparece em várias vitrines, sempre com a mesma página /obras/endereço.
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Obra, PaginaQuadro, Produto, Vitrine } from '@/payload-types'
import { getObras, getProdutos } from './data'

export type PaginaQuadros = PaginaQuadro

/** Página principal da loja */
export const HUB_PATH = '/quadros-decorativos'

export { PT_ONLY, isPtOnly } from './i18n'

export const getVitrines = cache(async (): Promise<Vitrine[]> => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'vitrines', sort: 'order', limit: 200, depth: 1, pagination: false, locale: 'pt' })
  return docs
})

export const getHub = cache(async (locale: 'pt' | 'en' = 'pt'): Promise<PaginaQuadros> => {
  const payload = await getPayload({ config })
  return (await payload.findGlobal({ slug: 'pagina-quadros', depth: 2, locale })) as PaginaQuadros
})

export const vitrinePath = (v: Pick<Vitrine, 'slug' | 'root'>) => (v.root ? `/${v.slug}` : `${HUB_PATH}/${v.slug}`)

const idOf = (x: unknown) => (typeof x === 'object' && x ? (x as { id: number }).id : (x as number))

/** Obras da loja: todas menos o acervo da artista (que não tem venda nem print) */
export const isShopWork = (w: Obra) => w.status !== 'acervo'

/** Original à venda (pintado à mão), e não impressão artística */
export const isOriginalForSale = (w: Obra) => w.status === 'disponivel' && /^original/i.test(w.format || '')

/** Prints de uma obra só (os de coleção têm 2 obras ou mais) */
export const isSinglePrint = (p: Produto) => p.type === 'print' && (p.works || []).length === 1
export const isCollection = (p: Produto) => p.type === 'print' && (p.works || []).length > 1

/** Obra do print de uma obra só */
export const printWork = (p: Produto): Obra | null => {
  const w = isSinglePrint(p) ? p.works?.[0] : null
  return typeof w === 'object' && w ? w : null
}

/** Endereço de um produto: o print de uma obra só vive na página da obra */
export function productPath(p: Produto): string {
  const w = p.works?.[0]
  if (isSinglePrint(p) && typeof w === 'object' && w?.slug) return `/obras/${w.slug}`
  return `/produtos/${p.slug}`
}

export type VitrineItems = { works: Obra[]; collections: Produto[] }

/** Obras e coleções de uma vitrine, pela regra escolhida no painel */
export function vitrineItems(v: Vitrine, obras: Obra[], produtos: Produto[]): VitrineItems {
  const shop = obras.filter(isShopWork)
  const collections = produtos.filter(isCollection)
  const worksOf = (p: Produto) => (p.works || []).map(idOf)
  const withPrint = new Set(produtos.filter(isSinglePrint).flatMap(worksOf))
  const rule = v.rule || ({} as Vitrine['rule'])
  let works: Obra[] = []
  let match: ((w: Obra) => boolean) | null = null
  switch (rule.type) {
    case 'ambiente':
      match = (w) => (w.rooms || []).includes(rule.room as any)
      break
    case 'categoria':
      match = (w) => (w.categories || []).includes(rule.category as any)
      break
    case 'originais':
      works = shop.filter(isOriginalForSale)
      return { works, collections: [] }
    case 'prints':
      return { works: shop.filter((w) => withPrint.has(w.id)), collections }
    case 'conjuntos':
      return { works: shop.filter((w) => w.isSet), collections }
    default:
      return { works: [], collections: [] }
  }
  works = shop.filter(match)
  // coleção entra quando todas as obras dela entram
  const ids = new Set(works.map((w) => w.id))
  return { works, collections: collections.filter((p) => worksOf(p).length && worksOf(p).every((id) => ids.has(id))) }
}

export const itemCount = (i: VitrineItems) => i.works.length + i.collections.length

/** Vitrine no ar: ativa e com o mínimo de obras (encomenda não tem mínimo) */
export const isLive = (v: Vitrine, items: VitrineItems) => Boolean(v.active) && (v.rule?.type === 'encomenda' || itemCount(items) >= (v.minWorks ?? 3))

export type LiveVitrine = { vitrine: Vitrine; items: VitrineItems; path: string }

/** Vitrines no ar, com as obras de cada uma (mesma ordem do painel) */
export const getLiveVitrines = cache(async (): Promise<LiveVitrine[]> => {
  const [vitrines, obras, produtos] = await Promise.all([getVitrines(), getObras('pt'), getProdutos('pt')])
  return vitrines
    .map((vitrine) => ({ vitrine, items: vitrineItems(vitrine, obras, produtos), path: vitrinePath(vitrine) }))
    .filter(({ vitrine, items }) => isLive(vitrine, items))
})

/** Vitrines no ar em que a obra aparece (para as etiquetas e a trilha da página da obra) */
export async function vitrinesOfWork(work: Obra): Promise<LiveVitrine[]> {
  return (await getLiveVitrines()).filter(({ items }) => items.works.some((w) => w.id === work.id))
}

/** Vitrine principal da obra (trilha de navegação): tema, depois técnica, depois ambiente */
export function mainVitrine(list: LiveVitrine[]): LiveVitrine | undefined {
  const rank = { tema: 0, tecnica: 1, ambiente: 2, tipo: 3 } as Record<string, number>
  return [...list].sort((a, b) => (rank[a.vitrine.group] ?? 9) - (rank[b.vitrine.group] ?? 9) || (a.vitrine.order ?? 0) - (b.vitrine.order ?? 0))[0]
}

/* ---------------- preços ---------------- */
/** "R$ 34,90" → 34.9 */
export function parsePrice(value?: string | null): number | null {
  const m = (value || '').replace(/\./g, '').match(/(\d+)(?:,(\d{1,2}))?/)
  return m ? Number(`${m[1]}.${m[2] || '0'}`) : null
}

export const formatPrice = (n: number) => `R$ ${n.toFixed(2).replace('.', ',')}`

type PriceRow = NonNullable<PaginaQuadros['prices']>[number]

/** Menor e maior preço de um tipo (print de uma obra ou coleção), entre todas as molduras */
export function priceRange(rows: PriceRow[] | null | undefined, kind: 'print' | 'colecao') {
  const values = (rows || [])
    .filter((r) => r.kind === kind)
    .flatMap((r) => [r.plain, r.acetate, r.glass].map(parsePrice))
    .filter((n): n is number => n !== null)
  return values.length ? { low: Math.min(...values), high: Math.max(...values), count: values.length } : null
}

export function priceFromLabel(rows: PriceRow[] | null | undefined, kind: 'print' | 'colecao') {
  const r = priceRange(rows, kind)
  return r ? `A partir de ${formatPrice(r.low)}` : null
}

/* ---------------- atributos para filtros ---------------- */
export function techniqueKey(w: Obra): string {
  const t = (w.technique || '').toLowerCase()
  if (t.startsWith('aquarela')) return 'aquarela'
  if (t.startsWith('giz pastel')) return 'giz-pastel'
  if (t.includes('acrílica')) return 'acrilica'
  return 'mista'
}

export const TECHNIQUE_LABELS: Record<string, string> = {
  aquarela: 'Aquarela',
  'giz-pastel': 'Giz pastel',
  acrilica: 'Tinta acrílica',
  mista: 'Técnica mista',
}

/** Orientação pela própria imagem da obra */
export function orientation(w: Obra): 'vertical' | 'horizontal' | 'quadrada' | null {
  const img = typeof w.image === 'object' ? w.image : null
  if (!img?.width || !img?.height) return null
  const r = img.width / img.height
  if (r > 1.08) return 'horizontal'
  if (r < 0.92) return 'vertical'
  return 'quadrada'
}

export const ORIENTATION_LABELS: Record<string, string> = { vertical: 'Vertical', horizontal: 'Horizontal', quadrada: 'Quadrada' }

/** Tipo: original à venda (e print) ou só print */
export const offerKey = (w: Obra) => (isOriginalForSale(w) ? 'original' : 'print')
export const OFFER_LABELS: Record<string, string> = { original: 'Original e print', print: 'Print' }
