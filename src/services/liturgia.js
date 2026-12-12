// Liturgia diária da Missa.
// Fonte: API pública liturgia-diaria (https://github.com/Dancrf/liturgia-diaria),
// rota v2, que aceita data e traz as leituras alternativas quando existem.
//
// Cada dia buscado fica guardado no aparelho (localStorage). Com internet, guardarSemana()
// deixa hoje e os próximos dias prontos, e assim a liturgia abre mesmo sem rede.

import { escreverReferencia } from './biblia';

const API = 'https://liturgia.up.railway.app/v2/';

// "Lc 1, 39-47" e "2 Co 5, 14-17" viram "Lc 1,39-47" e "2Cor 5,14-17", como no Lecionário
const comReferenciaCerta = item =>
  item.referencia ? { ...item, referencia: escreverReferencia(item.referencia) } : item;
const TEMPO_LIMITE_MS = 10000;
const PREFIXO_CACHE = 'liturgia:';
const CHAVE_SEMANA = 'liturgia:semana'; // o dia em que a semana foi guardada pela última vez
const DIAS_DA_SEMANA = 7;
const DIAS_PASSADOS = 2; // quanto tempo um dia que já passou continua guardado
const MAXIMO_GUARDADO = 45; // teto de dias no aparelho, para quem folheia muitas datas

// Mesma data, mesma resposta: fica na memória e no aparelho
const memoria = new Map();

const doisDigitos = n => String(n).padStart(2, '0');

/** "2026-11-05" no fuso do usuário (toISOString usaria UTC e erraria à noite). */
export function chaveDaData(data) {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

export function dataDaChave(chave) {
  const [ano, mes, dia] = chave.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

const lista = valor =>
  (Array.isArray(valor) ? valor : []).filter(item => item && item.texto).map(comReferenciaCerta);

function normalizar(bruto) {
  const leituras = bruto.leituras || {};
  const oracoes = bruto.oracoes || {};
  return {
    titulo: bruto.liturgia || 'Liturgia Diária',
    cor: bruto.cor || '',
    leituras: {
      primeira: lista(leituras.primeiraLeitura),
      salmo: lista(leituras.salmo),
      segunda: lista(leituras.segundaLeitura),
      evangelho: lista(leituras.evangelho),
    },
    oracoes: {
      coleta: oracoes.coleta || '',
      oferendas: oracoes.oferendas || '',
      comunhao: oracoes.comunhao || '',
    },
    antifonas: {
      entrada: bruto.antifonas?.entrada || '',
      comunhao: bruto.antifonas?.comunhao || '',
    },
  };
}

// Uma resposta sem leitura nenhuma não serve para ficar guardada
const temLeituras = liturgia =>
  Boolean(
    liturgia?.leituras &&
      ['primeira', 'salmo', 'evangelho'].some(parte => liturgia.leituras[parte]?.length > 0)
  );

function lerGuardada(chave) {
  try {
    const salvo = window.localStorage.getItem(PREFIXO_CACHE + chave);
    const liturgia = salvo ? JSON.parse(salvo) : null;
    if (!temLeituras(liturgia)) return null;
    // o que foi guardado antes desta regra também sai escrito do jeito certo
    const leituras = {};
    Object.keys(liturgia.leituras).forEach(parte => {
      leituras[parte] = lista(liturgia.leituras[parte]);
    });
    return { ...liturgia, leituras };
  } catch {
    return null;
  }
}

function guardar(chave, liturgia) {
  memoria.set(chave, liturgia);
  if (!temLeituras(liturgia)) return;
  try {
    window.localStorage.setItem(PREFIXO_CACHE + chave, JSON.stringify(liturgia));
  } catch {
    // aparelho cheio ou armazenamento bloqueado: segue só com a memória
  }
}

/** Os dias que estão guardados no aparelho, em ordem ("2026-12-11", ...). */
export function diasGuardados() {
  const dias = [];
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const nome = window.localStorage.key(i) || '';
      const chave = nome.slice(PREFIXO_CACHE.length);
      if (nome.startsWith(PREFIXO_CACHE) && /^\d{4}-\d{2}-\d{2}$/.test(chave)) dias.push(chave);
    }
  } catch {
    // sem acesso ao armazenamento não há dia guardado
  }
  return dias.sort();
}

/** Tira do aparelho os dias que já passaram e o que exceder o teto (os mais distantes). */
export function limparGuardadas(hoje = new Date()) {
  const corte = chaveDaData(
    new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - DIAS_PASSADOS)
  );
  const dias = diasGuardados();
  const atuais = dias.filter(chave => chave >= corte);
  const sobras = [...dias.filter(chave => chave < corte), ...atuais.slice(MAXIMO_GUARDADO)];
  try {
    sobras.forEach(chave => {
      window.localStorage.removeItem(PREFIXO_CACHE + chave);
      memoria.delete(chave);
    });
  } catch {
    // ignora
  }
  return sobras.length;
}

