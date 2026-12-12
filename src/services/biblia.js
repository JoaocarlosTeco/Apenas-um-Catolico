// Bíblia: texto de cada livro (baixado só quando alguém abre), referências como "Jo 3,16",
// numeração dos Salmos, planos de leitura e o que a pessoa guarda no aparelho
// (marcações, progresso dos planos e onde parou de ler).

import textoDisponivel from '../data/bibliaTexto.json';
import { LIVROS, LIVRO_POR_ID } from '../data/biblia';

const VERSAO = textoDisponivel.versao;
const CAPITULOS_PRONTOS = textoDisponivel.livros;

/* ---------- O que já está transcrito ---------- */

export function livroDisponivel(id) {
  return Boolean(CAPITULOS_PRONTOS[id]?.length);
}

export function capituloDisponivel(id, capitulo) {
  return Boolean(CAPITULOS_PRONTOS[id]?.includes(capitulo));
}

export function capitulosDisponiveis(id) {
  return CAPITULOS_PRONTOS[id] || [];
}

export const totalDisponivel = Object.keys(CAPITULOS_PRONTOS).length;

/** Capítulo transcrito anterior (passo -1) ou seguinte (passo 1), passando de um livro a outro. */
export function capituloVizinho(livroId, capitulo, passo) {
  const ordem = LIVROS.map(l => l.id).filter(livroDisponivel);
  let posicaoLivro = ordem.indexOf(livroId);
  if (posicaoLivro === -1) return null;
  let caps = capitulosDisponiveis(livroId);
  let posicaoCap = caps.indexOf(capitulo) + passo;
  while (posicaoCap < 0 || posicaoCap >= caps.length) {
    posicaoLivro += passo;
    if (posicaoLivro < 0 || posicaoLivro >= ordem.length) return null;
    caps = capitulosDisponiveis(ordem[posicaoLivro]);
    posicaoCap = passo > 0 ? 0 : caps.length - 1;
  }
  return { livro: ordem[posicaoLivro], capitulo: caps[posicaoCap] };
}

/** Endereço de uma tela da Bíblia: /biblia?livro=joao&cap=3&v=16-18 */
export function enderecoBiblia({
  livro,
  capitulo,
  versiculos,
  plano,
  dia,
  busca,
  ver,
} = {}) {
  const params = new URLSearchParams();
  if (livro) params.set('livro', livro);
  if (capitulo) params.set('cap', String(capitulo));
  if (versiculos?.length) {
    const [inicio, fim = inicio] = versiculos;
    params.set('v', inicio === fim ? String(inicio) : `${inicio}-${fim}`);
  }
  if (plano) params.set('plano', plano);
  if (dia !== undefined && dia !== null) params.set('dia', String(dia + 1));
  if (busca) params.set('busca', busca);
  if (ver) params.set('ver', ver);
  const query = params.toString();
  return query ? `/biblia?${query}` : '/biblia';
}

/* ---------- Texto ---------- */

const livrosBaixados = new Map();

const enderecoDoLivro = id =>
  `${process.env.PUBLIC_URL}/biblia/${id}.json?v=${VERSAO}`;

/** Baixa o texto de um livro inteiro: { livro, capitulos: { 1: { s, v: [[n, texto]] } } } */
export function buscarLivro(id) {
  if (!livroDisponivel(id))
    return Promise.reject(new Error(`livro sem texto: ${id}`));
  if (!livrosBaixados.has(id)) {
    const pedido = fetch(enderecoDoLivro(id))
      .then(resposta => {
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        return resposta.json();
      })
      .catch(erro => {
        // sem internet: deixa tentar de novo depois
        livrosBaixados.delete(id);
        throw erro;
      });
    livrosBaixados.set(id, pedido);
  }
  return livrosBaixados.get(id);
}

/* ---------- Leitura sem internet ---------- */

// O mesmo cache que o service worker consulta (CACHE_BIBLIA em public/sw.js). A página grava
// nele direto, então guardar funciona mesmo antes de o service worker assumir.
const CACHE_BIBLIA = 'biblia';

/** Peso de todos os livros, em bytes, para avisar antes de guardar. */
export const PESO_DA_BIBLIA = textoDisponivel.bytes || 0;

export const podeGuardarBiblia = () => typeof caches !== 'undefined';

