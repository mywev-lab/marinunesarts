import type { Field, GlobalConfig } from 'payload'

import { pageEditor } from '../blocks/editors'
import { revalidateGlobal } from '../hooks/revalidate'

const hooks = { afterChange: [revalidateGlobal] }
const access = { read: () => true }

/** Campos que valem para os dois idiomas (nomes, endereços, links e e-mail) */
const SHARED = new Set(['siteName', 'authorName', 'siteUrl', 'email', 'instagram', 'etsy', 'pinterest', 'whatsapp', 'primaryLink', 'secondaryLink'])

/**
 * Textos das páginas têm uma versão em português e outra em inglês (seletor de idioma no topo do painel).
 * Marca como "localized" todo campo de texto, menos os da lista SHARED.
 */
function localizeTexts(fields: Field[]): Field[] {
  return fields.map((f) => {
    if ((f.type === 'text' || f.type === 'textarea' || f.type === 'richText') && !SHARED.has(f.name)) return { ...f, localized: true } as Field
    if (f.type === 'group' || f.type === 'array' || f.type === 'row' || f.type === 'collapsible') return { ...f, fields: localizeTexts(f.fields) } as Field
    return f
  })
}

const seo: Field = {
  name: 'seo',
  label: 'Google e redes sociais',
  type: 'group',
  fields: [
    { name: 'title', label: 'Título da página', type: 'text', admin: { description: 'Até cerca de 60 caracteres.' } },
    { name: 'description', label: 'Descrição', type: 'textarea', admin: { description: 'Até cerca de 160 caracteres.' } },
  ],
}

const paragraphsHelp = { description: 'Deixe uma linha em branco para separar parágrafos.' }

