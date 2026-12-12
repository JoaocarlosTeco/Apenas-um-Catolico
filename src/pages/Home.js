import React, { useEffect, useMemo, useState } from 'react';
import styled, { keyframes, useTheme } from 'styled-components';
import { Link, useSearchParams } from 'react-router-dom';
import { PiArrowRight } from 'react-icons/pi';
import SEO from '../components/SEO';
import FolhinhaDeArrancar from '../components/FolhinhaDeArrancar';
import EnfeiteDoTempo from '../components/EnfeiteDoTempo';
import FestaDoSanto from '../components/FestaDoSanto';
import IconeDaHora from '../components/IconeDaHora';
import VelaDeIntencao from '../components/VelaDeIntencao';
import SantosSection from './Home/SantosSection';
import { toque, versalete } from '../styles/pagina';
import {
  buscarLiturgia,
  corLiturgica,
  separarVersiculos,
} from '../services/liturgia';
import {
  TEMPOS,
  comArtigo,
  proximasCelebracoes,
  somarDias,
} from '../services/anoLiturgico';
import {
  CORES,
  ROTULO_TIPO,
  chave,
  diaLiturgico,
} from '../services/calendarioLiturgico';

// A página do dia, aberta como a de um missal: a data, a saudação e o começo do Evangelho
// com a capitular. É a única coisa grande da tela; a folhinha, a oração da hora, a semana
// e os santos vêm depois, cada um no seu espaço. Fundo de papel, sem bloco escuro no topo.

const SITE = 'https://joaocarlosteco.github.io/Apenas-um-Catolico/';
const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MISTERIOS = [
  'gloriosos',
  'gozosos',
  'dolorosos',
  'gloriosos',
  'luminosos',
  'dolorosos',
  'gozosos',
];

