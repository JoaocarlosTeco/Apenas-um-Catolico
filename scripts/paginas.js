// O título e a descrição que cada página leva no HTML do build.
//
// Dentro do site quem escreve o título é o react-helmet, mas ele só roda no navegador.
// WhatsApp, Facebook e outros leem o HTML puro para montar a prévia de um link, e por isso
// cada rota precisa sair do build já com o seu. Quem grava é scripts/rotas-estaticas.js.
//
// Os textos repetem os que as páginas usam. Mudou a descrição numa página? Mude aqui também.
//
// "variavel" marca as páginas cujo conteúdo depende do endereço (?data=, ?livro=, ?oracao=):
// elas saem sem og:url, para o link compartilhado continuar sendo o do dia ou do capítulo.

const fs = require('fs');
const path = require('path');

const SITE = 'Apenas um Católico';

const PAGINAS = {
  '': {
    titulo: SITE,
    descricao:
      'A liturgia de hoje, a Bíblia, a vida dos santos e orações para rezar todos os dias.',
  },
  'liturgia-diaria': {
    titulo: `Liturgia Diária - ${SITE}`,
    descricao: 'Leituras, salmo, evangelho e orações da Missa de cada dia.',
    variavel: true,
  },
  biblia: {
    titulo: `Bíblia - ${SITE}`,
    descricao:
      'A Bíblia católica na tradução do Pe. Antônio Pereira de Figueiredo, com busca, marcações e planos de leitura.',
    variavel: true,
  },
  terco: {
    titulo: `Terço - ${SITE}`,
    descricao:
      'Reze o Santo Terço e o Terço da Divina Misericórdia passo a passo: a oração de cada conta na tela, os mistérios do dia e a passagem bíblica de cada um.',
    variavel: true,
  },
  laudes: {
    titulo: `Laudes - ${SITE}`,
    descricao: 'Reze as Laudes, a oração da manhã da Liturgia das Horas.',
  },
  oracao: {
    titulo: `Orações - ${SITE}`,
    descricao:
      'Pai-Nosso, Ave-Maria, Credo, Salve-Rainha, Angelus e outras orações católicas tradicionais, organizadas por momento do dia e com a origem de cada uma.',
    variavel: true,
  },
  calendario: {
    titulo: `Calendário Litúrgico - ${SITE}`,
    descricao:
      'Calendário litúrgico do Brasil mês a mês: a cor de cada dia, solenidades, festas, memórias dos santos e novenas, com as datas móveis já calculadas.',
    variavel: true,
  },
  santos: {
    titulo: `Santos - ${SITE}`,
    descricao:
      'São Francisco, Santa Teresinha, Padre Pio e Nossa Senhora: a vida, os escritos, a novena e a oração de cada um, numa página desenhada para ele.',
  },
  blog: {
    titulo: `Blog - ${SITE}`,
    descricao:
      'Reflexões escritas sem pressa por quem faz o Apenas um Católico. A primeira: o que o celular faz com a nossa capacidade de estar inteiro em alguma coisa.',
  },
  'blog/celular': {
    titulo: 'Seu celular está destruindo sua vida - Blog Católico',
    descricao:
      'Uma reflexão sincera sobre como o uso do celular está afetando nossa capacidade de viver o momento presente e crescer espiritualmente.',
    tipo: 'article',
  },
  sobre: {
    titulo: `Sobre - ${SITE}`,
    descricao:
      'A história do Apenas um Católico: um projeto pessoal que nasceu como ideia em 2024, foi ao ar em 2025 e foi refeito em 2026. O que já existe e o que ainda vem.',
  },
  privacidade: {
    titulo: `Privacidade - ${SITE}`,
    descricao:
      'O Apenas um Católico não pede cadastro, não usa cookies e não acompanha o que você faz. Veja o que fica guardado no seu aparelho e quais serviços de fora o site usa.',
  },
  termos: {
    titulo: `Termos de uso - ${SITE}`,
    descricao:
      'As regras de uso do Apenas um Católico: o que é o site, de onde vem cada conteúdo, o que pode ser compartilhado e o que ele não promete.',
  },
};

// As páginas dos santos saem do cadastro em src/data/santos.js (slug, nome e resumo)
function paginasDosSantos() {
  const dados = fs.readFileSync(
    path.join(__dirname, '..', 'src', 'data', 'santos.js'),
    'utf8'
  );
  const slugs = [...dados.matchAll(/slug:\s*'([^']+)'/g)].map(
    ([, slug]) => slug
  );
  const santos = {};
  for (const [, slug, nome, resumo] of dados.matchAll(
    /slug:\s*'([^']+)',\s*nome:\s*'([^']+)',\s*resumo:\s*'([^']+)'/g
  )) {
    santos[`santos/${slug}`] = {
      titulo: `${nome} - ${SITE}`,
      descricao: `${resumo} História, escritos, lugares, novena e oração.`,
    };
  }
  const semTexto = slugs.filter(slug => !santos[`santos/${slug}`]);
  if (semTexto.length) {
    throw new Error(
      `Não achei nome e resumo de: ${semTexto.join(', ')}. Em src/data/santos.js eles vêm logo depois do slug.`
    );
  }
  return santos;
}

/** Todas as rotas que ganham página própria no build: { 'santos/padre-pio': { titulo, descricao } } */
function todasAsPaginas() {
  return { ...PAGINAS, ...paginasDosSantos() };
}

module.exports = { SITE, todasAsPaginas };
