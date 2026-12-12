import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { FiArrowLeft, FiArrowRight, FiRotateCcw } from 'react-icons/fi';
import ComReferencias from '../../components/RefBiblia';
import {
  DEVOCOES,
  MISTERIOS,
  descreverAndamento,
  gravarAndamento,
  lerAndamento,
  passosDaDevocao,
} from '../../data/terco';
import {
  Aviso,
  BotaoPrincipal,
  BotaoTexto,
  LinkTexto,
  versalete,
} from '../biblia/estilos';

// A oração em si: um passo por tela e um botão só, sempre no mesmo lugar, para rezar
// sem procurar onde tocar. Nas contas (3 ou 10), cada toque acende uma; o aparelho vibra
// de leve a cada conta e mais longo no fim da dezena.

const OURO = '#C9A54C';
const OURO_CLARO = '#D9BB6A';
const OURO_ESCURO = '#9C7C38';

const CHAVE_FONTE = 'tamanhoFonte';

// A letra acompanha o tamanho escolhido nas orações e na Bíblia, um pouco maior:
// aqui se lê com o aparelho na mão e o olhar indo e voltando.
function tamanhoDaLetra() {
  try {
    const salvo = Number(window.localStorage.getItem(CHAVE_FONTE));
    if (salvo >= 14 && salvo <= 26) return Math.max(17, salvo) + 2;
  } catch {
    // sem localStorage, fica o padrão
  }
  return 19;
}

const poucoMovimento = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

const vibrar = padrao => {
  if (
    typeof navigator === 'undefined' ||
    typeof navigator.vibrate !== 'function' ||
    poucoMovimento()
  )
    return;
  try {
    navigator.vibrate(padrao);
  } catch {
    // sem permissão para vibrar, o terço segue normalmente
  }
};

/* ---------- Estilos ---------- */

// Ocupa a tela inteira: num passo curto, o rodapé do site não aparece atrás do botão
const Tela = styled.div`
  min-height: calc(100vh - 96px);
  min-height: calc(100svh - 96px);
`;

const Cabeca = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: -8px;
`;

const Nome = styled.p`
  ${versalete}
  text-align: center;
  font-size: 1.05rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 12px;
`;

// O caminho do terço: abertura, cinco dezenas e encerramento
const Caminho = styled.ol`
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;

  li {
    display: flex;
    align-items: center;
  }

  /* o fio entre uma conta e a seguinte */
  li + li::before {
    content: '';
    width: clamp(10px, 4vw, 22px);
    height: 1px;
    background: ${({ theme }) => theme.colors.borderColor};
  }

  li[data-estado='feito'] + li::before {
    background: ${({ theme }) => theme.colors.gold};
  }

  span {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 1px solid ${({ theme }) => theme.colors.borderColor};
    font-family: ${({ theme }) => theme.fonts.ui};
    font-size: 0.72rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: ${({ theme }) => theme.colors.textSecondary};
    transition:
      background-color 0.3s ease,
      border-color 0.3s ease,
      color 0.3s ease;
  }

  li[data-ponta] span {
    width: 10px;
    height: 10px;
  }

  li[data-estado='feito'] span {
    border-color: ${({ theme }) => theme.colors.gold};
    background: ${({ theme }) => theme.colors.gold};
    color: ${({ theme }) => theme.colors.background};
  }

  li[data-estado='atual'] span {
    border-color: ${({ theme }) => theme.colors.titleColor};
    color: ${({ theme }) => theme.colors.titleColor};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.sky};
  }

  @media (prefers-reduced-motion: reduce) {
    span {
      transition: none;
    }
  }
`;

const chegar = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`;

const Passo = styled.article`
  text-align: center;
  /* espaço para a barra do botão, que fica presa embaixo */
  padding-bottom: 150px;
  animation: ${chegar} 0.28s var(--curva);

  @media (min-width: 769px) {
    padding-bottom: 110px;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Onde = styled.p`
  ${versalete}
  font-size: 1.1rem;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: 2px;
`;

const TituloPasso = styled.h1`
  font-size: clamp(1.9rem, 6.4vw, 2.4rem);
  line-height: 1.12;
  color: ${({ theme }) => theme.colors.titleColor};
  margin-bottom: 14px;
  text-wrap: balance;

  &:focus {
    outline: none;
  }
