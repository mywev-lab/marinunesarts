import * as migration_20261028_204502_initial from './20261028_204502_initial';
import * as migration_20261028_214849_storage_fields from './20261028_214849_storage_fields';
import * as migration_20261108_210522_produtos_prints from './20261108_210522_produtos_prints';
import * as migration_20261108_220000_efugio_atelier from './20261108_220000_efugio_atelier';
import * as migration_20261109_150000_dominio_efugio from './20261109_150000_dominio_efugio';
import * as migration_20261110_200000_dominio_sem_www from './20261110_200000_dominio_sem_www';
import * as migration_20261110_204856_aviso_cookies from './20261110_204856_aviso_cookies';
import * as migration_20261112_152441_idiomas_pt_en from './20261112_152441_idiomas_pt_en';
import * as migration_20261112_160000_conteudo_en from './20261112_160000_conteudo_en';
import * as migration_20261112_190000_prints_de_todas_as_obras from './20261112_190000_prints_de_todas_as_obras';
import * as migration_20261114_120000_sobre_novo_texto from './20261114_120000_sobre_novo_texto';
import * as migration_20261114_130000_inicio_resumo_sobre from './20261114_130000_inicio_resumo_sobre';
import * as migration_20261114_194348_filtro_releituras from './20261114_194348_filtro_releituras';
import * as migration_20261114_200000_releituras from './20261114_200000_releituras';
import * as migration_20261114_210000_roda_gigante from './20261114_210000_roda_gigante';
import * as migration_20261115_120000_inicio_colecoes from './20261115_120000_inicio_colecoes';
import * as migration_20261116_201655_mockup_produtos from './20261116_201655_mockup_produtos';
import * as migration_20261116_210000_mockups_colecoes from './20261116_210000_mockups_colecoes';
import * as migration_20261116_220000_prints_moldura from './20261116_220000_prints_moldura';
import * as migration_20261116_230000_whatsapp from './20261116_230000_whatsapp';
import * as migration_20261116_230500_whatsapp_link from './20261116_230500_whatsapp_link';
import * as migration_20261119_160000_moldura_sem_preta from './20261119_160000_moldura_sem_preta';
import * as migration_20261120_120000_releituras_imagens from './20261120_120000_releituras_imagens';
import * as migration_20261122_150000_manga_ao_por_do_sol from './20261122_150000_manga_ao_por_do_sol';
import * as migration_20261122_150500_papel_fotografico from './20261122_150500_papel_fotografico';
import * as migration_20261126_215000_obras_status_so_print from './20261126_215000_obras_status_so_print';
import * as migration_20261126_220000_abstratas_tarde_no_chale from './20261126_220000_abstratas_tarde_no_chale';
import * as migration_20261127_160000_colecao_cozinha from './20261127_160000_colecao_cozinha';
import * as migration_20261127_180000_luz_sobre_o_lago from './20261127_180000_luz_sobre_o_lago';
import * as migration_20261127_220000_montanha_em_brasa_aquarela from './20261127_220000_montanha_em_brasa_aquarela';
import * as migration_20261128_160000_arvore_so_frutas_vermelhas from './20261128_160000_arvore_so_frutas_vermelhas';
import * as migration_20261130_160000_biblioteca_magica from './20261130_160000_biblioteca_magica';
import * as migration_20261130_202600_pagina_natal from './20261130_202600_pagina_natal';
import * as migration_20261130_210000_pagina_natal_conteudo from './20261130_210000_pagina_natal_conteudo';
import * as migration_20261204_160000_biblioteca_magica_a3 from './20261204_160000_biblioteca_magica_a3';
import * as migration_20261208_150000_obras_status_acervo from './20261208_150000_obras_status_acervo';
import * as migration_20261208_151000_gatinhos_cachoeiras_abaporu from './20261208_151000_gatinhos_cachoeiras_abaporu';
import * as migration_20261208_160000_cachoeiras_nova_foto from './20261208_160000_cachoeiras_nova_foto';
import * as migration_20261209_154302_hub_spoke_quadros from './20261209_154302_hub_spoke_quadros';
import * as migration_20261209_160000_hub_spoke_conteudo from './20261209_160000_hub_spoke_conteudo';
import * as migration_20261209_200000_remover_montanha_gatinho from './20261209_200000_remover_montanha_gatinho';

