import {
  DEVOCOES,
  MISTERIOS,
  MISTERIOS_DO_DIA,
  descreverAndamento,
  devocaoValida,
  diasDoGrupo,
  gravarAndamento,
  grupoValido,
  lerAndamento,
  misteriosDeHoje,
  passosDaDevocao,
} from '../terco';
import {
  destinoDaReferencia,
  partirPorReferencias,
} from '../../services/biblia';

// o setupTests troca o localStorage por funções vazias; aqui ele precisa guardar de verdade
class Armazenamento {
  constructor() {
    this.dados = new Map();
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
    configurable: true,
    value: new Armazenamento(),
  });
});

describe('mistérios do terço', () => {
  test('são quatro grupos de cinco mistérios, todos completos', () => {
    expect(Object.keys(MISTERIOS)).toEqual([
      'gozosos',
      'luminosos',
      'dolorosos',
      'gloriosos',
    ]);
    Object.values(MISTERIOS).forEach(grupo => {
      expect(grupo.lista).toHaveLength(5);
      grupo.lista.forEach(misterio => {
        expect(misterio.nome).toBeTruthy();
        expect(misterio.citacao).toBeTruthy();
        expect(misterio.fruto).toBeTruthy();
      });
    });
  });

  test('toda passagem e todo versículo abrem na Bíblia do site', () => {
    Object.values(MISTERIOS).forEach(grupo =>
      grupo.lista.forEach(({ passagem, versiculo }) => {
        [passagem, versiculo].forEach(ref => {
          expect(destinoDaReferencia(ref)).not.toBeNull();
          // e o texto corrido reconhece a referência para fazer o link
          const partes = partirPorReferencias(`Para ler: ${ref}`);
          expect(partes.some(parte => parte.destino)).toBe(true);
        });
      })
    );
  });

  test('a citação está no versículo indicado', () => {
    expect(destinoDaReferencia('Lc 1,38')).toMatchObject({
      livro: 'lucas',
      capitulo: 1,
      versiculos: [38, 38],
    });
    expect(destinoDaReferencia('At 2,4')).toMatchObject({
      livro: 'atos-dos-apostolos',
      capitulo: 2,
    });
  });

  test('a semana segue a Rosarium Virginis Mariae', () => {
    expect(MISTERIOS_DO_DIA).toEqual([
      'gloriosos',
      'gozosos',
      'dolorosos',
      'gloriosos',
      'luminosos',
      'dolorosos',
      'gozosos',
    ]);
    // 11/12/2026 é sexta-feira
    expect(misteriosDeHoje(new Date(2026, 11, 11))).toBe('dolorosos');
    expect(diasDoGrupo('gloriosos')).toBe('quarta-feira e domingo');
    expect(diasDoGrupo('luminosos')).toBe('quinta-feira');
  });

  test('só valem as chaves da própria lista', () => {
    expect(grupoValido('gozosos')).toBe(true);
    expect(grupoValido('constructor')).toBe(false);
    expect(grupoValido(null)).toBe(false);
    expect(devocaoValida('misericordia')).toBe(true);
    expect(devocaoValida('toString')).toBe(false);
  });
});

describe('passos do Santo Terço', () => {
  const passos = passosDaDevocao('terco', 'dolorosos');
  const aves = passos.filter(
    passo => passo.tipo === 'contas' && passo.titulo === 'Ave-Maria'
  );

  test('abre, reza cinco dezenas e encerra com a Salve-Rainha', () => {
    expect(passos.map(passo => passo.titulo).slice(0, 6)).toEqual([
      'Sinal da Cruz',
      'Oferecimento do terço',
      'Credo',
      'Pai-Nosso',
      'Ave-Maria',
      'Glória ao Pai',
    ]);
    expect(passos[passos.length - 1].titulo).toBe('Salve-Rainha');
    expect(passos).toHaveLength(6 + 5 * 4 + 2);
  });

  test('são 53 Ave-Marias e 6 Pai-Nossos', () => {
    expect(aves.reduce((soma, passo) => soma + passo.vezes, 0)).toBe(53);
    expect(passos.filter(passo => passo.titulo === 'Pai-Nosso')).toHaveLength(
      6
    );
  });

  test('cada dezena anuncia o seu mistério, na ordem', () => {
    const anunciados = passos
      .filter(passo => passo.tipo === 'misterio')
      .map(passo => passo.misterio.nome);
    expect(anunciados).toEqual(MISTERIOS.dolorosos.lista.map(m => m.nome));
    expect(passos.filter(passo => passo.parte === 3)).toHaveLength(4);
    expect(passos.find(passo => passo.tipo === 'misterio').titulo).toBe(
      '1º mistério doloroso'
    );
  });

  test('toda oração tem texto', () => {
    passos
      .filter(passo => passo.tipo !== 'misterio')
      .forEach(passo => expect(passo.texto.length).toBeGreaterThan(10));
  });

  test('grupo desconhecido cai nos mistérios do dia', () => {
    const doDia = passosDaDevocao('terco', 'inexistente');
    expect(doDia).toHaveLength(passos.length);
  });
});

