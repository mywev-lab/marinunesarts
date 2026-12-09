/**
 * Hub & Spoke de quadros decorativos (09/12/2026), parte 2: conteúdo.
 * - Obras: filtros novos (gatos, frutas, flores), ambientes sugeridos (a Mariane confirma no painel) e o conjunto de 6.
 * - Página Quadros decorativos: textos e a tabela de preços, copiada da página de Natal (que passa a ler daqui).
 * - Vitrines: uma página por ambiente, tema, técnica e tipo. Frutas e flores começam fora do ar (frutas repete
 *   as obras da cozinha; flores ainda tem menos de 3 obras).
 * - Texto sobre prints na página de cada obra: papel fotográfico ou couchê.
 * Os textos usam só informações já publicadas no site ou confirmadas pela Mariane.
 */
import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

const ctx = { disableRevalidate: true }

/** Filtros novos por obra */
const TEMAS: Record<string, string[]> = {
  gatos: ['gatinhos-em-3x-gato', 'gatinho-no-galho', 'a-biblioteca-magica'],
  frutas: ['limoes-ao-ceu-rosa', 'limoes', 'manga-ao-por-do-sol', 'cerejas-ao-sol', 'romas-ao-entardecer'],
  flores: ['girassois-releitura-van-gogh', 'entre-flores-douradas'],
}

/** Ambientes sugeridos em 09/12/2026 (a Mariane revisa e ajusta no painel) */
const AMBIENTES: Record<string, string[]> = {
  cozinha: ['limoes-ao-ceu-rosa', 'limoes', 'manga-ao-por-do-sol', 'cerejas-ao-sol', 'romas-ao-entardecer'],
  sala: [
    'noite-estrelada-releitura-van-gogh',
    'o-beijo-releitura-klimt',
    'girassois-releitura-van-gogh',
    'refugio-violeta',
    'veneza-ao-entardecer',
    'coqueiros-do-rio',
    'rio-de-janeiro',
    'montanha-em-brasa',
    'rosa-mediterraneo',
    'cachoeiras',
    'gaivotas-ao-por-do-sol',
    'sentimentos-em-montanha-de-cores',
    'entre-o-vermelho-e-o-azul',
  ],
  quarto: [
    'luz-sobre-o-lago',
    'solidao',
    'a-arvore-so',
    'caminho-ao-entardecer',
    'entre-flores-douradas',
    'tarde-no-chale',
    'dia-de-chuva',
    'gatinho-no-galho',
    'roda-gigante-ao-por-do-sol',
    'quase-mar',
  ],
  escritorio: ['a-biblioteca-magica', 'olhar-felino', 'gatinhos-em-3x-gato', 'rio-de-janeiro', 'veneza-ao-entardecer'],
}

type Faq = { question: string; answer: string }
type V = {
  slug: string
  label: string
  title: string
  group: 'ambiente' | 'tema' | 'tecnica' | 'tipo'
  root?: boolean
  rule: { type: string; category?: string; room?: string }
  seo: { title: string; description: string }
  intro: string
  content?: string
  faq?: Faq[]
  related: string[]
  posts?: string[]
  active: boolean
  minWorks?: number
  order: number
}

