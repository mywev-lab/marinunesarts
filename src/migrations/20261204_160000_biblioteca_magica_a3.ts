/**
 * O original de A Biblioteca Mágica é em A3 (a Mariane informou numa conversa com um cliente em 2/12/2026).
 * Preenche o tamanho da obra, que estava em branco, em português e inglês.
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

const ctx = { disableRevalidate: true }
const SLUG = 'a-biblioteca-magica'
const DIMENSOES = { pt: '29,7 × 42 cm (A3)', en: '29.7 × 42 cm (A3)' }

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const obra = (await payload.find({ collection: 'obras', locale: 'pt', where: { slug: { equals: SLUG } }, depth: 0, limit: 1, req })).docs[0]
  if (!obra) {
    payload.logger.info('A Biblioteca Mágica não encontrada: nada a fazer')
    return
  }
  for (const locale of ['pt', 'en'] as const) {
    const doc = await payload.findByID({ collection: 'obras', id: obra.id, locale, depth: 0, req })
    if (!doc.dimensions) {
      await payload.update({ collection: 'obras', id: obra.id, locale, data: { dimensions: DIMENSOES[locale] }, depth: 0, req, context: ctx })
    }
  }
  payload.logger.info('A Biblioteca Mágica: tamanho A3 preenchido')
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  const obra = (await payload.find({ collection: 'obras', where: { slug: { equals: SLUG } }, depth: 0, limit: 1, req })).docs[0]
  if (!obra) return
  for (const locale of ['pt', 'en'] as const) {
    await payload.update({ collection: 'obras', id: obra.id, locale, data: { dimensions: null }, depth: 0, req, context: ctx })
  }
}
