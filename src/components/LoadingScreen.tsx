import React from 'react';
import styled, { keyframes } from 'styled-components';
import { BaseComponentProps } from '../types';

interface LoadingScreenProps extends BaseComponentProps {
  message?: string;
  variant?: 'fullscreen' | 'inline';
}

// Enquanto a página chega: a cruz do logo, em traço fino, respirando devagar.
// Só aparece se a espera passar de um instante, para a troca rápida de página não piscar.

const surgir = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const respirar = keyframes`
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
`;

const Caixa = styled.div<{ $tela: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--esp-3);
  padding: var(--topo-pagina) var(--borda-pagina) var(--esp-8);
  /* ocupa a tela: sem isto o rodapé subia para baixo do topo e descia de novo ao chegar a página */
  min-height: 100vh;
  min-height: 100svh;
  background: var(--fundo-pagina, ${({ theme }) => theme.colors.background});
  text-align: center;
  opacity: 0;
  animation: ${surgir} var(--tempo-lento) var(--curva) 280ms forwards;

  ${({ $tela, theme }) =>
    $tela &&
    `
    position: fixed;
    inset: 0;
    z-index: ${theme.zIndex.modal || 1000};
  `}

  svg {
    width: 22px;
    height: 30px;
    color: ${({ theme }) => theme.colors.gold};
    animation: ${respirar} 1.8s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    opacity: 1;
    animation: none;

    svg {
      animation: none;
    }
  }
`;

const Aviso = styled.p`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.2rem;
  font-style: italic;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Complemento = styled.p`
  font-size: var(--tipo-nota);
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Carregando...',
  variant = 'fullscreen',
  className,
  ...props
}) => (
  <Caixa
    $tela={variant === 'fullscreen'}
    className={className}
    role="status"
    {...props}
  >
    <svg
      viewBox="0 0 22 30"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M11 2V28M3 11H19M8.6 28H13.4M3 9.2V12.8M19 9.2V12.8" />
    </svg>

    <Aviso>{message}</Aviso>

    {variant === 'fullscreen' && (
      <Complemento>Preparando conteúdo espiritual para você...</Complemento>
    )}
  </Caixa>
);

export default LoadingScreen;