const VITRINES: V[] = [
  {
    slug: 'cozinha',
    label: 'Cozinha',
    title: 'Quadros decorativos para cozinha',
    group: 'ambiente',
    rule: { type: 'ambiente', room: 'cozinha' },
    seo: {
      title: 'Quadros para cozinha: frutas pintadas à mão',
      description:
        'Quadros decorativos para cozinha com limões, manga, cerejas e romãs pintados à mão em aquarela e giz pastel oleoso. Prints A4 e A3, com ou sem moldura.',
    },
    intro:
      'Limões, manga, cerejas e romãs pintados à mão em aquarela e giz pastel oleoso, para trazer cor à cozinha. Todas as obras existem em print A4 ou A3, com ou sem moldura.',
    content:
      '## Como usar quadros na cozinha\n\nFrutas e fundos de cor quente combinam com a rotina da cozinha. Um quadro A4 cabe acima da bancada, numa prateleira ou ao lado da janela; duas obras lado a lado formam uma composição sem esforço.\n\nAs coleções Limões e Frutas Vermelhas reúnem dois prints que fazem par, prontos para pendurar juntos.\n\n## Onde pendurar\n\nPrefira paredes longe do vapor do fogão e da pia. A moldura com acetato ou vidro ajuda a proteger o papel.',
    faq: [
      {
        question: 'Qual tamanho de quadro usar na cozinha?',
        answer:
          'Em paredes menores, o A4 (21 × 29,7 cm) costuma funcionar melhor. Em paredes livres, um A3 (29,7 × 42 cm) ou dois A4 lado a lado ganham mais presença.',
      },
    ],
    related: ['conjuntos', 'frutas', 'aquarela', 'giz-pastel', 'sala'],
    active: true,
    order: 10,
  },
  {
    slug: 'sala',
    label: 'Sala',
    title: 'Quadros decorativos para sala',
    group: 'ambiente',
    rule: { type: 'ambiente', room: 'sala' },
    seo: {
      title: 'Quadros decorativos para sala: arte autoral',
      description:
        'Quadros para sala com paisagens, releituras de Van Gogh e Klimt e obras abstratas pintadas à mão. Originais e prints A4 e A3 com moldura.',
    },
    intro:
      'Paisagens, releituras e obras abstratas para ser o ponto de destaque da sala. Pinturas feitas à mão, com versões em print A4 e A3 e moldura opcional.',
    content:
      '## Como escolher um quadro para a sala\n\nUm quadro maior, ou uma dupla de quadros, costuma funcionar acima do sofá ou de um aparador. Procure cores que conversem com almofadas, tapete ou plantas do ambiente.\n\nAs releituras de A Noite Estrelada, Girassóis e O Beijo são originais em A3; as paisagens podem ser pedidas em print A3 para ganhar presença na parede.',
    related: ['quarto', 'paisagens', 'releituras', 'conjuntos'],
    active: true,
    order: 11,
  },
  {
    slug: 'quarto',
    label: 'Quarto',
    title: 'Quadros decorativos para quarto',
    group: 'ambiente',
    rule: { type: 'ambiente', room: 'quarto' },
    seo: {
      title: 'Quadros decorativos para quarto: cenas calmas',
      description:
        'Quadros para quarto com lagos, campos, mar e cenas tranquilas pintadas à mão em aquarela e giz pastel oleoso. Prints A4 e A3, com ou sem moldura.',
    },
    intro:
      'Cenas calmas para o quarto: um lago entre montanhas, caminhos ao entardecer, o mar e pequenas figuras diante da paisagem. Pinturas feitas à mão, em print A4 ou A3.',
    content:
      '## Como escolher um quadro para o quarto\n\nNo quarto, tons suaves e cenas tranquilas ajudam a criar um clima de descanso. Acima da cabeceira, um A3 ou dois A4 lado a lado preenchem bem a parede; numa cômoda, um A4 apoiado na parede também funciona.',
    related: ['sala', 'paisagens', 'gatos', 'aquarela'],
    active: true,
    order: 12,
  },
  {
    slug: 'escritorio',
    label: 'Escritório',
    title: 'Quadros decorativos para escritório',
    group: 'ambiente',
    rule: { type: 'ambiente', room: 'escritorio' },
    seo: {
      title: 'Quadros para escritório e home office',
      description:
        'Quadros para escritório e home office: uma biblioteca encantada, gatos, Rio de Janeiro e Veneza pintados à mão. Prints A4 e A3 com moldura.',
    },
    intro:
      'Obras para a parede do escritório ou do home office: uma biblioteca encantada, retratos de gatos, um felino entre as folhas e cidades ao entardecer. Pinturas feitas à mão, em print A4 ou A3.',
    content:
      '## Onde pendurar\n\nAtrás da mesa de trabalho, o quadro aparece nas chamadas de vídeo; na parede em frente, ele fica no seu campo de visão durante o dia. O A3 dá mais presença, e o A4 cabe em estantes e prateleiras.',
    related: ['sala', 'gatos', 'conjuntos'],
    active: true,
    order: 13,
  },
  {
    slug: 'gatos',
    label: 'Gatos',
    title: 'Quadros de gatos',
    group: 'tema',
    rule: { type: 'categoria', category: 'gatos' },
    seo: {
      title: 'Quadros de gatos pintados à mão',
      description:
        'Quadros de gatos em giz pastel e aquarela: seis retratos, um gatinho no galho e A Biblioteca Mágica. Originais e prints A4 e A3, com ou sem moldura.',
    },
    intro:
      'Gatos pintados à mão: seis retratos em giz pastel, um gatinho rajado descansando num galho e uma biblioteca encantada com dois gatos na cena. Disponíveis em print A4 ou A3, e também como original.',
    content:
      '## Sobre as obras\n\nGatinhos em 3x Gato são seis retratos em papel A6, cada um com um fundo de cor diferente, vendidos juntos como original e também reunidos num único print. Gatinho no Galho foi pintado no Dia Internacional do Gato.\n\nUm quadro de gato também é um presente certeiro para quem tem um bichano em casa.',
    related: ['escritorio', 'conjuntos', 'giz-pastel', 'quarto'],
    active: true,
    order: 20,
  },
  {
    slug: 'frutas',
    label: 'Frutas',
    title: 'Quadros de frutas',
    group: 'tema',
    rule: { type: 'categoria', category: 'frutas' },
    seo: {
      title: 'Quadros de frutas pintados à mão',
      description: 'Quadros de frutas: limões, manga, cerejas e romãs em aquarela e giz pastel oleoso. Prints A4 e A3 e coleções com 2 prints.',
    },
    intro: 'Limões, manga, cerejas e romãs pintados à mão, cada fruta com o seu céu ou fundo de cor.',
    related: ['cozinha', 'conjuntos', 'aquarela'],
    // fora do ar: hoje tem as mesmas obras da cozinha (as duas páginas disputariam a mesma busca)
    active: false,
    order: 21,
  },
  {
    slug: 'flores',
    label: 'Flores',
    title: 'Quadros de flores',
    group: 'tema',
    rule: { type: 'categoria', category: 'flores' },
    seo: {
      title: 'Quadros de flores pintados à mão',
      description: 'Quadros de flores pintados à mão: girassóis em releitura de Van Gogh e uma figura entre flores douradas.',
    },
    intro: 'Flores pintadas à mão: girassóis, em releitura de Van Gogh, e uma figura entre flores douradas.',
    related: ['releituras', 'sala'],
    // fora do ar até ter pelo menos 3 obras
    active: false,
    order: 22,
  },
  {
    slug: 'paisagens',
    label: 'Paisagens',
    title: 'Quadros de paisagens',
    group: 'tema',
    rule: { type: 'categoria', category: 'paisagens' },
    seo: {
      title: 'Quadros de paisagens pintados à mão',
      description:
        'Quadros de paisagens em aquarela e giz pastel oleoso: mar, montanhas, cachoeiras, Rio de Janeiro e Veneza. Originais e prints A4 e A3.',
    },
    intro:
      'Mar, montanhas, lagos, cachoeiras e cidades ao entardecer, pintados à mão em aquarela e giz pastel oleoso. A maior parte das paisagens é original à venda, e todas existem em print.',
    content:
      '## Paisagens de viagem e de memória\n\nAlgumas paisagens são lembranças de viagem, como Veneza ao Entardecer; outras foram pintadas de memória, como Refúgio Violeta. O Rio de Janeiro aparece em Coqueiros do Rio e Rio de Janeiro em Aquarela, que juntas formam a Coleção Rio.',
    related: ['sala', 'quarto', 'aquarela', 'giz-pastel'],
    active: true,
    order: 23,
  },
  {
    slug: 'aquarela',
    label: 'Aquarela',
    title: 'Quadros em aquarela',
    group: 'tecnica',
    rule: { type: 'categoria', category: 'aquarela' },
    seo: {
      title: 'Quadros em aquarela pintados à mão',
      description:
        'Quadros em aquarela: paisagens, frutas e cenas pintadas à mão por Mariane Nunes. Originais e prints A4 e A3, com ou sem moldura.',
    },
    intro:
      'Aquarelas pintadas à mão: montanhas, mar, cachoeiras, frutas e uma biblioteca encantada. A transparência da tinta deixa a luz do papel aparecer em cada camada.',
    content:
      '## Original ou print em aquarela\n\nNo original, dá para ver de perto as camadas de tinta e a textura do papel. O print reproduz a pintura em papel fotográfico ou couchê, em A4 ou A3.',
    related: ['giz-pastel', 'paisagens', 'pintados-a-mao'],
    posts: ['pintura-aquarela-iniciantes'],
    active: true,
    order: 30,
  },
  {
    slug: 'giz-pastel',
    label: 'Giz pastel oleoso',
    title: 'Quadros em giz pastel oleoso',
    group: 'tecnica',
    rule: { type: 'categoria', category: 'giz-pastel' },
    seo: {
      title: 'Quadros em giz pastel oleoso pintados à mão',
      description:
        'Quadros em giz pastel oleoso pintados à mão: paisagens, limões, gatos e cenas do dia a dia, com cor intensa e textura. Originais e prints.',
    },
    intro:
      'Pinturas em giz pastel oleoso, com cor intensa e textura marcada: paisagens ao entardecer, limões, gatos e pequenas cenas do dia a dia.',
    content:
      '## A textura do giz pastel oleoso\n\nO giz pastel oleoso deixa marcas densas e cores saturadas; em obras como Limões, a casca da fruta fica quase em relevo. O print registra essas marcas em papel fotográfico ou couchê.',
    related: ['aquarela', 'paisagens', 'gatos'],
    posts: ['giz-pastel-oleoso'],
    active: true,
    order: 31,
  },
  {
    slug: 'releituras',
    label: 'Releituras',
    title: 'Releituras de obras de arte',
    group: 'tecnica',
    rule: { type: 'categoria', category: 'releituras' },
    seo: {
      title: 'Releituras de Van Gogh e Klimt pintadas à mão',
      description:
        'Releituras pintadas à mão de A Noite Estrelada e Girassóis, de Van Gogh, e O Beijo, de Klimt. Originais em A3 e prints A4 e A3.',
    },
    intro:
      'Releituras pintadas à mão de obras que marcaram a história da arte: A Noite Estrelada e Girassóis, de Vincent van Gogh, e O Beijo, de Gustav Klimt.',
    content:
      '## O que é uma releitura\n\nUma releitura é uma nova pintura inspirada numa obra conhecida, feita com o olhar, a técnica e as escolhas de outra artista. Não é uma cópia impressa do original: cada releitura aqui foi pintada à mão, em tinta acrílica ou giz pastel oleoso.\n\nAs releituras à venda são de obras em domínio público.',
    related: ['sala', 'pintados-a-mao', 'giz-pastel'],
    posts: ['o-que-e-impressionismo'],
    active: true,
    order: 32,
  },
  {
    slug: 'pintados-a-mao',
    label: 'Pintados à mão',
    title: 'Quadros pintados à mão',
    group: 'tipo',
    rule: { type: 'originais' },
    seo: {
      title: 'Quadros pintados à mão: pinturas originais',
      description:
        'Quadros pintados à mão: pinturas originais em aquarela, giz pastel oleoso e tinta acrílica, peças únicas da artista Mariane Nunes, sob encomenda.',
    },
    intro:
      'Pinturas originais, feitas à mão pela artista: cada quadro é uma peça única, em aquarela, giz pastel oleoso ou tinta acrílica. Os originais são vendidos sob encomenda, e o valor é combinado na conversa.',
    content:
      '## Por que um original\n\nNo original, a obra tem as marcas do pincel e do giz, a textura do papel e as pequenas variações que só a pintura à mão tem. Cada peça existe uma vez só.\n\nSe preferir um valor menor, todas as obras também existem em print.',
    related: ['releituras', 'aquarela', 'giz-pastel', 'quadros-personalizados'],
    active: true,
    order: 40,
  },
  {
    slug: 'conjuntos',
    label: 'Conjuntos',
    title: 'Conjuntos de quadros decorativos',
    group: 'tipo',
    rule: { type: 'conjuntos' },
    seo: {
      title: 'Conjuntos e kits de quadros decorativos',
      description:
        'Kits de quadros decorativos: coleções com 2 prints que fazem par e um conjunto de 6 retratos de gatos em giz pastel. A4 ou A3, com ou sem moldura.',
    },
    intro:
      'Quadros feitos para ficar juntos: coleções com dois prints que fazem par e um conjunto de seis pequenos retratos de gatos.',
    content:
      '## Como montar a composição\n\nPara dois quadros, deixe um espaço de 5 a 10 cm entre eles e alinhe pelo centro ou pela base. Com molduras iguais, a dupla fica mais coesa.',
    related: ['cozinha', 'sala', 'gatos'],
    active: true,
    order: 41,
  },
  {
    slug: 'prints-artisticos',
    label: 'Prints artísticos',
    title: 'Prints artísticos',
    group: 'tipo',
    root: true,
    rule: { type: 'prints' },
    seo: {
      title: 'Prints artísticos A4 e A3 com moldura',
      description:
        'Prints artísticos das pinturas de Mariane Nunes em papel fotográfico ou couchê, A4 e A3, sem moldura ou com moldura branca ou de madeira.',
    },
    intro:
      'Reproduções das pinturas da artista, impressas em papel fotográfico ou couchê, nos tamanhos A4 e A3. Escolha a obra, o tamanho e a moldura e chame para fechar o pedido.',
    content:
      '## Print artístico ou pintura original?\n\nO print reproduz a pintura original em papel, com as cores e os detalhes da obra, por um valor menor. A pintura original é a peça única, feita à mão.\n\n## Molduras\n\nAs molduras são brancas ou de madeira, pelo mesmo valor, com acetato ou com vidro.',
    faq: [
      { question: 'Qual papel é usado nos prints?', answer: 'Papel fotográfico ou couchê.' },
      { question: 'O frete está incluso?', answer: 'Não. O frete é calculado pelo CEP na hora do pedido.' },
    ],
    related: ['pintados-a-mao', 'conjuntos', 'quadros-personalizados'],
    active: true,
    order: 42,
  },
  {
    slug: 'quadros-personalizados',
    label: 'Personalizados',
    title: 'Quadros personalizados',
    group: 'tipo',
    root: true,
    rule: { type: 'encomenda' },
    seo: {
      title: 'Quadros personalizados pintados à mão',
      description:
        'Quadros personalizados pintados à mão sob encomenda: conte a paisagem, a lembrança ou as cores que você quer na parede e receba um orçamento.',
    },
    intro:
      'Um quadro pintado à mão a partir da sua ideia: uma paisagem, uma lembrança ou as cores da sua casa. Cada encomenda recebe um orçamento personalizado.',
    content:
      '## Como funciona\n\nVocê conta qual paisagem, lembrança ou cor gostaria de ver na sua parede, pelo WhatsApp, pelo Direct ou pelo formulário de contato. A artista responde com o prazo e um orçamento personalizado.\n\nPara conhecer o estilo e as técnicas, veja as pinturas originais e as paisagens.',
    related: ['pintados-a-mao', 'paisagens', 'aquarela'],
    active: true,
    minWorks: 0,
    order: 43,
  },
]

