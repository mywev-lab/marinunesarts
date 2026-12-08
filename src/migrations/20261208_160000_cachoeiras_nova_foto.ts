/**
 * Cachoeiras: a Mariane mandou uma foto nova, recortada só na pintura (8/12/2026). A imagem da obra e do print
 * é a mesma, então basta reenviar o arquivo. O Payload dá um nome novo ao arquivo (…-1.jpg), o que evita que
 * navegadores e o CDN continuem mostrando a foto antiga (ver 20261120_120000_releituras_imagens).
 */
import { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import path from 'path'

const ARQUIVO = path.resolve(process.cwd(), 'seed/images/2026-12/cachoeiras.jpg')

/** apaga o arquivo que o plugin de armazenamento guarda no req (ver 20261120_120000_releituras_imagens) */
const limparArquivoGuardado = (req: MigrateUpArgs['req']) => {
  if (req.context) delete (req.context as Record<string, unknown>)._payloadCloudStorage
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const obra = (await payload.find({ collection: 'obras', where: { slug: { equals: 'cachoeiras' } }, depth: 0, limit: 1, req })).docs[0]
  const mediaId = obra && (typeof obra.image === 'object' ? obra.image?.id : obra.image)
  if (!mediaId) {
    payload.logger.info('Cachoeiras não encontrada: nada a fazer')
    return
  }
  limparArquivoGuardado(req)
  const atualizada = await payload.update({ collection: 'media', id: mediaId, data: {}, filePath: ARQUIVO, depth: 0, req, context: { disableRevalidate: true } })
  limparArquivoGuardado(req)
  payload.logger.info(`Cachoeiras: foto nova enviada → ${atualizada.filename}`)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Nada a desfazer: a foto antiga foi substituída a pedido da Mariane.
}