function saudacaoDa(hora) {
  if (hora >= 5 && hora < 12) return 'Bom dia';
  if (hora >= 12 && hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

// a oração que cabe na hora em que a pessoa abriu o site
function oracaoDaHora(agora) {
  const hora = agora.getHours();
  if (hora >= 5 && hora < 11)
    return {
      quando: 'Para começar o dia',
      icone: 'sol',
      titulo: 'Entregue o dia a Deus',
      texto:
        'Antes do celular e das tarefas: o sinal da cruz, o Santo Anjo e, se der tempo, as Laudes.',
      links: [
        { to: '/laudes', rotulo: 'Rezar as Laudes' },
        { to: '/oracao?oracao=santo-anjo', rotulo: 'Santo Anjo' },
      ],
    };
  if (hora >= 11 && hora < 15)
    return {
      quando: 'Ao meio-dia',
      icone: 'sino',
      titulo: 'O Angelus',
      texto:
        'Uma pausa no meio do dia para lembrar que Deus se fez homem. Leva dois minutos.',
      links: [{ to: '/oracao?oracao=angelus', rotulo: 'Rezar o Angelus' }],
    };
  if (hora >= 15 && hora < 18)
    return {
      quando: 'À tarde',
      icone: 'terco',
      titulo: 'Um mistério do terço',
      texto: `Hoje são os mistérios ${MISTERIOS[agora.getDay()]}. Uma dezena já é um bom começo.`,
      links: [{ to: '/santos/nossa-senhora', rotulo: 'Abrir o terço' }],
    };
  if (hora === 18)
    return {
      quando: 'Às seis da tarde',
      icone: 'sino',
      titulo: 'O Angelus da tarde',
      texto:
        'O sino das seis chamava para a mesma oração do meio-dia. Ainda dá tempo.',
      links: [{ to: '/oracao?oracao=angelus', rotulo: 'Rezar o Angelus' }],
    };
  return {
    quando: 'Antes de dormir',
    icone: 'lua',
    titulo: 'Reveja o dia',
    texto:
      'Agradeça o bem recebido, reconheça as faltas e entregue a noite a Deus.',
    links: [
      { to: '/oracao?oracao=ato-de-contricao', rotulo: 'Ato de contrição' },
      { to: '/oracao?oracao=salve-rainha', rotulo: 'Salve-Rainha' },
    ],
  };
}

/** Primeira frase do Evangelho, sem os números dos versículos */
function trechoDoEvangelho(liturgia) {
  const evangelho = liturgia?.leituras.evangelho[0];
  if (!evangelho) return null;
  const limpo = separarVersiculos(evangelho.texto)
    .filter(parte => !parte.versiculo)
    .map(parte => parte.texto)
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
  const fimDaFrase = limpo.search(/[.!?]\s/);
  const frase =
    fimDaFrase > 40 && fimDaFrase < 220
      ? limpo.slice(0, fimDaFrase + 1)
      : `${limpo.slice(0, 180).trim()}...`;
  // as falas dentro do trecho viram aspas simples, e a que ficou aberta é fechada
  let interna = frase.replace(/[“"](?=\S)/g, '‘').replace(/”|"/g, '’');
  const abertas = (interna.match(/‘/g) || []).length;
  const fechadas = (interna.match(/’/g) || []).length;
  if (abertas > fechadas) interna = interna.replace(/([.!?…]*)$/, '’$1');
  return { referencia: evangelho.referencia, frase: interna };
}

// a próxima data de um dos santos que têm página no site. Começa de amanhã: a festa de
// hoje já está na faixa do alto da página (FestaDoSanto), e aqui ela só se repetiria
function proximaFestaDaCasa(hoje) {
  for (let n = 1; n <= 366; n += 1) {
    const info = diaLiturgico(somarDias(hoje, n));
    const c = [info.principal, ...info.outras].find(item => item?.santo);
    if (c) return { ...c, data: info.data, faltam: n };
  }
  return null;
}

/* ---------- Abertura ---------- */

const Pagina = styled.div`
  max-width: var(--pagina);
  margin: 0 auto;
  padding: var(--topo-pagina) var(--borda-pagina) 0;
`;

// no celular a Palavra vem antes da folhinha: a primeira tela é a data, a saudação e o Evangelho
const Abertura = styled.section`
  display: grid;
  gap: var(--esp-6);
  grid-template-areas:
    'topo'
    'palavra'
    'folha';

  @media (min-width: 900px) {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
    grid-template-areas:
      'topo folha'
      'palavra folha';
    grid-template-rows: auto 1fr;
    column-gap: var(--esp-9);
    row-gap: var(--esp-7);
    align-items: start;
  }
`;

const Topo = styled.header`
  grid-area: topo;
`;

const DataDeHoje = styled.p`
  ${versalete}
  font-size: 1.15rem;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.gold};
`;

const Saudacao = styled.h1`
  margin-top: 2px;
  font-size: clamp(2.5rem, 8.6vw, 3.6rem);
  font-style: italic;
  line-height: 1;
  color: ${({ theme }) => theme.colors.titleColor};
`;

// o lugar do bloquinho de parede (a folhinha que se arranca)
const Bloco = styled.div`
  grid-area: folha;
  justify-self: center;
  width: 100%;
  max-width: 340px;
  margin-top: var(--esp-5);
  margin-bottom: 10px;

  @media (min-width: 900px) {
    margin-top: 12px;
  }
`;

// o único movimento desenhado da home: o Evangelho assenta na página quando chega
const assentar = keyframes`
  from { opacity: 0; filter: blur(6px); transform: translateY(8px); }
  to { opacity: 1; filter: none; transform: none; }
`;

// O começo do Evangelho do dia, composto como o incipit de um missal:
// letra de título, capitular em ouro e a referência em versalete embaixo.
const Palavra = styled.section`
  grid-area: palavra;

  blockquote.incipit {
    animation: ${assentar} 720ms var(--curva) both;
  }

  blockquote {
    max-width: 22em;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: clamp(1.56rem, 5.6vw, 2.2rem);
    font-weight: 500;
    line-height: 1.26;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  blockquote.incipit::first-letter {
    float: left;
    margin: 0.06em 0.1em 0 0;
    font-size: 2.72em;
    font-weight: 600;
    line-height: 0.8;
    color: ${({ theme }) => theme.colors.gold};
  }

  cite {
    ${versalete}
    display: block;
    clear: left;
    margin-top: var(--esp-4);
    font-style: normal;
    font-size: var(--tipo-versalete);
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const Esqueleto = styled.span`
  display: block;
  height: ${({ $altura }) => $altura}px;
  width: ${({ $largura }) => $largura || '100%'};
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.sky};
  margin-bottom: 10px;
`;

const Acoes = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 20px;
  margin-top: var(--esp-5);
`;

const BotaoPrincipal = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 46px;
  padding: 0 22px;
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.primary};
  color: #fff;
  font-family: ${({ theme }) => theme.fonts.ui};
  font-weight: 600;
  font-size: 0.95rem;
  ${toque}

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: #fff;
      background: ${({ theme }) => theme.colors.secondary};
    }
  }