const idsComTexto = () =>
  LIVROS.filter(livro => livroDisponivel(livro.id)).map(livro => livro.id);

/** Quantos livros (desta versão do texto) já estão guardados no aparelho e quantos existem. */
export async function livrosGuardados() {
  const ids = idsComTexto();
  if (!podeGuardarBiblia()) return { guardados: 0, total: ids.length };
  try {
    const cache = await caches.open(CACHE_BIBLIA);
    const achados = await Promise.all(
      ids.map(id => cache.match(enderecoDoLivro(id)))
    );
    return { guardados: achados.filter(Boolean).length, total: ids.length };
  } catch {
    return { guardados: 0, total: ids.length };
  }
}

/**
 * Guarda no aparelho todos os livros que ainda faltam, para ler sem internet.
 * Avisa o progresso por aoAvancar(feitos, total) e lança erro se a rede cair no meio
 * (o que já foi guardado continua guardado).
 */
export async function guardarBiblia({ aoAvancar } = {}) {
  const ids = idsComTexto();
  const cache = await caches.open(CACHE_BIBLIA);
  // pede ao navegador para não apagar estes dados quando faltar espaço
  navigator.storage?.persist?.().catch(() => {});

  const fila = [...ids];
  let feitos = 0;
  const trabalhar = async () => {
    while (fila.length) {
      const endereco = enderecoDoLivro(fila.shift());
      if (!(await cache.match(endereco))) {
        const resposta = await fetch(endereco);
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        // tira a versão antiga do mesmo livro antes de guardar a nova
        const velhos = await cache.keys(endereco, { ignoreSearch: true });
        await Promise.all(velhos.map(velho => cache.delete(velho)));
        await cache.put(endereco, resposta);
      }
      feitos += 1;
      aoAvancar?.(feitos, ids.length);
    }
  };
  await Promise.all(Array.from({ length: 4 }, trabalhar));
  return ids.length;
}

/** Tira a Bíblia do aparelho. Ela volta a ser baixada livro a livro, conforme for aberta. */
export async function tirarBibliaDoAparelho() {
  if (podeGuardarBiblia()) await caches.delete(CACHE_BIBLIA);
}

/* ---------- Salmos ---------- */

// A tradução segue a Vulgata. A numeração hebraica (a das Bíblias mais novas) vai entre
// parênteses, como no Lecionário: Sl 22(23).
export function salmoHebraico(n) {
  if (n <= 8 || n >= 148) return null;
  if (n === 9) return '9-10';
  if (n <= 112) return String(n + 1);
  if (n === 113) return '114-115';
  if (n === 114 || n === 115) return '116';
  if (n <= 145) return String(n + 1);
  return '147';
}

export function nomeDoCapitulo(livroId, capitulo) {
  if (livroId !== 'salmos') return `Capítulo ${capitulo}`;
  const hebraico = salmoHebraico(capitulo);
  return hebraico ? `Salmo ${capitulo} (${hebraico})` : `Salmo ${capitulo}`;
}

/* ---------- Referências ---------- */

// "16-18" para seguidos e "16.18" para soltos, como nas referências da liturgia
export function juntarVersiculos(numeros) {
  const ordem = [...new Set(numeros)].sort((a, b) => a - b);
  const partes = [];
  let inicio = ordem[0];
  let anterior = ordem[0];
  for (const n of [...ordem.slice(1), null]) {
    if (n !== null && n === anterior + 1) {
      anterior = n;
      continue;
    }
    partes.push(inicio === anterior ? String(inicio) : `${inicio}-${anterior}`);
    inicio = n;
    anterior = n;
  }
  return partes.join('.');
}

export function formatarReferencia(livroId, capitulo, versiculos = []) {
  const livro = LIVRO_POR_ID.get(livroId);
  const hebraico = livroId === 'salmos' ? salmoHebraico(capitulo) : null;
  const cap = hebraico ? `${capitulo}(${hebraico})` : String(capitulo);
  const vs = versiculos.length ? `,${juntarVersiculos(versiculos)}` : '';
  return `${livro?.abrev || livroId} ${cap}${vs}`;
}

export const semAcento = texto =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const compacto = texto => semAcento(texto).replace(/[^a-z0-9]/g, '');

