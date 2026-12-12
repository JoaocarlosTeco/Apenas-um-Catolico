// Gera a Bíblia do site a partir do acervo do projeto Bíblia Traduzida
// (https://github.com/gmoraiz/bibliatraduzida), que transcreve a tradução do
// Pe. Antônio Pereira de Figueiredo, em domínio público.
//
// Uso: node scripts/gerar-biblia.js caminho/do/clone/bibliatraduzida
//
// Lê a edição de 1950 (edicoes/figueiredo), tira as notas de rodapé, atualiza a grafia
// para a de hoje (êle → ele, sôbre → sobre, iniqüidade → iniquidade) e grava:
//   public/biblia/<livro>.json   um arquivo por livro, baixado só quando alguém abre o livro
//   src/data/bibliaTexto.json    quais livros e capítulos já estão transcritos e a versão do texto
// Rode de novo quando o Bíblia Traduzida publicar livros novos.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAIZ = path.join(__dirname, '..');
const SAIDA_LIVROS = path.join(RAIZ, 'public', 'biblia');
const SAIDA_INDICE = path.join(RAIZ, 'src', 'data', 'bibliaTexto.json');

/* ---------- Grafia ---------- */

// Terminações que ainda pedem acento hoje
const OXITONA_ACENTUADA = /(e|es|o|os|em|ens)$/;
const PAROXITONA_ACENTUADA =
  /(l|n|r|x|ps|i|is|us|um|uns|ão|ãos|ã|ãs|ei|eis|om|ons|on)$/;
// ditongo crescente no fim (ciência, demônio, Babilônia) conta como proparoxítona
const DITONGO_FINAL = /([iu][aeo]|e[ao])s?$/;
const MANTER = new Set(['pôde', 'pôr']);

function vogaisDepois(resto) {
  // "qu" e "gu" antes de vogal não formam sílaba
  const limpo = resto.replace(/([qg])u(?=[aeiouáéíóúâêôãõ])/gi, '$1');
  return (limpo.match(/[aeiouáéíóúâêôãõ]+/gi) || []).length;
}

function tirarCircunflexo(letra) {
  return { ê: 'e', ô: 'o', Ê: 'E', Ô: 'O' }[letra] || letra;
}

const SEM_ACENTO = {
  á: 'a',
  é: 'e',
  í: 'i',
  ó: 'o',
  ú: 'u',
  â: 'a',
  ê: 'e',
  ô: 'o',
  à: 'a',
  è: 'e',
  ì: 'i',
  ò: 'o',
  ù: 'u',
  Á: 'A',
  É: 'E',
  Í: 'I',
  Ó: 'O',
  Ú: 'U',
  Â: 'A',
  Ê: 'E',
  Ô: 'O',
  À: 'A',
  È: 'E',
  Ì: 'I',
  Ò: 'O',
  Ù: 'U',
};
// a crase continua: à, às, àquele, àquilo
const CRASE = /^à(s|quel[ae]s?|quilo)?$/i;

// Decide palavra por palavra se o acento de 1943 continua na grafia de hoje
function atualizarPalavra(palavra) {
  let p = palavra.replace(/ü/g, 'u').replace(/Ü/g, 'U');
  // o acento grave de 1943 (sòmente, fàcilmente) só ficou na crase
  if (!CRASE.test(p))
    p = p.replace(/[àèìòùÀÈÌÒÙ]/g, letra => SEM_ACENTO[letra]);

  const minuscula = p.toLowerCase();
  if (MANTER.has(minuscula)) return p;

  // advérbios em -mente perdem o acento da palavra de origem (últimamente → ultimamente)
  if (/mente$/.test(minuscula) && minuscula.length > 6) {
    return p.replace(/[áéíóúâêôÁÉÍÓÚÂÊÔ]/g, letra => SEM_ACENTO[letra]);
  }

  const indice = p.search(/[êôÊÔ]/);
  if (indice === -1) return p;

  const resto = minuscula.slice(indice + 1);
  const silabasDepois = vogaisDepois(resto);
  // as terminações se comparam sem o próprio acento (três termina em -es)
  const base = minuscula.replace(/[êô]/g, tirarCircunflexo);
  let manter;
  if (silabasDepois === 0) {
    manter = OXITONA_ACENTUADA.test(base);
  } else if (silabasDepois === 1) {
    manter = PAROXITONA_ACENTUADA.test(base) || DITONGO_FINAL.test(base);
  } else {
    manter = true;
  }
  if (manter) return p;
  return p.slice(0, indice) + tirarCircunflexo(p[indice]) + p.slice(indice + 1);
}

