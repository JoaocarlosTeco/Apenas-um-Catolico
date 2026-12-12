import React, { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { PiArrowCounterClockwise, PiArrowRight, PiCheck } from 'react-icons/pi';
import { toque, versalete } from '../styles/pagina';
import {
  DIAS_DA_SEMANA as DIAS,
  MISTERIOS,
  MISTERIOS_DO_DIA as DO_DIA,
} from '../data/terco';

// Terço interativo: mostra os mistérios do dia e conta as Ave-Marias de cada dezena.
// Os mistérios e a distribuição pela semana ficam em src/data/terco.js, junto do terço guiado.
// As contas rezadas acendem em ouro. Tudo que se mexe (e a vibração) para quando
// o sistema pede menos movimento.
// O desenho segue o traço fino das medalhas: fio e contas em contorno, ouro liso na conta rezada.

// Ouro velho do missal
const OURO = '#C9A54C';
const OURO_CLARO = '#D9BB6A';
const OURO_ESCURO = '#9C7C38';

// Comprimento do fio (raio 84) e do rastro de luz que corre a dezena completa
const FIO = 2 * Math.PI * 84;
const RASTRO = 70;

const poucoMovimento = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

// Vibração discreta no celular, só quando o sistema não pede menos movimento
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

// Números "aleatórios" estáveis: a festa é sempre a mesma
const sorteio = semente => {
  let s = semente;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

// Estrelinhas e cruzes que sobem do terço concluído, em leque para cima
const FAISCAS = (() => {
  const r = sorteio(11);
  return Array.from({ length: 16 }, (_, i) => {
    const angulo =
      -Math.PI / 2 + (i / 15 - 0.5) * Math.PI * 1.1 + (r() - 0.5) * 0.3;
    const distancia = 45 + r() * 45;
    const tamanho = 7 + Math.round(r() * 5);
    return {
      cruz: i % 4 === 1,
      estilo: {
        left: `calc(50% + ${Math.round((r() - 0.5) * 32)}px)`,
        top: `calc(50% + 32px + ${Math.round((r() - 0.5) * 24)}px)`,
        width: tamanho,
        height: tamanho,
        marginLeft: -tamanho / 2,
        marginTop: -tamanho / 2,
        color: [OURO, OURO_CLARO, OURO_ESCURO][i % 3],
        animationDelay: `${Math.round(r() * 300)}ms`,
        animationDuration: `${1000 + Math.round(r() * 200)}ms`,
        '--dx': `${Math.round(Math.cos(angulo) * distancia)}px`,
        '--dy': `${Math.round(Math.sin(angulo) * distancia - 45 - r() * 30)}px`,
        '--giro': `${Math.round((r() - 0.5) * 240)}deg`,
      },
    };
  });
})();

// A conta recém-rezada cresce um pouco e assenta
const acender = keyframes`
  0% { transform: scale(1); }
  45% { transform: scale(1.22); }
  100% { transform: scale(1); }
`;

// A conta da vez respira devagar...
const respirar = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.12); }
`;

// ...e solta um anel de luz que se desfaz
const pulsar = keyframes`
  0% { opacity: 0.7; transform: scale(1); }
  75%, 100% { opacity: 0; transform: scale(2); }
`;

// Dezena completa: cada conta cintila quando o brilho passa por ela
const cintilar = keyframes`
  0%, 100% { transform: scale(1); }
  35% { transform: scale(1.25); }
`;

// O brilho corre o fio uma vez, começando no alto
const correr = keyframes`
  0% { stroke-dashoffset: ${(-FIO * 0.75).toFixed(1)}px; opacity: 0; }
  15%, 80% { opacity: 1; }
  100% { stroke-dashoffset: ${(-FIO * 1.75).toFixed(1)}px; opacity: 0; }
`;

// Uma auréola suave envolve o terço
const aureola = keyframes`
  0% { opacity: 0; transform: scale(0.94); }
  40% { opacity: 0.3; }
  100% { opacity: 0; transform: scale(1.05); }
`;

const subir = keyframes`
  0% { opacity: 0; transform: translate(0, 0) scale(0.3) rotate(0deg); }
  18%, 65% { opacity: 1; }
  100% {
    opacity: 0;
    transform: translate(var(--dx), var(--dy)) scale(1) rotate(var(--giro));
  }
`;

const surgir = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`;

const Caixa = styled.div`
  border-radius: 4px;
  padding: var(--esp-5) var(--esp-5) var(--esp-6);
  background: ${({ theme }) => theme.colors.cardBackground};
  border: 1px solid ${({ theme }) => theme.colors.borderColor};

  @media (min-width: 768px) {
    padding: var(--esp-6) var(--esp-7) var(--esp-7);
  }
`;

