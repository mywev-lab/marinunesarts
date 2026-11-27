/**
 * Pedido da Mariane (27/11/2026): duas aquarelas de frutas para decorar a cozinha, só com print à venda.
 * - Obras Cerejas ao Sol e Romãs ao Entardecer (aquarela, A4), na situação "Só o print à venda";
 * - um print de cada, como nas outras obras;
 * - Coleção Cozinha: o par de prints, como as coleções Rio e Limões.
 * As descrições falam só do que aparece nas pinturas.
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import path from 'path'

const IMAGES = path.resolve(process.cwd(), 'seed/images/2026-11')
const ctx = { disableRevalidate: true }

type L = { pt: string; en: string }

const SPECS = {
  pt: [
    { label: 'Formatos', value: 'A4 (21 × 29,7 cm) ou A3 (29,7 × 42 cm)' },
    { label: 'Papel', value: 'Papel fotográfico' },
    { label: 'Impressão', value: 'Alta qualidade' },
    { label: 'Moldura (opcional)', value: 'Branca ou madeira, com vidro ou acetato' },
  ],
  en: [
    { label: 'Sizes', value: 'A4 (21 × 29.7 cm) or A3 (29.7 × 42 cm)' },
    { label: 'Paper', value: 'Photo paper' },
    { label: 'Printing', value: 'High quality' },
    { label: 'Frame (optional)', value: 'White or wood, with glass or acetate' },
  ],
}

const OBRAS: { slug: string; order: number; title: L; mostra: L; description: L }[] = [
  {
    slug: 'cerejas-ao-sol',
    order: 9.1,
    title: { pt: 'Cerejas ao Sol', en: 'Cherries in the Sun' },
    mostra: {
      pt: 'um cacho de cerejas vermelhas entre folhas verdes, sobre um fundo amarelo',
      en: 'a bunch of red cherries among green leaves, on a yellow background',
    },
    description: {
      pt: 'Um cacho de cerejas vermelhas pende de um galho entre folhas verdes, sobre um fundo amarelo.',
      en: 'A bunch of red cherries hangs from a branch among green leaves, against a yellow background.',
    },
  },
  {
    slug: 'romas-ao-entardecer',
    order: 9.2,
    title: { pt: 'Romãs ao Entardecer', en: 'Pomegranates at Dusk' },
    mostra: {
      pt: 'duas romãs vermelhas num galho com folhas verdes, sobre um fundo em tons de laranja',
      en: 'two red pomegranates on a branch with green leaves, on a background in shades of orange',
    },
    description: {
      pt: 'Duas romãs vermelhas pendem de um galho fino com folhas verdes, sobre um fundo em tons de laranja.',
      en: 'Two red pomegranates hang from a thin branch with green leaves, against a background in shades of orange.',
    },
  },
]

const COLECAO = {
  slug: 'print-colecao-cozinha',
  order: 207, // depois das coleções Rio (200) e Limões (205)
  pt: {
    name: 'Coleção Cozinha',
    kind: 'Conjunto com 2 prints',
    cardMeta: '2 prints, A4 ou A3',
    summary:
      'Duas aquarelas de frutas para decorar a cozinha, impressas em papel fotográfico: um cacho de cerejas vermelhas sobre fundo amarelo e duas romãs num galho sobre fundo laranja. Disponível nos formatos A4 e A3.',
    includes: ['Print de Cerejas ao Sol', 'Print de Romãs ao Entardecer'],
  },
  en: {
    name: 'Kitchen Collection',
    kind: 'Set of 2 prints',
    cardMeta: '2 prints, A4 or A3',
    summary:
      'Two watercolor fruit paintings to decorate the kitchen, printed on photo paper: a bunch of red cherries on a yellow background and two pomegranates on a branch on an orange background. Available in A4 and A3.',
    includes: ['Print of Cherries in the Sun', 'Print of Pomegranates at Dusk'],
  },
}

/** apaga o arquivo que o plugin de armazenamento guarda no req (ver 20261120_120000_releituras_imagens) */
const limparArquivoGuardado = (req: MigrateUpArgs['req']) => {
  if (req.context) delete (req.context as Record<string, unknown>)._payloadCloudStorage
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { totalDocs } = await payload.count({ collection: 'produtos', where: { slug: { equals: COLECAO.slug } }, req })
  if (totalDocs) return // já criada

  const { docs: prints } = await payload.find({ collection: 'produtos', where: { type: { equals: 'print' } }, depth: 0, limit: 500, pagination: false, req })
  let proximaOrdem = Math.max(220, ...prints.map((p) => p.order || 0)) + 10

  const criadas: { obraId: number; imagemId: number }[] = []
  for (const o of OBRAS) {
    // ---------- imagem ----------
    limparArquivoGuardado(req)
    const media = await payload.create({
      collection: 'media',
      locale: 'pt',
      data: { alt: `${o.title.pt}: pintura em aquarela de ${o.mostra.pt}` },
      filePath: path.join(IMAGES, `${o.slug}.jpg`),
      req,
      context: ctx,
    })
    limparArquivoGuardado(req)
    await payload.update({ collection: 'media', id: media.id, locale: 'en', data: { alt: `${o.title.en}: watercolor painting of ${o.mostra.en}` }, req, context: ctx })

    // ---------- obra ----------
    const obra = await payload.create({
      collection: 'obras',
      locale: 'pt',
      data: {
        title: o.title.pt,
        slug: o.slug,
        image: media.id,
        technique: 'Aquarela',
        dimensions: '21 × 29,7 cm (A4)',
        status: 'so-print',
        categories: ['aquarela', 'natureza'],
        description: o.description.pt,
        order: o.order,
        forSale: false,
        showOnHome: false,
      },
      depth: 0,
      req,
      context: ctx,
    })
    await payload.update({
      collection: 'obras',
      id: obra.id,
      locale: 'en',
      data: { title: o.title.en, technique: 'Watercolor', dimensions: '21 × 29.7 cm (A4)', description: o.description.en },
      depth: 0,
      req,
      context: ctx,
    })
    criadas.push({ obraId: obra.id, imagemId: media.id })

    // ---------- print da obra ----------
    const print = await payload.create({
      collection: 'produtos',
      locale: 'pt',
      data: {
        type: 'print',
        name: o.title.pt,
        kind: 'Print artístico',
        summary: `Print da pintura em aquarela ${o.title.pt}, impresso em papel fotográfico: ${o.mostra.pt}. Disponível nos formatos A4 e A3.`,
        cardMeta: 'A4 ou A3',
        specs: SPECS.pt,
        works: [obra.id],
        images: [{ image: media.id }],
        slug: `print-${o.slug}`,
        order: proximaOrdem,
      },
      depth: 0,
      req,
      context: ctx,
    })
    proximaOrdem += 10
    await payload.update({
      collection: 'produtos',
      id: print.id,
      locale: 'en',
      data: {
        name: o.title.en,
        kind: 'Art print',
        summary: `Print of the watercolor painting ${o.title.en}, printed on photo paper: ${o.mostra.en}. Available in A4 and A3.`,
        cardMeta: 'A4 or A3',
        specs: (print.specs || []).map((row: any, i: number) => ({ id: row.id, ...SPECS.en[i] })),
      },
      depth: 0,
      req,
      context: ctx,
    })
  }

  // ---------- Coleção Cozinha (o par de prints) ----------
  // imagem de capa: as duas pinturas lado a lado (montagem simples das fotos, sem parede)
  limparArquivoGuardado(req)
  const par = await payload.create({
    collection: 'media',
    locale: 'pt',
    data: { alt: 'Coleção Cozinha: as aquarelas Cerejas ao Sol e Romãs ao Entardecer lado a lado' },
    filePath: path.join(IMAGES, 'colecao-cozinha-par.jpg'),
    req,
    context: ctx,
  })
  limparArquivoGuardado(req)
  await payload.update({ collection: 'media', id: par.id, locale: 'en', data: { alt: 'Kitchen Collection: the watercolors Cherries in the Sun and Pomegranates at Dusk side by side' }, req, context: ctx })

  const colecao = await payload.create({
    collection: 'produtos',
    locale: 'pt',
    data: {
      type: 'print',
      name: COLECAO.pt.name,
      kind: COLECAO.pt.kind,
      cardMeta: COLECAO.pt.cardMeta,
      summary: COLECAO.pt.summary,
      specs: SPECS.pt,
      includes: COLECAO.pt.includes.map((text) => ({ text })),
      works: criadas.map((c) => c.obraId),
      images: [par.id, ...criadas.map((c) => c.imagemId)].map((image) => ({ image })),
      slug: COLECAO.slug,
      order: COLECAO.order,
    },
    depth: 0,
    req,
    context: ctx,
  })
  await payload.update({
    collection: 'produtos',
    id: colecao.id,
    locale: 'en',
    data: {
      name: COLECAO.en.name,
      kind: COLECAO.en.kind,
      cardMeta: COLECAO.en.cardMeta,
      summary: COLECAO.en.summary,
      specs: (colecao.specs || []).map((row: any, i: number) => ({ id: row.id, ...SPECS.en[i] })),
      includes: (colecao.includes || []).map((row: any, i: number) => ({ id: row.id, text: COLECAO.en.includes[i] })),
    },
    depth: 0,
    req,
    context: ctx,
  })
  payload.logger.info('Coleção Cozinha criada: Cerejas ao Sol e Romãs ao Entardecer, com prints')
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({ collection: 'produtos', where: { slug: { in: [COLECAO.slug, ...OBRAS.map((o) => `print-${o.slug}`)] } }, req, context: ctx })
  await payload.delete({ collection: 'obras', where: { slug: { in: OBRAS.map((o) => o.slug) } }, req, context: ctx })
}
