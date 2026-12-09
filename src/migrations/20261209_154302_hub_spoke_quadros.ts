/**
 * Hub & Spoke de quadros decorativos (09/12/2026), parte 1: estrutura.
 * Cria as vitrines (páginas de categoria), a página Quadros decorativos com a tabela única de preços dos prints,
 * os ambientes das obras, a marcação de conjunto e os filtros gatos, frutas e flores. Só acrescenta; não apaga nada.
 * O conteúdo entra na parte 2 (os valores novos de enum só podem ser usados depois desta transação).
 */
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_obras_rooms" AS ENUM('sala', 'cozinha', 'quarto', 'escritorio');
  CREATE TYPE "public"."enum_vitrines_group" AS ENUM('ambiente', 'tema', 'tecnica', 'tipo');
  CREATE TYPE "public"."enum_vitrines_rule_type" AS ENUM('ambiente', 'categoria', 'originais', 'prints', 'conjuntos', 'encomenda');
  CREATE TYPE "public"."enum_vitrines_rule_category" AS ENUM('aquarela', 'giz-pastel', 'paisagens', 'natureza', 'abstrata', 'colecoes', 'releituras', 'gatos', 'frutas', 'flores');
  CREATE TYPE "public"."enum_vitrines_rule_room" AS ENUM('sala', 'cozinha', 'quarto', 'escritorio');
  CREATE TYPE "public"."enum_pagina_quadros_prices_kind" AS ENUM('print', 'colecao');
  CREATE TYPE "public"."enum_pagina_quadros_prices_size" AS ENUM('A4', 'A3');
  ALTER TYPE "public"."enum_obras_categories" ADD VALUE 'gatos';
  ALTER TYPE "public"."enum_obras_categories" ADD VALUE 'frutas';
  ALTER TYPE "public"."enum_obras_categories" ADD VALUE 'flores';
  CREATE TABLE "obras_rooms" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_obras_rooms",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "vitrines_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "vitrines" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"label" varchar NOT NULL,
  	"group" "enum_vitrines_group" NOT NULL,
  	"root" boolean,
  	"rule_type" "enum_vitrines_rule_type" DEFAULT 'categoria' NOT NULL,
  	"rule_category" "enum_vitrines_rule_category",
  	"rule_room" "enum_vitrines_rule_room",
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"intro" varchar NOT NULL,
  	"content" varchar,
  	"cover_id" integer,
  	"slug" varchar NOT NULL,
  	"active" boolean,
  	"min_works" numeric DEFAULT 3,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "vitrines_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"vitrines_id" integer,
  	"posts_id" integer
  );
  
  CREATE TABLE "pagina_quadros_prices" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_pagina_quadros_prices_kind" DEFAULT 'print' NOT NULL,
  	"size" "enum_pagina_quadros_prices_size",
  	"plain" varchar,
  	"acetate" varchar,
  	"glass" varchar,
  	"plain_before" varchar,
  	"acetate_before" varchar,
  	"glass_before" varchar
  );
  
  CREATE TABLE "pagina_quadros_prices_locales" (
  	"item" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pagina_quadros_differentials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "pagina_quadros_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "pagina_quadros" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"title" varchar NOT NULL,
  	"lede" varchar,
  	"cta_label" varchar,
  	"formats_title" varchar,
  	"formats_original" varchar,
  	"formats_print" varchar,
  	"content" varchar,
  	"commission_title" varchar,
  	"commission_text" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "pagina_quadros_locales" (
  	"prices_note" varchar,
  	"paper" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "pagina_quadros_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"obras_id" integer,
  	"produtos_id" integer
  );
  
  ALTER TABLE "obras" ADD COLUMN "is_set" boolean;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "vitrines_id" integer;
  ALTER TABLE "obras_rooms" ADD CONSTRAINT "obras_rooms_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."obras"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "vitrines_faq" ADD CONSTRAINT "vitrines_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."vitrines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "vitrines" ADD CONSTRAINT "vitrines_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "vitrines_rels" ADD CONSTRAINT "vitrines_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."vitrines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "vitrines_rels" ADD CONSTRAINT "vitrines_rels_vitrines_fk" FOREIGN KEY ("vitrines_id") REFERENCES "public"."vitrines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "vitrines_rels" ADD CONSTRAINT "vitrines_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_quadros_prices" ADD CONSTRAINT "pagina_quadros_prices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_quadros"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_quadros_prices_locales" ADD CONSTRAINT "pagina_quadros_prices_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_quadros_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_quadros_differentials" ADD CONSTRAINT "pagina_quadros_differentials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_quadros"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_quadros_faq" ADD CONSTRAINT "pagina_quadros_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_quadros"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_quadros_locales" ADD CONSTRAINT "pagina_quadros_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_quadros"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_quadros_rels" ADD CONSTRAINT "pagina_quadros_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pagina_quadros"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_quadros_rels" ADD CONSTRAINT "pagina_quadros_rels_obras_fk" FOREIGN KEY ("obras_id") REFERENCES "public"."obras"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_quadros_rels" ADD CONSTRAINT "pagina_quadros_rels_produtos_fk" FOREIGN KEY ("produtos_id") REFERENCES "public"."produtos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "obras_rooms_order_idx" ON "obras_rooms" USING btree ("order");
  CREATE INDEX "obras_rooms_parent_idx" ON "obras_rooms" USING btree ("parent_id");
  CREATE INDEX "vitrines_faq_order_idx" ON "vitrines_faq" USING btree ("_order");
  CREATE INDEX "vitrines_faq_parent_id_idx" ON "vitrines_faq" USING btree ("_parent_id");
  CREATE INDEX "vitrines_cover_idx" ON "vitrines" USING btree ("cover_id");
  CREATE UNIQUE INDEX "vitrines_slug_idx" ON "vitrines" USING btree ("slug");
  CREATE INDEX "vitrines_updated_at_idx" ON "vitrines" USING btree ("updated_at");
  CREATE INDEX "vitrines_created_at_idx" ON "vitrines" USING btree ("created_at");
  CREATE INDEX "vitrines_rels_order_idx" ON "vitrines_rels" USING btree ("order");
  CREATE INDEX "vitrines_rels_parent_idx" ON "vitrines_rels" USING btree ("parent_id");
  CREATE INDEX "vitrines_rels_path_idx" ON "vitrines_rels" USING btree ("path");
  CREATE INDEX "vitrines_rels_vitrines_id_idx" ON "vitrines_rels" USING btree ("vitrines_id");
  CREATE INDEX "vitrines_rels_posts_id_idx" ON "vitrines_rels" USING btree ("posts_id");
  CREATE INDEX "pagina_quadros_prices_order_idx" ON "pagina_quadros_prices" USING btree ("_order");
  CREATE INDEX "pagina_quadros_prices_parent_id_idx" ON "pagina_quadros_prices" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pagina_quadros_prices_locales_locale_parent_id_unique" ON "pagina_quadros_prices_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pagina_quadros_prices_locales_parent_id_idx" ON "pagina_quadros_prices_locales" USING btree ("_parent_id");
  CREATE INDEX "pagina_quadros_differentials_order_idx" ON "pagina_quadros_differentials" USING btree ("_order");
  CREATE INDEX "pagina_quadros_differentials_parent_id_idx" ON "pagina_quadros_differentials" USING btree ("_parent_id");
  CREATE INDEX "pagina_quadros_faq_order_idx" ON "pagina_quadros_faq" USING btree ("_order");
  CREATE INDEX "pagina_quadros_faq_parent_id_idx" ON "pagina_quadros_faq" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pagina_quadros_locales_locale_parent_id_unique" ON "pagina_quadros_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pagina_quadros_locales_parent_id_idx" ON "pagina_quadros_locales" USING btree ("_parent_id");
  CREATE INDEX "pagina_quadros_rels_order_idx" ON "pagina_quadros_rels" USING btree ("order");
  CREATE INDEX "pagina_quadros_rels_parent_idx" ON "pagina_quadros_rels" USING btree ("parent_id");
  CREATE INDEX "pagina_quadros_rels_path_idx" ON "pagina_quadros_rels" USING btree ("path");
  CREATE INDEX "pagina_quadros_rels_obras_id_idx" ON "pagina_quadros_rels" USING btree ("obras_id");
  CREATE INDEX "pagina_quadros_rels_produtos_id_idx" ON "pagina_quadros_rels" USING btree ("produtos_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_vitrines_fk" FOREIGN KEY ("vitrines_id") REFERENCES "public"."vitrines"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_vitrines_id_idx" ON "payload_locked_documents_rels" USING btree ("vitrines_id");`)

  // Tabelas novas já nascem protegidas: a chave pública do Supabase não lê nem altera.
  // O site e o painel usam o papel "postgres", que ignora o RLS.
  await db.execute(sql`
  ALTER TABLE "obras_rooms" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "vitrines_faq" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "vitrines" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "vitrines_rels" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_prices" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_prices_locales" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_differentials" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_faq" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_locales" ENABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_rels" ENABLE ROW LEVEL SECURITY;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "obras_rooms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "vitrines_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "vitrines" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "vitrines_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_prices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_prices_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_differentials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pagina_quadros_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "obras_rooms" CASCADE;
  DROP TABLE "vitrines_faq" CASCADE;
  DROP TABLE "vitrines" CASCADE;
  DROP TABLE "vitrines_rels" CASCADE;
  DROP TABLE "pagina_quadros_prices" CASCADE;
  DROP TABLE "pagina_quadros_prices_locales" CASCADE;
  DROP TABLE "pagina_quadros_differentials" CASCADE;
  DROP TABLE "pagina_quadros_faq" CASCADE;
  DROP TABLE "pagina_quadros" CASCADE;
  DROP TABLE "pagina_quadros_locales" CASCADE;
  DROP TABLE "pagina_quadros_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_vitrines_fk";
  
  ALTER TABLE "obras_categories" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_obras_categories";
  CREATE TYPE "public"."enum_obras_categories" AS ENUM('aquarela', 'giz-pastel', 'paisagens', 'natureza', 'abstrata', 'colecoes', 'releituras');
  ALTER TABLE "obras_categories" ALTER COLUMN "value" SET DATA TYPE "public"."enum_obras_categories" USING "value"::"public"."enum_obras_categories";
  DROP INDEX "payload_locked_documents_rels_vitrines_id_idx";
  ALTER TABLE "obras" DROP COLUMN "is_set";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "vitrines_id";
  DROP TYPE "public"."enum_obras_rooms";
  DROP TYPE "public"."enum_vitrines_group";
  DROP TYPE "public"."enum_vitrines_rule_type";
  DROP TYPE "public"."enum_vitrines_rule_category";
  DROP TYPE "public"."enum_vitrines_rule_room";
  DROP TYPE "public"."enum_pagina_quadros_prices_kind";
  DROP TYPE "public"."enum_pagina_quadros_prices_size";`)
}