function atualizarGrafia(texto) {
  return (
    texto
      // o OCR trocou o acento agudo por apóstrofo: E’ = É, ate’ = até
      .replace(/\bE[’'](?=s?\s)/g, 'É')
      .replace(/\bO[’'](?=\s)/g, 'Ó')
      .replace(/\bate[’'](?=\s)/g, 'até')
      .replace(/ e[’'] /g, ' e ')
      .replace(/[A-Za-zÀ-ÿ]+/g, atualizarPalavra)
  );
}

/* ---------- Limpeza do HTML ---------- */

const ENTIDADES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
};

function limpar(html) {
  return html
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/g, '')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z#0-9]+;/g, e => ENTIDADES[e] ?? e)
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

/* ---------- Sumários em caixa alta ---------- */

// Muitos sumários vieram do OCR em CAIXA ALTA. Para devolver as maiúsculas dos nomes
// próprios, conta como cada palavra aparece no meio das frases dos versículos.
function nomesProprios(textos) {
  const contagem = new Map();
  for (const texto of textos) {
    const palavras = texto.match(/[A-Za-zÀ-ÿ]+|[.!?:\n]/g) || [];
    for (let i = 1; i < palavras.length; i++) {
      const palavra = palavras[i];
      if (/^[.!?:\n]$/.test(palavra) || /^[.!?:\n]$/.test(palavras[i - 1]))
        continue;
      const chave = palavra.toLowerCase();
      const item = contagem.get(chave) || {
        maiuscula: 0,
        total: 0,
        forma: palavra,
      };
      item.total += 1;
      if (/^[A-ZÀ-Ý]/.test(palavra)) {
        item.maiuscula += 1;
        item.forma = palavra;
      }
      contagem.set(chave, item);
    }
  }
  const nomes = new Map();
  for (const [chave, item] of contagem) {
    if (item.maiuscula >= 2 && item.maiuscula / item.total > 0.6)
      nomes.set(chave, item.forma);
  }
  return nomes;
}

function tirarCaixaAlta(texto, nomes) {
  const letras = texto.replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (!letras || letras !== letras.toUpperCase()) return texto;
  const minusculo = texto
    .toLowerCase()
    .replace(/[a-zà-ÿ]+/g, p => nomes.get(p) || p)
    // no texto de 1950 "espírito" vem minúsculo quando não é o Espírito Santo
    .replace(/\bespírito santo\b/gi, 'Espírito Santo');
  // primeira letra do texto e de cada frase em maiúscula
  return minusculo.replace(
    /(^|[.!?]\s+)([a-zà-ÿ])/g,
    (_, antes, letra) => antes + letra.toUpperCase()
  );
}

/* ---------- Geração ---------- */

function lerEdicao(PASTA_EDICAO) {
  const livros = [];
  for (const livro of fs.readdirSync(PASTA_EDICAO).sort()) {
    const pasta = path.join(PASTA_EDICAO, livro);
    if (!fs.statSync(pasta).isDirectory()) continue;

    const numeros = fs
      .readdirSync(pasta)
      .map(arquivo => /^(\d+)\.json$/.exec(arquivo))
      .filter(Boolean)
      .map(([, n]) => Number(n))
      .sort((a, b) => a - b);
    if (!numeros.length) continue;

    const capitulos = {};
    for (const n of numeros) {
      const bruto = JSON.parse(
        fs.readFileSync(path.join(pasta, `${n}.json`), 'utf8')
      );
      // sem número são notas do editor de 1950 (sobre São José, o Santo Sudário...), não texto bíblico
      const versiculos = (bruto.versiculos || [])
        .filter(v => Number.isInteger(v.n))
        .map(v => [v.n, atualizarGrafia(limpar(v.texto || ''))])
        .filter(([, texto]) => texto);
      if (!versiculos.length) continue;
      capitulos[n] = {
        s: atualizarGrafia(limpar(bruto.sumario || '')),
        v: versiculos,
      };
    }
    if (Object.keys(capitulos).length) livros.push({ livro, capitulos });
  }
  return livros;
}

function gerar(origem) {
  const livros = lerEdicao(path.join(origem, 'edicoes', 'figueiredo'));
  fs.mkdirSync(SAIDA_LIVROS, { recursive: true });

  const nomes = nomesProprios(
    livros.flatMap(({ capitulos }) =>
      Object.values(capitulos).flatMap(c => c.v.map(([, t]) => t))
    )
  );

  const indice = {
    versao: '',
    fonte: 'Bíblia Traduzida (edição de 1950)',
    bytes: 0, // peso de todos os livros, para avisar quem for guardar a Bíblia no aparelho
    livros: {},
  };
  const hash = crypto.createHash('sha1');
  let totalVersiculos = 0;

  for (const { livro, capitulos } of livros) {
    for (const capitulo of Object.values(capitulos)) {
      capitulo.s = tirarCaixaAlta(capitulo.s, nomes);
      totalVersiculos += capitulo.v.length;
    }
    const disponiveis = Object.keys(capitulos).map(Number);
    const conteudo = JSON.stringify({ livro, capitulos });
    fs.writeFileSync(path.join(SAIDA_LIVROS, `${livro}.json`), conteudo);
    hash.update(conteudo);
    indice.bytes += Buffer.byteLength(conteudo);
    indice.livros[livro] = disponiveis;
  }

  indice.versao = hash.digest('hex').slice(0, 8);
  fs.writeFileSync(SAIDA_INDICE, `${JSON.stringify(indice, null, 2)}\n`);

  console.log(
    `Bíblia gerada: ${Object.keys(indice.livros).length} livros, ${totalVersiculos} versículos, versão ${indice.versao}`
  );
}

if (require.main === module) {
  const origem = process.argv[2];
  if (!origem || !fs.existsSync(path.join(origem, 'edicoes', 'figueiredo'))) {
    console.error(
      'Informe a pasta do clone do bibliatraduzida (precisa ter edicoes/figueiredo).'
    );
    process.exit(1);
  }
  gerar(origem);
}

module.exports = { atualizarGrafia, atualizarPalavra, limpar };
