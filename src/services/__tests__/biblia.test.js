import {
  destinoDaReferencia,
  diasDoPlano,
  escreverReferencia,
  formatarReferencia,
  interpretarReferencia,
  juntarVersiculos,
  nomeDoCapitulo,
  partirPorReferencias,
  resumoDoDia,
  salmoHebraico,
} from '../biblia';
import { LIVROS, PLANO_POR_ID } from '../../data/biblia';

describe('livros', () => {
  it('tem os 73 livros da Bíblia católica', () => {
    expect(LIVROS).toHaveLength(73);
    expect(LIVROS.filter(l => l.testamento === 'NT')).toHaveLength(27);
  });
});

describe('numeração dos Salmos', () => {
  it('põe a numeração hebraica ao lado da latina', () => {
    expect(salmoHebraico(1)).toBeNull();
    expect(salmoHebraico(9)).toBe('9-10');
    expect(salmoHebraico(22)).toBe('23');
    expect(salmoHebraico(50)).toBe('51');
    expect(salmoHebraico(113)).toBe('114-115');
    expect(salmoHebraico(115)).toBe('116');
    expect(salmoHebraico(129)).toBe('130');
    expect(salmoHebraico(146)).toBe('147');
    expect(salmoHebraico(150)).toBeNull();
    expect(nomeDoCapitulo('salmos', 22)).toBe('Salmo 22 (23)');
    expect(nomeDoCapitulo('joao', 3)).toBe('Capítulo 3');
  });
});

describe('referências', () => {
  it('lê as formas mais comuns', () => {
    expect(interpretarReferencia('Jo 3,16')).toEqual({
      livro: 'joao',
      capitulo: 3,
      versiculos: [16, 16],
    });
    expect(interpretarReferencia('jo 3:16-18')).toEqual({
      livro: 'joao',
      capitulo: 3,
      versiculos: [16, 18],
    });
    expect(interpretarReferencia('Jó 1')).toEqual({
      livro: 'jo',
      capitulo: 1,
      versiculos: null,
    });
    expect(interpretarReferencia('1Cor 13')).toEqual({
      livro: '1-corintios',
      capitulo: 13,
      versiculos: null,
    });
    expect(interpretarReferencia('1 Jo 4,8')).toEqual({
      livro: '1-joao',
      capitulo: 4,
      versiculos: [8, 8],
    });
    expect(interpretarReferencia('gênesis')).toEqual({
      livro: 'genesis',
      capitulo: 1,
      versiculos: null,
    });
    expect(interpretarReferencia('Sl 22')).toEqual({
      livro: 'salmos',
      capitulo: 22,
      versiculos: null,
    });
    expect(interpretarReferencia('Atos 2')).toEqual({
      livro: 'atos-dos-apostolos',
      capitulo: 2,
      versiculos: null,
    });
    expect(interpretarReferencia('apoc 12')).toEqual({
      livro: 'apocalipse',
      capitulo: 12,
      versiculos: null,
    });
  });

  it('recusa o que não é referência', () => {
    expect(interpretarReferencia('amor de Deus')).toBeNull();
    expect(interpretarReferencia('Jo 30')).toBeNull();
    expect(interpretarReferencia('')).toBeNull();
  });

  it('escreve a referência como no Lecionário', () => {
    expect(juntarVersiculos([16, 17, 18, 20])).toBe('16-18.20');
    expect(formatarReferencia('joao', 3, [16])).toBe('Jo 3,16');
    expect(formatarReferencia('salmos', 22, [1, 2, 3])).toBe('Sl 22(23),1-3');
  });
});

