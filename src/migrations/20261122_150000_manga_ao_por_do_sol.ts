/**
 * Obra nova no portfólio: Manga ao Pôr do Sol, em aquarela, A4, original disponível (valor sob consulta),
 * com o print na loja, como as demais obras. Em português e inglês.
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import path from 'path'

const IMAGES = path.resolve(process.cwd(), 'seed/images/2026-11')
const SLUG = 'manga-ao-por-do-sol'

const OBRA = {
  title: { pt: 'Manga ao Pôr do Sol', en: 'Mango at Sunset' },
  technique: { pt: 'Aquarela', en: 'Watercolor' },
  dimensions: { pt: '21 × 29,7 cm (A4)', en: '21 × 29.7 cm (A4)' },
  /** o que a pintura mostra (texto alternativo e resumo do print) */
  mostra: {
    pt: 'uma manga que guarda dentro dela um pôr do sol sobre o mar, sobre um fundo amarelo',
    en: 'a mango holding a sunset over the sea inside it, on a yellow background',
  },
  description: {
    pt: 'Uma manga com sua folha, sobre um fundo amarelo, guarda dentro dela um pôr do sol sobre o mar. O céu passa do azul ao laranja entre nuvens escuras, o sol se põe entre montanhas e deixa um reflexo dourado na água, e as ondas chegam com espuma branca à areia.',
    en: 'A mango with its leaf, on a yellow background, holds a sunset over the sea inside it. The sky shifts from blue to orange between dark clouds, the sun sets between mountains and leaves a golden reflection on the water, and the waves reach the sand with white foam.',
  },
}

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

const ctx = { disableRevalidate: true }

/** apaga o arquivo que o plugin de armazenamento guarda no req (ver 20261120_120000_releituras_imagens) */
const limparArquivoGuardado = (req: MigrateUpArgs['req']) => {
  if (req.context) delete (req.context as Record<string, unknown>)._payloadCloudStorage
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { totalDocs } = await payload.count({ collection: 'obras', where: { slug: { equals: SLUG } }, req })
  if (totalDocs) return // já existe: não duplica

  // ---------- imagem ----------
  limparArquivoGuardado(req)
  const media = await payload.create({
    collection: 'media',
    locale: 'pt',
    data: { alt: `${OBRA.title.pt}: pintura em aquarela de ${OBRA.mostra.pt}` },
    filePath: path.join(IMAGES, `${SLUG}.jpg`),
    req,
    context: ctx,
  })
  limparArquivoGuardado(req)
  await payload.update({
    collection: 'media',
    id: media.id,
    locale: 'en',
    data: { alt: `${OBRA.title.en}: watercolor painting of ${OBRA.mostra.en}` },
    req,
    context: ctx,
  })

  // ---------- obra (logo depois das obras novas de novembro) ----------
  const obra = await payload.create({
    collection: 'obras',
    locale: 'pt',
    data: {
      title: OBRA.title.pt,
      slug: SLUG,
      image: media.id,
      technique: OBRA.technique.pt,
      dimensions: OBRA.dimensions.pt,
      format: 'Original',
      status: 'disponivel',
      categories: ['aquarela', 'paisagens', 'natureza'],
      description: OBRA.description.pt,
      order: 7,
      forSale: true,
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
    data: { title: OBRA.title.en, technique: OBRA.technique.en, dimensions: OBRA.dimensions.en, format: 'Original', description: OBRA.description.en },
    depth: 0,
    req,
    context: ctx,
  })

  // ---------- print ----------
  const { docs: prints } = await payload.find({ collection: 'produtos', where: { type: { equals: 'print' } }, depth: 0, limit: 500, pagination: false, req })
  const print = await payload.create({
    collection: 'produtos',
    locale: 'pt',
    data: {
      type: 'print',
      name: OBRA.title.pt,
      kind: 'Print artístico',
      summary: `Print da pintura em aquarela ${OBRA.title.pt}, impresso em papel fotográfico: ${OBRA.mostra.pt}. Disponível nos formatos A4 e A3.`,
      cardMeta: 'A4 ou A3',
      specs: SPECS.pt,
      works: [obra.id],
      images: [{ image: media.id }],
      slug: `print-${SLUG}`,
      order: Math.max(220, ...prints.map((p) => p.order || 0)) + 10,
    },
    depth: 0,
    req,
    context: ctx,
  })
  await payload.update({
    collection: 'produtos',
    id: print.id,
    locale: 'en',
    data: {
      name: OBRA.title.en,
      kind: 'Art print',
      summary: `Print of the watercolor painting ${OBRA.title.en}, printed on photo paper: ${OBRA.mostra.en}. Available in A4 and A3.`,
      cardMeta: 'A4 or A3',
      specs: (print.specs || []).map((row: any, i: number) => ({ id: row.id, ...SPECS.en[i] })),
    },
    depth: 0,
    req,
    context: ctx,
  })
  payload.logger.info(`Obra criada: ${SLUG} (obra, imagem e print)`)
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({ collection: 'produtos', where: { slug: { equals: `print-${SLUG}` } }, req, context: ctx })
  await payload.delete({ collection: 'obras', where: { slug: { equals: SLUG } }, req, context: ctx })
}