export const Configuracoes: GlobalConfig = {
  slug: 'configuracoes',
  label: 'Configurações do site',
  admin: { group: 'Configurações' },
  access,
  hooks,
  fields: localizeTexts([
    {
      type: 'row',
      fields: [
        { name: 'siteName', label: 'Nome do site', type: 'text', required: true, defaultValue: 'Efúgio Atelier' },
        { name: 'authorName', label: 'Nome da artista', type: 'text', required: true, defaultValue: 'Mariane Nunes' },
      ],
    },
    {
      name: 'siteUrl',
      label: 'Endereço oficial do site',
      type: 'text',
      required: true,
      defaultValue: 'https://efugioatelier.com',
      admin: { description: 'Usado nos links para o Google e as redes sociais.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'email', label: 'E-mail de contato', type: 'email', required: true },
        { name: 'city', label: 'Cidade', type: 'text', defaultValue: 'São Paulo, Brasil' },
      ],
    },
    {
      name: 'social',
      label: 'Redes e loja',
      type: 'group',
      fields: [
        { name: 'instagram', label: 'Instagram', type: 'text' },
        { name: 'etsy', label: 'Loja na Etsy', type: 'text' },
        { name: 'pinterest', label: 'Pinterest', type: 'text', admin: { description: 'O ícone só aparece quando houver um link.' } },
        {
          name: 'whatsapp',
          label: 'WhatsApp',
          type: 'text',
          admin: {
            description:
              'Link do WhatsApp, no formato https://wa.me/55 + DDD + número (ex.: https://wa.me/5511983072921). O botão flutuante só aparece quando houver um link.',
          },
        },
      ],
    },
    { name: 'footerText', label: 'Texto do rodapé', type: 'text' },
    {
      name: 'person',
      label: 'Sobre a artista (para o Google)',
      type: 'group',
      fields: [
        { name: 'jobTitle', label: 'Profissão', type: 'text', defaultValue: 'Artista visual' },
        { name: 'description', label: 'Descrição curta', type: 'textarea' },
        { name: 'authorBio', label: 'Texto "Sobre a autora" nos artigos', type: 'textarea' },
        { name: 'photo', label: 'Foto', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'newsletter',
      label: 'Newsletter',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título', type: 'text', defaultValue: 'Cartas do ateliê' },
        { name: 'text', label: 'Texto', type: 'textarea' },
        { name: 'buttonLabel', label: 'Texto do botão', type: 'text', defaultValue: 'Quero receber' },
      ],
    },
    {
      name: 'cookies',
      label: 'Aviso de cookies',
      type: 'group',
      admin: {
        description:
          'Aparece na primeira visita. Enquanto a pessoa não aceita, as ferramentas do Google Tag Manager (como o Google Analytics) ficam sem cookies. Vazio: usa o texto padrão.',
      },
      fields: [
        { name: 'text', label: 'Texto', type: 'textarea' },
        {
          type: 'row',
          fields: [
            { name: 'acceptLabel', label: 'Botão de aceitar', type: 'text' },
            { name: 'rejectLabel', label: 'Botão de recusar', type: 'text' },
          ],
        },
      ],
    },
    { name: 'ogImage', label: 'Imagem padrão para compartilhamento', type: 'upload', relationTo: 'media' },
  ]),
}

export const Inicio: GlobalConfig = {
  slug: 'inicio',
  label: 'Página inicial',
  admin: { group: 'Páginas' },
  access,
  hooks,
  fields: localizeTexts([
    seo,
    {
      name: 'hero',
      label: 'Abertura (imagem de fundo e chamada)',
      type: 'group',
      fields: [
        { name: 'image', label: 'Pintura de fundo', type: 'upload', relationTo: 'media', required: true },
        { name: 'kicker', label: 'Linha acima do título', type: 'text' },
        { name: 'title', label: 'Título', type: 'textarea', required: true },
        { name: 'subtitle', label: 'Texto', type: 'textarea' },
        {
          type: 'row',
          fields: [
            { name: 'primaryLabel', label: 'Botão 1: texto', type: 'text' },
            { name: 'primaryLink', label: 'Botão 1: link', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'secondaryLabel', label: 'Botão 2: texto', type: 'text' },
            { name: 'secondaryLink', label: 'Botão 2: link', type: 'text' },
          ],
        },
        {
          name: 'featuredWork',
          label: 'Obra indicada no canto (etiqueta de museu)',
          type: 'relationship',
          relationTo: 'obras',
          admin: { description: 'Normalmente a mesma pintura do fundo.' },
        },
      ],
    },
    {
      name: 'produtos',
      label: 'Seção Produtos',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título', type: 'text' },
        { name: 'lede', label: 'Texto', type: 'textarea' },
        { name: 'linkLabel', label: 'Texto do link', type: 'text' },
        {
          name: 'collections',
          label: 'Coleções em destaque',
          type: 'relationship',
          relationTo: 'produtos',
          hasMany: true,
          admin: { description: 'Aparecem primeiro, em tamanho grande, com as pinturas da coleção lado a lado.' },
        },
        { name: 'digital', label: 'Produtos digitais em destaque', type: 'relationship', relationTo: 'produtos', hasMany: true },
        { name: 'works', label: 'Obras à venda em destaque', type: 'relationship', relationTo: 'obras', hasMany: true },
      ],
    },
    {
      name: 'statement',
      label: 'Frase em destaque (faixa verde)',
      type: 'group',
      admin: { description: 'Aparece na página inicial e na página Sobre.' },
      fields: [
        { name: 'quote', label: 'Frase', type: 'textarea' },
        { name: 'text', label: 'Texto ao lado', type: 'textarea' },
      ],
    },
    {
      name: 'atelie',
      label: 'Seção "Do ateliê"',
      type: 'group',
      admin: {
        description:
          'Mostra as 6 obras publicadas mais recentemente (sem repetir as das coleções em destaque). Obras marcadas com "Fixar em Do ateliê" aparecem primeiro.',
      },
      fields: [
        { name: 'title', label: 'Título', type: 'text' },
        { name: 'lede', label: 'Texto', type: 'textarea' },
        { name: 'linkLabel', label: 'Texto do link', type: 'text' },
      ],
    },
    {
      name: 'sobre',
      label: 'Resumo "Sobre"',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título', type: 'text' },
        { name: 'text', label: 'Texto', type: 'textarea', admin: paragraphsHelp },
        { name: 'linkLabel', label: 'Texto do link', type: 'text' },
      ],
    },
  ]),
}