`;

const Meditando = styled.p`
  font-size: 1.08rem;
  font-style: italic;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: -6px 0 14px;
  text-wrap: balance;
`;

const Citacao = styled.blockquote`
  max-width: 30em;
  margin: 6px auto 0;
  font-size: ${({ $tamanho }) => $tamanho + 1}px;
  font-style: italic;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.text};
  text-wrap: pretty;

  footer {
    margin-top: 6px;
    font-family: ${({ theme }) => theme.fonts.ui};
    font-size: 0.82rem;
    font-style: normal;
    letter-spacing: 0.02em;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const Fruto = styled.p`
  margin-top: 22px;
  font-size: 1.08rem;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.text};

  b {
    ${versalete}
    display: block;
    font-size: 1rem;
    color: ${({ theme }) => theme.colors.gold};
  }
`;

const Passagem = styled.p`
  margin-top: 18px;
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

// Cada verso da oração é uma linha própria. Quando não cabe na tela, quebra em duas partes
// parecidas, em vez de deixar uma ou duas palavras sozinhas na linha de baixo.
const emVersos = texto =>
  texto
    .split('\n')
    .map((verso, i) =>
      verso ? (
        <span key={i}>{verso}</span>
      ) : (
        <span key={i} className="pausa" aria-hidden="true" />
      )
    );

const Texto = styled.p`
  max-width: 30em;
  margin: 0 auto;
  overflow-wrap: break-word;

  span {
    display: block;
    text-wrap: balance;
  }

  .pausa {
    height: 1.65em;
  }

  font-size: ${({ $tamanho }) => $tamanho}px;
  line-height: 1.65;
  color: ${({ theme }) => theme.colors.text};
`;

const Nota = styled.p`
  max-width: 30em;
  margin: 16px auto 0;
  font-size: 0.98rem;
  font-style: italic;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Contagem = styled.p`
  font-family: ${({ theme }) => theme.fonts.ui};
  font-size: 0.86rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 10px;
`;

const acender = keyframes`
  from { transform: scale(0.6); }
  60% { transform: scale(1.18); }
  to { transform: scale(1); }
`;

const Contas = styled.div`
  position: relative;
  display: flex;
  justify-content: center;
  gap: clamp(6px, 2.4vw, 12px);
  width: fit-content;
  margin: 0 auto 16px;

  /* o fio do terço, por trás das contas */
  &::before {
    content: '';
    position: absolute;
    left: 6px;
    right: 6px;
    top: 50%;
    height: 1px;
    background: ${({ theme }) => theme.colors.borderColor};
  }

  i {
    position: relative;
    width: clamp(18px, 5.6vw, 22px);
    height: clamp(18px, 5.6vw, 22px);
    border-radius: 50%;
    border: 1.5px solid ${({ theme }) => theme.colors.borderColor};
    background: ${({ theme }) => theme.colors.background};
  }

  i[data-estado='atual'] {
    border-color: ${OURO};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.sky};
  }

  i[data-estado='feita'] {
    border-color: ${OURO_ESCURO};
    background: radial-gradient(
      circle at 36% 32%,
      ${OURO_CLARO},
      ${OURO} 58%,
      ${OURO_ESCURO}
    );
    animation: ${acender} 0.3s var(--curva);
  }

  @media (prefers-reduced-motion: reduce) {
    i[data-estado='feita'] {
      animation: none;
    }
  }
`;

const Acoes = styled.div`
  position: fixed;
  left: 50%;
  bottom: calc(72px + var(--seguro-baixo));
  transform: translateX(-50%);
  z-index: 900;
  display: flex;
  gap: 8px;
  width: min(520px, calc(100% - 24px));
  padding: 8px;
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.cardBackground};
  border: 1px solid ${({ theme }) => theme.colors.borderColor};
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.16);

  @media (min-width: 769px) {
    bottom: 24px;
  }
`;

const BotaoVoltar = styled.button`
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 3px;
  border: 1px solid ${({ theme }) => theme.colors.borderColor};
  color: ${({ theme }) => theme.colors.accent};
  font-size: 1.2rem;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.2s ease;

  &:active {
    background: ${({ theme }) => theme.colors.sky};
  }

  &:disabled {
    opacity: 0.4;
  }
`;

const BotaoRezar = styled(BotaoPrincipal)`
  flex: 1 1 auto;
  min-height: 56px;
  font-family: ${({ theme }) => theme.fonts.ui};
  font-size: 1.02rem;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  user-select: none;
`;

const SoParaLeitor = styled.p`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`;

const Amem = styled.h1`
  font-size: clamp(2.2rem, 8vw, 3rem);
  line-height: 1.1;
  color: ${({ theme }) => theme.colors.titleColor};
  margin-bottom: 10px;

  &:focus {
    outline: none;
  }
`;

const Saidas = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 18px;
`;

/* ---------- Componente ---------- */

const Rezando = ({ devocao, grupo }) => {
  const passos = useMemo(
    () => passosDaDevocao(devocao, grupo),
    [devocao, grupo]
  );
  const [letra] = useState(tamanhoDaLetra);
  // quem parou hoje neste mesmo terço volta ao ponto em que estava
  const [estado, setEstado] = useState(() => {
    const salvo = lerAndamento();
    if (
      !salvo ||
      salvo.devocao !== devocao ||
      (salvo.grupo || null) !== (grupo || null)
    )
      return { passo: 0, contas: 0 };
    const passo = passos[salvo.passo];
    return {
      passo: salvo.passo,
      contas:
        passo.tipo === 'contas' ? Math.min(salvo.contas, passo.vezes - 1) : 0,
    };
  });
  const amem = useRef(null);
  const primeiraVez = useRef(true);

  const passo = passos[estado.passo];
  const terminou = !passo;
  const comecou = estado.passo > 0 || estado.contas > 0;

  useEffect(() => {
    if (terminou) gravarAndamento(null);
    else if (comecou)
      gravarAndamento({
        devocao,
        grupo,
        passo: estado.passo,
        contas: estado.contas,
      });
  }, [devocao, grupo, estado, terminou, comecou]);

  // cada passo começa do alto da página (o Credo, por exemplo, pede rolagem)
  useEffect(() => {
    if (primeiraVez.current) {
      primeiraVez.current = false;
      return;
    }
    window.scrollTo(0, 0);
    if (terminou) amem.current?.focus({ preventScroll: true });
  }, [estado.passo, terminou]);

  // a tela fica acesa enquanto se reza, onde o navegador deixa
  useEffect(() => {
    if (terminou || !navigator.wakeLock?.request) return undefined;
    let trava = null;
    let ativo = true;
    const pedir = async () => {
      try {
        const nova = await navigator.wakeLock.request('screen');
        if (ativo) trava = nova;
        else nova.release().catch(() => {});
      } catch {
        // bateria fraca ou aba em segundo plano: a tela apaga como sempre
      }
    };
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') pedir();
    };
    pedir();
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      ativo = false;
      document.removeEventListener('visibilitychange', aoVoltar);
      trava?.release().catch(() => {});
    };
  }, [terminou]);

  const avancar = () => {
    if (passo.tipo === 'contas')
      vibrar(estado.contas + 1 < passo.vezes ? 12 : [15, 60, 15]);
    // forma de função: toques muito rápidos não se perdem
    setEstado(atual => {
      const daVez = passos[atual.passo];
      if (!daVez) return atual;
      if (daVez.tipo === 'contas' && atual.contas + 1 < daVez.vezes)
        return { passo: atual.passo, contas: atual.contas + 1 };
      return { passo: atual.passo + 1, contas: 0 };
    });
  };

  // desfaz o último toque: uma conta, ou o passo inteiro
  const voltar = () =>
    setEstado(atual => {
      if (atual.contas > 0) return { ...atual, contas: atual.contas - 1 };
      if (atual.passo === 0) return atual;
      const anterior = passos[atual.passo - 1];
      return {
        passo: atual.passo - 1,
        contas: anterior.tipo === 'contas' ? anterior.vezes - 1 : 0,
      };
    });

  const recomecar = () => {
    gravarAndamento(null);
    setEstado({ passo: 0, contas: 0 });
  };

  const parteAtual = terminou ? 7 : passo.parte;
  const ultimo = estado.passo === passos.length - 1;
  let rotulo = 'Continuar';
  if (passo?.tipo === 'contas') rotulo = 'Rezei';
  else if (ultimo) rotulo = 'Concluir';

  return (
    <Tela>
      <Cabeca>
        <LinkTexto to="/terco">
          <FiArrowLeft aria-hidden="true" /> Terço
        </LinkTexto>
        {comecou && !terminou && (
          <BotaoTexto type="button" onClick={recomecar}>
            <FiRotateCcw aria-hidden="true" /> Recomeçar
          </BotaoTexto>
        )}
      </Cabeca>

      <Nome>
        {devocao === 'terco'
          ? `Mistérios ${MISTERIOS[grupo].nome}`
          : DEVOCOES[devocao].nome}
      </Nome>

      <Caminho aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map(parte => {
          let situacao = 'falta';
          if (parte < parteAtual) situacao = 'feito';
          else if (parte === parteAtual) situacao = 'atual';
          const ponta = parte === 0 || parte === 6;
          return (
            <li
              key={parte}
              data-estado={situacao}
              data-ponta={ponta ? '' : undefined}
            >
              <span>{ponta ? '' : parte}</span>
            </li>
          );
        })}
      </Caminho>

      <SoParaLeitor aria-live="polite">
        {terminou
          ? DEVOCOES[devocao].fim
          : descreverAndamento(passos, estado.passo, estado.contas)}
      </SoParaLeitor>

      {terminou && (
        <Aviso as="section">
          <Amem ref={amem} tabIndex={-1}>
            Amém.
          </Amem>
          <p>{DEVOCOES[devocao].fim}</p>
          <Saidas>
            {devocao === 'terco' && (
              <LinkTexto to="/oracao?oracao=ladainha-de-nossa-senhora">
                Rezar a Ladainha de Nossa Senhora
              </LinkTexto>
            )}
            <BotaoTexto type="button" onClick={recomecar}>
              Rezar de novo
            </BotaoTexto>
            <LinkTexto to="/terco">Escolher outro terço</LinkTexto>
          </Saidas>
        </Aviso>
      )}

      {passo?.tipo === 'misterio' && (
        <Passo key={estado.passo}>
          <Onde>{passo.titulo}</Onde>
          <TituloPasso>{passo.misterio.nome}</TituloPasso>
          <Citacao $tamanho={letra}>
            “{passo.misterio.citacao}”
            <footer>
              <ComReferencias texto={passo.misterio.versiculo} />
            </footer>
          </Citacao>
          <Fruto>
            <b>Fruto do mistério</b>
            {passo.misterio.fruto}
          </Fruto>
          {passo.misterio.passagem !== passo.misterio.versiculo && (
            <Passagem>
              <ComReferencias
                texto={`Para ler antes de rezar: ${passo.misterio.passagem}`}
              />
            </Passagem>
          )}
        </Passo>
      )}

      {passo?.tipo === 'oracao' && (
        <Passo key={estado.passo}>
          <Onde>{passo.onde}</Onde>
          <TituloPasso>{passo.titulo}</TituloPasso>
          <Texto $tamanho={letra}>{emVersos(passo.texto)}</Texto>
          {passo.nota && <Nota>{passo.nota}</Nota>}
        </Passo>
      )}

      {passo?.tipo === 'contas' && (
        <Passo key={estado.passo}>
          <Onde>{passo.onde}</Onde>
          <TituloPasso>{passo.titulo}</TituloPasso>
          {/* o mistério da dezena, ou o lembrete de como rezar, fica à vista */}
          {(passo.meditando || passo.nota) && (
            <Meditando>{passo.meditando || passo.nota}</Meditando>
          )}
          <Contagem aria-hidden="true">
            {estado.contas + 1} de {passo.vezes}
          </Contagem>
          <Contas aria-hidden="true">
            {Array.from({ length: passo.vezes }, (_, i) => {
              let situacao = 'falta';
              if (i < estado.contas) situacao = 'feita';
              else if (i === estado.contas) situacao = 'atual';
              return <i key={i} data-estado={situacao} />;
            })}
          </Contas>
          <Texto $tamanho={letra}>{emVersos(passo.texto)}</Texto>
        </Passo>
      )}

      {!terminou && (
        <Acoes>
          <BotaoVoltar
            type="button"
            onClick={voltar}
            disabled={!comecou}
            aria-label="Voltar um passo"
          >
            <FiArrowLeft aria-hidden="true" />
          </BotaoVoltar>
          <BotaoRezar type="button" onClick={avancar}>
            {rotulo}
            {passo.tipo !== 'contas' && <FiArrowRight aria-hidden="true" />}
          </BotaoRezar>
        </Acoes>
      )}
    </Tela>
  );
};

export default Rezando;