// As quatro séries de mistérios, como as abas da liturgia: texto e um fio embaixo
const Grupos = styled.div`
  display: flex;
  gap: 22px;
  overflow-x: auto;
  margin-bottom: var(--esp-6);
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Grupo = styled.button`
  flex: 0 0 auto;
  min-height: 44px;
  margin-bottom: -1px;
  font-size: 0.95rem;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ $ativo, theme }) =>
    $ativo ? theme.colors.titleColor : theme.colors.textSecondary};
  border-bottom: 2px solid
    ${({ $ativo, $brilho }) => ($ativo ? $brilho : 'transparent')};
  transition:
    color var(--tempo) var(--curva),
    border-color var(--tempo) var(--curva);

  i {
    margin-left: 6px;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.05em;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const Corpo = styled.div`
  display: grid;
  gap: var(--esp-2);
  align-items: start;
  text-align: center;

  @media (min-width: 640px) {
    grid-template-columns: 220px 1fr;
    gap: var(--esp-7);
    text-align: left;
  }
`;

// O anel e a camada da festa ficam juntos, para as estrelinhas saírem do terço
const MolduraAnel = styled.div`
  position: relative;
`;

const Anel = styled.svg`
  width: 100%;
  max-width: 220px;
  margin: 0 auto;
  display: block;
  color: ${({ theme }) => theme.colors.titleColor};

  .conta,
  .conta circle,
  .aureola {
    transform-box: fill-box;
    transform-origin: center;
  }

  /* o miolo tem a cor do papel, para o fio não atravessar a conta */
  .miolo {
    fill: ${({ theme }) => theme.colors.cardBackground};
  }

  .contorno {
    fill: none;
    stroke: ${({ $cor }) => $cor};
    stroke-width: 1.4;
  }

  .ouro {
    fill: ${OURO};
    opacity: 0;
    transform: scale(0.5);
  }

  .halo {
    fill: none;
    stroke: ${OURO};
    stroke-width: 1.2;
    opacity: 0;
  }

  .numero {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 40px;
    font-weight: 600;
    fill: currentColor;
  }

  .rotulo {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 15px;
    font-weight: 600;
    font-variant: small-caps;
    letter-spacing: 0.08em;
    fill: ${({ theme }) => theme.colors.textSecondary};
  }

  /* conta rezada: acesa em ouro */
  .conta[data-acesa='true'] .ouro {
    opacity: 1;
    transform: scale(1);
  }

  .conta[data-acesa='true'] .contorno {
    stroke: ${OURO_ESCURO};
  }

  /* conta da vez: sem movimento, fica um anel fixo em volta */
  .conta[data-atual='true'] .halo {
    opacity: 0.6;
    transform: scale(1.5);
  }

  @media (prefers-reduced-motion: no-preference) {
    .ouro {
      transition:
        opacity var(--tempo) var(--curva),
        transform var(--tempo-lento) var(--curva);
    }

    .contorno {
      transition: stroke var(--tempo) var(--curva);
    }

    .conta[data-acesa='true'] {
      animation: ${acender} 0.45s var(--curva);
    }

    .conta[data-atual='true'] .contorno {
      animation: ${respirar} 1.8s ease-in-out infinite;
    }

    .conta[data-atual='true'] .halo {
      animation: ${pulsar} 1.8s ease-out infinite;
    }

    [data-dezena='true'] .conta[data-acesa='true'] .ouro {
      animation: ${cintilar} 0.36s ease-out calc(var(--ordem) * 72ms);
    }

    .varredura {
      animation: ${correr} 0.8s ease-in-out forwards;
    }

    .aureola {
      animation: ${aureola} 0.8s ease-out forwards;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .brilho {
      display: none;
    }
  }
`;

// Camada da festa: decorativa, não ocupa lugar nem recebe toques
const Festa = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  top: -64px;
  bottom: 0;
  overflow: hidden;
  pointer-events: none;

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;

const Faisca = styled.span`
  position: absolute;
  display: block;
  opacity: 0;
  animation: ${subir} 1.2s var(--curva) forwards;

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
`;

// O mistério da vez em letra de título e, embaixo, o que rezar agora.
// As alturas mínimas seguram o botão no lugar enquanto a pessoa toca dez vezes.
const Vez = styled.div`
  h3 {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    min-height: 2.4em;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: var(--tipo-item);
    font-weight: 600;
    line-height: 1.2;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  p {
    min-height: 3.2em;
    margin-top: var(--esp-2);
    font-size: var(--tipo-corpo);
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  @media (prefers-reduced-motion: no-preference) {
    h3[data-fim='true'] {
      animation: ${surgir} 0.6s var(--curva) 0.3s backwards;
    }
  }

  @media (min-width: 640px) {
    h3 {
      justify-content: flex-start;
      min-height: 0;
      font-size: 1.6rem;
    }
  }
`;

const Botoes = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--esp-1);
  margin-top: var(--esp-3);

  @media (min-width: 640px) {
    flex-direction: row;
    gap: var(--esp-5);
  }
