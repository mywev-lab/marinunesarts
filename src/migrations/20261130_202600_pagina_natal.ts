import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pagina_natal_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"product_id" integer
  );
  
  CREATE TABLE "pagina_natal_hero_slides_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pagina_natal_prices" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pagina_natal_prices_locales" (
  	"item" varchar NOT NULL,
  	"plain" varchar,
  	"acetate" varchar,
  	"glass" varchar,
  	"plain_before" varchar,
  	"acetate_before" varchar,
  	"glass_before" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pagina_natal_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pagina_natal_steps_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pagina_natal" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "pagina_natal_locales" (
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"title" varchar NOT NULL,
  	"promo" varchar,
  	"lede" varchar,
  	"deadline" varchar,
  	"prices_title" varchar,
  	"prices_note" varchar,
  	"print_from" varchar,
  	"collection_from" varchar,
  	"collections_title" varchar,
  	"prints_title" varchar,
  	"steps_title" varchar,
  	"whatsapp_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pagina_natal_hero_slides" ADD CONSTRAINT "pagina_natal_hero_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pagina_natal_hero_slides" ADD CONSTRAINT "pagina_natal_hero_slides_product_id_produtos_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."produtos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pagina_natal_hero_slides" ADD CONSTRAINT "pagina_natal_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_natal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_natal_hero_slides_locales" ADD CONSTRAINT "pagina_natal_hero_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_natal_hero_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_natal_prices" ADD CONSTRAINT "pagina_natal_prices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_natal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_natal_prices_locales" ADD CONSTRAINT "pagina_natal_prices_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_natal_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_natal_steps" ADD CONSTRAINT "pagina_natal_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_natal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_natal_steps_locales" ADD CONSTRAINT "pagina_natal_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_natal_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pagina_natal_locales" ADD CONSTRAINT "pagina_natal_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pagina_natal"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pagina_natal_hero_slides_order_idx" ON "pagina_natal_hero_slides" USING btree ("_order");
  CREATE INDEX "pagina_natal_hero_slides_parent_id_idx" ON "pagina_natal_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "pagina_natal_hero_slides_image_idx" ON "pagina_natal_hero_slides" USING btree ("image_id");
  CREATE INDEX "pagina_natal_hero_slides_product_idx" ON "pagina_natal_hero_slides" USING btree ("product_id");
  CREATE UNIQUE INDEX "pagina_natal_hero_slides_locales_locale_parent_id_unique" ON "pagina_natal_hero_slides_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pagina_natal_hero_slides_locales_parent_id_idx" ON "pagina_natal_hero_slides_locales" USING btree ("_parent_id");
  CREATE INDEX "pagina_natal_prices_order_idx" ON "pagina_natal_prices" USING btree ("_order");
  CREATE INDEX "pagina_natal_prices_parent_id_idx" ON "pagina_natal_prices" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pagina_natal_prices_locales_locale_parent_id_unique" ON "pagina_natal_prices_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pagina_natal_prices_locales_parent_id_idx" ON "pagina_natal_prices_locales" USING btree ("_parent_id");
  CREATE INDEX "pagina_natal_steps_order_idx" ON "pagina_natal_steps" USING btree ("_order");
  CREATE INDEX "pagina_natal_steps_parent_id_idx" ON "pagina_natal_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pagina_natal_steps_locales_locale_parent_id_unique" ON "pagina_natal_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pagina_natal_steps_locales_parent_id_idx" ON "pagina_natal_steps_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pagina_natal_locales_locale_parent_id_unique" ON "pagina_natal_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pagina_natal_locales_parent_id_idx" ON "pagina_natal_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pagina_natal_hero_slides" CASCADE;
  DROP TABLE "pagina_natal_hero_slides_locales" CASCADE;
  DROP TABLE "pagina_natal_prices" CASCADE;
  DROP TABLE "pagina_natal_prices_locales" CASCADE;
  DROP TABLE "pagina_natal_steps" CASCADE;
  DROP TABLE "pagina_natal_steps_locales" CASCADE;
  DROP TABLE "pagina_natal" CASCADE;
  DROP TABLE "pagina_natal_locales" CASCADE;`)
}
