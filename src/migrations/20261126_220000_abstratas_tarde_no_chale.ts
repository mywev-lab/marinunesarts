/**
 * Pedido da Mariane (26/11/2026):
 * - Tarde no Chalé passa a mostrar a obra nova (mesmo título, giz pastel oleoso, A4). Saem as fotos antigas:
 *   a imagem da obra, a foto "na parede" e as duas fotos do print. O print passa a usar a imagem nova.
 * - Duas abstratas novas, só com o print à venda (A4 ou A3): Quase Mar (giz pastel oleoso) e
 *   Sentimentos em Montanha de Cores (aquarela). Sem tamanho do original, que não foi informado.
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

const TARDE = {
  arquivo: 'tarde-no-chale.jpg',
  alt: {
    pt: 'Tarde no Chalé: pintura em giz pastel oleoso de uma moça de vestido amarelo e chapéu de palha caminhando com flores brancas em direção a um chalé branco',
    en: 'Afternoon at the Cottage: oil pastel painting of a young woman in a yellow dress and straw hat walking with white flowers toward a white cottage',
  },
  /** substitui só o primeiro parágrafo da descrição; o texto da Mariane continua */
  cena: {
    pt: 'Uma moça de chapéu de palha e vestido amarelo caminha pelo gramado levando flores brancas, em direção a um chalé branco de telhado alaranjado, entre árvores, flores e uma cerca de madeira.',
    en: 'A young woman in a straw hat and yellow dress walks across the lawn carrying white flowers, toward a white cottage with an orange roof, among trees, flowers and a wooden fence.',
  },
  resumoPrint: {
    pt: 'Print da pintura em giz pastel oleoso Tarde no Chalé, impresso em papel fotográfico: uma moça de vestido amarelo e chapéu de palha caminhando com flores brancas em direção a um chalé branco. Disponível nos formatos A4 e A3.',
    en: 'Print of the oil pastel painting Afternoon at the Cottage, printed on photo paper: a young woman in a yellow dress and straw hat walking with white flowers toward a white cottage. Available in A4 and A3.',
  },
}

const ABSTRATAS: {
  slug: string
  order: number
  title: L
  technique: L
  /** nome da técnica dentro de frases */
  tecnicaMin: L
  categories: string[]
  mostra: L
  description: L
}[] = [
  {
    slug: 'quase-mar',
    order: 8,
    title: { pt: 'Quase Mar', en: 'Almost Sea' },
    technique: { pt: 'Giz pastel oleoso', en: 'Oil pastel' },
    tecnicaMin: { pt: 'giz pastel oleoso', en: 'oil pastel' },
    categories: ['abstrata', 'giz-pastel'],
    mostra: {
      pt: 'manchas de azul, do claro ao profundo, cortadas por linhas brancas',
      en: 'patches of blue, from light to deep, crossed by white lines',
    },
    description: {
      pt: 'Manchas de azul, do claro ao profundo, se encontram em linhas brancas que lembram o brilho da luz na água. A cor escurece de cima para baixo, até quase o preto.',
      en: 'Patches of blue, from light to deep, meet in white lines that recall light shimmering on water. The color darkens from top to bottom, almost to black.',
    },
  },
  {
    slug: 'sentimentos-em-montanha-de-cores',
    order: 9,
    title: { pt: 'Sentimentos em Montanha de Cores', en: 'Feelings in a Mountain of Colors' },
    technique: { pt: 'Aquarela', en: 'Watercolor' },
    tecnicaMin: { pt: 'aquarela', en: 'watercolor' },
    categories: ['abstrata', 'aquarela'],
    mostra: {
      pt: 'camadas onduladas de rosa, laranja, lilás e amarelo que sobem como uma montanha sob um céu cinza-azulado',
      en: 'wavy layers of pink, orange, lilac and yellow rising like a mountain under a bluish-gray sky',
    },
    description: {
      pt: 'Camadas onduladas de rosa, laranja, lilás e amarelo sobem em diagonal como uma montanha, sob um céu cinza-azulado.',
      en: 'Wavy layers of pink, orange, lilac and yellow rise diagonally like a mountain, under a bluish-gray sky.',
    },
  },
]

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

const trocarPrimeiroParagrafo = (texto: string | null | undefined, novo: string) => {
  const resto = (texto || '').split('\n\n').slice(1)
  return [novo, ...resto].join('\n\n')
}

