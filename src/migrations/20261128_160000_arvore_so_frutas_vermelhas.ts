/**
 * Pedido da Mariane (28/11/2026):
 * - Obra nova: A Árvore Só, em giz pastel oleoso, A4, original disponível (valor sob consulta), com o print
 *   A4 ou A3. A foto dela emoldurada entra como "na parede", na obra e no print.
 * - A Coleção Cozinha passa a se chamar Coleção Frutas Vermelhas e usa a foto das duas na cozinha como capa
 *   (no lugar da montagem lado a lado) e como mockup da página inicial. O endereço antigo redireciona
 *   (next.config.ts).
 * As descrições falam só do que aparece nas imagens.
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import path from 'path'

const IMAGES = path.resolve(process.cwd(), 'seed/images/2026-11')
const ctx = { disableRevalidate: true }

type L = { pt: string; en: string }

const SLUG = 'a-arvore-so'
const OBRA = {
  title: { pt: 'A Árvore Só', en: 'The Lone Tree' },
  technique: { pt: 'Giz pastel oleoso', en: 'Oil pastel' },
  dimensions: { pt: '21 × 29,7 cm (A4)', en: '21 × 29.7 cm (A4)' },
  mostra: {
    pt: 'uma árvore sozinha no alto de uma colina laranja, sob um céu azul',
    en: 'a lone tree on top of an orange hill, under a blue sky',
  },
  description: {
    pt: 'Uma árvore sozinha no alto de uma colina laranja, com sua sombra no chão, sob um céu que passa do azul ao branco perto do horizonte.',
    en: 'A lone tree on top of an orange hill, with its shadow on the ground, under a sky that fades from blue to white near the horizon.',
  },
  paredeAlt: {
    pt: 'A Árvore Só emoldurada sobre uma estante, entre um vaso de flores secas e uma luminária',
    en: 'The Lone Tree framed on a shelf, between a vase of dried flowers and a lantern',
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

const COLECAO = {
  slugAntigo: 'print-colecao-cozinha',
  slug: 'print-colecao-frutas-vermelhas',
  name: { pt: 'Coleção Frutas Vermelhas', en: 'Red Fruits Collection' },
  summary: {
    pt: 'Duas aquarelas de frutas vermelhas para decorar a cozinha, impressas em papel fotográfico: um cacho de cerejas sobre fundo amarelo e duas romãs num galho sobre fundo laranja. Disponível nos formatos A4 e A3.',
    en: 'Two watercolor paintings of red fruits to decorate the kitchen, printed on photo paper: a bunch of cherries on a yellow background and two pomegranates on a branch on an orange background. Available in A4 and A3.',
  },
  paredeAlt: {
    pt: 'Coleção Frutas Vermelhas: Romãs ao Entardecer e Cerejas ao Sol emolduradas na parede de uma cozinha',
    en: 'Red Fruits Collection: Pomegranates at Dusk and Cherries in the Sun framed on a kitchen wall',
  },
}

/** apaga o arquivo que o plugin de armazenamento guarda no req (ver 20261120_120000_releituras_imagens) */
const limparArquivoGuardado = (req: MigrateUpArgs['req']) => {
  if (req.context) delete (req.context as Record<string, unknown>)._payloadCloudStorage
}

async function criarImagem({ payload, req }: MigrateUpArgs, arquivo: string, alt: L) {
  limparArquivoGuardado(req)
  const media = await payload.create({ collection: 'media', locale: 'pt', data: { alt: alt.pt }, filePath: path.join(IMAGES, arquivo), req, context: ctx })
  limparArquivoGuardado(req)
  await payload.update({ collection: 'media', id: media.id, locale: 'en', data: { alt: alt.en }, req, context: ctx })
  return media
}

export async function up(args: MigrateUpArgs): Promise<void> {
  const { payload, req } = args

  // ---------- A Árvore Só ----------
  const { totalDocs } = await payload.count({ collection: 'obras', where: { slug: { equals: SLUG } }, req })
  if (!totalDocs) {
    const media = await criarImagem(args, `${SLUG}.jpg`, {
      pt: `${OBRA.title.pt}: pintura em giz pastel oleoso de ${OBRA.mostra.pt}`,
      en: `${OBRA.title.en}: oil pastel painting of ${OBRA.mostra.en}`,
    })
    const parede = await criarImagem(args, `${SLUG}-parede.jpg`, OBRA.paredeAlt)

    const obra = await payload.create({
      collection: 'obras',
      locale: 'pt',
      data: {
        title: OBRA.title.pt,
        slug: SLUG,
        image: media.id,
        mockups: [{ image: parede.id }],
        technique: OBRA.technique.pt,
        dimensions: OBRA.dimensions.pt,
        format: 'Original',
        status: 'disponivel',
        categories: ['giz-pastel', 'paisagens'],
        description: OBRA.description.pt,
        order: 9.4,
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
        summary: `Print of the oil pastel painting ${OBRA.title.en}, printed on photo paper: ${OBRA.mostra.en}. Available in A4 and A3.`,
        cardMeta: 'A4 or A3',
        specs: (print.specs || []).map((row: any, i: number) => ({ id: row.id, ...SPECS.en[i] })),
      },
      depth: 0,
      req,
      context: ctx,
    })
    payload.logger.info(`Obra criada: ${SLUG} (obra, imagens e print)`)
  }

  // ---------- Coleção Cozinha → Coleção Frutas Vermelhas ----------
  const colecao = (await payload.find({ collection: 'produtos', where: { slug: { equals: COLECAO.slugAntigo } }, depth: 0, limit: 1, req })).docs[0]
  if (colecao) {
    const parede = await criarImagem(args, 'colecao-frutas-vermelhas-parede.jpg', COLECAO.paredeAlt)
    // a capa passa a ser a foto na cozinha; as duas pinturas continuam depois dela
    const pinturas = (colecao.images || [])
      .map((row: any) => (typeof row.image === 'object' ? row.image?.id : row.image))
      .filter((id: number) => id)
    const semMontagem: number[] = []
    for (const id of pinturas) {
      const m = await payload.findByID({ collection: 'media', id, depth: 0, req })
      if (!m.filename?.startsWith('colecao-cozinha-par')) semMontagem.push(id) // tira a montagem lado a lado
    }
    await payload.update({
      collection: 'produtos',
      id: colecao.id,
      locale: 'pt',
      data: {
        name: COLECAO.name.pt,
        slug: COLECAO.slug,
        summary: COLECAO.summary.pt,
        mockup: parede.id,
        images: [parede.id, ...semMontagem].map((image) => ({ image })),
      },
      depth: 0,
      req,
      context: ctx,
    })
    await payload.update({
      collection: 'produtos',
      id: colecao.id,
      locale: 'en',
      data: { name: COLECAO.name.en, summary: COLECAO.summary.en },
      depth: 0,
      req,
      context: ctx,
    })
    payload.logger.info('Coleção Cozinha agora é Coleção Frutas Vermelhas, com a foto na cozinha')
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({ collection: 'produtos', where: { slug: { equals: `print-${SLUG}` } }, req, context: ctx })
  await payload.delete({ collection: 'obras', where: { slug: { equals: SLUG } }, req, context: ctx })
  // A coleção continua com o nome novo: voltar o nome não faz sentido sem o pedido da Mariane.
}
