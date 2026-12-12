import React, { useEffect, useId, useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { toque, versalete } from '../styles/pagina';

// Acender uma vela por uma intenção, como na igreja. A vela fica acesa por 24 horas,
// com a chama tremulando e a fumaça subindo, e depois se apaga sozinha.
// A intenção fica só neste aparelho (localStorage); nada é enviado.

const CHAVE = 'vela-intencao';
const DURACAO_MS = 24 * 60 * 60 * 1000;
const LIMITE = 140;

function lerVela() {
  try {
    const salva = JSON.parse(window.localStorage.getItem(CHAVE) || 'null');
    if (salva && Date.now() - salva.acesaEm < DURACAO_MS) return salva;
  } catch {
    // sem localStorage ou dado estragado: começa apagada
  }
  return null;
}

const tremular = keyframes`
  0%, 100% { transform: scale(1, 1) skewX(0deg); }
  25% { transform: scale(0.92, 1.08) skewX(-3deg); }
  50% { transform: scale(1.04, 0.95) skewX(2deg); }
  75% { transform: scale(0.96, 1.05) skewX(-1deg); }
`;

const acender = keyframes`
  from { transform: scale(0.1, 0.1); opacity: 0; }
  to { transform: scale(1, 1); opacity: 1; }
`;

const pulsar = keyframes`
  0%, 100% { opacity: 0.45; transform: scale(1); }
  50% { opacity: 0.75; transform: scale(1.1); }
`;

const subir = keyframes`
  0% { opacity: 0; transform: translateY(10px) scaleX(0.6); }
  25% { opacity: 0.4; }
  100% { opacity: 0; transform: translateY(-24px) scaleX(1.3); }
`;

// Sem caixa em volta: a vela e o texto ficam soltos na página, como o resto da home
const Caixa = styled.section`
  display: grid;
  grid-template-columns: 70px minmax(0, 1fr);
  gap: var(--esp-5);
  align-items: start;

  @media (min-width: 640px) {
    grid-template-columns: 84px minmax(0, 1fr);
    gap: var(--esp-6);
  }

  h2 {
    font-size: var(--tipo-secao);
    line-height: 1.1;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  p {
    margin-top: var(--esp-1);
    font-size: var(--tipo-corpo);
    line-height: 1.55;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  small {
    display: block;
    margin-top: var(--esp-3);
    font-size: var(--tipo-nota);
    font-style: italic;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const Vela = styled.div`
  position: relative;
  justify-self: center;
  width: 70px;
  height: 150px;

  .brilho {
    position: absolute;
    left: 50%;
    top: -10px;
    width: 150px;
    height: 150px;
    margin-left: -75px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(244, 192, 86, 0.2) 0%,
      transparent 65%
    );
    animation: ${pulsar} 3.2s ease-in-out infinite;
  }

  svg {
    color: ${({ theme }) => theme.colors.titleColor};
  }

  .traco {
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  path.traco:not(.cera):not(.prato) {
    fill: none;
  }

  .cera {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#E8E2D5' : '#F6EFDF')};
  }

  .sombra {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#0F1520' : '#14284B')};
    opacity: 0.16;
  }

  .prato {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#C8A963' : '#C9A54C')};
  }

  .lume {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#E3C272' : '#C9A54C')};
  }

  .lume-miolo {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#FBF0CC' : '#F8ECC4')};
  }

  .halo {
    fill: none;
    stroke: ${({ theme }) => (theme.modo === 'escuro' ? '#E3C272' : '#B08C3A')};
    stroke-width: 1.2;
    stroke-linecap: round;
    stroke-dasharray: 0.1 4.4;
    opacity: 0.8;
  }

  .chama {
    transform-box: fill-box;
    transform-origin: 50% 95%;
    animation:
      ${acender} 0.7s ease-out,
      ${tremular} 1.5s ease-in-out 0.7s infinite;
  }

  .fumaca path {
    fill: none;
    stroke: ${({ theme }) => theme.colors.textSecondary};
    stroke-width: 1.2;
    stroke-linecap: round;
    opacity: 0;
    animation: ${subir} 5s ease-out infinite;
  }

  .fumaca path:nth-child(2) {
    animation-delay: 2.5s;
  }

  ${({ $acesa }) =>
    !$acesa &&
    css`
      .brilho {
        display: none;
      }
    `}

  @media (prefers-reduced-motion: reduce) {
    .brilho,
    .chama,
    .fumaca path {
      animation: none;
    }
  }
`;

// A intenção é escrita sobre linhas, como num caderno: sem caixa de formulário
const Formulario = styled.form`
  margin-top: var(--esp-4);
  display: grid;
  gap: var(--esp-2);

  label {
    ${versalete}
    font-size: var(--tipo-versalete);
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  textarea {
    display: block;
    width: 100%;
    min-height: 3.5em;
    padding: 0;
    border: 0;
    border-radius: 0;
    background-color: transparent;
    background-image: linear-gradient(
      to bottom,
      transparent calc(1.75em - 1px),
      ${({ theme }) => theme.colors.borderColor} calc(1.75em - 1px)
    );
    background-size: 100% 1.75em;
    background-position: 0 -0.28em;
    background-attachment: local;
    color: ${({ theme }) => theme.colors.text};
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.25rem;
    font-style: italic;
    font-weight: 500;
    line-height: 1.75;
    resize: none;

    &::placeholder {
      color: ${({ theme }) => theme.colors.textSecondary};
      opacity: 1;
    }

    /* o foco acende as linhas em ouro; o cursor já é dessa cor */
    &:focus-visible {
      outline: none;
      background-image: linear-gradient(
        to bottom,
        transparent calc(1.75em - 1px),
        ${({ theme }) => theme.colors.gold} calc(1.75em - 1px)
      );
    }
  }
`;

const Botao = styled.button`
  ${toque}
  justify-self: start;
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  margin-top: var(--esp-2);
  padding: 0 22px;
  border-radius: 3px;
  font-weight: 600;
  font-size: 1rem;
  background: ${({ theme }) => theme.colors.primary};
  color: #fff;
`;

const BotaoLeve = styled.button`
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-top: var(--esp-2);
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.titleColor};
  text-decoration: underline;
  text-decoration-color: ${({ theme }) => theme.colors.borderColor};
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
`;

// A intenção de quem acendeu, entre aspas, em letra de título
const Intencao = styled.blockquote`
  margin-top: var(--esp-2);
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.35rem;
  font-style: italic;
  font-weight: 500;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.titleColor};
  overflow-wrap: anywhere;

  &::before {
    content: '“';
  }

  &::after {
    content: '”';
  }
