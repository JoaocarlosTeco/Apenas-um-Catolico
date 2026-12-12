// O terço guiado: os mistérios, as orações e a ordem em que se reza.
//
// Santo Terço: mistérios e dias da semana como na carta Rosarium Virginis Mariae (2002).
// As citações vêm da Bíblia do próprio site (tradução do Pe. Figueiredo), e "passagem" é o
// trecho inteiro para quem quiser ler antes de rezar. O "fruto" é o que a tradição pede em
// cada mistério.
//
// As orações comuns (Pai-Nosso, Ave-Maria...) são as mesmas da página de orações.
import { oracoes } from './oracoes';

const oracao = id => oracoes.find(item => item.id === id);

// só as chaves da própria lista: "constructor" no endereço não vale como mistério
const tem = (lista, chave) =>
  typeof chave === 'string' &&
  Object.prototype.hasOwnProperty.call(lista, chave);

export const MISTERIOS = {
  gozosos: {
    nome: 'Gozosos',
    singular: 'gozoso',
    lista: [
      {
        nome: 'A Anunciação do anjo a Maria',
        passagem: 'Lc 1,26-38',
        citacao:
          'Eis aqui a escrava do Senhor, faça-se em mim segundo a tua palavra.',
        versiculo: 'Lc 1,38',
        fruto: 'a humildade',
      },
      {
        nome: 'A visita de Maria a Isabel',
        passagem: 'Lc 1,39-56',
        citacao:
          'Benta és tu entre as mulheres, e bento é o fruto do teu ventre.',
        versiculo: 'Lc 1,42',
        fruto: 'o amor ao próximo',
      },
      {
        nome: 'O nascimento de Jesus em Belém',
        passagem: 'Lc 2,1-20',
        citacao:
          'E deu à luz a seu filho primogênito, e o enfaixou e o reclinou em uma manjedoura.',
        versiculo: 'Lc 2,7',
        fruto: 'o desapego e a pobreza de espírito',
      },
      {
        nome: 'A apresentação de Jesus no Templo',
        passagem: 'Lc 2,22-38',
        citacao: 'Porque já os meus olhos viram o Salvador que tu nos deste.',
        versiculo: 'Lc 2,30',
        fruto: 'a obediência',
      },
      {
        nome: 'Jesus encontrado no Templo',
        passagem: 'Lc 2,41-52',
        citacao:
          'Não sabíeis que importa ocupar-me nas coisas que são do serviço de meu Pai?',
        versiculo: 'Lc 2,49',
        fruto: 'a alegria de encontrar Jesus',
      },
    ],
  },
  luminosos: {
    nome: 'Luminosos',
    singular: 'luminoso',
    lista: [
      {
        nome: 'O Batismo de Jesus no Jordão',
        passagem: 'Mt 3,13-17',
        citacao:
          'Este é meu filho amado, no qual tenho posto toda a minha complacência.',
        versiculo: 'Mt 3,17',
        fruto: 'a fidelidade ao próprio batismo',
      },
      {
        nome: 'As bodas de Caná',
        passagem: 'Jo 2,1-11',
        citacao: 'Fazei tudo o que ele vos disser.',
        versiculo: 'Jo 2,5',
        fruto: 'a confiança na intercessão de Maria',
      },
      {
        nome: 'O anúncio do Reino de Deus',
        passagem: 'Mc 1,14-15',
        citacao:
          'Pois que o tempo está cumprido, e se aproximou o reino de Deus: Fazei penitência, e crede no Evangelho.',
        versiculo: 'Mc 1,15',
        fruto: 'a conversão',
      },
      {
        nome: 'A Transfiguração',
        passagem: 'Mt 17,1-8',
        citacao:
          'E transfigurou-se diante deles. E o seu rosto ficou refulgente como o sol.',
        versiculo: 'Mt 17,2',
        fruto: 'o desejo de santidade',
      },
      {
        nome: 'A instituição da Eucaristia',
        passagem: 'Mt 26,26-29',
        citacao: 'Tomai, e comei, este é o meu corpo.',
        versiculo: 'Mt 26,26',
        fruto: 'o amor à Eucaristia',
      },
    ],
  },
  dolorosos: {
    nome: 'Dolorosos',
    singular: 'doloroso',
    lista: [
      {
        nome: 'A agonia de Jesus no Horto',
        passagem: 'Lc 22,39-46',
        citacao:
          'Pai, se é do teu agrado, transfere de mim este cálice: Não se faça contudo a minha vontade, senão a tua.',
        versiculo: 'Lc 22,42',
        fruto: 'o arrependimento dos pecados',
      },
      {
        nome: 'A flagelação',
        passagem: 'Jo 19,1',
        citacao: 'Pilatos pois tomou então a Jesus, e o mandou açoitar.',
        versiculo: 'Jo 19,1',
        fruto: 'o domínio dos sentidos',
      },
      {
        nome: 'A coroação de espinhos',
        passagem: 'Mt 27,27-31',
        citacao: 'E tecendo uma coroa de espinhos, lha puseram sobre a cabeça.',
        versiculo: 'Mt 27,29',
        fruto: 'a vitória sobre o orgulho',
      },
      {
        nome: 'Jesus carrega a cruz',
        passagem: 'Jo 19,16-17',
        citacao:
          'E levando a sua cruz às costas, saiu para aquele lugar que se chama do Calvário.',
        versiculo: 'Jo 19,17',
        fruto: 'a paciência nas provações',
      },
      {
        nome: 'A crucifixão e morte de Jesus',
        passagem: 'Lc 23,33-46',
        citacao: 'Pai, nas tuas mãos encomendo o meu espírito.',
        versiculo: 'Lc 23,46',
        fruto: 'a conversão dos pecadores',
      },
    ],
  },
  gloriosos: {
    nome: 'Gloriosos',
    singular: 'glorioso',
    lista: [
      {
        nome: 'A Ressurreição de Jesus',
        passagem: 'Mt 28,1-10',
        citacao: 'Ele já aqui não está, porque ressuscitou como tinha dito.',
        versiculo: 'Mt 28,6',
        fruto: 'a fé',
      },
      {
        nome: 'A Ascensão de Jesus ao Céu',
        passagem: 'At 1,6-11',
        citacao:
          'Vendo-o eles, se foi elevando: E o recebeu uma nuvem que o ocultou a seus olhos.',
        versiculo: 'At 1,9',
        fruto: 'a esperança e o desejo do Céu',
      },
      {
        nome: 'A vinda do Espírito Santo',
        passagem: 'At 2,1-13',
        citacao: 'E foram todos cheios do Espírito Santo.',
        versiculo: 'At 2,4',
        fruto: 'os dons do Espírito Santo',
      },
      {
        nome: 'A Assunção de Maria',
        passagem: 'Lc 1,46-55',
        citacao:
          'Porque me fez grandes coisas o que é Poderoso: E Santo o seu nome.',
        versiculo: 'Lc 1,49',
        fruto: 'a graça de uma boa morte',
      },
      {
        nome: 'A coroação de Maria no Céu',
        passagem: 'Ap 12,1',
        citacao:
          'Apareceu outrossim um grande sinal no Céu: Uma mulher vestida do Sol, que tinha a Lua debaixo de seus pés, e uma coroa de doze estrelas sobre a sua cabeça.',
        versiculo: 'Ap 12,1',
        fruto: 'a confiança em Maria',
      },
    ],
  },
};