const HUB_FAQ: Faq[] = [
  {
    question: 'Qual a diferença entre pintura original e print?',
    answer:
      'A pintura original é a peça única, feita à mão pela artista. O print é uma reprodução da pintura, impressa em papel fotográfico ou couchê, em A4 ou A3, por um valor menor.',
  },
  {
    question: 'Quais tamanhos estão disponíveis?',
    answer: 'Os prints são feitos em A4 (21 × 29,7 cm) e A3 (29,7 × 42 cm). Os originais têm o tamanho indicado na página de cada obra.',
  },
  {
    question: 'Os quadros vêm com moldura?',
    answer: 'A moldura é opcional: branca ou de madeira, pelo mesmo valor, com acetato ou com vidro. Os valores estão na tabela de preços.',
  },
  { question: 'Qual papel é usado nos prints?', answer: 'Papel fotográfico ou couchê.' },
  {
    question: 'Como faço o pedido?',
    answer: 'Escolha a obra, o tamanho e a moldura e chame no WhatsApp ou no Direct do Instagram para fechar o pedido.',
  },
  { question: 'O frete está incluso?', answer: 'Não. O frete é calculado pelo CEP na hora do pedido.' },
  {
    question: 'Posso encomendar um quadro personalizado?',
    answer: 'Sim. Conte qual paisagem, lembrança ou cor você gostaria de ver na parede, e a artista responde com o prazo e um orçamento personalizado.',
  },
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const find = async (collection: 'obras' | 'produtos' | 'posts', slug: string) =>
    (await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 0, req, context: ctx })).docs[0]

  // ---------- 1. Obras: filtros novos, ambientes e conjunto ----------
  const obras = await payload.find({ collection: 'obras', limit: 500, depth: 0, pagination: false, req, context: ctx })
  for (const o of obras.docs) {
    const categories = [...(o.categories || [])] as string[]
    for (const [tema, slugs] of Object.entries(TEMAS)) if (slugs.includes(o.slug) && !categories.includes(tema)) categories.push(tema)
    const rooms = Object.entries(AMBIENTES)
      .filter(([, slugs]) => slugs.includes(o.slug))
      .map(([room]) => room)
    const isSet = o.slug === 'gatinhos-em-3x-gato'
    await payload.update({
      collection: 'obras',
      id: o.id,
      data: { categories: categories as any, rooms: rooms as any, isSet },
      req,
      context: ctx,
    })
  }

  // ---------- 2. Página Quadros decorativos e tabela de preços (copiada da página de Natal) ----------
  const natal = {
    pt: await payload.findGlobal({ slug: 'pagina-natal', locale: 'pt', fallbackLocale: false as any, depth: 0, req }),
    en: await payload.findGlobal({ slug: 'pagina-natal', locale: 'en', fallbackLocale: false as any, depth: 0, req }),
  }
  const kind = (item: string) => (/cole[cç][aã]o|collection|2 prints/i.test(item) ? 'colecao' : 'print')
  const size = (item: string) => (/A3/.test(item) ? 'A3' : 'A4')
  const featured = []
  for (const slug of [
    'limoes-ao-ceu-rosa',
    'refugio-violeta',
    'a-biblioteca-magica',
    'veneza-ao-entardecer',
    'montanha-em-brasa',
    'gatinhos-em-3x-gato',
    'noite-estrelada-releitura-van-gogh',
    'cachoeiras',
  ]) {
    const o = await find('obras', slug)
    if (o) featured.push(o.id)
  }
  const collections = []
  for (const slug of ['print-colecao-rio', 'print-colecao-limoes', 'print-colecao-frutas-vermelhas']) {
    const p = await find('produtos', slug)
    if (p) collections.push(p.id)
  }

  const hub = await payload.updateGlobal({
    slug: 'pagina-quadros',
    locale: 'pt',
    data: {
      seo: {
        title: 'Quadros decorativos autorais pintados à mão',
        description:
          'Quadros decorativos de arte autoral: pinturas originais em aquarela e giz pastel oleoso e prints A4 e A3 com moldura. Para sala, cozinha e quarto.',
      },
      title: 'Quadros decorativos autorais',
      lede: 'Pinturas feitas à mão por Mariane Nunes, em aquarela, giz pastel oleoso e tinta acrílica, e prints dessas obras em A4 e A3, com ou sem moldura. Escolha pelo ambiente, pelo tema ou pela técnica.',
      ctaLabel: 'Ver os quadros',
      featured,
      collections,
      prices: (natal.pt.prices || []).map((r) => ({
        item: r.item,
        kind: kind(r.item) as 'print' | 'colecao',
        size: size(r.item) as 'A4' | 'A3',
        plain: r.plain,
        acetate: r.acetate,
        glass: r.glass,
        plainBefore: r.plainBefore,
        acetateBefore: r.acetateBefore,
        glassBefore: r.glassBefore,
      })),
      pricesNote: natal.pt.pricesNote,
      paper: 'Papel fotográfico ou couchê',
      formats: {
        title: 'Pintura original ou print?',
        original:
          'A pintura original é a obra única, feita à mão pela artista em aquarela, giz pastel oleoso ou tinta acrílica. Os originais são vendidos sob encomenda: o valor é combinado na conversa.',
        print:
          'O print é uma reprodução da pintura, impressa em papel fotográfico ou couchê, nos tamanhos A4 ou A3. Pode ir sem moldura ou com moldura branca ou de madeira, com acetato ou vidro.',
      },
      differentials: [
        { title: 'Pintado à mão', text: 'Cada quadro nasce de uma pintura feita à mão pela artista, em aquarela, giz pastel oleoso ou tinta acrílica.' },
        {
          title: 'Arte autoral',
          text: 'São criações de uma artista independente, não imagens de banco. Cada obra tem a sua página, com técnica, tamanho e descrição.',
        },
        { title: 'Moldura à sua escolha', text: 'Sem moldura, ou com moldura branca ou de madeira, com acetato ou com vidro.' },
        {
          title: 'Pedido por conversa',
          text: 'Você escolhe a obra, o tamanho e a moldura e fecha o pedido pelo WhatsApp ou pelo Direct. O frete é calculado pelo CEP.',
        },
      ],
      content:
        '## Como escolher um quadro decorativo\n\nComece pelo ambiente e pela luz da parede. Na cozinha, frutas e cores quentes conversam com a rotina da casa; na sala, paisagens e releituras ganham espaço como ponto de destaque; no quarto, cenas calmas e tons suaves ajudam a desacelerar.\n\nO tamanho também conta: o A4 (21 × 29,7 cm) funciona bem em cantos, prateleiras e composições; o A3 (29,7 × 42 cm) aparece mais sozinho na parede. Para composições, as coleções reúnem duas obras que fazem par.\n\n## Arte autoral para decoração\n\nOs quadros da Efúgio Atelier são pinturas de Mariane Nunes, artista de São Paulo. Os prints reproduzem essas pinturas, e os originais são peças únicas.',
      faq: HUB_FAQ,
      commission: {
        title: 'Quer um quadro feito para você?',
        text: 'Conte qual paisagem, lembrança ou cor você gostaria de ver na sua parede e eu respondo com prazos e valores.',
      },
    } as any,
    req,
    context: ctx,
  })

  // nomes da tabela em inglês (mesmas linhas, na mesma ordem)
  const enRows = natal.en.prices || []
  await payload.updateGlobal({
    slug: 'pagina-quadros',
    locale: 'en',
    data: {
      prices: (hub.prices || []).map((r, i) => ({ ...r, item: enRows[i]?.item || r.item })),
      pricesNote: natal.en.pricesNote || undefined,
      paper: 'Photo or coated paper',
    } as any,
    req,
    context: ctx,
  })

  // ---------- 3. Vitrines ----------
  const ids: Record<string, number> = {}
  for (const v of VITRINES) {
    const posts = []
    for (const slug of v.posts || []) {
      const p = await find('posts', slug)
      if (p) posts.push(p.id)
    }
    const doc = await payload.create({
      collection: 'vitrines',
      data: {
        slug: v.slug,
        label: v.label,
        title: v.title,
        group: v.group,
        root: Boolean(v.root),
        rule: v.rule as any,
        seo: v.seo,
        intro: v.intro,
        content: v.content,
        faq: v.faq || [],
        posts,
        active: v.active,
        minWorks: v.minWorks ?? 3,
        order: v.order,
      },
      req,
      context: ctx,
    })
    ids[v.slug] = doc.id
  }
  for (const v of VITRINES) {
    await payload.update({
      collection: 'vitrines',
      id: ids[v.slug],
      data: { related: v.related.map((s) => ids[s]).filter(Boolean) },
      req,
      context: ctx,
    })
  }

  // ---------- 4. Texto sobre prints na página de cada obra ----------
  await payload.updateGlobal({
    slug: 'pagina-produtos',
    locale: 'pt',
    data: { printNote: 'Esta obra também está disponível em print A4 ou A3, em papel fotográfico ou couchê.' },
    req,
    context: ctx,
  })
  await payload.updateGlobal({
    slug: 'pagina-produtos',
    locale: 'en',
    data: { printNote: 'This work is also available as an A4 or A3 print, on photo or coated paper.' },
    req,
    context: ctx,
  })
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // A estrutura (parte 1) é desfeita na própria migração dela; aqui só sai o conteúdo novo.
  await db.execute(sql`
    delete from vitrines;
    delete from pagina_quadros;
    delete from obras_rooms;
    delete from obras_categories where value in ('gatos', 'frutas', 'flores');
    update obras set is_set = null;
  `)
}