// Nomes que a pessoa pode digitar: abreviação, nome curto, título e alguns apelidos
const APELIDOS = {
  'atos-dos-apostolos': ['atos'],
  'cantico-dos-canticos': ['canticos', 'cantares'],
  eclesiastico: ['sirac', 'sir', 'eclo'],
  proverbios: ['prov'],
  apocalipse: ['apoc'],
  salmos: ['salmo', 'sal'],
};

const NOMES = (() => {
  const lista = [];
  for (const livro of LIVROS) {
    const nomes = new Set(
      [
        livro.abrev,
        livro.nome,
        livro.titulo,
        ...(APELIDOS[livro.id] || []),
      ].map(compacto)
    );
    for (const nome of nomes) lista.push([nome, livro.id]);
  }
  // nomes maiores primeiro, para "1jo" não ser lido como "jo"
  return lista.sort((a, b) => b[0].length - a[0].length);
})();

function acharLivro(nomeDigitado, original) {
  const nome = compacto(nomeDigitado);
  if (!nome) return null;
  // "Jo" é João e "Jó" é Jó: só o acento separa os dois
  if (/^j[óÓ]$/i.test(original.trim())) return 'jo';
  if (nome === 'jo') return 'joao';
  const exato = NOMES.find(([n]) => n === nome);
  if (exato) return exato[1];
  if (nome.length >= 3) {
    const comeco = NOMES.find(([n]) => n.startsWith(nome));
    if (comeco) return comeco[1];
  }
  return null;
}

/**
 * Lê referências como "Jo 3,16", "jo 3:16-18", "1Cor 13", "Gênesis 1" ou "Sl 22".
 * Devolve { livro, capitulo, versiculos: [inicio, fim] | null } ou null.
 */
export function interpretarReferencia(entrada) {
  const texto = String(entrada || '').trim();
  const partes =
    /^(\d?\s*[^\d\s,.:;]+(?:\s+[^\d\s,.:;]+)*)\s*(\d+)?(?:\s*[,:.]\s*(\d+)(?:\s*-\s*(\d+))?)?\s*$/.exec(
      texto
    );
  if (!partes) return null;
  const [, nomeLivro, cap, v1, v2] = partes;
  const livro = acharLivro(nomeLivro, nomeLivro);
  if (!livro) return null;
  const dados = LIVRO_POR_ID.get(livro);
  const capitulo = cap ? Number(cap) : 1;
  if (capitulo < 1 || capitulo > dados.capitulos) return null;
  const versiculos = v1 ? [Number(v1), Number(v2 || v1)] : null;
  return { livro, capitulo, versiculos };
}

/* ---------- Referências escritas no resto do site ---------- */

// As Bíblias de hoje contam os capítulos de Joel e Malaquias pelo hebraico; a tradução, pela Vulgata
function capituloDaVulgata(livro, capitulo, versiculo) {
  if (livro === 'joel' && capitulo === 3) return 2;
  if (livro === 'joel' && capitulo === 4) return 3;
  if (livro === 'malaquias' && capitulo === 3 && versiculo >= 19) return 4;
  return capitulo;
}

/**
 * Para onde leva, na Bíblia do site, uma referência escrita na liturgia ou num texto:
 * "Is 48,17-19", "Jo 18, 1–19, 42", "Mt 6, 1-6. 16-18", "Sl 22(23)", "2 Co 5, 14-17", "Lucas 1,38".
 * Devolve { livro, capitulo, versiculos, rotulo } ou null (não deu para ler, ou o capítulo
 * ainda não foi transcrito).
 * - Novo Testamento: abre o capítulo com os versículos em destaque.
 * - Antigo Testamento: só o capítulo, porque a contagem de versículos da Vulgata nem sempre
 *   bate com a das Bíblias de hoje.
 * - Salmos: com os dois números ("22(23)" ou "23(22)") vale o menor, que é o da Vulgata.
 *   Com um número só, vale apenas quando quem chama garante que é a numeração litúrgica
 *   (salmoLiturgico), como faz a API da liturgia.
 */
