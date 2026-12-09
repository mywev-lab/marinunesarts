import type { CollectionConfig } from 'payload'

import { slugField } from '../fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { WORK_CATEGORIES, WORK_ROOMS } from './Obras'

/** Grupos de vitrines na página Quadros decorativos */
export const VITRINE_GROUPS = [
  { label: 'Por ambiente', value: 'ambiente' },
  { label: 'Por tema', value: 'tema' },
  { label: 'Por técnica', value: 'tecnica' },
  { label: 'Por tipo', value: 'tipo' },
]

/** Quais obras entram na vitrine */
export const VITRINE_RULES = [
  { label: 'Obras de um ambiente', value: 'ambiente' },
  { label: 'Obras de um filtro (técnica ou tema)', value: 'categoria' },
  { label: 'Originais pintados à mão (à venda)', value: 'originais' },
  { label: 'Todos os prints', value: 'prints' },
  { label: 'Conjuntos e coleções de prints', value: 'conjuntos' },
  { label: 'Encomenda (sem vitrine de obras)', value: 'encomenda' },
]

/**
 * Vitrines de quadros decorativos: cada uma é uma página de categoria
 * (/quadros-decorativos/cozinha, /prints-artisticos...). As obras entram sozinhas, pela regra escolhida;
 * a página só vai ao ar quando está ativa e tem o mínimo de obras.
 * Só em português: o público dessas buscas é brasileiro.
 */
export const Vitrines: CollectionConfig = {
  slug: 'vitrines',
  labels: { singular: 'Vitrine', plural: 'Vitrines de quadros' },
  admin: {
    useAsTitle: 'title',
    group: 'Portfólio e loja',
    defaultColumns: ['title', 'group', 'active', 'order'],
    description:
      'Páginas de categoria de quadros decorativos. A vitrine só aparece no site quando está ativa e tem o número mínimo de obras.',
  },
  defaultSort: 'order',
  access: { read: () => true },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', label: 'Título da página (H1)', type: 'text', required: true, admin: { placeholder: 'Quadros decorativos para cozinha' } },
        { name: 'label', label: 'Nome curto', type: 'text', required: true, admin: { width: '30%', placeholder: 'Cozinha', description: 'Usado nos cartões e menus.' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'group', label: 'Grupo', type: 'select', required: true, options: VITRINE_GROUPS },
        {
          name: 'root',
          label: 'Endereço na raiz do site',
          type: 'checkbox',
          admin: { description: 'Marcado: /endereço (ex.: /prints-artisticos). Desmarcado: /quadros-decorativos/endereço.' },
        },
      ],
    },
    {
      name: 'rule',
      label: 'Quais obras entram',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'type', label: 'Regra', type: 'select', required: true, defaultValue: 'categoria', options: VITRINE_RULES },
            {
              name: 'category',
              label: 'Filtro',
              type: 'select',
              options: WORK_CATEGORIES,
              admin: { condition: (_, s) => s?.type === 'categoria' },
            },
            {
              name: 'room',
              label: 'Ambiente',
              type: 'select',
              options: WORK_ROOMS,
              admin: { condition: (_, s) => s?.type === 'ambiente' },
            },
          ],
        },
      ],
    },
    {
      name: 'seo',
      label: 'Google e redes sociais',
      type: 'group',
      fields: [
        { name: 'title', label: 'Título da página', type: 'text', admin: { description: 'Até cerca de 60 caracteres. Vazio: usa o título.' } },
        { name: 'description', label: 'Descrição', type: 'textarea', admin: { description: 'Até cerca de 160 caracteres.' } },
      ],
    },
    { name: 'intro', label: 'Introdução', type: 'textarea', required: true, admin: { description: 'Duas ou três frases, acima das obras.' } },
    {
      name: 'content',
      label: 'Texto complementar',
      type: 'textarea',
      admin: { description: 'Aparece depois das obras. Deixe uma linha em branco para separar parágrafos. Comece um parágrafo com "## " para um subtítulo.' },
    },
    {
      name: 'faq',
      label: 'Perguntas frequentes',
      type: 'array',
      fields: [
        { name: 'question', label: 'Pergunta', type: 'text', required: true },
        { name: 'answer', label: 'Resposta', type: 'textarea', required: true },
      ],
    },
    { name: 'cover', label: 'Imagem do cartão', type: 'upload', relationTo: 'media', admin: { description: 'Vazio: usa a primeira obra da vitrine.' } },
    {
      name: 'related',
      label: 'Vitrines relacionadas',
      type: 'relationship',
      relationTo: 'vitrines',
      hasMany: true,
      admin: { description: 'Aparecem no fim da página (só as que estão no ar).' },
    },
    { name: 'posts', label: 'Artigos do blog relacionados', type: 'relationship', relationTo: 'posts', hasMany: true },
    slugField('label'),
    {
      name: 'active',
      label: 'No ar',
      type: 'checkbox',
      admin: { position: 'sidebar', description: 'Desmarcada, a página não existe no site nem no Google.' },
    },
    {
      name: 'minWorks',
      label: 'Mínimo de obras',
      type: 'number',
      defaultValue: 3,
      admin: { position: 'sidebar', description: 'Com menos obras que isso, a página sai do ar sozinha.' },
    },
    { name: 'order', label: 'Ordem', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
  ],
}
