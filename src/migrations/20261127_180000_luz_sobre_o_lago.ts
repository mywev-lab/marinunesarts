/**
 * Obra nova no portfólio (27/11/2026): Luz sobre o Lago, em giz pastel oleoso, original A6 disponível
 * (valor sob consulta), com o print A4 ou A3 na loja. Em português e inglês.
 * A descrição fala só do que aparece na pintura.
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import path from 'path'

const IMAGES = path.resolve(process.cwd(), 'seed/images/2026-11')
const SLUG = 'luz-sobre-o-lago'

const OBRA = {
  title: { pt: 'Luz sobre o Lago', en: 'Light on the Lake' },
  technique: { pt: 'Giz pastel oleoso', en: 'Oil pastel' },
  dimensions: { pt: '10,5 × 14,8 cm (A6)', en: '10.5 × 14.8 cm (A6)' },
  /** o que a pintura mostra (texto alternativo e resumo do print) */
  mostra: {
    pt: 'um lago entre montanhas, com a luz refletida na água e um gramado verde em primeiro plano',
    en: 'a lake between mountains, with light reflected on the water and a green lawn in the foreground',
  },
  description: {
    pt: 'Um lago entre montanhas, com a luz refletida em brilhos brancos na água. Na outra margem, árvores em tons de verde e laranja; em primeiro plano, um gramado verde.',
    en: 'A lake between mountains, with light reflected in white glints on the water. On the far shore, trees in shades of green and orange; in the foreground, a green lawn.',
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
    data: { alt: `${OBRA.title.pt}: pintura em giz pastel oleoso de ${OBRA.mostra.pt}` },
    filePath: path.join(IMAGES, `${SLUG}.jpg`),
    req,
    context: ctx,
  })
  limparArquivoGuardado(req)
  await payload.update({
    collection: 'media',
    id: media.id,
    locale: 'en',
    data: { alt: `${OBRA.title.en}: oil pastel painting of ${OBRA.mostra.en}` },
    req,
    context: ctx,
  })

  // ---------- obra ----------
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
      categories: ['giz-pastel', 'paisagens'],
      description: OBRA.description.pt,
      order: 9.3,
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
      summary: `Print da pintura em giz pastel oleoso ${OBRA.title.pt}, impresso em papel fotográfico: ${OBRA.mostra.pt}. Disponível nos formatos A4 e A3.`,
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
      summary: `Print of the oil pastel painting ${OBRA.title.en}, printed on photo paper: ${OBRA.mostra.en}. Available in A4 and A3.`,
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