export const Sobre: GlobalConfig = {
  slug: 'sobre',
  label: 'Página Sobre',
  admin: { group: 'Páginas' },
  access,
  hooks,
  fields: localizeTexts([
    seo,
    { name: 'kicker', label: 'Linha acima do título', type: 'text' },
    { name: 'title', label: 'Título', type: 'text', required: true },
    { name: 'photo', label: 'Foto', type: 'upload', relationTo: 'media' },
    { name: 'body', label: 'Texto', type: 'richText', editor: pageEditor },
    { name: 'pullQuote', label: 'Frase em destaque', type: 'textarea' },
    {
      name: 'processo',
      label: 'Processo criativo',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título', type: 'text' },
        { name: 'lede', label: 'Texto', type: 'textarea' },
        {
          name: 'steps',
          label: 'Etapas',
          type: 'array',
          maxRows: 5,
          fields: [
            { name: 'title', label: 'Etapa', type: 'text', required: true },
            { name: 'text', label: 'Texto', type: 'textarea' },
          ],
        },
        {
          name: 'gallery',
          label: 'Fotos',
          type: 'array',
          maxRows: 3,
          fields: [{ name: 'image', label: 'Imagem', type: 'upload', relationTo: 'media', required: true }],
        },
        { name: 'caption', label: 'Legenda das fotos', type: 'text' },
      ],
    },
    {
      name: 'influencias',
      label: 'Influências',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título', type: 'text' },
        {
          name: 'groups',
          label: 'Grupos',
          type: 'array',
          fields: [
            { name: 'title', label: 'Nome do grupo', type: 'text', required: true },
            {
              name: 'items',
              label: 'Itens',
              type: 'array',
              fields: [
                { name: 'name', label: 'Nome', type: 'text', required: true },
                { name: 'text', label: 'Texto', type: 'textarea' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'cta',
      label: 'Chamada final',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título', type: 'text' },
        { name: 'text', label: 'Texto', type: 'textarea' },
        { name: 'label', label: 'Texto do botão', type: 'text' },
      ],
    },
  ]),
}

export const PaginaPortfolio: GlobalConfig = {
  slug: 'pagina-portfolio',
  label: 'Página Portfólio',
  admin: { group: 'Páginas' },
  access,
  hooks,
  fields: localizeTexts([
    seo,
    { name: 'title', label: 'Título', type: 'text', required: true },
    { name: 'lede', label: 'Texto', type: 'textarea' },
  ]),
}

export const PaginaProdutos: GlobalConfig = {
  slug: 'pagina-produtos',
  label: 'Página Produtos',
  admin: { group: 'Páginas' },
  access,
  hooks,
  fields: localizeTexts([
    seo,
    { name: 'title', label: 'Título', type: 'text', required: true },
    { name: 'lede', label: 'Texto', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'digitalLede', label: 'Texto da seção de produtos digitais', type: 'textarea' },
        { name: 'worksLede', label: 'Texto da seção de obras', type: 'textarea' },
      ],
    },
    { name: 'worksTitle', label: 'Título da seção de obras', type: 'text' },
    {
      type: 'row',
      fields: [
        { name: 'printsTitle', label: 'Título da seção de prints', type: 'text', defaultValue: 'Prints artísticos' },
        { name: 'printsLede', label: 'Texto da seção de prints', type: 'textarea' },
      ],
    },
    {
      name: 'printNote',
      label: 'Texto sobre prints na página de cada obra',
      type: 'textarea',
      admin: { description: 'Aparece com o botão "Pedir um print" em todas as obras. Vazio: as obras não mostram a opção de print.' },
    },
    {
      name: 'commission',
      label: 'Encomendas',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título', type: 'text' },
        { name: 'text', label: 'Texto', type: 'textarea' },
        { name: 'label', label: 'Texto do botão', type: 'text' },
      ],
    },
    {
      name: 'howToUse',
      label: 'Como usar (aparece na página de cada produto digital)',
      type: 'array',
      fields: [{ name: 'text', label: 'Passo', type: 'text', required: true }],
    },
    { name: 'purchaseNote', label: 'Aviso abaixo do botão de compra (produtos digitais)', type: 'textarea' },
    { name: 'digitalNote', label: 'Aviso sobre produto digital', type: 'textarea' },
  ]),
}

export const PaginaBlog: GlobalConfig = {
  slug: 'pagina-blog',
  label: 'Página do blog',
  admin: { group: 'Blog' },
  access,
  hooks,
  fields: localizeTexts([
    seo,
    { name: 'title', label: 'Título', type: 'text', required: true, defaultValue: 'Diário do Ateliê' },
    { name: 'intro', label: 'Introdução', type: 'textarea' },
  ]),
}