`;

const Botao = styled.button`
  ${toque}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 52px;
  padding: 0 24px;
  border-radius: 3px;
  font-size: 1.02rem;
  font-weight: 600;
  background: ${({ $cor }) => $cor};
  color: #fff;
  touch-action: manipulation;
  user-select: none;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      filter: brightness(1.08);
    }
  }

  @media (min-width: 640px) {
    width: auto;
  }
`;

const BotaoLeve = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 4px;
  font-size: 0.95rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

// Os cinco mistérios da série, para a pessoa saber onde está
const Lista = styled.ol`
  list-style: none;
  margin-top: var(--esp-5);
  text-align: left;
  border-top: 1px solid ${({ theme }) => theme.colors.borderColor};

  li {
    display: grid;
    grid-template-columns: 2em 1fr;
    align-items: baseline;
    padding: 9px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
    font-size: var(--tipo-nota);
    line-height: 1.4;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  li > span {
    ${versalete}
    font-size: 1.05em;
    color: ${({ $brilho }) => $brilho};
  }

  li > span svg {
    display: block;
    transform: translateY(2px);
  }

  li[data-atual='true'] {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.titleColor};
  }
`;

const Sugestao = styled.p`
  margin-top: var(--esp-4);
  font-size: var(--tipo-nota);
  font-style: italic;
  line-height: 1.5;
  text-align: center;
  color: ${({ theme }) => theme.colors.textSecondary};

  @media (min-width: 640px) {
    text-align: left;
  }
