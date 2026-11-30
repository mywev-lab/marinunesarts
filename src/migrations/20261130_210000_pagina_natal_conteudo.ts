/**
 * Conteúdo da Página de Natal (/natal), em português e inglês. Preços da planilha da Mariane
 * (aba Coleções e valores que ela confirmou em 21/11/2026 para os pares: A4 acetato R$ 120, A4 vidro R$ 220,
 * A3 acetato R$ 150). Prazo de Natal confirmado por ela: pedidos até 15/12 em São Paulo.
 * Promoção pedida por ela em 30/11/2026: print A4 por R$ 34,90 (antes R$ 39,90).
 * O carrossel do topo usa os mockups da campanha de Natal, recortados em quadrado (seed/images/2026-11/natal-*.jpg).
 * Tudo isso fica editável no painel, em Páginas → Página de Natal.
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import path from 'path'

const IMAGES = path.resolve(process.cwd(), 'seed/images/2026-11')

/** Carrossel do topo: os mockups da campanha de Natal, recortados em quadrado, cada um com o print da obra */
const SLIDES: { arquivo: string; print: string; alt: { pt: string; en: string }; caption?: { pt: string; en: string } }[] = [
  { arquivo: 'natal-biblioteca-magica.jpg', print: 'print-a-biblioteca-magica', alt: { pt: 'A Biblioteca Mágica emoldurada numa parede azul', en: 'The Magic Library framed on a blue wall' } },
  { arquivo: 'natal-frutas-vermelhas.jpg', print: 'print-colecao-frutas-vermelhas', alt: { pt: 'Romãs ao Entardecer e Cerejas ao Sol emolduradas na parede de uma cozinha', en: 'Pomegranates at Dusk and Cherries in the Sun framed on a kitchen wall' } },
  { arquivo: 'natal-arvore-so.jpg', print: 'print-a-arvore-so', alt: { pt: 'A Árvore Só emoldurada sobre um móvel branco, ao lado de rosas brancas', en: 'The Lone Tree framed on a white surface, next to white roses' } },
  { arquivo: 'natal-luz-sobre-o-lago.jpg', print: 'print-luz-sobre-o-lago', alt: { pt: 'Luz sobre o Lago emoldurada acima de um aparador de madeira', en: 'Light on the Lake framed above a wooden sideboard' } },
  { arquivo: 'natal-girassois.jpg', print: 'print-girassois-releitura-van-gogh', alt: { pt: 'Girassóis, releitura de Van Gogh, emoldurada ao lado de um vaso de flores', en: 'Sunflowers, after Van Gogh, framed next to a vase of flowers' } },
  { arquivo: 'natal-roda-gigante.jpg', print: 'print-roda-gigante-ao-por-do-sol', alt: { pt: 'Roda-Gigante ao Pôr do Sol emoldurada numa parede branca', en: 'Ferris Wheel at Sunset framed on a white wall' } },
  { arquivo: 'natal-rosa-mediterraneo.jpg', print: 'print-rosa-mediterraneo', alt: { pt: 'Rosa Mediterrâneo emoldurada ao lado de um vaso de flores', en: 'Mediterranean Pink framed next to a vase of flowers' } },
  { arquivo: 'natal-caminho-ao-entardecer.jpg', print: 'print-caminho-ao-entardecer', alt: { pt: 'Caminho ao Entardecer emoldurada, segurada à frente de uma parede de mármore', en: 'Path at Dusk framed, held in front of a marble wall' } },
  {
    arquivo: 'natal-cerejas-e-romas.jpg',
    print: 'print-colecao-frutas-vermelhas',
    alt: { pt: 'Cerejas ao Sol e Romãs ao Entardecer emolduradas sobre uma mesa', en: 'Cherries in the Sun and Pomegranates at Dusk framed on a table' },
    caption: { pt: 'Cerejas ao Sol e Romãs ao Entardecer', en: 'Cherries in the Sun and Pomegranates at Dusk' },
  },
]

/** apaga o arquivo que o plugin de armazenamento guarda no req (ver 20261120_120000_releituras_imagens) */
const limparArquivoGuardado = (req: MigrateUpArgs['req']) => {
  if (req.context) delete (req.context as Record<string, unknown>)._payloadCloudStorage
}

const ctx = { disableRevalidate: true }

const PT = {
  enabled: true,
  seo: {
    title: 'Prints para presentear no Natal',
    description: 'Prints A4 e A3 das pinturas feitas à mão por Mariane Nunes, com moldura opcional. Preços, prazo de Natal e como pedir.',
  },
  title: 'Prints para presentear no Natal',
  promo: 'Promoção de Natal: print A4 sem moldura por R$ 34,90',
  lede: 'Prints das minhas pinturas, feitas à mão em aquarela e giz pastel oleoso, em A4 ou A3, com ou sem moldura. Escolha a obra, o tamanho e a moldura, e me chame para fechar o pedido.',
  deadline: 'Pedidos até 15/12 chegam antes do Natal em São Paulo. Para outros estados, me chama que eu confirmo o prazo.',
  pricesTitle: 'Preços',
  prices: [
    { item: 'Print A4', plain: 'R$ 34,90', plainBefore: 'R$ 39,90', acetate: 'R$ 59,90', glass: 'R$ 120,00' },
    { item: 'Print A3', plain: 'R$ 49,90', acetate: 'R$ 120,00', glass: 'R$ 220,00' },
    { item: 'Coleção ou 2 prints, A4', plain: 'R$ 49,90', acetate: 'R$ 120,00', glass: 'R$ 220,00' },
    { item: 'Coleção ou 2 prints, A3', plain: 'R$ 89,90', acetate: 'R$ 150,00', glass: 'R$ 320,00' },
  ],
  pricesNote: 'Molduras branca ou de madeira, pelo mesmo valor. O frete não está incluso e é calculado pelo CEP.',
  printFrom: 'A partir de R$ 34,90',
  collectionFrom: 'A partir de R$ 49,90',
  collectionsTitle: 'Coleções com 2 prints',
  printsTitle: 'Prints',
  stepsTitle: 'Como pedir',
  steps: [
    { text: 'Escolha a obra ou a coleção, o tamanho (A4 ou A3) e a moldura.' },
    { text: 'Me chame no WhatsApp ou no Direct com a sua escolha e o seu CEP.' },
    { text: 'Eu calculo o frete e confirmo o valor final e o prazo de entrega.' },
    { text: 'O pagamento pode ser por Pix ou cartão de crédito. Assim que ele é confirmado, começo a produção.' },
  ],
  whatsappText: 'Oi! Vi a página de Natal do site e quero encomendar um print.',
}