export function destinoDaReferencia(texto, { salmoLiturgico = false } = {}) {
  const limpo = String(texto || '')
    .trim()
    // cânticos que a liturgia põe no lugar do salmo: "Sl Lc 1"
    .replace(/^Sl\s+(?=\d?\s?[A-Za-zÀ-ÿ]+\s*\d)/, '');
  const partes =
    /^((?:\d\s?)?[A-Za-zÀ-ÿ]+(?:\s+[A-Za-zÀ-ÿ]+)*?)\.?\s*(\d+)[A-Za-z]?(?:\s?\((\d+)\))?(?:\s*[,:]\s*(\d.*))?/.exec(
      limpo
    );
  if (!partes) return null;
  const [, nomeLivro, numero, outroNumero, resto] = partes;
  const livro = acharLivro(nomeLivro, nomeLivro);
  if (!livro) return null;
  const dados = LIVRO_POR_ID.get(livro);

  // versículos do primeiro capítulo citado: corta em ";", "(" ou quando passa para outro capítulo
  let numeros = [];
  if (resto) {
    const trecho = resto
      .split(/[;(]/)[0]
      .split(/–/)[0]
      .replace(/-\s*\d+[a-z]?\s*,.*$/, '');
    numeros = (trecho.match(/\d+/g) || []).map(Number);
  }

  let capitulo = Number(numero);
  if (livro === 'salmos') {
    if (outroNumero) capitulo = Math.min(capitulo, Number(outroNumero));
    else if (!salmoLiturgico) return null;
  } else {
    capitulo = capituloDaVulgata(livro, capitulo, numeros[0] || 0);
  }
  if (!capituloDisponivel(livro, capitulo)) return null;

  const versiculos =
    dados.testamento === 'NT' && numeros.length
      ? [Math.min(...numeros), Math.max(...numeros)]
      : null;
  const rotulo =
    livro === 'salmos'
      ? nomeDoCapitulo(livro, capitulo)
      : `${dados.nome} ${capitulo}`;
  return { livro, capitulo, versiculos, rotulo };
}

/**
 * Escreve uma referência como nas Bíblias e no Lecionário católicos do Brasil:
 * vírgula entre capítulo e versículo, sem espaço ("Lc 1,39-47", nunca "Lc 1:39" nem "Lc 1, 39"),
 * hífen na sequência ("1-6"), ponto entre versículos salteados ("1-6.16-18"), ponto e vírgula
 * entre capítulos e a sigla da CNBB ("2Cor", não "2 Co"). A liturgia chega de fora ora de um
 * jeito, ora de outro; passando por aqui, o site mostra sempre igual.
 */
export function escreverReferencia(texto) {
  let ref = String(texto || '')
    .trim()
    // cântico no lugar do salmo: a fonte manda "Sl Lc 1"; o que se cita é "Lc 1"
    .replace(/^Sl\s+(?=\d?\s?[A-Za-zÀ-ÿ]+\s*\d)/, '');
  if (!ref) return '';
  ref = ref
    .replace(/(\d[a-z]?)\s*[,:]\s*(?=\d)/g, '$1,')
    .replace(/(\d[a-z]?)\s*\.\s*(?=\d)/g, '$1.')
    .replace(/(\d[a-z]?)\s*-\s*(?=\d)/g, '$1-')
    .replace(/(\d[a-z]?)\s*[–—]\s*(?=\d)/g, '$1–')
    .replace(/(\d)\s+\((?=\d)/g, '$1(')
    .replace(/\s*;\s*/g, '; ')
    .replace(/\s{2,}/g, ' ');
  // só mexe em sigla ("2 Co", "Jo."); nome por extenso ("Lucas 1,38") fica como foi escrito
  const sigla = /^((?:\d\s?)?[A-Za-zÀ-ÿ]{1,5})\.?\s*(?=\d)/.exec(ref);
  if (sigla) {
    const livro = acharLivro(sigla[1], sigla[1]);
    const dados = livro ? LIVRO_POR_ID.get(livro) : null;
    if (dados && compacto(sigla[1]) !== compacto(dados.nome))
      ref = `${dados.abrev} ${ref.slice(sigla[0].length)}`;
  }
  return ref;
}

// Nomes de livro que valem no meio de um texto: abreviações, nomes curtos e "Salmo"
const NOME_EM_TEXTO = [
  ...new Set([...LIVROS.flatMap(l => [l.abrev, l.nome]), 'Salmo']),
]
  .sort((a, b) => b.length - a.length)
  .map(nome => nome.replace(/\s/g, '\\s?'))
  .join('|');

const REFERENCIA_EM_TEXTO = new RegExp(
  `(^|[^A-Za-zÀ-ÿ0-9])((?:${NOME_EM_TEXTO})\\s\\d+(?:\\s?\\(\\d+\\))?(?:,\\s?\\d+[a-z]?(?:[-.]\\d+[a-z]?)*)?)`,
  'g'
);

/**
 * Separa um texto corrido nas referências bíblicas que ele cita.
 * "registrada em Mt 6,9-13 e Lc 11,2-4." vira
 * ['registrada em ', { texto: 'Mt 6,9-13', destino }, ' e ', { texto: 'Lc 11,2-4', destino }, '.'].
 * Só entra o que tem versículo ("Lc 1,28") ou os dois números do salmo ("Salmo 104(103)").
 */
export function partirPorReferencias(texto) {
  const partes = [];
  const original = String(texto || '');
  let inicio = 0;
  REFERENCIA_EM_TEXTO.lastIndex = 0;
  let achado;
  while ((achado = REFERENCIA_EM_TEXTO.exec(original)) !== null) {
    const [, antes, referencia] = achado;
    if (!/[,(]/.test(referencia)) continue;
    const destino = destinoDaReferencia(referencia);
    if (!destino) continue;
    const comeco = achado.index + antes.length;
    if (comeco > inicio) partes.push(original.slice(inicio, comeco));
    partes.push({ texto: referencia, destino });
    inicio = comeco + referencia.length;
  }
  if (inicio < original.length) partes.push(original.slice(inicio));
  return partes;
}

/* ---------- Busca no texto ---------- */

// palavras miúdas não filtram nem ganham destaque ("pão da vida" procura pão e vida)
const MIUDAS = new Set(
  'a o as os e de da do das dos em no na nos nas um uma que se por para com ao aos lhe me te'.split(
    ' '
  )
);

/**
 * Procura palavras em todos os livros transcritos (todas precisam aparecer no versículo).
 * Os versículos com o trecho exato vêm primeiro; depois os outros, na ordem da Bíblia.
 * Baixa os livros que faltam e avisa o progresso por aoAvancar(feitos, total).
 */
export async function procurarNoTexto(busca, { limite = 200, aoAvancar } = {}) {
  const todas = semAcento(busca)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const fortes = todas.filter(p => p.length > 1 && !MIUDAS.has(p));
  const palavras = fortes.length ? fortes : todas.filter(p => p.length > 1);
  if (!palavras.length)
    return { resultados: [], total: 0, palavras: [], exatos: 0 };
  const frase =
    todas.length > 1 ? new RegExp(`\\b${todas.join('[^a-z0-9]+')}\\b`) : null;

  const ids = LIVROS.map(l => l.id).filter(livroDisponivel);
  let feitos = 0;
  const livros = await Promise.all(
    ids.map(id =>
      buscarLivro(id).then(livro => {
        feitos += 1;
        aoAvancar?.(feitos, ids.length);
        return livro;
      })
    )
  );

  const padroes = palavras.map(p => new RegExp(`\\b${p}`));
  const exatos = [];
  const outros = [];
  for (const livro of livros) {
    for (const [cap, capitulo] of Object.entries(livro.capitulos)) {
      for (const [n, texto] of capitulo.v) {
        const normal = semAcento(texto);
        if (!padroes.every(padrao => padrao.test(normal))) continue;
        const exato = Boolean(frase?.test(normal));
        (exato ? exatos : outros).push({
          livro: livro.livro,
          capitulo: Number(cap),
          versiculo: n,
          texto,
          exato,
        });
      }
    }
  }
  return {
    resultados: [...exatos, ...outros].slice(0, limite),
    total: exatos.length + outros.length,
    exatos: exatos.length,
    palavras,
  };
}

/* ---------- Guardado no aparelho ---------- */

function ler(chave, padrao) {
  try {
    const salvo = window.localStorage.getItem(chave);
    return salvo ? JSON.parse(salvo) : padrao;
  } catch {
    return padrao;
  }
}

function gravar(chave, valor) {
  try {
    window.localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // aba anônima ou armazenamento cheio: vale só até fechar a página
  }
}

const CHAVE_MARCACOES = 'biblia:marcacoes';
const CHAVE_PLANOS = 'biblia:planos';
const CHAVE_ULTIMA = 'biblia:ultima';

export const CORES_MARCACAO = [
  { id: 'ouro', nome: 'Dourado', claro: '#F1DFA8', escuro: '#6B5A26' },
  { id: 'rosa', nome: 'Rosa', claro: '#F2CFCB', escuro: '#6E3833' },
  { id: 'verde', nome: 'Verde', claro: '#CFE3C9', escuro: '#2F5130' },
  { id: 'azul', nome: 'Azul', claro: '#CDDBEE', escuro: '#2B4366' },
];

export const idVersiculo = (livro, capitulo, versiculo) =>
  `${livro}.${capitulo}.${versiculo}`;

export function lerMarcacoes() {
  return ler(CHAVE_MARCACOES, {});
}

/** Marca (ou desmarca, com cor null) vários versículos de uma vez. Devolve o novo mapa. */
export function marcarVersiculos(ids, cor) {
  const marcacoes = lerMarcacoes();
  for (const id of ids) {
    if (cor) marcacoes[id] = { cor, em: Date.now() };
    else delete marcacoes[id];
  }
  gravar(CHAVE_MARCACOES, marcacoes);
  return marcacoes;
}

export function lerUltimaLeitura() {
  return ler(CHAVE_ULTIMA, null);
}

export function gravarUltimaLeitura(livro, capitulo) {
  gravar(CHAVE_ULTIMA, { livro, capitulo, em: Date.now() });
}

/* ---------- Planos de leitura ---------- */

/** Divide os capítulos do plano pelos dias: os dias de sobra ficam no começo. */
export function diasDoPlano(plano) {
  const capitulos = plano.livros.flatMap(livro =>
    capitulosDisponiveis(livro).map(capitulo => ({ livro, capitulo }))
  );
  const base = Math.floor(capitulos.length / plano.dias);
  const sobra = capitulos.length % plano.dias;
  const dias = [];
  let posicao = 0;
  for (let dia = 0; dia < plano.dias; dia++) {
    const quantos = base + (dia < sobra ? 1 : 0);
    dias.push(capitulos.slice(posicao, posicao + quantos));
    posicao += quantos;
  }
  return dias.filter(dia => dia.length);
}

/** Descreve as leituras de um dia: "Mt 1-3" ou "Mt 28; Mc 1-2" */
export function resumoDoDia(leituras) {
  const porLivro = [];
  for (const { livro, capitulo } of leituras) {
    const ultimo = porLivro[porLivro.length - 1];
    if (ultimo?.livro === livro) ultimo.capitulos.push(capitulo);
    else porLivro.push({ livro, capitulos: [capitulo] });
  }
  return porLivro
    .map(({ livro, capitulos }) => {
      const abrev = LIVRO_POR_ID.get(livro)?.abrev || livro;
      const primeiro = capitulos[0];
      const ultimo = capitulos[capitulos.length - 1];
      return primeiro === ultimo
        ? `${abrev} ${primeiro}`
        : `${abrev} ${primeiro}-${ultimo}`;
    })
    .join('; ');
}

export function lerPlanos() {
  return ler(CHAVE_PLANOS, {});
}

export function comecarPlano(id) {
  const planos = lerPlanos();
  planos[id] = { inicio: Date.now(), feitos: [] };
  gravar(CHAVE_PLANOS, planos);
  return planos;
}

export function deixarPlano(id) {
  const planos = lerPlanos();
  delete planos[id];
  gravar(CHAVE_PLANOS, planos);
  return planos;
}

export function marcarDiaDoPlano(id, dia, feito = true) {
  const planos = lerPlanos();
  const progresso = planos[id] || { inicio: Date.now(), feitos: [] };
  const feitos = new Set(progresso.feitos);
  if (feito) feitos.add(dia);
  else feitos.delete(dia);
  planos[id] = { ...progresso, feitos: [...feitos].sort((a, b) => a - b) };
  gravar(CHAVE_PLANOS, planos);
  return planos;
}

/** Primeiro dia ainda não lido (ou o último, se acabou). */
export function proximoDia(progresso, totalDias) {
  const feitos = new Set(progresso?.feitos || []);
  for (let dia = 0; dia < totalDias; dia++) if (!feitos.has(dia)) return dia;
  return totalDias - 1;
}