export async function up(args: MigrateUpArgs): Promise<void> {
  const { payload, req } = args

  // ---------- Tarde no Chalé: obra nova no lugar da antiga ----------
  const tardePt = (await payload.find({ collection: 'obras', locale: 'pt', where: { slug: { equals: 'tarde-no-chale' } }, depth: 0, limit: 1, req })).docs[0]
  const imagemAtualId = tardePt ? (typeof tardePt.image === 'object' ? tardePt.image?.id : tardePt.image) : null
  const imagemAtual = imagemAtualId ? await payload.findByID({ collection: 'media', id: imagemAtualId, depth: 0, req }) : null
  if (tardePt && imagemAtual?.filename !== TARDE.arquivo) {
    const media = await criarImagem(args, TARDE.arquivo, TARDE.alt)
    const tardeEn = await payload.findByID({ collection: 'obras', id: tardePt.id, locale: 'en', depth: 0, req })
    await payload.update({
      collection: 'obras',
      id: tardePt.id,
      locale: 'pt',
      data: { image: media.id, mockups: [], dimensions: '21 × 29,7 cm (A4)', description: trocarPrimeiroParagrafo(tardePt.description, TARDE.cena.pt) },
      depth: 0,
      req,
      context: ctx,
    })
    await payload.update({
      collection: 'obras',
      id: tardePt.id,
      locale: 'en',
      data: { dimensions: '21 × 29.7 cm (A4)', description: trocarPrimeiroParagrafo(tardeEn.description, TARDE.cena.en) },
      depth: 0,
      req,
      context: ctx,
    })
    const print = (await payload.find({ collection: 'produtos', where: { slug: { equals: 'print-tarde-no-chale' } }, depth: 0, limit: 1, req })).docs[0]
    if (print) {
      await payload.update({ collection: 'produtos', id: print.id, locale: 'pt', data: { images: [{ image: media.id }], summary: TARDE.resumoPrint.pt }, depth: 0, req, context: ctx })
      await payload.update({ collection: 'produtos', id: print.id, locale: 'en', data: { summary: TARDE.resumoPrint.en }, depth: 0, req, context: ctx })
    }
    payload.logger.info('Tarde no Chalé: imagem nova na obra e no print; fotos antigas retiradas')
  }

  // ---------- abstratas novas, só com print ----------
  const { docs: prints } = await payload.find({ collection: 'produtos', where: { type: { equals: 'print' } }, depth: 0, limit: 500, pagination: false, req })
  let proximaOrdem = Math.max(220, ...prints.map((p) => p.order || 0)) + 10

  for (const a of ABSTRATAS) {
    const { totalDocs } = await payload.count({ collection: 'obras', where: { slug: { equals: a.slug } }, req })
    if (totalDocs) continue

    const media = await criarImagem(args, `${a.slug}.jpg`, {
      pt: `${a.title.pt}: pintura abstrata em ${a.tecnicaMin.pt}, com ${a.mostra.pt}`,
      en: `${a.title.en}: abstract ${a.tecnicaMin.en} painting with ${a.mostra.en}`,
    })

    const obra = await payload.create({
      collection: 'obras',
      locale: 'pt',
      data: {
        title: a.title.pt,
        slug: a.slug,
        image: media.id,
        technique: a.technique.pt,
        categories: a.categories as any,
        description: a.description.pt,
        order: a.order,
        status: 'so-print',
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
      data: { title: a.title.en, technique: a.technique.en, description: a.description.en },
      depth: 0,
      req,
      context: ctx,
    })

    const print = await payload.create({
      collection: 'produtos',
      locale: 'pt',
      data: {
        type: 'print',
        name: a.title.pt,
        kind: 'Print artístico',
        summary: `Print da pintura em ${a.tecnicaMin.pt} ${a.title.pt}, impresso em papel fotográfico: ${a.mostra.pt}. Disponível nos formatos A4 e A3.`,
        cardMeta: 'A4 ou A3',
        specs: SPECS.pt,
        works: [obra.id],
        images: [{ image: media.id }],
        slug: `print-${a.slug}`,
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
        name: a.title.en,
        kind: 'Art print',
        summary: `Print of the ${a.tecnicaMin.en} painting ${a.title.en}, printed on photo paper: ${a.mostra.en}. Available in A4 and A3.`,
        cardMeta: 'A4 or A3',
        specs: (print.specs || []).map((row: any, i: number) => ({ id: row.id, ...SPECS.en[i] })),
      },
      depth: 0,
      req,
      context: ctx,
    })
    payload.logger.info(`Obra criada: ${a.slug} (obra, imagem e print)`)
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  for (const a of ABSTRATAS) {
    await payload.delete({ collection: 'produtos', where: { slug: { equals: `print-${a.slug}` } }, req, context: ctx })
    await payload.delete({ collection: 'obras', where: { slug: { equals: a.slug } }, req, context: ctx })
  }
  // A Tarde no Chalé não volta para as fotos antigas: elas continuam na biblioteca de mídia, se precisar.
}
