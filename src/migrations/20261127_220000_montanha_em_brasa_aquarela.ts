/**
 * Montanha em Brasa foi feita em aquarela, não em giz pastel oleoso (correção da Mariane, 27/11/2026).
 * Ajusta a técnica e o filtro da obra, o resumo do print e o texto alternativo da imagem, em português e inglês.
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

const ctx = { disableRevalidate: true }

const trocar = (texto: string | null | undefined, de: string, para: string) => (texto || '').split(de).join(para)

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const obraPt = (await payload.find({ collection: 'obras', locale: 'pt', where: { slug: { equals: 'montanha-em-brasa' } }, depth: 0, limit: 1, req })).docs[0]
  if (!obraPt) {
    payload.logger.info('Montanha em Brasa não encontrada: nada a fazer')
    return
  }

  // ---------- obra: técnica e filtro ----------
  const categorias = (obraPt.categories || []).map((c: string) => (c === 'giz-pastel' ? 'aquarela' : c))
  await payload.update({
    collection: 'obras',
    id: obraPt.id,
    locale: 'pt',
    data: { technique: 'Aquarela', categories: [...new Set(categorias)] as any },
    depth: 0,
    req,
    context: ctx,
  })
  await payload.update({ collection: 'obras', id: obraPt.id, locale: 'en', data: { technique: 'Watercolor' }, depth: 0, req, context: ctx })

  // ---------- imagem: texto alternativo ----------
  const imagemId = typeof obraPt.image === 'object' ? obraPt.image?.id : obraPt.image
  if (imagemId) {
    for (const [locale, de, para] of [
      ['pt', 'giz pastel oleoso', 'aquarela'],
      ['en', 'oil pastel', 'watercolor'],
    ] as const) {
      const media = await payload.findByID({ collection: 'media', id: imagemId, locale, depth: 0, req })
      if (media.alt?.includes(de)) {
        await payload.update({ collection: 'media', id: imagemId, locale, data: { alt: trocar(media.alt, de, para) }, req, context: ctx })
      }
    }
  }

  // ---------- prints da obra: resumo ----------
  const { docs: prints } = await payload.find({ collection: 'produtos', where: { works: { contains: obraPt.id } }, depth: 0, limit: 20, req })
  for (const print of prints) {
    for (const [locale, de, para] of [
      ['pt', 'pintura em giz pastel oleoso', 'pintura em aquarela'],
      ['en', 'oil pastel painting', 'watercolor painting'],
    ] as const) {
      const doc = await payload.findByID({ collection: 'produtos', id: print.id, locale, depth: 0, req })
      if (doc.summary?.includes(de)) {
        await payload.update({ collection: 'produtos', id: print.id, locale, data: { summary: trocar(doc.summary, de, para) }, depth: 0, req, context: ctx })
      }
    }
  }
  payload.logger.info('Montanha em Brasa: técnica corrigida para aquarela')
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Nada a desfazer: a técnica anterior estava errada.
}