export const Contato: GlobalConfig = {
  slug: 'contato',
  label: 'Página Contato',
  admin: { group: 'Páginas' },
  access,
  hooks,
  fields: localizeTexts([
    seo,
    { name: 'title', label: 'Título', type: 'text', required: true },
    { name: 'intro', label: 'Texto', type: 'textarea' },
    {
      name: 'subjects',
      label: 'Assuntos do formulário',
      type: 'array',
      fields: [{ name: 'text', label: 'Assunto', type: 'text', required: true }],
    },
  ]),
}

export const PaginaNatal: GlobalConfig = {
  slug: 'pagina-natal',
  label: 'Página de Natal',
  admin: { group: 'Páginas', description: 'Página com os prints, os preços e o prazo de Natal (efugioatelier.com/natal).' },
  access,
  hooks,
  fields: localizeTexts([
    {
      name: 'enabled',
      label: 'Página no ar',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Desmarque depois do Natal para tirar a página do ar.' },
    },
    seo,
    { name: 'title', label: 'Título', type: 'text', required: true },
    {
      name: 'promo',
      label: 'Promoção',
      type: 'text',
      admin: { description: 'Aparece logo abaixo do título, em destaque. Ex.: Promoção de Natal: print A4 sem moldura por R$ 34,90. Vazio: não aparece.' },
    },
    { name: 'lede', label: 'Texto de abertura', type: 'textarea' },
    { name: 'deadline', label: 'Prazo', type: 'textarea', admin: { description: 'Aparece em destaque no topo da página.' } },
    {
      name: 'heroSlides',
      label: 'Carrossel do topo',
      type: 'array',
      admin: { description: 'Imagens que passam ao lado do título. Use imagens quadradas. Cada uma pode levar ao print da obra.' },
      fields: [
        { name: 'image', label: 'Imagem', type: 'upload', relationTo: 'media', required: true },
        {
          type: 'row',
          fields: [
            { name: 'product', label: 'Print (link)', type: 'relationship', relationTo: 'produtos' },
            { name: 'caption', label: 'Legenda', type: 'text', admin: { description: 'Vazio: usa o nome do print.' } },
          ],
        },
      ],
    },
    { name: 'pricesTitle', label: 'Título da tabela de preços', type: 'text' },
    {
      // Os preços passaram para Páginas → Quadros decorativos (fonte única). Campo mantido só para não apagar dados.
      name: 'prices',
      label: 'Preços (antigo)',
      type: 'array',
      admin: { hidden: true },
      fields: [
        { name: 'item', label: 'Produto', type: 'text', required: true },
        {
          type: 'row',
          fields: [
            { name: 'plain', label: 'Sem moldura', type: 'text' },
            { name: 'acetate', label: 'Moldura com acetato', type: 'text' },
            { name: 'glass', label: 'Moldura com vidro', type: 'text' },
          ],
        },
        {
          type: 'collapsible',
          label: 'Preço antes da promoção',
          admin: { initCollapsed: true, description: 'Preencha só os preços que estão em promoção: o preço antes aparece riscado, ao lado do novo.' },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'plainBefore', label: 'Sem moldura, antes', type: 'text' },
                { name: 'acetateBefore', label: 'Acetato, antes', type: 'text' },
                { name: 'glassBefore', label: 'Vidro, antes', type: 'text' },
              ],
            },
          ],
        },
      ],
    },
    { name: 'pricesNote', label: 'Observação abaixo da tabela', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'printFrom', label: 'Preço nos cartões dos prints', type: 'text', admin: { description: 'Ex.: A partir de R$ 39,90' } },
        { name: 'collectionFrom', label: 'Preço nos cartões das coleções', type: 'text', admin: { description: 'Ex.: A partir de R$ 49,90' } },
      ],
    },
    { name: 'collectionsTitle', label: 'Título das coleções', type: 'text' },
    { name: 'printsTitle', label: 'Título dos prints', type: 'text' },
    { name: 'stepsTitle', label: 'Título de "como pedir"', type: 'text' },
    { name: 'steps', label: 'Como pedir', type: 'array', fields: [{ name: 'text', label: 'Passo', type: 'text', required: true }] },
    { name: 'whatsappText', label: 'Mensagem pronta do WhatsApp', type: 'text' },
  ]),
}

