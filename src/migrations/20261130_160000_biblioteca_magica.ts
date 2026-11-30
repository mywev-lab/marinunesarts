/**
 * Obra nova no portfólio (30/11/2026): A Biblioteca Mágica, em aquarela, original disponível (valor sob
 * consulta), com o print A4 ou A3 na loja. A imagem da obra foi recortada do mockup que a Mariane enviou,
 * que também entra como foto "na parede". Tamanho do original ainda não informado. Em português e inglês.
 * A descrição fala só do que aparece na pintura.
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import path from 'path'

const IMAGES = path.resolve(process.cwd(), 'seed/images/2026-11')
const SLUG = 'a-biblioteca-magica'

const OBRA = {
  title: { pt: 'A Biblioteca Mágica', en: 'The Magic Library' },
  technique: { pt: 'Aquarela', en: 'Watercolor' },
  /** o que a pintura mostra (texto alternativo e resumo do print) */
  mostra: {
    pt: 'uma mulher lendo numa poltrona, entre estantes cheias de livros, diante de uma porta em arco aberta para árvores de outono',
    en: 'a woman reading in an armchair, among shelves full of books, by an arched door open to autumn trees',
  },
  description: {
    pt: 'Uma mulher lê numa poltrona amarela, com um gato no colo e uma manta laranja, cercada por estantes cheias de livros. Pela porta em arco, um caminho entre árvores de outono; um gato preto olha para fora, e pontos de luz brilham pelo ar.',
    en: 'A woman reads in a yellow armchair, with a cat on her lap and an orange blanket, surrounded by shelves full of books. Through the arched door, a path between autumn trees; a black cat looks outside, and points of light sparkle in the air.',
  },
  paredeAlt: {
    pt: 'A Biblioteca Mágica emoldurada numa parede azul, acima de uma cômoda com livros',
    en: 'The Magic Library framed on a blue wall, above a chest of drawers with books',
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

  // ---------- foto na parede (o mockup inteiro) ----------
  limparArquivoGuardado(req)
  const parede = await payload.create({
    collection: 'media',
    locale: 'pt',
    data: { alt: OBRA.paredeAlt.pt },
    filePath: path.join(IMAGES, `${SLUG}-parede.jpg`),
    req,
    context: ctx,
  })
  limparArquivoGuardado(req)
  await payload.update({ collection: 'media', id: parede.id, locale: 'en', data: { alt: OBRA.paredeAlt.en }, req, context: ctx })

  // ---------- obra ----------
  const obra = await payload.create({
    collection: 'obras',
    locale: 'pt',
    data: {
      title: OBRA.title.pt,
      slug: SLUG,
      image: media.id,
      mockups: [{ image: parede.id }],
      technique: OBRA.technique.pt,
      format: 'Original',
      status: 'disponivel',
      categories: ['aquarela'],
      description: OBRA.description.pt,
      order: 9.5,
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
    data: { title: OBRA.title.en, technique: OBRA.technique.en, format: 'Original', description: OBRA.description.en },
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
      images: [{ image: media.id }, { image: parede.id }],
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
