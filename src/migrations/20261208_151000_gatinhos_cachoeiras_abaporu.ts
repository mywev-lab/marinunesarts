/**
 * Obras novas enviadas pela Mariane (8/12/2026):
 * - Gatinhos em 3x Gato: seis retratos de gatos em giz pastel sobre papel artístico, cada um em A6. Os originais
 *   são vendidos juntos (valor sob consulta) e há um print do conjunto em A4 ou A3.
 * - Cachoeiras: aquarela, original A4 (valor sob consulta) e print A4 ou A3.
 * - Abaporu (releitura de Tarsila do Amaral): aquarela, original A4. Entra só no portfólio, como acervo da artista,
 *   sem venda do original nem de print: as obras de Tarsila só entram em domínio público em 2043.
 * As descrições falam só do que aparece nas fotos.
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import path from 'path'

const IMAGES = path.resolve(process.cwd(), 'seed/images/2026-12')
const ctx = { disableRevalidate: true }

type L = { pt: string; en: string }

type Obra = {
  slug: string
  title: L
  technique: L
  dimensions: L
  format: L
  description: L
  alt: L
  status: 'disponivel' | 'acervo'
  categories: string[]
  order: number
  forSale: boolean
  /** imagens extras do print (detalhes), além da foto principal */
  detalhes?: { arquivo: string; alt: L }[]
  print?: { summary: L }
}