describe('a escrita católica das referências', () => {
  test('vírgula entre capítulo e versículo, sem espaço e sem dois-pontos', () => {
    expect(escreverReferencia('Lc 1, 39-47')).toBe('Lc 1,39-47');
    expect(escreverReferencia('Jo 3:16')).toBe('Jo 3,16');
    expect(escreverReferencia('Gl 4 , 4 - 7')).toBe('Gl 4,4-7');
    expect(escreverReferencia('Jr 23,5-8')).toBe('Jr 23,5-8');
  });

  test('ponto entre versículos salteados e travessão de um capítulo a outro', () => {
    expect(escreverReferencia('Mt 6, 1-6. 16-18')).toBe('Mt 6,1-6.16-18');
    expect(escreverReferencia('Is 45,6-8.18.21-25')).toBe('Is 45,6-8.18.21-25');
    expect(escreverReferencia('Jo 18, 1–19, 42')).toBe('Jo 18,1–19,42');
    expect(escreverReferencia('Is 61,1-2a.10-11')).toBe('Is 61,1-2a.10-11');
  });

  test('sigla da CNBB, sem trocar Jó por João', () => {
    expect(escreverReferencia('2 Co 5, 14-17')).toBe('2Cor 5,14-17');
    expect(escreverReferencia('1Ts 5,16-24')).toBe('1Ts 5,16-24');
    expect(escreverReferencia('Jó 1, 1')).toBe('Jó 1,1');
    expect(escreverReferencia('Jo 1,6-8.19-28')).toBe('Jo 1,6-8.19-28');
    expect(escreverReferencia('Lucas 1, 38')).toBe('Lucas 1,38');
  });

  test('salmos na numeração da liturgia e cântico no lugar do salmo', () => {
    expect(escreverReferencia('Sl 71(72)')).toBe('Sl 71(72)');
    expect(escreverReferencia('Sl 71 (72)')).toBe('Sl 71(72)');
    expect(escreverReferencia('Sl 95')).toBe('Sl 95');
    expect(escreverReferencia('Sl Lc 1')).toBe('Lc 1');
    expect(escreverReferencia('')).toBe('');
    expect(escreverReferencia(undefined)).toBe('');
  });

  test('o que sai escrito continua abrindo o trecho certo na Bíblia', () => {
    expect(
      destinoDaReferencia(escreverReferencia('Lc 1, 39-47'))
    ).toMatchObject({
      livro: 'lucas',
      capitulo: 1,
      versiculos: [39, 47],
    });
    expect(
      destinoDaReferencia(escreverReferencia('Sl 71 (72)'), {
        salmoLiturgico: true,
      })
    ).toMatchObject({ livro: 'salmos', capitulo: 71 });
    expect(partirPorReferencias('Salmo 94(95)')[0].destino).toMatchObject({
      livro: 'salmos',
      capitulo: 94,
    });
  });
});

describe('planos de leitura', () => {
  it('divide os Evangelhos em 30 dias sem perder capítulo', () => {
    const dias = diasDoPlano(PLANO_POR_ID.get('evangelhos'));
    expect(dias).toHaveLength(30);
    expect(dias.flat()).toHaveLength(89);
    expect(resumoDoDia(dias[0])).toBe('Mt 1-3');
  });

  it('dá um capítulo de Provérbios por dia', () => {
    const dias = diasDoPlano(PLANO_POR_ID.get('proverbios'));
    expect(dias).toHaveLength(31);
    expect(dias.every(dia => dia.length === 1)).toBe(true);
  });
});

