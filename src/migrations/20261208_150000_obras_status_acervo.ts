/** Nova situação de obra: "Acervo da artista" (aparece no portfólio, mas não está à venda, nem em print). */
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_obras_status" ADD VALUE 'acervo';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "obras" SET "status" = NULL WHERE "status" = 'acervo';
   ALTER TABLE "obras" ALTER COLUMN "status" SET DATA TYPE text;
  DROP TYPE "public"."enum_obras_status";
  CREATE TYPE "public"."enum_obras_status" AS ENUM('disponivel', 'colecao-particular', 'vendida', 'so-print');
  ALTER TABLE "obras" ALTER COLUMN "status" SET DATA TYPE "public"."enum_obras_status" USING "status"::"public"."enum_obras_status";`)
}