`;

const LinkDeTexto = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 1.08rem;
  color: ${({ theme }) => theme.colors.accent};
  text-decoration: underline;
  text-decoration-color: ${({ theme }) => theme.colors.borderColor};
  text-underline-offset: 4px;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: ${({ theme }) => theme.colors.titleColor};
      text-decoration-color: currentColor;
    }
  }
`;

/* ---------- Agora ---------- */

const Agora = styled.section`
  margin-top: var(--esp-8);
  padding: var(--esp-5) 0;
  border-top: 1px solid ${({ theme }) => theme.colors.borderColor};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  gap: var(--esp-1) var(--esp-4);
  align-items: start;

  /* o desenho da hora acompanha a primeira linha do título */
  > svg {
    margin-top: 1px;
  }

  h2 {
    font-size: var(--tipo-secao);
    line-height: 1.15;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  div > p {
    max-width: 34em;
    margin-top: var(--esp-1);
    font-size: var(--tipo-corpo);
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  nav {
    grid-column: 2;
    display: flex;
    flex-wrap: wrap;
    gap: 0 20px;
  }

  @media (min-width: 900px) {
    margin-top: var(--esp-9);
    grid-template-columns: 34px minmax(0, 1fr) auto;
    column-gap: var(--esp-5);
    align-items: center;

    nav {
      grid-column: auto;
    }
  }
`;

/* ---------- Semana e próxima festa ---------- */

const Secao = styled.section`
  margin-top: var(--esp-8);

  @media (min-width: 900px) {
    margin-top: var(--esp-9);
  }
`;