export const migrations = [
  {
    up: migration_20261028_204502_initial.up,
    down: migration_20261028_204502_initial.down,
    name: '20261028_204502_initial',
  },
  {
    up: migration_20261028_214849_storage_fields.up,
    down: migration_20261028_214849_storage_fields.down,
    name: '20261028_214849_storage_fields',
  },
  {
    up: migration_20261108_210522_produtos_prints.up,
    down: migration_20261108_210522_produtos_prints.down,
    name: '20261108_210522_produtos_prints',
  },
  {
    up: migration_20261108_220000_efugio_atelier.up,
    down: migration_20261108_220000_efugio_atelier.down,
    name: '20261108_220000_efugio_atelier',
  },
  {
    up: migration_20261109_150000_dominio_efugio.up,
    down: migration_20261109_150000_dominio_efugio.down,
    name: '20261109_150000_dominio_efugio',
  },
  {
    up: migration_20261110_200000_dominio_sem_www.up,
    down: migration_20261110_200000_dominio_sem_www.down,
    name: '20261110_200000_dominio_sem_www',
  },
  {
    up: migration_20261110_204856_aviso_cookies.up,
    down: migration_20261110_204856_aviso_cookies.down,
    name: '20261110_204856_aviso_cookies',
  },
  {
    up: migration_20261112_152441_idiomas_pt_en.up,
    down: migration_20261112_152441_idiomas_pt_en.down,
    name: '20261112_152441_idiomas_pt_en',
  },
  {
    up: migration_20261112_160000_conteudo_en.up,
    down: migration_20261112_160000_conteudo_en.down,
    name: '20261112_160000_conteudo_en',
  },
  {
    up: migration_20261112_190000_prints_de_todas_as_obras.up,
    down: migration_20261112_190000_prints_de_todas_as_obras.down,
    name: '20261112_190000_prints_de_todas_as_obras',
  },
  {
    up: migration_20261114_120000_sobre_novo_texto.up,
    down: migration_20261114_120000_sobre_novo_texto.down,
    name: '20261114_120000_sobre_novo_texto',
  },
  {
    up: migration_20261114_130000_inicio_resumo_sobre.up,
    down: migration_20261114_130000_inicio_resumo_sobre.down,
    name: '20261114_130000_inicio_resumo_sobre',
  },
  {
    up: migration_20261114_194348_filtro_releituras.up,
    down: migration_20261114_194348_filtro_releituras.down,
    name: '20261114_194348_filtro_releituras',
  },
  {
    up: migration_20261114_200000_releituras.up,
    down: migration_20261114_200000_releituras.down,
    name: '20261114_200000_releituras',
  },
  {
    up: migration_20261114_210000_roda_gigante.up,
    down: migration_20261114_210000_roda_gigante.down,
    name: '20261114_210000_roda_gigante',
  },
  {
    up: migration_20261115_120000_inicio_colecoes.up,
    down: migration_20261115_120000_inicio_colecoes.down,
    name: '20261115_120000_inicio_colecoes',
  },
  {
    up: migration_20261116_201655_mockup_produtos.up,
    down: migration_20261116_201655_mockup_produtos.down,
    name: '20261116_201655_mockup_produtos',
  },
  {
    up: migration_20261116_210000_mockups_colecoes.up,
    down: migration_20261116_210000_mockups_colecoes.down,
    name: '20261116_210000_mockups_colecoes',
  },
  {
    up: migration_20261116_220000_prints_moldura.up,
    down: migration_20261116_220000_prints_moldura.down,
    name: '20261116_220000_prints_moldura',
  },
  {
    up: migration_20261116_230000_whatsapp.up,
    down: migration_20261116_230000_whatsapp.down,
    name: '20261116_230000_whatsapp',
  },
  {
    up: migration_20261116_230500_whatsapp_link.up,
    down: migration_20261116_230500_whatsapp_link.down,
    name: '20261116_230500_whatsapp_link',
  },
  {
    up: migration_20261119_160000_moldura_sem_preta.up,
    down: migration_20261119_160000_moldura_sem_preta.down,
    name: '20261119_160000_moldura_sem_preta',
  },
  {
    up: migration_20261120_120000_releituras_imagens.up,
    down: migration_20261120_120000_releituras_imagens.down,
    name: '20261120_120000_releituras_imagens',
  },
  {
    up: migration_20261122_150000_manga_ao_por_do_sol.up,
    down: migration_20261122_150000_manga_ao_por_do_sol.down,
    name: '20261122_150000_manga_ao_por_do_sol',
  },
  {
    up: migration_20261122_150500_papel_fotografico.up,
    down: migration_20261122_150500_papel_fotografico.down,
    name: '20261122_150500_papel_fotografico',
  },
  {
    up: migration_20261126_215000_obras_status_so_print.up,
    down: migration_20261126_215000_obras_status_so_print.down,
    name: '20261126_215000_obras_status_so_print',
  },
  {
    up: migration_20261126_220000_abstratas_tarde_no_chale.up,
    down: migration_20261126_220000_abstratas_tarde_no_chale.down,
    name: '20261126_220000_abstratas_tarde_no_chale',
  },
  {
    up: migration_20261127_160000_colecao_cozinha.up,
    down: migration_20261127_160000_colecao_cozinha.down,
    name: '20261127_160000_colecao_cozinha',
  },
  {
    up: migration_20261127_180000_luz_sobre_o_lago.up,
    down: migration_20261127_180000_luz_sobre_o_lago.down,
    name: '20261127_180000_luz_sobre_o_lago',
  },
  {
    up: migration_20261127_220000_montanha_em_brasa_aquarela.up,
    down: migration_20261127_220000_montanha_em_brasa_aquarela.down,
    name: '20261127_220000_montanha_em_brasa_aquarela',
  },
  {
    up: migration_20261128_160000_arvore_so_frutas_vermelhas.up,
    down: migration_20261128_160000_arvore_so_frutas_vermelhas.down,
    name: '20261128_160000_arvore_so_frutas_vermelhas',
  },
  {
    up: migration_20261130_160000_biblioteca_magica.up,
    down: migration_20261130_160000_biblioteca_magica.down,
    name: '20261130_160000_biblioteca_magica',
  },
  {
    up: migration_20261130_202600_pagina_natal.up,
    down: migration_20261130_202600_pagina_natal.down,
    name: '20261130_202600_pagina_natal',
  },
  {
    up: migration_20261130_210000_pagina_natal_conteudo.up,
    down: migration_20261130_210000_pagina_natal_conteudo.down,
    name: '20261130_210000_pagina_natal_conteudo',
  },
  {
    up: migration_20261204_160000_biblioteca_magica_a3.up,
    down: migration_20261204_160000_biblioteca_magica_a3.down,
    name: '20261204_160000_biblioteca_magica_a3',
  },
  {
    up: migration_20261208_150000_obras_status_acervo.up,
    down: migration_20261208_150000_obras_status_acervo.down,
    name: '20261208_150000_obras_status_acervo',
  },
  {
    up: migration_20261208_151000_gatinhos_cachoeiras_abaporu.up,
    down: migration_20261208_151000_gatinhos_cachoeiras_abaporu.down,
    name: '20261208_151000_gatinhos_cachoeiras_abaporu',
  },
  {
    up: migration_20261208_160000_cachoeiras_nova_foto.up,
    down: migration_20261208_160000_cachoeiras_nova_foto.down,
    name: '20261208_160000_cachoeiras_nova_foto',
  },
  {
    up: migration_20261209_154302_hub_spoke_quadros.up,
    down: migration_20261209_154302_hub_spoke_quadros.down,
    name: '20261209_154302_hub_spoke_quadros',
  },
  {
    up: migration_20261209_160000_hub_spoke_conteudo.up,
    down: migration_20261209_160000_hub_spoke_conteudo.down,
    name: '20261209_160000_hub_spoke_conteudo',
  },
  {
    up: migration_20261209_200000_remover_montanha_gatinho.up,
    down: migration_20261209_200000_remover_montanha_gatinho.down,
    name: '20261209_200000_remover_montanha_gatinho',
  },
];