// domingo = 0
export const MISTERIOS_DO_DIA = [
  'gloriosos',
  'gozosos',
  'dolorosos',
  'gloriosos',
  'luminosos',
  'dolorosos',
  'gozosos',
];

export const DIAS_DA_SEMANA = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];

export const misteriosDeHoje = (dia = new Date()) =>
  MISTERIOS_DO_DIA[dia.getDay()];

export const grupoValido = id => tem(MISTERIOS, id);

/** Os dias em que a Igreja sugere um grupo de mistérios: "terça-feira e sexta-feira". */
export const diasDoGrupo = id =>
  MISTERIOS_DO_DIA.map((grupo, dia) => (grupo === id ? dia : null))
    .filter(dia => dia !== null)
    // a semana começa na segunda: o domingo fica por último
    .sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
    .map(dia => DIAS_DA_SEMANA[dia])
    .join(' e ');

/* ---------- Orações próprias do terço ---------- */

const OFERECIMENTO = `Divino Jesus, nós vos oferecemos este terço que vamos rezar,
meditando nos mistérios da nossa Redenção.
Concedei-nos, por intercessão da Virgem Maria,
Mãe de Deus e nossa Mãe,
as virtudes que nos são necessárias para bem rezá-lo
e a graça de ganharmos as indulgências desta santa devoção.`;