describe('passos do Terço da Misericórdia', () => {
  const passos = passosDaDevocao('misericordia');

  test('abre com Pai-Nosso, Ave-Maria e Credo', () => {
    expect(passos.slice(0, 4).map(passo => passo.titulo)).toEqual([
      'Sinal da Cruz',
      'Pai-Nosso',
      'Ave-Maria',
      'Credo',
    ]);
  });

  test('cinco dezenas de "Eterno Pai" e dez "Pela sua dolorosa Paixão"', () => {
    expect(passos.filter(passo => passo.titulo === 'Eterno Pai')).toHaveLength(
      5
    );
    const dezenas = passos.filter(
      passo => passo.titulo === 'Pela sua dolorosa Paixão'
    );
    expect(dezenas).toHaveLength(5);
    dezenas.forEach(passo => expect(passo.vezes).toBe(10));
  });

  test('encerra com três "Deus Santo"', () => {
    const fim = passos.filter(passo => passo.parte === 6);
    expect(fim[0]).toMatchObject({ titulo: 'Deus Santo', vezes: 3 });
    expect(passos).toHaveLength(4 + 5 * 2 + 2);
  });
});

describe('andamento guardado', () => {
  const passos = passosDaDevocao('terco', 'gozosos');
  const hoje = new Date(2026, 11, 11, 10);

  test('descreve o ponto em que a pessoa está', () => {
    const terceiraDezena = passos.findIndex(
      passo => passo.parte === 3 && passo.tipo === 'contas'
    );
    expect(descreverAndamento(passos, terceiraDezena, 3)).toBe(
      '3º mistério: Ave-Maria 4 de 10'
    );
    expect(descreverAndamento(passos, 0)).toBe('Abertura: Sinal da Cruz');
  });

  test('volta no mesmo dia e some no dia seguinte', () => {
    gravarAndamento(
      { devocao: 'terco', grupo: 'gozosos', passo: 8, contas: 4 },
      hoje
    );
    expect(lerAndamento(hoje)).toEqual({
      devocao: 'terco',
      grupo: 'gozosos',
      passo: 8,
      contas: 4,
    });
    expect(lerAndamento(new Date(2026, 11, 12, 7))).toBeNull();
  });

  test('ignora o que não faz sentido', () => {
    gravarAndamento({ devocao: 'terco', grupo: 'gozosos', passo: 999 }, hoje);
    expect(lerAndamento(hoje)).toBeNull();
    gravarAndamento({ devocao: 'constructor', passo: 2 }, hoje);
    expect(lerAndamento(hoje)).toBeNull();
    gravarAndamento({ devocao: 'terco', grupo: 'toString', passo: 2 }, hoje);
    expect(lerAndamento(hoje)).toBeNull();
    // parado no primeiro passo, sem nada rezado, não é "pela metade"
    gravarAndamento(
      { devocao: 'terco', grupo: 'gozosos', passo: 0, contas: 0 },
      hoje
    );
    expect(lerAndamento(hoje)).toBeNull();
    window.localStorage.setItem('terco:andamento', 'isto não é JSON');
    expect(lerAndamento(hoje)).toBeNull();
  });

  test('apagar o andamento', () => {
    gravarAndamento({ devocao: 'misericordia', passo: 5, contas: 2 }, hoje);
    expect(lerAndamento(hoje)).toMatchObject({ devocao: 'misericordia' });
    gravarAndamento(null);
    expect(lerAndamento(hoje)).toBeNull();
  });

  test('as duas devoções têm nome e frase final', () => {
    Object.values(DEVOCOES).forEach(devocao => {
      expect(devocao.nome).toBeTruthy();
      expect(devocao.fim).toBeTruthy();
    });
  });
});