/**
 * Busca a liturgia de uma data: primeiro no aparelho, depois na API.
 * Lança erro se o dia não estiver guardado e a API falhar ou demorar demais.
 * @param {Date} data
 * @param {{ signal?: AbortSignal }} opcoes
 */
export async function buscarLiturgia(data = new Date(), { signal } = {}) {
  const chave = chaveDaData(data);
  if (memoria.has(chave)) return memoria.get(chave);

  const guardada = lerGuardada(chave);
  if (guardada) {
    memoria.set(chave, guardada);
    return guardada;
  }

  const controle = new AbortController();
  const cancelar = () => controle.abort();
  signal?.addEventListener('abort', cancelar);
  const limite = setTimeout(cancelar, TEMPO_LIMITE_MS);

  try {
    const url = `${API}?dia=${doisDigitos(data.getDate())}&mes=${doisDigitos(
      data.getMonth() + 1
    )}&ano=${data.getFullYear()}`;
    const resposta = await fetch(url, { signal: controle.signal });
    if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status}`);
    const liturgia = normalizar(await resposta.json());
    guardar(chave, liturgia);
    return liturgia;
  } finally {
    clearTimeout(limite);
    signal?.removeEventListener('abort', cancelar);
  }
}

/**
 * Os próximos dias a partir de hoje, numa chamada só (?periodo=N da API).
 * Cada dia também fica guardado no aparelho, então abrir a liturgia de um deles é instantâneo.
 * @returns {Promise<Array<{ chave: string, data: Date, liturgia: object }>>}
 */
export async function buscarSemana(dias = 7, { signal } = {}) {
  const controle = new AbortController();
  const cancelar = () => controle.abort();
  signal?.addEventListener('abort', cancelar);
  const limite = setTimeout(cancelar, TEMPO_LIMITE_MS);

  try {
    const resposta = await fetch(`${API}?periodo=${dias}`, { signal: controle.signal });
    if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status}`);
    const lista = await resposta.json();
    return (Array.isArray(lista) ? lista : []).map(bruto => {
      const [dia, mes, ano] = String(bruto.data).split('/').map(Number);
      const data = new Date(ano, mes - 1, dia);
      const chave = chaveDaData(data);
      const liturgia = normalizar(bruto);
      guardar(chave, liturgia);
      return { chave, data, liturgia };
    });
  } finally {
    clearTimeout(limite);
    signal?.removeEventListener('abort', cancelar);
  }
}

/**
 * Deixa a liturgia de hoje e dos próximos dias guardada no aparelho, para abrir sem internet.
 * Roda no máximo uma vez por dia. Sem rede não faz nada e tenta de novo na próxima visita.
 * @returns {Promise<boolean>} true se guardou a semana agora
 */
export async function guardarSemana(hoje = new Date()) {
  const dia = chaveDaData(hoje);
  try {
    if (window.localStorage.getItem(CHAVE_SEMANA) === dia) return false;
  } catch {
    return false; // sem armazenamento não há onde guardar
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  // A semana da API começa no "hoje" do servidor; o dia de hoje daqui vai pedido à parte
  const [, semana] = await Promise.allSettled([
    buscarLiturgia(hoje),
    buscarSemana(DIAS_DA_SEMANA),
  ]);
  if (semana.status !== 'fulfilled' || !semana.value.length) return false;

  limparGuardadas(hoje);
  try {
    window.localStorage.setItem(CHAVE_SEMANA, dia);
  } catch {
    // ignora
  }
  return true;
}

// Cores litúrgicas. O branco vira dourado claro para aparecer sobre fundo branco.
const CORES = {
  verde: { nome: 'Verde', hex: '#2E7D4F' },
  roxo: { nome: 'Roxo', hex: '#6B3FA0' },
  branco: { nome: 'Branco', hex: '#C9A54C' },
  vermelho: { nome: 'Vermelho', hex: '#B3261E' },
  rosa: { nome: 'Rosa', hex: '#C2588A' },
  preto: { nome: 'Preto', hex: '#3A3A3A' },
};

export function corLiturgica(nome) {
  const chave = String(nome || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
  return CORES[chave] || { nome: nome || '', hex: '#C09553' };
}

/**
 * A API cola o número do versículo na palavra ("3os verdadeiros").
 * Separa em pedaços para mostrar o número pequeno, sem usar HTML vindo de fora.
 */
export function separarVersiculos(texto) {
  const partes = [];
  const regra = /(\d+)(?=[A-Za-zÀ-ÿ“"‘'«(–—])/g;
  let inicio = 0;
  let achado;
  while ((achado = regra.exec(texto)) !== null) {
    if (achado.index > inicio) partes.push({ versiculo: false, texto: texto.slice(inicio, achado.index) });
    partes.push({ versiculo: true, texto: achado[1] });
    inicio = achado.index + achado[1].length;
  }
  if (inicio < texto.length) partes.push({ versiculo: false, texto: texto.slice(inicio) });
  return partes;
}