const OBRAS: Obra[] = [
  {
    slug: 'gatinhos-em-3x-gato',
    title: { pt: 'Gatinhos em 3x Gato', en: 'Gatinhos em 3x Gato' },
    technique: { pt: 'Giz pastel sobre papel artístico', en: 'Pastel on art paper' },
    dimensions: { pt: '6 peças de 10,5 × 14,8 cm (A6)', en: '6 pieces, 10.5 × 14.8 cm (A6) each' },
    format: { pt: 'Original (conjunto de 6)', en: 'Original (set of 6)' },
    description: {
      pt: 'Seis retratos de gatos, cada um num papel A6 com um fundo de cor diferente: um gato tricolor sobre verde, um tigrado sobre rosa, um preto e branco sobre lilás, um de pelo claro e olhos azuis sobre azul, um preto sobre verde-oliva e um laranja tigrado sobre verde.',
      en: 'Six cat portraits, each on an A6 sheet with a different background color: a calico cat on green, a tabby on pink, a black and white cat on lilac, a light-furred cat with blue eyes on blue, a black cat on olive green and an orange tabby on green.',
    },
    alt: {
      pt: 'Gatinhos em 3x Gato: seis retratos de gatos em giz pastel, cada um sobre um fundo de cor diferente',
      en: 'Gatinhos em 3x Gato: six pastel cat portraits, each on a different background color',
    },
    status: 'disponivel',
    categories: ['giz-pastel', 'natureza', 'colecoes'],
    order: 9.6,
    forSale: true,
    detalhes: [
      {
        arquivo: 'gatinhos-em-3x-gato-laranja.jpg',
        alt: {
          pt: 'Detalhe de Gatinhos em 3x Gato: gato laranja tigrado de olhos verdes, sobre fundo verde',
          en: 'Detail of Gatinhos em 3x Gato: orange tabby cat with green eyes, on a green background',
        },
      },
      {
        arquivo: 'gatinhos-em-3x-gato-preto-e-branco.jpg',
        alt: {
          pt: 'Detalhe de Gatinhos em 3x Gato: gato preto e branco de olhos amarelos, sobre fundo lilás',
          en: 'Detail of Gatinhos em 3x Gato: black and white cat with yellow eyes, on a lilac background',
        },
      },
    ],
    print: {
      summary: {
        pt: 'Print dos seis retratos de gatos da série Gatinhos em 3x Gato, pintados em giz pastel, reunidos numa só folha e impressos em papel fotográfico. Disponível nos formatos A4 e A3.',
        en: 'Print of the six cat portraits from the Gatinhos em 3x Gato series, painted in pastel, together on a single sheet and printed on photo paper. Available in A4 and A3.',
      },
    },
  },
  {
    slug: 'cachoeiras',
    title: { pt: 'Cachoeiras', en: 'Waterfalls' },
    technique: { pt: 'Aquarela', en: 'Watercolor' },
    dimensions: { pt: '21 × 29,7 cm (A4)', en: '21 × 29.7 cm (A4)' },
    format: { pt: 'Original', en: 'Original' },
    description: {
      pt: 'Uma cachoeira desce em quedas entre morros cobertos de mata e vira um rio azul que corre até o primeiro plano. Ao fundo, montanhas em tons de azul.',
      en: 'A waterfall drops in falls between forest-covered hills and becomes a blue river running to the foreground. In the background, mountains in shades of blue.',
    },
    alt: {
      pt: 'Cachoeiras: pintura em aquarela de uma cachoeira entre morros de mata verde, que vira um rio azul',
      en: 'Waterfalls: watercolor painting of a waterfall between green forested hills that becomes a blue river',
    },
    status: 'disponivel',
    categories: ['aquarela', 'paisagens'],
    order: 9.7,
    forSale: true,
    print: {
      summary: {
        pt: 'Print da pintura em aquarela Cachoeiras, impresso em papel fotográfico: uma cachoeira entre morros de mata verde, que vira um rio azul. Disponível nos formatos A4 e A3.',
        en: 'Print of the watercolor painting Waterfalls, printed on photo paper: a waterfall between green forested hills that becomes a blue river. Available in A4 and A3.',
      },
    },
  },
  {
    slug: 'abaporu-releitura-tarsila-do-amaral',
    title: { pt: 'Abaporu (releitura de Tarsila do Amaral)', en: 'Abaporu (after Tarsila do Amaral)' },
    technique: { pt: 'Aquarela', en: 'Watercolor' },
    dimensions: { pt: '21 × 29,7 cm (A4)', en: '21 × 29.7 cm (A4)' },
    format: { pt: 'Original', en: 'Original' },
    description: {
      pt: 'Releitura de Abaporu (1928), de Tarsila do Amaral: uma figura sentada, de pernas e pés enormes e cabeça pequena, ao lado de um cacto verde, sob um sol amarelo e um céu azul. Nesta versão, um gatinho laranja descansa sobre o joelho da figura.',
      en: 'A reinterpretation of Abaporu (1928) by Tarsila do Amaral: a seated figure with enormous legs and feet and a small head, next to a green cactus, under a yellow sun and a blue sky. In this version, a little orange cat rests on the figure’s knee.',
    },
    alt: {
      pt: 'Abaporu (releitura de Tarsila do Amaral): pintura em aquarela de uma figura sentada, de pernas e pés enormes, ao lado de um cacto e sob um sol amarelo',
      en: 'Abaporu (after Tarsila do Amaral): watercolor painting of a seated figure with enormous legs and feet, next to a cactus and under a yellow sun',
    },
    status: 'acervo',
    categories: ['aquarela', 'releituras'],
    order: 170,
    forSale: false,
  },
]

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

  for (const o of OBRAS) {
    const { totalDocs } = await payload.count({ collection: 'obras', where: { slug: { equals: o.slug } }, req })
    if (totalDocs) continue

    const media = await criarImagem(args, `${o.slug}.jpg`, o.alt)
    const obra = await payload.create({
      collection: 'obras',
      locale: 'pt',
      data: {
        title: o.title.pt,
        slug: o.slug,
        image: media.id,
        technique: o.technique.pt,
        dimensions: o.dimensions.pt,
        format: o.format.pt,
        status: o.status,
        categories: o.categories as any,
        description: o.description.pt,
        order: o.order,
        forSale: o.forSale,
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
      data: { title: o.title.en, technique: o.technique.en, dimensions: o.dimensions.en, format: o.format.en, description: o.description.en },
      depth: 0,
      req,
      context: ctx,
    })

    if (o.print) {
      const detalhes = []
      for (const d of o.detalhes || []) detalhes.push(await criarImagem(args, d.arquivo, d.alt))
      const { docs: prints } = await payload.find({ collection: 'produtos', where: { type: { equals: 'print' } }, depth: 0, limit: 500, pagination: false, req })
      const print = await payload.create({
        collection: 'produtos',
        locale: 'pt',
        data: {
          type: 'print',
          name: o.title.pt,
          kind: 'Print artístico',
          summary: o.print.summary.pt,
          cardMeta: 'A4 ou A3',
          specs: SPECS.pt,
          works: [obra.id],
          images: [media, ...detalhes].map((m) => ({ image: m.id })),
          slug: `print-${o.slug}`,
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
          name: o.title.en,
          kind: 'Art print',
          summary: o.print.summary.en,
          cardMeta: 'A4 or A3',
          specs: (print.specs || []).map((row: any, i: number) => ({ id: row.id, ...SPECS.en[i] })),
        },
        depth: 0,
        req,
        context: ctx,
      })
    }
    payload.logger.info(`Obra criada: ${o.slug}${o.print ? ' (com print)' : ' (só portfólio)'}`)
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  for (const o of OBRAS) {
    await payload.delete({ collection: 'produtos', where: { slug: { equals: `print-${o.slug}` } }, req, context: ctx })
    await payload.delete({ collection: 'obras', where: { slug: { equals: o.slug } }, req, context: ctx })
  }
}
