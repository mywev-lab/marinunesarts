/** Nova situação de obra: "Só o print à venda" (o original não está à venda). */
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_obras_status" ADD VALUE 'so-print';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "obras" SET "status" = NULL WHERE "status" = 'so-print';
   ALTER TABLE "obras" ALTER COLUMN "status" SET DATA TYPE text;
  DROP TYPE "public"."enum_obras_status";
  CREATE TYPE "public"."enum_obras_status" AS ENUM('disponivel', 'colecao-particular', 'vendida');
  ALTER TABLE "obras" ALTER COLUMN "status" SET DATA TYPE "public"."enum_obras_status" USING "status"::"public"."enum_obras_status";`)
}
