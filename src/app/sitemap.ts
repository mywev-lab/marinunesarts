import type { MetadataRoute } from 'next'

import { getGlobal, getObras, getPosts, getProdutos, getSettings } from '@/lib/data'
import { HTML_LANG, alternatePaths } from '@/lib/i18n'
import { HUB_PATH, getLiveVitrines, isSinglePrint } from '@/lib/loja'
import { isoDay } from '@/lib/text'

type Entry = MetadataRoute.Sitemap[number]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, obras, produtos, posts, natal, vitrines] = await Promise.all([
    getSettings('pt'),
    getObras('pt'),
    getProdutos('pt'),
    getPosts('pt'),
    getGlobal('pagina-natal', 'pt'),
    getLiveVitrines(),
  ])
  const base = settings.siteUrl.replace(/\/$/, '')
  const u = (path: string) => `${base}${path}`

  // cada página aparece em português e em inglês, com o endereço da outra versão (hreflang)
  const both = (path: string, extra: Omit<Entry, 'url'>): Entry[] => {
    const paths = alternatePaths(path)
    const languages = { [HTML_LANG.pt]: u(paths.pt), [HTML_LANG.en]: u(paths.en) }
    return [
      { url: u(paths.pt), ...extra, alternates: { languages } },
      { url: u(paths.en), ...extra, alternates: { languages } },
    ]
  }

  // loja de quadros decorativos: só em português; só as vitrines no ar (ativas e com obras suficientes)
  const ptOnly = (path: string, extra: Omit<Entry, 'url'>): Entry => ({ url: u(path), ...extra })

  return [
    ...both('/', { changeFrequency: 'weekly', priority: 1 }),
    ptOnly(HUB_PATH, { changeFrequency: 'weekly', priority: 1 }),
    ...vitrines.map((v) => ptOnly(v.path, { changeFrequency: 'weekly', priority: 0.9 })),
    ...both('/produtos', { changeFrequency: 'weekly', priority: 0.9 }),
    ...both('/portfolio', { changeFrequency: 'weekly', priority: 0.9 }),
    ...(natal.enabled ? both('/natal', { changeFrequency: 'weekly', priority: 0.8 }) : []),
    // prints de uma obra só redirecionam para a obra: ficam fora do sitemap
    ...produtos.filter((p) => !isSinglePrint(p)).flatMap((p) => both(`/produtos/${p.slug}`, { changeFrequency: 'monthly', priority: 0.8 })),
    ...obras.flatMap((o) => both(`/obras/${o.slug}`, { changeFrequency: 'monthly', priority: o.status === 'acervo' ? 0.5 : 0.8 })),
    ...both('/blog', { changeFrequency: 'weekly', priority: 0.8 }),
    ...posts.flatMap((p) =>
      both(`/blog/${p.slug}`, {
        changeFrequency: 'monthly',
        priority: 0.7,
        ...(p.revisedAt || p.publishedAt ? { lastModified: isoDay((p.revisedAt || p.publishedAt)!) } : {}),
      }),
    ),
    ...both('/sobre', { changeFrequency: 'monthly', priority: 0.6 }),
    ...both('/contato', { changeFrequency: 'yearly', priority: 0.5 }),
  ]
}