describe('referências da liturgia e dos textos do site', () => {
  const liturgia = texto =>
    destinoDaReferencia(texto, { salmoLiturgico: true });

  it('abre o Novo Testamento com os versículos em destaque', () => {
    expect(liturgia('Mt 11,16-19')).toMatchObject({
      livro: 'mateus',
      capitulo: 11,
      versiculos: [16, 19],
    });
    expect(liturgia('Jo 1, 1-18')).toMatchObject({
      livro: 'joao',
      capitulo: 1,
      versiculos: [1, 18],
    });
    expect(liturgia('Mt 6, 1-6. 16-18')).toMatchObject({
      capitulo: 6,
      versiculos: [1, 18],
    });
    expect(liturgia('Mt 5, 1-12a')).toMatchObject({
      capitulo: 5,
      versiculos: [1, 12],
    });
    expect(liturgia('2 Co 5, 14-17')).toMatchObject({
      livro: '2-corintios',
      capitulo: 5,
      versiculos: [14, 17],
    });
    expect(liturgia('Lc 2, 22-40 (mais longo)')).toMatchObject({
      livro: 'lucas',
      versiculos: [22, 40],
    });
    expect(liturgia('Hb 4, 14-16; 5, 7-9')).toMatchObject({
      livro: 'hebreus',
      capitulo: 4,
      versiculos: [14, 16],
    });
  });

  it('fica no primeiro capítulo quando a leitura passa para o seguinte', () => {
    expect(liturgia('Jo 18, 1–19, 42')).toMatchObject({
      capitulo: 18,
      versiculos: [1, 1],
    });
    expect(liturgia('2Cor 5, 20-6, 2')).toMatchObject({
      capitulo: 5,
      versiculos: [20, 20],
    });
    expect(liturgia('Ap 20,1-4.11-21,2')).toMatchObject({
      capitulo: 20,
      versiculos: [1, 11],
    });
  });

  it('abre só o capítulo no Antigo Testamento', () => {
    expect(liturgia('Is 48,17-19')).toMatchObject({
      livro: 'isaias',
      capitulo: 48,
      versiculos: null,
      rotulo: 'Isaías 48',
    });
    expect(liturgia('Gn 1, 1-2, 2 (Forma Longa)')).toMatchObject({
      livro: 'genesis',
      capitulo: 1,
    });
    expect(liturgia('Is 12')).toMatchObject({
      livro: 'isaias',
      capitulo: 12,
      versiculos: null,
    });
    expect(liturgia('1Sm 16, 1-13')).toMatchObject({
      livro: '1-samuel',
      capitulo: 16,
    });
  });

  it('acerta o número do salmo', () => {
    expect(liturgia('Sl 22(23)')).toMatchObject({
      livro: 'salmos',
      capitulo: 22,
      rotulo: 'Salmo 22 (23)',
    });
    expect(liturgia('Sl 117')).toMatchObject({
      livro: 'salmos',
      capitulo: 117,
    });
    expect(liturgia('Sl 18B')).toMatchObject({ livro: 'salmos', capitulo: 18 });
    expect(liturgia('Sl Lc 1')).toMatchObject({ livro: 'lucas', capitulo: 1 });
    // fora da liturgia, um número só não diz qual é a numeração
    expect(destinoDaReferencia('Sl 23')).toBeNull();
    expect(destinoDaReferencia('Salmo 104(103),30')).toMatchObject({
      livro: 'salmos',
      capitulo: 103,
    });
  });

  it('converte Joel e Malaquias para a contagem da Vulgata', () => {
    expect(liturgia('Jl 3, 1-5')).toMatchObject({ livro: 'joel', capitulo: 2 });
    expect(liturgia('Jl 2, 12-18')).toMatchObject({
      livro: 'joel',
      capitulo: 2,
    });
  });

  it('não inventa link para livro que ainda não tem texto', () => {
    expect(liturgia('Jó 19, 1. 23-27a')).toBeNull();
    expect(liturgia('Dn 7, 9-10. 13-14')).toBeNull();
    expect(liturgia('Antífona')).toBeNull();
  });

  it('acha as referências no meio de um texto', () => {
    const partes = partirPorReferencias('registrada em Mt 6,9-13 e Lc 11,2-4.');
    expect(partes.map(p => (typeof p === 'string' ? p : p.texto))).toEqual([
      'registrada em ',
      'Mt 6,9-13',
      ' e ',
      'Lc 11,2-4',
      '.',
    ]);
    expect(partes[1].destino).toMatchObject({
      livro: 'mateus',
      capitulo: 6,
      versiculos: [9, 13],
    });
    expect(partirPorReferencias('Lucas 1,46-47')[0].destino).toMatchObject({
      livro: 'lucas',
      versiculos: [46, 47],
    });
    expect(partirPorReferencias('Admoestações, 27')).toEqual([
      'Admoestações, 27',
    ]);
    expect(partirPorReferencias('Os 3 reis chegaram')).toEqual([
      'Os 3 reis chegaram',
    ]);
  });
});
