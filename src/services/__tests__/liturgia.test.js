// A liturgia fica guardada no aparelho: estes testes derrubam a rede e conferem que ela abre.

const dia = texto => {
  const [a, m, d] = texto.split('-').map(Number);
  return new Date(a, m - 1, d);
};

const bruto = (data, evangelho = 'Naquele tempo...') => ({
  data,
  liturgia: `Dia ${data}`,
  cor: 'Roxo',
  leituras: {
    primeiraLeitura: [
      {
        referencia: 'Is 48,17-19',
        titulo: 'Leitura',
        texto: 'Assim fala o Senhor...',
      },
    ],
    salmo: [
      {
        referencia: 'Sl 1',
        refrao: 'Senhor...',
        texto: 'Feliz é todo aquele...',
      },
    ],
    segundaLeitura: [],
    evangelho: evangelho
      ? [{ referencia: 'Mt 11,16-19', titulo: 'Evangelho', texto: evangelho }]
      : [],
  },
});

const responder = corpo =>
  Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve(corpo),
  });

const semana = inicio =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date(
      inicio.getFullYear(),
      inicio.getMonth(),
      inicio.getDate() + i
    );
    const dois = n => String(n).padStart(2, '0');
    return bruto(
      `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()}`
    );
  });

// cada "visita" começa com a memória vazia, como ao reabrir o site
const abrirSite = () => {
  jest.resetModules();
  return require('../liturgia');
};

// o setupTests troca o localStorage por funções vazias; aqui ele precisa guardar de verdade
class Armazenamento {
  constructor() {
    this.dados = new Map();
  }

  get length() {
    return this.dados.size;
  }

  key(i) {
    return [...this.dados.keys()][i] ?? null;
  }

  getItem(chave) {
    return this.dados.has(chave) ? this.dados.get(chave) : null;
  }

  setItem(chave, valor) {
    this.dados.set(chave, String(valor));
  }

  removeItem(chave) {
    this.dados.delete(chave);
  }
}

beforeEach(() => {
  Object.defineProperty(window, 'localStorage', {
    value: new Armazenamento(),
    writable: true,
  });
  global.fetch = jest.fn();
});

describe('liturgia guardada no aparelho', () => {
  it('abre o dia já buscado mesmo com a rede caída', async () => {
    global.fetch.mockImplementation(() => responder(bruto('11/12/2026')));
    const antes = await abrirSite().buscarLiturgia(dia('2026-12-11'));
    expect(antes.leituras.evangelho[0].referencia).toBe('Mt 11,16-19');

    global.fetch = jest.fn(() =>
      Promise.reject(new TypeError('Failed to fetch'))
    );
    const depois = await abrirSite().buscarLiturgia(dia('2026-12-11'));
    expect(depois).toEqual(antes);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('avisa com erro quando o dia não está guardado e não há rede', async () => {
    global.fetch.mockImplementation(() =>
      Promise.reject(new TypeError('Failed to fetch'))
    );
    await expect(
      abrirSite().buscarLiturgia(dia('2026-12-20'))
    ).rejects.toThrow();
  });

  it('não guarda uma resposta sem leituras', async () => {
    global.fetch.mockImplementation(() =>
      responder({ liturgia: 'Sem dados', leituras: {} })
    );
    const site = abrirSite();
    await site.buscarLiturgia(dia('2026-12-11'));
    expect(site.diasGuardados()).toEqual([]);
  });

  it('guarda hoje e os próximos dias de uma vez, uma vez por dia', async () => {
    const hoje = dia('2026-12-11');
    global.fetch.mockImplementation(url =>
      responder(
        String(url).includes('periodo=') ? semana(hoje) : bruto('11/12/2026')
      )
    );
    const site = abrirSite();
    expect(await site.guardarSemana(hoje)).toBe(true);
    expect(site.diasGuardados()).toEqual([
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
    ]);

    // na segunda visita do dia não pede nada (o resetModules zera a contagem do fetch)
    expect(await abrirSite().guardarSemana(hoje)).toBe(false);
    expect(global.fetch).not.toHaveBeenCalled();

    // sem rede, qualquer dia da semana abre
    global.fetch = jest.fn(() =>
      Promise.reject(new TypeError('Failed to fetch'))
    );
    const domingo = await abrirSite().buscarLiturgia(dia('2026-12-13'));
    expect(domingo.titulo).toBe('Dia 13/12/2026');
  });

  it('tenta de novo na próxima visita quando a rede falha', async () => {
    const hoje = dia('2026-12-11');
    global.fetch.mockImplementation(() =>
      Promise.reject(new TypeError('Failed to fetch'))
    );
    expect(await abrirSite().guardarSemana(hoje)).toBe(false);

    global.fetch = jest.fn(url =>
      responder(
        String(url).includes('periodo=') ? semana(hoje) : bruto('11/12/2026')
      )
    );
    expect(await abrirSite().guardarSemana(hoje)).toBe(true);
  });

  it('tira do aparelho os dias que já passaram', async () => {
    const site = abrirSite();
    for (const data of [
      '01/12/2026',
      '08/12/2026',
      '09/12/2026',
      '10/12/2026',
      '11/12/2026',
    ]) {
      global.fetch.mockImplementationOnce(() => responder(bruto(data)));
      const [d, m, a] = data.split('/');
      await site.buscarLiturgia(dia(`${a}-${m}-${d}`));
    }
    expect(site.limparGuardadas(dia('2026-12-11'))).toBe(2);
    expect(site.diasGuardados()).toEqual([
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
    ]);
  });
});
