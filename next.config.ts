import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

/**
 * Prints de uma obra só (09/12/2026): o print passou a ser vendido na página da própria obra, com os preços.
 * /produtos/print-obra → /obras/obra (301). As coleções de 2 prints continuam em /produtos.
 */
/** Obras retiradas do site: [slug, para onde a página antiga leva] */
const OBRAS_REMOVIDAS: [string, string][] = [
  ['montanha-em-brasa', '/quadros-decorativos/paisagens'],
  ['gatinho-no-galho', '/quadros-decorativos/quarto'],
]

const PRINTS_AVULSOS = [
  'caminho-ao-entardecer',
  'tarde-no-chale',
  'gaivotas-ao-por-do-sol',
  'rosa-mediterraneo',
  'limoes-ao-ceu-rosa',
  'coqueiros-do-rio',
  'refugio-violeta',
  'veneza-ao-entardecer',
  'entre-flores-douradas',
  'dia-de-chuva',
  'olhar-felino',
  'rio-de-janeiro',
  'limoes',
  'entre-o-vermelho-e-o-azul',
  'solidao',
  'noite-estrelada-releitura-van-gogh',
  'girassois-releitura-van-gogh',
  'o-beijo-releitura-klimt',
  'roda-gigante-ao-por-do-sol',
  'manga-ao-por-do-sol',
  'quase-mar',
  'sentimentos-em-montanha-de-cores',
  'cerejas-ao-sol',
  'romas-ao-entardecer',
  'luz-sobre-o-lago',
  'a-arvore-so',
  'a-biblioteca-magica',
  'gatinhos-em-3x-gato',
  'cachoeiras',
]

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  // Endereços do site antigo (.html) continuam funcionando
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/:page(portfolio|produtos|sobre|contato|privacidade).html', destination: '/:page', permanent: true },
      { source: '/obras/:slug([^/.]+).html', destination: '/obras/:slug', permanent: true },
      { source: '/produtos/:slug([^/.]+).html', destination: '/produtos/:slug', permanent: true },
      { source: '/blog/index.html', destination: '/blog', permanent: true },
      { source: '/blog/:slug/index.html', destination: '/blog/:slug', permanent: true },
      // A Coleção Cozinha virou Coleção Frutas Vermelhas (28/11/2026)
      { source: '/produtos/print-colecao-cozinha', destination: '/produtos/print-colecao-frutas-vermelhas', permanent: true },
      { source: '/en/produtos/print-colecao-cozinha', destination: '/en/produtos/print-colecao-frutas-vermelhas', permanent: true },
      // obras retiradas do site a pedido da Mariane (09/12/2026)
      ...OBRAS_REMOVIDAS.flatMap(([slug, destino]) => [
        { source: `/obras/${slug}`, destination: destino, statusCode: 301 as const },
        { source: `/produtos/print-${slug}`, destination: '/prints-artisticos', statusCode: 301 as const },
        { source: `/en/works/${slug}`, destination: '/en/portfolio', statusCode: 301 as const },
        { source: `/en/shop/print-${slug}`, destination: '/en/shop', statusCode: 301 as const },
      ]),
      ...PRINTS_AVULSOS.flatMap((slug) => [
        { source: `/produtos/print-${slug}`, destination: `/obras/${slug}`, statusCode: 301 as const },
        { source: `/en/shop/print-${slug}`, destination: `/en/works/${slug}`, statusCode: 301 as const },
      ]),
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: { root: path.resolve(dirname) },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