`;

function tempoDesde(ms) {
  const horas = Math.floor(ms / 3600000);
  if (horas < 1) return 'acesa há menos de uma hora';
  return horas === 1 ? 'acesa há 1 hora' : `acesa há ${horas} horas`;
}

const VelaDeIntencao = () => {
  const id = useId();
  const [vela, setVela] = useState(lerVela);
  const [texto, setTexto] = useState('');
  const [, setRelogio] = useState(0);

  // de minuto em minuto, atualiza o "acesa há" e apaga a vela depois de 24 horas
  useEffect(() => {
    if (!vela) return undefined;
    const t = setInterval(() => {
      if (Date.now() - vela.acesaEm >= DURACAO_MS) setVela(null);
      else setRelogio(n => n + 1);
    }, 60000);
    return () => clearInterval(t);
  }, [vela]);

  const acenderVela = evento => {
    evento.preventDefault();
    const nova = {
      intencao: texto.trim().slice(0, LIMITE),
      acesaEm: Date.now(),
    };
    setVela(nova);
    setTexto('');
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify(nova));
    } catch {
      // sem localStorage, a vela fica acesa só enquanto a página estiver aberta
    }
  };

  const apagar = () => {
    setVela(null);
    try {
      window.localStorage.removeItem(CHAVE);
    } catch {
      // nada a fazer
    }
  };

  const restante = vela ? DURACAO_MS - (Date.now() - vela.acesaEm) : 0;
  const horasRestantes = Math.max(1, Math.ceil(restante / 3600000));

  return (
    <Caixa aria-labelledby={`${id}-titulo`}>
      <Vela $acesa={Boolean(vela)} aria-hidden="true">
        <span className="brilho" />
        {/* Mesmo traço dos enfeites da home: contorno fino na cor do título,
            cera clara, um lado na sombra e a chama em ouro com o halo pontilhado */}
        <svg
          viewBox="0 0 70 150"
          width="70"
          height="150"
          style={{ position: 'relative', overflow: 'visible' }}
        >
          {vela && (
            <>
              <g className="fumaca" transform="translate(23 -30)">
                <path d="M12 30 C7 22 17 16 11 8 C7 2 14 -4 12 -10" />
                <path d="M12 30 C17 23 7 16 13 9 C17 3 10 -3 13 -9" />
              </g>
              <circle className="halo" cx="35.4" cy="29" r="23" />
              <g transform="translate(35.3 44.6) scale(3.1)">
                <g className="chama">
                  <path
                    className="lume"
                    d="M0 0.6C-3.5 0.1 -3.7 -4.3 0.5 -11C3.1 -6.4 3.6 -0.3 0 0.6Z"
                  />
                  <path
                    className="lume-miolo"
                    d="M0 -0.1C-1.6 -0.5 -1.6 -2.6 0.3 -5.6C1.6 -3.2 1.6 -0.7 0 -0.1Z"
                  />
                </g>
              </g>
            </>
          )}
          <path className="cera" d="M20 55V141H50V55Z" />
          <path className="sombra" d="M43.4 55V141H50V55Z" />
          <path className="traco" strokeWidth="1.2" d="M20 55V141M50 55V141" />
          <ellipse
            className="traco cera"
            strokeWidth="1.2"
            cx="35"
            cy="55"
            rx="15"
            ry="3.4"
          />
          {/* a cera que escorreu */}
          <path
            className="traco cera"
            strokeWidth="1"
            d="M24.6 57.4V68.4C24.6 71.6 28.6 71.6 28.6 68.4V58"
          />
          <path
            className="traco"
            strokeWidth="1.3"
            d="M35 55q1.6 -3.4 0.3 -7.4"
          />
          {/* o pratinho */}
          <path
            className="traco prato"
            strokeWidth="1.1"
            d="M10.5 140.8H59.5C57.4 145.6 49 148.4 35 148.4C21 148.4 12.6 145.6 10.5 140.8Z"
          />
        </svg>
      </Vela>

      <div aria-live="polite">
        <h2 id={`${id}-titulo`}>
          {vela ? 'Sua vela está acesa' : 'Acenda uma vela'}
        </h2>
        {vela ? (
          <>
            {vela.intencao ? (
              <Intencao>{vela.intencao}</Intencao>
            ) : (
              <p>Por todas as intenções que você leva no coração.</p>
            )}
            <small>
              {tempoDesde(Date.now() - vela.acesaEm)}, apaga em {horasRestantes}{' '}
              {horasRestantes === 1 ? 'hora' : 'horas'}.
            </small>
            <BotaoLeve type="button" onClick={apagar}>
              Acender outra
            </BotaoLeve>
          </>
        ) : (
          <>
            <p>
              Como na igreja: deixe uma intenção e a vela fica acesa por um dia.
            </p>
            <Formulario onSubmit={acenderVela}>
              <label htmlFor={`${id}-intencao`}>Sua intenção (opcional)</label>
              <textarea
                id={`${id}-intencao`}
                value={texto}
                maxLength={LIMITE}
                rows={2}
                placeholder="Pela saúde da minha mãe"
                onChange={evento => setTexto(evento.target.value)}
              />
              <Botao type="submit">Acender a vela</Botao>
            </Formulario>
            <small>A intenção fica só neste aparelho, ninguém mais vê.</small>
          </>
        )}
      </div>
    </Caixa>
  );
};

export default VelaDeIntencao;