const JACULATORIA = `Ó meu Jesus, perdoai-nos,
livrai-nos do fogo do inferno,
levai as almas todas para o céu
e socorrei principalmente as que mais precisarem.`;

const AGRADECIMENTO = `Infinitas graças vos damos, Soberana Rainha,
pelos benefícios que todos os dias recebemos de vossas mãos liberais.
Dignai-vos, agora e para sempre,
tomar-nos debaixo do vosso poderoso amparo
e, para mais vos obrigar, vos saudamos com uma Salve-Rainha.`;

const EM_NOME_DO_PAI = `Em nome do Pai e do Filho
e do Espírito Santo.
Amém.`;

const ETERNO_PAI = `Eterno Pai, eu vos ofereço o Corpo e o Sangue,
a Alma e a Divindade de vosso diletíssimo Filho,
Nosso Senhor Jesus Cristo,
em expiação dos nossos pecados e dos do mundo inteiro.`;

const PELA_PAIXAO = `Pela sua dolorosa Paixão,
tende misericórdia de nós e do mundo inteiro.`;

const DEUS_SANTO = `Deus Santo, Deus Forte, Deus Imortal,
tende piedade de nós e do mundo inteiro.`;

const EU_CONFIO = 'Jesus, eu confio em vós.';

/* ---------- As devoções ---------- */

export const DEVOCOES = {
  terco: {
    id: 'terco',
    nome: 'Santo Terço',
    resumo:
      'Cinco mistérios da vida de Jesus e de Maria, cada um com um Pai-Nosso, dez Ave-Marias e um Glória.',
    dezena: 'mistério',
    fim: 'Terço concluído. Que Nossa Senhora interceda por você.',
  },
  misericordia: {
    id: 'misericordia',
    nome: 'Terço da Divina Misericórdia',
    resumo:
      'Rezado nas contas do terço comum, como Jesus ensinou a Santa Faustina. Costuma-se rezar às 15h, a Hora da Misericórdia.',
    dezena: 'dezena',
    fim: 'Terço da Misericórdia concluído. Jesus, eu confio em vós.',
  },
};

export const devocaoValida = id => tem(DEVOCOES, id);

const ORDINAIS = ['1º', '2º', '3º', '4º', '5º'];
const ORDINAIS_F = ['1ª', '2ª', '3ª', '4ª', '5ª'];

/**
 * Os passos de uma devoção, na ordem em que se reza. Cada passo é uma tela:
 * - { tipo: 'oracao', titulo, texto }             uma oração inteira
 * - { tipo: 'contas', titulo, texto, vezes }      a mesma oração repetida (3 ou 10 contas)
 * - { tipo: 'misterio', numero, misterio }        o anúncio de um mistério do terço
 * Todos levam "parte" (0 = abertura, 1 a 5 = dezenas, 6 = encerramento) e "onde", o rótulo curto.
 */