/** Tabela de preços dos prints: uma só para o site inteiro (Quadros decorativos, obras, prints e Natal) */
const printPrices: Field = {
  name: 'prices',
  label: 'Preços dos prints',
  type: 'array',
  admin: {
    description:
      'Fonte única dos preços: aparece na página Quadros decorativos, em Prints artísticos, na página de cada obra, na página de Natal e nos dados para o Google. Use o formato R$ 34,90.',
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'item', label: 'Produto', type: 'text', required: true, localized: true },
        {
          name: 'kind',
          label: 'Tipo',
          type: 'select',
          required: true,
          defaultValue: 'print',
          options: [
            { label: 'Print de uma obra', value: 'print' },
            { label: 'Coleção (2 prints)', value: 'colecao' },
          ],
        },
        { name: 'size', label: 'Tamanho', type: 'select', options: ['A4', 'A3'].map((v) => ({ label: v, value: v })) },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'plain', label: 'Sem moldura', type: 'text' },
        { name: 'acetate', label: 'Moldura com acetato', type: 'text' },
        { name: 'glass', label: 'Moldura com vidro', type: 'text' },
      ],
    },
    {
      type: 'collapsible',
      label: 'Preço antes da promoção',
      admin: { initCollapsed: true, description: 'Preencha só os preços que estão em promoção: o preço antes aparece riscado, ao lado do novo.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'plainBefore', label: 'Sem moldura, antes', type: 'text' },
            { name: 'acetateBefore', label: 'Acetato, antes', type: 'text' },
            { name: 'glassBefore', label: 'Vidro, antes', type: 'text' },
          ],
        },
      ],
    },
  ],
}

/**
 * Página Quadros decorativos (/quadros-decorativos): a vitrine principal da loja, ligada às vitrines de
 * cada ambiente, tema, técnica e tipo. Só em português. Guarda também a tabela de preços dos prints.
 */
export const PaginaQuadros: GlobalConfig = {
  slug: 'pagina-quadros',
  label: 'Quadros decorativos',
  admin: { group: 'Páginas', description: 'Página principal da loja (efugioatelier.com/quadros-decorativos) e tabela de preços dos prints.' },
  access,
  hooks,
  fields: [
    seo,
    { name: 'title', label: 'Título (H1)', type: 'text', required: true },
    { name: 'lede', label: 'Texto de abertura', type: 'textarea' },
    { name: 'ctaLabel', label: 'Texto do botão do topo', type: 'text' },
    {
      name: 'featured',
      label: 'Obras em destaque',
      type: 'relationship',
      relationTo: 'obras',
      hasMany: true,
      admin: { description: 'Aparecem logo depois das categorias. Vazio: as primeiras obras do portfólio.' },
    },
    {
      name: 'collections',
      label: 'Coleções em destaque',
      type: 'relationship',
      relationTo: 'produtos',
      hasMany: true,
      filterOptions: { type: { equals: 'print' } },
    },
    printPrices,
    { name: 'pricesNote', label: 'Observação abaixo da tabela', type: 'textarea', localized: true },
    { name: 'paper', label: 'Papel dos prints', type: 'text', localized: true, admin: { placeholder: 'Papel fotográfico ou couchê' } },
    {
      name: 'formats',
      label: 'Original ou print',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título', type: 'text' },
        { name: 'original', label: 'Sobre os originais', type: 'textarea' },
        { name: 'print', label: 'Sobre os prints', type: 'textarea' },
      ],
    },
    {
      name: 'differentials',
      label: 'Diferenciais',
      type: 'array',
      fields: [
        { name: 'title', label: 'Título', type: 'text', required: true },
        { name: 'text', label: 'Texto', type: 'textarea', required: true },
      ],
    },
    { name: 'content', label: 'Texto sobre quadros decorativos', type: 'textarea', admin: { description: 'Aparece depois das vitrines. ' + paragraphsHelp.description + ' Comece com "## " para um subtítulo.' } },
    {
      name: 'faq',
      label: 'Perguntas frequentes',
      type: 'array',
      fields: [
        { name: 'question', label: 'Pergunta', type: 'text', required: true },
        { name: 'answer', label: 'Resposta', type: 'textarea', required: true },
      ],
    },
    {
      name: 'commission',
      label: 'Encomenda (fim da página)',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título', type: 'text' },
        { name: 'text', label: 'Texto', type: 'textarea' },
      ],
    },
  ],
}

export const Privacidade: GlobalConfig = {
  slug: 'privacidade',
  label: 'Política de privacidade',
  admin: { group: 'Páginas' },
  access,
  hooks,
  fields: localizeTexts([
    { name: 'title', label: 'Título', type: 'text', required: true },
    { name: 'body', label: 'Texto', type: 'richText', editor: pageEditor },
  ]),
}
