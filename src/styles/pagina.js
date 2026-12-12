import styled, { css } from 'styled-components';

// A abertura de toda página do site: a mesma coluna, a mesma distância do topo,
// o mesmo título. As medidas vêm das variáveis do :root (GlobalStyles.js).
// Página nova importa daqui em vez de declarar o próprio cabeçalho.

const LARGURAS = {
  leitura: 'calc(var(--medida) + 2 * var(--borda-pagina))', // texto corrido: umas 70 letras por linha
  coluna: 'var(--coluna)', // listas simples
  larga: 'var(--coluna-larga)', // listas em duas colunas
  pagina: 'var(--pagina)', // calendário, vitrines, a home
};

/** Versalete: os rótulos pequenos do site (datas, grupos de lista, referências) */
export const versalete = css`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 600;
  font-variant: small-caps;
  letter-spacing: 0.06em;
`;

/** Como um controle responde ao dedo: afunda um pouco e volta desacelerando */
export const toque = css`
  transition:
    transform var(--tempo-toque) var(--curva),
    background-color var(--tempo) var(--curva),
    border-color var(--tempo) var(--curva),
    color var(--tempo) var(--curva);

  &:active {
    transform: scale(0.98);
  }

  @media (prefers-reduced-motion: reduce) {
    &:active {
      transform: none;
    }
  }
`;

export const Pagina = styled.div`
  max-width: ${({ $largura }) => LARGURAS[$largura] || LARGURAS.coluna};
  margin: 0 auto;
  padding: var(--topo-pagina) var(--borda-pagina) var(--esp-8);
`;

export const Topo = styled.header`
  text-align: center;
  margin-bottom: var(--esp-6);

  /* o filete de ouro que fecha a abertura nas páginas de leitura */
  ${({ $filete, theme }) =>
    $filete &&
    css`
      &::after {
        content: '';
        display: block;
        width: 44px;
        height: 1px;
        margin: var(--esp-5) auto 0;
        background: ${theme.colors.gold};
      }
    `}
`;

export const Titulo = styled.h1`
  font-size: var(--tipo-pagina);
  line-height: 1.05;
  color: ${({ theme }) => theme.colors.titleColor};
`;

export const Subtitulo = styled.p`
  max-width: 32em;
  margin: var(--esp-3) auto 0;
  font-size: 1.15rem;
  font-style: italic;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

/** Título de seção dentro da página */
export const TituloDeSecao = styled.h2`
  font-size: var(--tipo-secao);
  line-height: 1.1;
  color: ${({ theme }) => theme.colors.titleColor};
`;