const Cabecalho = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: var(--esp-5);

  h2 {
    font-size: var(--tipo-secao);
    line-height: 1.1;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  /* a bolinha da cor litúrgica do dia, ao lado do nome da semana */
  h2 i {
    display: inline-block;
    width: 0.34em;
    height: 0.34em;
    margin-right: 0.36em;
    border-radius: 50%;
    vertical-align: 0.16em;
    background: ${({ $cor }) => $cor};
  }

  /* o que vem a seguir no ano: "faltam 13 dias para o Natal" */
  h2 + p {
    margin-top: var(--esp-1);
    font-size: 1.08rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  h2 + p a {
    color: inherit;
    text-decoration: underline;
    text-decoration-color: ${({ theme }) => theme.colors.borderColor};
  }

  @media (hover: hover) and (pointer: fine) {
    h2 + p a:hover {
      color: ${({ theme }) => theme.colors.titleColor};
      text-decoration-color: currentColor;
    }
  }
`;

// a semana de um lado e a vela de intenção do outro; no celular, uma embaixo da outra
const DuasColunas = styled.div`
  display: grid;
  gap: var(--esp-8);

  @media (min-width: 900px) {
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: var(--esp-8);
    align-items: start;
  }
`;

const Tira = styled.ol`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 6px;
`;

const DiaDaTira = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 10px 0 11px;
  border-radius: 4px;
  background: ${({ $cor, theme }) =>
    `color-mix(in srgb, ${$cor} ${theme.modo === 'escuro' ? 22 : 13}%, ${theme.colors.cardBackground})`};
  box-shadow: ${({ $hoje, theme }) =>
    $hoje ? `inset 0 0 0 1.5px ${theme.colors.titleColor}` : 'none'};
  color: ${({ theme }) => theme.colors.text};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: ${({ theme }) => theme.colors.text};
      background: ${({ $cor, theme }) =>
        `color-mix(in srgb, ${$cor} ${theme.modo === 'escuro' ? 32 : 22}%, ${theme.colors.cardBackground})`};
    }
  }

  span {
    ${versalete}
    font-size: 0.95rem;
    line-height: 1;
    color: ${({ theme, $domingo }) =>
      $domingo
        ? theme.modo === 'escuro'
          ? '#e08a72'
          : '#9b2d20'
        : theme.colors.textSecondary};
  }

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.5rem;
    line-height: 1;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${({ $marca }) => $marca || 'transparent'};
  }
`;

const Destaques = styled.ul`
  list-style: none;
  margin-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.borderColor};

  li {
    display: grid;
    grid-template-columns: 64px minmax(0, 1fr);
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
    font-size: 1.05rem;
    line-height: 1.4;
  }

  li span {
    font-variant: small-caps;
    letter-spacing: 0.04em;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  li small {
    display: block;
    font-size: 0.95rem;
    font-style: italic;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

/* ---------- Sumário ---------- */

// vem logo depois da faixa dos santos: o respiro de cima é maior que o de dentro da lista
const Indice = styled.nav`
  max-width: var(--pagina);
  margin: 0 auto;
  padding: var(--esp-8) var(--borda-pagina);

  @media (min-width: 900px) {
    padding: var(--esp-9) var(--borda-pagina);
  }
`;

const Sumario = styled.ol`
  list-style: none;
  display: grid;
  gap: 0 56px;
  border-top: 1px solid ${({ theme }) => theme.colors.borderColor};

  @media (min-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }

  a {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 10px;
    padding: 14px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
    color: ${({ theme }) => theme.colors.text};
  }

  @media (hover: hover) and (pointer: fine) {
    a:hover {
      color: ${({ theme }) => theme.colors.text};
    }
  }

  @media (hover: hover) and (pointer: fine) {
    a:hover strong {
      text-decoration: underline;
      text-underline-offset: 4px;
    }
  }

  b {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.05rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.gold};
  }

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.4rem;
    font-weight: 600;
    line-height: 1.2;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  /* o sumário mora num <nav>, que no site fala em sans: a descrição volta para a serifa do livro */
  small {
    display: block;
    font-family: ${({ theme }) => theme.fonts.body};
    font-size: 1.04rem;
    font-style: italic;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  svg {
    color: ${({ theme }) => theme.colors.gold};
  }
`;

const SUMARIO = [
  {
    to: '/liturgia-diaria',
    titulo: 'Liturgia diária',
    texto: 'As leituras da Missa de qualquer dia',
  },
  {
    to: '/biblia',
    titulo: 'Bíblia',
    texto: 'Leitura, busca e planos de leitura',
  },
  { to: '/laudes', titulo: 'Laudes', texto: 'A oração da manhã da Igreja' },
  {
    to: '/oracao',
    titulo: 'Orações',
    texto: 'Para o acordar, a mesa e a noite',
  },
  {
    to: '/terco',
    titulo: 'Terço',
    texto: 'Conta por conta, com os mistérios do dia',
  },
  {
    to: '/calendario',
    titulo: 'Calendário',
    texto: 'A folhinha do ano, dia por dia',
  },
  { to: '/santos', titulo: 'Santos', texto: 'Vida, escritos e novenas' },
  { to: '/blog', titulo: 'Blog', texto: 'Textos e reflexões' },
];
const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

// ?dia=AAAA-MM-DD mostra a home como ela fica naquele dia (enfeite do tempo, festa do santo,
// folhinha), mantendo a hora de agora. Serve para ver o Advento, o Natal ou uma festa antes da data.
function diaPedido(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto || '')) return null;
  const [a, m, d] = texto.split('-').map(Number);
  const agora = new Date();
  const data = new Date(a, m - 1, d, agora.getHours(), agora.getMinutes());
  return data.getDate() === d ? data : null;
}

const Home = () => {
  const theme = useTheme();
  const [params] = useSearchParams();
  const pedido = params.get('dia');
  const agora = useMemo(() => diaPedido(pedido) || new Date(), [pedido]);
  const hoje = useMemo(
    () => new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()),
    [agora]
  );

  const [liturgia, setLiturgia] = useState(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    const controle = new AbortController();
    buscarLiturgia(agora, { signal: controle.signal })
      .then(setLiturgia)
      .catch(() => !controle.signal.aborted && setFalhou(true));
    return () => controle.abort();
  }, [agora]);

  // tudo que dá para saber sem internet vem do calendário calculado no site
  const infoHoje = useMemo(() => diaLiturgico(hoje), [hoje]);
  const semana = useMemo(
    () => Array.from({ length: 7 }, (_, n) => diaLiturgico(somarDias(hoje, n))),
    [hoje]
  );
  const proxima = useMemo(() => proximasCelebracoes(hoje, 1)[0], [hoje]);
  const festaDaCasa = useMemo(() => proximaFestaDaCasa(hoje), [hoje]);
  const oracao = oracaoDaHora(agora);

  const cor = liturgia ? corLiturgica(liturgia.cor) : CORES[infoHoje.cor];
  const trecho = trechoDoEvangelho(liturgia);
  const tempo = TEMPOS[infoHoje.tempo];
  const semanaDoTempo =
    infoHoje.semana && infoHoje.tempo !== 'natal' && infoHoje.tempo !== 'triduo'
      ? `${infoHoje.semana}ª semana ${infoHoje.tempo === 'quaresma' ? 'da' : 'do'} ${tempo.nome}`
      : tempo.nome;
  // "os próximos dias" começa de amanhã: o dia de hoje já está na folhinha logo acima
  const destaques = semana.slice(1).filter(d => d.principal || d.domingo);

  return (
    <>
      <SEO
        title="Apenas um Católico"
        description="A liturgia de hoje, a Bíblia, a vida dos santos e orações para rezar todos os dias."
        url={SITE}
      />

      <Pagina>
        <FestaDoSanto dia={hoje} />
        <Abertura>
          <Topo>
            <DataDeHoje>
              {agora.toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </DataDeHoje>
            <Saudacao>{saudacaoDa(agora.getHours())}</Saudacao>
            <EnfeiteDoTempo dia={hoje} />
          </Topo>

          <Bloco>
            <FolhinhaDeArrancar
              hoje={hoje}
              liturgia={liturgia}
              cor={cor}
              titulo={infoHoje.titulo}
              fundo={theme.colors.background}
            />
          </Bloco>

          <Palavra aria-label="O Evangelho de hoje" aria-live="polite">
            {trecho ? (
              <blockquote className="incipit">
                {trecho.frase}
                <cite>Evangelho · {trecho.referencia}</cite>
              </blockquote>
            ) : falhou ? (
              <blockquote>
                As leituras de hoje estão a um toque de distância.
              </blockquote>
            ) : (
              <div aria-busy="true" aria-label="Carregando o Evangelho de hoje">
                <Esqueleto $altura={30} />
                <Esqueleto $altura={30} />
                <Esqueleto $altura={30} $largura="70%" />
                <Esqueleto $altura={14} $largura="40%" />
              </div>
            )}
            <Acoes>
              <BotaoPrincipal to="/liturgia-diaria?aba=evangelho">
                Ler o Evangelho <PiArrowRight aria-hidden="true" />
              </BotaoPrincipal>
              <LinkDeTexto to="/liturgia-diaria">Todas as leituras</LinkDeTexto>
            </Acoes>
          </Palavra>
        </Abertura>

        <Agora aria-labelledby="titulo-agora">
          <IconeDaHora tipo={oracao.icone} />
          <div>
            <h2 id="titulo-agora">{oracao.titulo}</h2>
            <p>{oracao.texto}</p>
          </div>
          <nav aria-label="Oração para agora">
            {oracao.links.map(l => (
              <LinkDeTexto key={l.to} to={l.to}>
                {l.rotulo} <PiArrowRight aria-hidden="true" />
              </LinkDeTexto>
            ))}
          </nav>
        </Agora>

        <Secao aria-labelledby="titulo-semana">
          <DuasColunas>
            <div>
              <Cabecalho $cor={cor.hex}>
                <div>
                  <h2 id="titulo-semana">
                    <i aria-hidden="true" />
                    {semanaDoTempo.charAt(0).toUpperCase() +
                      semanaDoTempo.slice(1)}
                  </h2>
                  {proxima && proxima.faltam > 0 && (
                    <p>
                      <Link to={`/calendario?data=${chave(proxima.data)}`}>
                        {proxima.faltam === 1 ? 'Falta' : 'Faltam'}{' '}
                        {proxima.faltam} {proxima.faltam === 1 ? 'dia' : 'dias'}{' '}
                        para {comArtigo(proxima.nome)}
                      </Link>
                      .
                    </p>
                  )}
                </div>
                <LinkDeTexto to="/calendario">Calendário</LinkDeTexto>
              </Cabecalho>
              <Tira>
                {semana.map((d, n) => (
                  <li key={chave(d.data)}>
                    <DiaDaTira
                      to={`/calendario?data=${chave(d.data)}`}
                      $cor={CORES[d.cor].hex}
                      $hoje={n === 0}
                      $domingo={d.domingo}
                      $marca={d.principal ? CORES[d.principal.cor].hex : null}
                      aria-label={`${n === 0 ? 'Hoje' : DIAS_CURTOS[d.data.getDay()]}, ${d.data.getDate()}: ${d.titulo}`}
                    >
                      <span aria-hidden="true">
                        {n === 0 ? 'Hoje' : DIAS_CURTOS[d.data.getDay()]}
                      </span>
                      <strong aria-hidden="true">{d.data.getDate()}</strong>
                      <i aria-hidden="true" />
                    </DiaDaTira>
                  </li>
                ))}
              </Tira>
              {destaques.length > 0 && (
                <Destaques>
                  {destaques.map(d => (
                    <li key={chave(d.data)}>
                      <span>
                        {DIAS_CURTOS[d.data.getDay()]} {d.data.getDate()}
                      </span>
                      <div>
                        {d.titulo}
                        {d.principal && (
                          <small>{ROTULO_TIPO[d.principal.tipo]}</small>
                        )}
                      </div>
                    </li>
                  ))}
                </Destaques>
              )}
            </div>

            <VelaDeIntencao />
          </DuasColunas>
        </Secao>
      </Pagina>

      <SantosSection proxima={festaDaCasa} />

      <Indice aria-labelledby="titulo-sumario">
        <Cabecalho>
          <h2 id="titulo-sumario">Sumário</h2>
        </Cabecalho>
        <Sumario>
          {SUMARIO.map((item, i) => (
            <li key={item.to}>
              <Link to={item.to}>
                <b aria-hidden="true">{ROMANOS[i]}</b>
                <span>
                  <strong>{item.titulo}</strong>
                  <small>{item.texto}</small>
                </span>
                <PiArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </Sumario>
      </Indice>
    </>
  );
};

export default Home;
