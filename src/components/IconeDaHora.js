import React from 'react';
import styled, { keyframes } from 'styled-components';

// O ícone do bloco "Agora" da home, animado conforme a hora: o sol nascendo de manhã,
// o sino do Angelus balançando ao meio-dia e às seis, as contas do terço girando à tarde
// e a lua com estrelas piscando à noite.

const balancarSino = keyframes`
  0%, 100% { transform: rotate(0deg); }
  15% { transform: rotate(16deg); }
  35% { transform: rotate(-13deg); }
  55% { transform: rotate(9deg); }
  75% { transform: rotate(-5deg); }
`;

const badalo = keyframes`
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-2px); }
  40% { transform: translateX(2px); }
`;

const nascer = keyframes`
  0%, 100% { transform: translateY(2px); }
  50% { transform: translateY(-1px); }
`;

const girar = keyframes`
  to { transform: rotate(360deg); }
`;

const piscar = keyframes`
  0%, 100% { opacity: 0.2; }
  50% { opacity: 1; }
`;

const Icone = styled.svg`
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  overflow: visible;
  color: ${({ theme }) => theme.colors.gold};

  .sino {
    transform-box: fill-box;
    transform-origin: 50% 8%;
    animation: ${balancarSino} 2.6s ease-in-out infinite;
  }

  .badalo {
    transform-box: fill-box;
    transform-origin: 50% 0;
    animation: ${badalo} 2.6s ease-in-out infinite;
  }

  .sol {
    animation: ${nascer} 4s ease-in-out infinite;
  }

  .contas {
    transform-box: view-box;
    transform-origin: 17px 17px;
    animation: ${girar} 18s linear infinite;
  }

  .conta {
    fill: ${({ theme }) => theme.colors.background};
  }

  .estrela {
    animation: ${piscar} 2.4s ease-in-out infinite;
  }

  .estrela:nth-of-type(2) {
    animation-delay: -0.8s;
  }

  .estrela:nth-of-type(3) {
    animation-delay: -1.6s;
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      animation: none !important;
    }
  }
`;

// Todos no mesmo traço das medalhas e dos enfeites do tempo: contorno fino em ouro, sem forma cheia.
const TRACO = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

const IconeDaHora = ({ tipo }) => {
  if (tipo === 'sino')
    return (
      <Icone viewBox="0 0 34 34" aria-hidden="true">
        <g className="sino">
          <circle cx="17" cy="4.8" r="1.7" {...TRACO} strokeWidth="1.1" />
          <path
            d="M9.6 24C9.6 15 11.6 8 17 8C22.4 8 24.4 15 24.4 24L27 26.6H7Z"
            {...TRACO}
          />
          <path d="M10 21.6H24" {...TRACO} strokeWidth="0.9" opacity="0.7" />
          <circle
            className="badalo"
            cx="17"
            cy="29.6"
            r="1.6"
            fill="currentColor"
          />
        </g>
      </Icone>
    );
  if (tipo === 'sol')
    return (
      <Icone viewBox="0 0 34 34" aria-hidden="true">
        {/* o sol nascendo: meio disco sobre a linha do horizonte, com os raios em leque */}
        <g className="sol">
          <path d="M10 25.4A7 7 0 0 1 24 25.4" {...TRACO} />
          {[-80, -40, 0, 40, 80].map(graus => {
            const a = ((graus - 90) * Math.PI) / 180;
            return (
              <line
                key={graus}
                x1={17 + Math.cos(a) * 10}
                y1={25.4 + Math.sin(a) * 10}
                x2={17 + Math.cos(a) * (graus === 0 ? 14.5 : 13)}
                y2={25.4 + Math.sin(a) * (graus === 0 ? 14.5 : 13)}
                {...TRACO}
                strokeWidth="1.1"
              />
            );
          })}
        </g>
        <path d="M3 27.6H31" {...TRACO} strokeWidth="1.1" />
        <path d="M9 30.6H25" {...TRACO} strokeWidth="0.9" opacity="0.55" />
      </Icone>
    );
  if (tipo === 'terco')
    return (
      <Icone viewBox="0 0 34 34" aria-hidden="true">
        <g className="contas">
          <circle
            cx="17"
            cy="17"
            r="11.4"
            {...TRACO}
            strokeWidth="0.7"
            opacity="0.55"
          />
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i * Math.PI) / 5;
            return (
              <circle
                key={i}
                className="conta"
                cx={17 + Math.cos(a) * 11.4}
                cy={17 + Math.sin(a) * 11.4}
                r="1.9"
                stroke="currentColor"
                strokeWidth="1.1"
              />
            );
          })}
        </g>
        <path d="M17 12.4V21.8M14 15.4H20" {...TRACO} />
      </Icone>
    );
  return (
    <Icone viewBox="0 0 34 34" aria-hidden="true">
      <path d="M21 5A12 12 0 1 0 29 23A10 10 0 1 1 21 5Z" {...TRACO} />
      <path
        className="estrela"
        d="M26 6.2V10.8M23.7 8.5H28.3"
        {...TRACO}
        strokeWidth="1"
      />
      <path
        className="estrela"
        d="M30.6 12.6V15.8M29 14.2H32.2"
        {...TRACO}
        strokeWidth="1"
      />
      <path
        className="estrela"
        d="M22.6 13.2V16.4M21 14.8H24.2"
        {...TRACO}
        strokeWidth="1"
      />
    </Icone>
  );
};

export default IconeDaHora;
