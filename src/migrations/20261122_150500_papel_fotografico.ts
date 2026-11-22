/**
 * Os prints são impressos em papel fotográfico (informação da Mariane, 21/11/2026): troca "papel artístico
 * 300 g/m²" / "300 gsm fine art paper" por "papel fotográfico" / "photo paper" na ficha e no resumo de todos
 * os prints e nos textos da página Produtos (incluindo a nota de print nas páginas das obras).
 * A gramatura sai até ser confirmada.
 */
import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE produtos_specs_locales
    SET value = CASE value WHEN 'Papel artístico 300 g/m²' THEN 'Papel fotográfico' ELSE 'Photo paper' END
    WHERE value IN ('Papel artístico 300 g/m²', '300 gsm fine art paper');

    UPDATE produtos_locales
    SET summary = replace(replace(summary, 'papel artístico 300 g/m²', 'papel fotográfico'), '300 gsm fine art paper', 'photo paper')
    WHERE summary LIKE '%papel artístico 300 g/m²%' OR summary LIKE '%300 gsm fine art paper%';

    UPDATE pagina_produtos_locales
    SET prints_lede = replace(replace(prints_lede, 'papel artístico 300 g/m²', 'papel fotográfico'), '300 gsm fine art paper', 'photo paper'),
        print_note = replace(replace(print_note, 'papel artístico 300 g/m²', 'papel fotográfico'), '300 gsm fine art paper', 'photo paper');
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE produtos_specs_locales
    SET value = CASE value WHEN 'Papel fotográfico' THEN 'Papel artístico 300 g/m²' ELSE '300 gsm fine art paper' END
    WHERE value IN ('Papel fotográfico', 'Photo paper');

    UPDATE produtos_locales
    SET summary = replace(replace(summary, 'papel fotográfico', 'papel artístico 300 g/m²'), 'photo paper', '300 gsm fine art paper');

    UPDATE pagina_produtos_locales
    SET prints_lede = replace(replace(prints_lede, 'papel fotográfico', 'papel artístico 300 g/m²'), 'photo paper', '300 gsm fine art paper'),
        print_note = replace(replace(print_note, 'papel fotográfico', 'papel artístico 300 g/m²'), 'photo paper', '300 gsm fine art paper');
  `)
}
