/**
 * Tira do site Montanha em Brasa e Gatinho no Galho, com os prints de cada uma (pedido da Mariane, 09/12/2026).
 * As imagens ficam no banco. Uma cópia dos registros apagados está em data/20261209_obras_removidas.json.
 * Os endereços antigos redirecionam (next.config.ts, OBRAS_REMOVIDAS).
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

const ctx = { disableRevalidate: true }
const OBRAS = ['montanha-em-brasa', 'gatinho-no-galho']
const PRINTS = OBRAS.map((s) => `print-${s}`)

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const prints = await payload.delete({ collection: 'produtos', where: { slug: { in: PRINTS } }, depth: 0, req, context: ctx })
  const obras = await payload.delete({ collection: 'obras', where: { slug: { in: OBRAS } }, depth: 0, req, context: ctx })
  payload.logger.info(`Removidos: ${obras.docs.length} obras, ${prints.docs.length} prints`)
  if (obras.errors.length || prints.errors.length) throw new Error(JSON.stringify([...obras.errors, ...prints.errors]))
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.info('Para restaurar, use data/20261209_obras_removidas.json (as imagens continuam no banco).')
}
