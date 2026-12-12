import styled, { css } from 'styled-components';

// As páginas em que o site explica a si mesmo (privacidade e termos de uso):
// seções curtas numa coluna de leitura, no mesmo tom de carta da página Sobre.

const linkDeTexto = css`
  a {
    color: ${({ theme }) => theme.colors.accent};
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

/** A data da última revisão, logo abaixo do subtítulo */
export const Revisao = styled.p`
  margin-top: var(--esp-4);
  font-size: var(--tipo-nota);
  font-style: italic;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Secao = styled.section`
  margin-top: var(--esp-7);

  &:first-of-type {
    margin-top: 0;
  }
`;

export const TituloSecao = styled.h2`
  font-size: clamp(1.45rem, 4.6vw, 1.7rem);
  line-height: 1.15;
  color: ${({ theme }) => theme.colors.titleColor};
`;

export const Texto = styled.p`
  margin-top: var(--esp-3);
  font-size: 1.12rem;
  line-height: 1.75;
  color: ${({ theme }) => theme.colors.text};

  ${linkDeTexto}
`;

export const Lista = styled.ul`
  list-style: none;
  margin-top: var(--esp-3);
  display: grid;
  gap: var(--esp-2);

  li {
    position: relative;
    padding-left: 22px;
    font-size: 1.12rem;
    line-height: 1.65;
    color: ${({ theme }) => theme.colors.text};
  }

  /* um tracinho de ouro no lugar da bolinha */
  li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0.82em;
    width: 10px;
    height: 1px;
    background: ${({ theme }) => theme.colors.gold};
  }

  strong {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  ${linkDeTexto}
`;