export function passosDaDevocao(devocao, grupo = misteriosDeHoje()) {
  const passos = [];
  const por = (parte, onde, passo) => passos.push({ parte, onde, ...passo });
  const comum = (parte, onde, id, extras = {}) =>
    por(parte, onde, {
      tipo: 'oracao',
      titulo: oracao(id).titulo,
      texto: oracao(id).texto,
      ...extras,
    });

  if (devocao === 'misericordia') {
    por(0, 'Abertura', {
      tipo: 'oracao',
      titulo: 'Sinal da Cruz',
      texto: EM_NOME_DO_PAI,
    });
    comum(0, 'Abertura', 'pai-nosso');
    comum(0, 'Abertura', 'ave-maria');
    comum(0, 'Abertura', 'credo');
    for (let i = 0; i < 5; i += 1) {
      const onde = `${ORDINAIS_F[i]} dezena`;
      por(i + 1, onde, {
        tipo: 'oracao',
        titulo: 'Eterno Pai',
        texto: ETERNO_PAI,
        nota: 'Na conta grande, no lugar do Pai-Nosso.',
      });
      por(i + 1, onde, {
        tipo: 'contas',
        titulo: 'Pela sua dolorosa Paixão',
        texto: PELA_PAIXAO,
        vezes: 10,
        nota: 'Nas dez contas pequenas, no lugar das Ave-Marias.',
      });
    }
    por(6, 'Encerramento', {
      tipo: 'contas',
      titulo: 'Deus Santo',
      texto: DEUS_SANTO,
      vezes: 3,
    });
    por(6, 'Encerramento', {
      tipo: 'oracao',
      titulo: 'Jesus, eu confio em vós',
      texto: EU_CONFIO,
    });
    return passos;
  }

  const misterios = MISTERIOS[grupoValido(grupo) ? grupo : misteriosDeHoje()];
  comum(0, 'Abertura', 'sinal-da-cruz');
  por(0, 'Abertura', {
    tipo: 'oracao',
    titulo: 'Oferecimento do terço',
    texto: OFERECIMENTO,
  });
  comum(0, 'Abertura', 'credo');
  comum(0, 'Abertura', 'pai-nosso');
  por(0, 'Abertura', {
    tipo: 'contas',
    titulo: 'Ave-Maria',
    texto: oracao('ave-maria').texto,
    vezes: 3,
    nota: 'Três Ave-Marias, pedindo a fé, a esperança e a caridade.',
  });
  comum(0, 'Abertura', 'gloria');

  misterios.lista.forEach((misterio, i) => {
    const onde = `${ORDINAIS[i]} mistério`;
    por(i + 1, onde, {
      tipo: 'misterio',
      titulo: `${ORDINAIS[i]} mistério ${misterios.singular}`,
      numero: i + 1,
      misterio,
    });
    comum(i + 1, onde, 'pai-nosso');
    por(i + 1, onde, {
      tipo: 'contas',
      titulo: 'Ave-Maria',
      texto: oracao('ave-maria').texto,
      vezes: 10,
      // o mistério continua à vista enquanto as Ave-Marias são rezadas
      meditando: misterio.nome,
    });
    por(i + 1, onde, {
      tipo: 'oracao',
      titulo: 'Glória ao Pai',
      texto: `${oracao('gloria').texto}\n\n${JACULATORIA}`,
    });
  });

  por(6, 'Encerramento', {
    tipo: 'oracao',
    titulo: 'Agradecimento',
    texto: AGRADECIMENTO,
  });
  comum(6, 'Encerramento', 'salve-rainha');
  return passos;
}

/** Em que ponto está: "3º mistério, Ave-Maria 4 de 10" (para o "continuar de onde parou"). */
export function descreverAndamento(passos, indice, contas = 0) {
  const passo = passos[Math.min(indice, passos.length - 1)];
  if (!passo) return '';
  const detalhe =
    passo.tipo === 'contas'
      ? `${passo.titulo} ${Math.min(contas + 1, passo.vezes)} de ${passo.vezes}`
      : passo.tipo === 'misterio'
        ? passo.misterio.nome
        : passo.titulo;
  return `${passo.onde}: ${detalhe}`;
}

/* ---------- Andamento guardado no aparelho ---------- */

const CHAVE = 'terco:andamento';

const chaveDoDia = (dia = new Date()) =>
  `${dia.getFullYear()}-${dia.getMonth() + 1}-${dia.getDate()}`;

/** O terço que ficou pela metade hoje: { devocao, grupo, passo, contas } ou null. */
export function lerAndamento(hoje = new Date()) {
  try {
    const salvo = JSON.parse(window.localStorage.getItem(CHAVE) || 'null');
    if (!salvo || salvo.dia !== chaveDoDia(hoje)) return null;
    if (!devocaoValida(salvo.devocao)) return null;
    if (salvo.devocao === 'terco' && !grupoValido(salvo.grupo)) return null;
    const total = passosDaDevocao(salvo.devocao, salvo.grupo).length;
    if (
      !Number.isInteger(salvo.passo) ||
      salvo.passo < 0 ||
      salvo.passo >= total
    )
      return null;
    // parado no primeiro passo sem ter rezado nada não é "pela metade"
    if (salvo.passo === 0 && !salvo.contas) return null;
    return {
      devocao: salvo.devocao,
      grupo: salvo.grupo,
      passo: salvo.passo,
      contas: Number.isInteger(salvo.contas) ? salvo.contas : 0,
    };
  } catch {
    return null;
  }
}

export function gravarAndamento(andamento, hoje = new Date()) {
  try {
    if (!andamento) window.localStorage.removeItem(CHAVE);
    else
      window.localStorage.setItem(
        CHAVE,
        JSON.stringify({ ...andamento, dia: chaveDoDia(hoje) })
      );
  } catch {
    // sem armazenamento, o andamento vale só nesta visita
  }
}