`;

// Uma conta: o anel da vez (atrás), o miolo, o ouro que acende e o contorno
const Conta = ({ x, y, r, ordem, acesa, atual = false }) => (
  <g
    className="conta"
    data-acesa={acesa}
    data-atual={atual}
    style={{ '--ordem': ordem }}
  >
    <circle className="halo" cx={x} cy={y} r={r} />
    <circle className="miolo" cx={x} cy={y} r={r} />
    <circle className="ouro" cx={x} cy={y} r={r} />
    <circle className="contorno" cx={x} cy={y} r={r} />
  </g>
);

const Terco = ({ cor, brilho }) => {
  const hoje = new Date().getDay();
  const [grupo, setGrupo] = useState(DO_DIA[hoje]);
  const [misterio, setMisterio] = useState(0);
  const [contas, setContas] = useState(0);
  const terminou = misterio === 5;

  const recomecar = (novoGrupo = grupo) => {
    setGrupo(novoGrupo);
    setMisterio(0);
    setContas(0);
  };

  const rezar = () => {
    if (contas < 10) {
      // forma de função: toques muito rápidos não se perdem
      setContas(c => Math.min(10, c + 1));
      vibrar(12);
    }
  };

  const proximo = () => {
    setMisterio(misterio + 1);
    setContas(0);
    // fim da dezena, depois do Glória: vibração um pouco mais longa
    vibrar([15, 60, 15]);
  };

  const dados = MISTERIOS[grupo];
  const contasAnel = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + ((i + 1) / 11) * Math.PI * 2;
    return { x: 110 + Math.cos(a) * 84, y: 110 + Math.sin(a) * 84 };
  });

  let passo;
  if (terminou)
    passo =
      'Que Nossa Senhora interceda por você. Termine com a Salve-Rainha e entregue a ela as suas intenções.';
  else if (contas === 0) passo = 'Reze um Pai-Nosso e comece as Ave-Marias.';
  else if (contas < 10) passo = `Ave-Maria ${contas} de 10.`;
  else
    passo =
      'Dezena completa. Reze o Glória ao Pai e siga para o próximo mistério.';

  return (
    <Caixa>
      <Grupos role="group" aria-label="Mistérios">
        {Object.entries(MISTERIOS).map(([id, m]) => (
          <Grupo
            key={id}
            type="button"
            $brilho={brilho}
            $ativo={id === grupo}
            aria-pressed={id === grupo}
            onClick={() => recomecar(id)}
          >
            {m.nome}
            {id === DO_DIA[hoje] && <i>hoje</i>}
          </Grupo>
        ))}
      </Grupos>

      <Corpo>
        <MolduraAnel>
          <Anel viewBox="0 0 220 232" aria-hidden="true" $cor={cor}>
            <circle
              cx="110"
              cy="110"
              r="84"
              fill="none"
              stroke={brilho}
              strokeWidth="1"
              opacity="0.75"
            />
            {/* dezena completa (ou terço concluído): auréola e brilho correndo o fio */}
            {(contas === 10 || terminou) && (
              <g
                className="brilho"
                key={terminou ? 'fim' : `dezena-${misterio}`}
              >
                <circle
                  className="aureola"
                  cx="110"
                  cy="110"
                  r="84"
                  fill="none"
                  stroke={OURO}
                  strokeWidth="18"
                  opacity="0"
                />
                <circle
                  className="varredura"
                  cx="110"
                  cy="110"
                  r="84"
                  fill="none"
                  stroke={OURO_CLARO}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${RASTRO} ${FIO - RASTRO}`}
                  opacity="0"
                />
              </g>
            )}
            <g data-dezena={contas === 10 || terminou}>
              <Conta
                x={110}
                y={26}
                r={10.5}
                ordem={0}
                acesa={contas > 0 || terminou}
              />
              {contasAnel.map((p, i) => (
                <Conta
                  key={i}
                  x={p.x}
                  y={p.y}
                  r={8}
                  ordem={i + 1}
                  acesa={i < contas || terminou}
                  atual={!terminou && i === contas}
                />
              ))}
            </g>
            <text className="numero" x="110" y="112" textAnchor="middle">
              {terminou ? '5/5' : `${misterio + 1}º`}
            </text>
            <text className="rotulo" x="110" y="134" textAnchor="middle">
              {terminou ? 'mistérios' : 'mistério'}
            </text>
            {/* a cruz pendurada no fio, em traço fino com as pontas arrematadas */}
            <path
              d="M110 194V226M100.5 205H119.5M107.8 226H112.2M100.5 202.8V207.2M119.5 202.8V207.2"
              fill="none"
              stroke={brilho}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </Anel>
          {terminou && (
            <Festa aria-hidden="true">
              {FAISCAS.map((f, i) => (
                <Faisca key={i} style={f.estilo}>
                  <svg viewBox="0 0 10 10" focusable="false">
                    {f.cruz ? (
                      <path
                        d="M5 .6v8.8M1.9 3.6h6.2"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    ) : (
                      <path
                        d="M5 0C5.4 3.6 6.4 4.6 10 5 6.4 5.4 5.4 6.4 5 10 4.6 6.4 3.6 5.4 0 5 3.6 4.6 4.6 3.6 5 0Z"
                        fill="currentColor"
                      />
                    )}
                  </svg>
                </Faisca>
              ))}
            </Festa>
          )}
        </MolduraAnel>

        <div>
          <Vez aria-live="polite">
            <h3 data-fim={terminou}>
              {terminou ? 'Terço concluído' : dados.lista[misterio].nome}
            </h3>
            <p>{passo}</p>
          </Vez>
          <Botoes>
            {!terminou && contas < 10 && (
              <Botao type="button" $cor={cor} onClick={rezar}>
                Rezei uma Ave-Maria
              </Botao>
            )}
            {!terminou && contas === 10 && (
              <Botao type="button" $cor={cor} onClick={proximo}>
                {misterio === 4 ? 'Concluir o terço' : 'Próximo mistério'}{' '}
                <PiArrowRight aria-hidden="true" />
              </Botao>
            )}
            {(misterio > 0 || contas > 0) && (
              <BotaoLeve type="button" onClick={() => recomecar()}>
                <PiArrowCounterClockwise aria-hidden="true" /> Recomeçar
              </BotaoLeve>
            )}
          </Botoes>
          <Lista $brilho={brilho}>
            {dados.lista.map(({ nome }, i) => (
              <li key={nome} data-atual={i === misterio}>
                <span>
                  {i < misterio ? <PiCheck aria-label="rezado" /> : `${i + 1}º`}
                </span>
                {nome}
              </li>
            ))}
          </Lista>
          <Sugestao>
            Hoje é {DIAS[hoje]}: a Igreja sugere os mistérios{' '}
            {MISTERIOS[DO_DIA[hoje]].nome.toLowerCase()}.
          </Sugestao>
        </div>
      </Corpo>
    </Caixa>
  );
};

export default Terco;