const EN = {
  seo: {
    title: 'Prints to give this Christmas',
    description: 'A4 and A3 prints of paintings handmade by Mariane Nunes, with an optional frame. Prices, Christmas deadline and how to order.',
  },
  title: 'Prints to give this Christmas',
  promo: 'Christmas offer: unframed A4 print for R$ 34.90',
  lede: 'Prints of my paintings, handmade in watercolor and oil pastel, in A4 or A3, with or without a frame. Choose the work, the size and the frame, and message me to place your order.',
  deadline: "Orders placed by December 15 arrive before Christmas in São Paulo. For other states, message me and I'll confirm the timing.",
  pricesTitle: 'Prices',
  prices: [
    { item: 'A4 print', plain: 'R$ 34.90', plainBefore: 'R$ 39.90', acetate: 'R$ 59.90', glass: 'R$ 120.00' },
    { item: 'A3 print', plain: 'R$ 49.90', acetate: 'R$ 120.00', glass: 'R$ 220.00' },
    { item: 'Collection or 2 prints, A4', plain: 'R$ 49.90', acetate: 'R$ 120.00', glass: 'R$ 220.00' },
    { item: 'Collection or 2 prints, A3', plain: 'R$ 89.90', acetate: 'R$ 150.00', glass: 'R$ 320.00' },
  ],
  pricesNote: 'White or wood frames, same price. Shipping is not included and is calculated by postal code (CEP).',
  printFrom: 'From R$ 34.90',
  collectionFrom: 'From R$ 49.90',
  collectionsTitle: 'Collections of 2 prints',
  printsTitle: 'Prints',
  stepsTitle: 'How to order',
  steps: [
    { text: 'Choose the work or collection, the size (A4 or A3) and the frame.' },
    { text: 'Message me on WhatsApp or Instagram with your choice and your postal code.' },
    { text: 'I calculate shipping and confirm the final price and delivery date.' },
    { text: 'You can pay by Pix or credit card. As soon as payment is confirmed, I start production.' },
  ],
  whatsappText: 'Hi! I saw the Christmas page on the website and would like to order a print.',
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const atual = await payload.findGlobal({ slug: 'pagina-natal', locale: 'pt', depth: 0, req })
  if (atual?.title) return // já preenchida (talvez editada no painel): não sobrescreve

  // ---------- imagens do carrossel ----------
  const heroSlides: { image: number; product?: number; caption?: string }[] = []
  for (const s of SLIDES) {
    limparArquivoGuardado(req)
    const media = await payload.create({ collection: 'media', locale: 'pt', data: { alt: s.alt.pt }, filePath: path.join(IMAGES, s.arquivo), req, context: ctx })
    limparArquivoGuardado(req)
    await payload.update({ collection: 'media', id: media.id, locale: 'en', data: { alt: s.alt.en }, req, context: ctx })
    const print = (await payload.find({ collection: 'produtos', where: { slug: { equals: s.print } }, depth: 0, limit: 1, req })).docs[0]
    heroSlides.push({ image: media.id, ...(print ? { product: print.id } : {}), ...(s.caption ? { caption: s.caption.pt } : {}) })
  }

  const pt = await payload.updateGlobal({ slug: 'pagina-natal', locale: 'pt', data: { ...PT, heroSlides } as any, depth: 0, req, context: ctx })
  // em inglês, as linhas das listas são as mesmas: só troca os textos, mantendo os ids
  await payload.updateGlobal({
    slug: 'pagina-natal',
    locale: 'en',
    data: {
      ...EN,
      prices: (pt.prices || []).map((row: any, i: number) => ({ id: row.id, ...EN.prices[i] })),
      steps: (pt.steps || []).map((row: any, i: number) => ({ id: row.id, ...EN.steps[i] })),
      heroSlides: (pt.heroSlides || []).map((row: any, i: number) => ({
        id: row.id,
        image: typeof row.image === 'object' ? row.image?.id : row.image,
        product: typeof row.product === 'object' ? row.product?.id : row.product,
        ...(SLIDES[i]?.caption ? { caption: SLIDES[i].caption!.en } : {}),
      })),
    } as any,
    depth: 0,
    req,
    context: ctx,
  })
  payload.logger.info('Página de Natal preenchida (pt e en)')
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // A tabela inteira sai na migração anterior (20261130_200308_pagina_natal).
}
