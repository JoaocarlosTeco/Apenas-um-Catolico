import { createGlobalStyle } from 'styled-components';

// Visual de missal: papel marfim, azul-marinho, ouro velho só em detalhes,
// texto longo em serifa de livro e cantos quase retos. Sem sombras nem gradientes.
//
// O site inteiro fala com duas famílias: Cormorant Garamond nos títulos e EB Garamond no
// resto, controles incluídos (a "Garamond de Controles" é a mesma EB Garamond, um pouco
// maior, declarada em fontes.css). As medidas de tipo, espaço e movimento ficam nas
// variáveis do :root, mais abaixo: página nova usa essas, não inventa as próprias.

const breakpoints = {
  mobile: '768px',
  tablet: '1024px',
  desktop: '1200px',
  large: '1440px',
};

const fonts = {
  heading: "'Cormorant Garamond', Georgia, serif",
  body: "'EB Garamond', Georgia, serif",
  ui: "'Garamond de Controles', 'EB Garamond', Georgia, serif",
  sizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
  },
};

const spacing = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  xxl: '3rem',
  '2xl': '3rem',
  '3xl': '4rem',
  '4xl': '5rem',
  '5xl': '6rem',
  section: '4rem',
  container: '2rem',
};

const transitions = {
  fast: '0.2s ease',
  normal: '0.3s ease',
  slow: '0.5s ease',
};

const zIndex = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modal: 1040,
  tooltip: 1050,
};

const borderRadius = {
  sm: '2px',
  md: '3px',
  lg: '4px',
  xl: '4px',
  xxl: '6px',
  pill: '3px',
};

const fontSize = {
  xs: '0.75rem',
  sm: '0.875rem',
  md: '1rem',
  lg: '1.25rem',
  xl: '1.5rem',
  xxl: '2rem',
};

export const lightTheme = {
  modo: 'claro',
  colors: {
    primary: '#16325C',
    secondary: '#24467A',
    background: '#F6F2EA',
    cardBackground: '#FFFDF8',
    surface: '#FFFDF8',
    text: '#1F2430',
    textLight: '#5E6370',
    textSecondary: '#5E6370',
    white: '#FFFFFF',
    error: '#9B2C2C',
    borderColor: '#DDD5C4',
    headerBg: 'rgba(16, 32, 60, 0.97)',
    footerBg: '#10203C',
    accent: '#24467A',
    gold: '#9C7C38',
    sky: '#ECE6DA',
    titleColor: '#14284B',
    success: '#2E6B45',
    warning: '#8A6116',
    info: '#24467A',
  },
  zIndex,
  borderRadius,
  fontSize,
  breakpoints,
  fonts,
  spacing,
  transitions,
};

export const darkTheme = {
  modo: 'escuro',
  colors: {
    primary: '#2C4C7E',
    secondary: '#9DB7DB',
    background: '#0F1520',
    cardBackground: '#161D2A',
    surface: '#161D2A',
    text: '#E8E2D5',
    textLight: '#A8A396',
    textSecondary: '#A8A396',
    white: '#FFFFFF',
    error: '#E59A9A',
    borderColor: '#2A3240',
    headerBg: 'rgba(10, 14, 22, 0.97)',
    footerBg: '#0A0E16',
    accent: '#9DB7DB',
    gold: '#C8A963',
    sky: '#1C2433',
    titleColor: '#EFE8D8',
    success: '#7FB892',
    warning: '#D9B56A',
    info: '#9DB7DB',
  },
  zIndex,
  borderRadius,
  fontSize,
  breakpoints,
  fonts,
  spacing,
  transitions,
};

const GlobalStyles = createGlobalStyle`
  :root {
    /* tipo: um passo para cada papel na página */
    --tipo-abertura: clamp(2.1rem, 7.4vw, 3.4rem);
    --tipo-pagina: clamp(2.3rem, 7.5vw, 3rem);
    --tipo-secao: clamp(1.6rem, 5vw, 2.1rem);
    --tipo-item: 1.4rem;
    --tipo-leitura: 1.22rem;
    --tipo-corpo: 1.08rem;
    --tipo-nota: 1rem;
    --tipo-versalete: 1.05rem;

    /* espaço: sempre um destes */
    --esp-1: 4px;
    --esp-2: 8px;
    --esp-3: 12px;
    --esp-4: 16px;
    --esp-5: 24px;
    --esp-6: 32px;
    --esp-7: 48px;
    --esp-8: 72px;
    --esp-9: 104px;

    /* larguras: a coluna de leitura, a de listas e a página cheia */
    --medida: 34rem;
    --coluna: 720px;
    --coluna-larga: 880px;
    --pagina: 1120px;
    --topo-pagina: 96px;

    /* Áreas seguras do aparelho: o entalhe em cima e o risco de início embaixo. Só têm valor
       com viewport-fit=cover (public/index.html); num navegador comum valem zero. */
    --seguro-topo: env(safe-area-inset-top, 0px);
    --seguro-baixo: env(safe-area-inset-bottom, 0px);

    /* a margem da página nunca fica atrás do entalhe com o celular deitado */
    --borda-pagina: max(16px, env(safe-area-inset-left, 0px), env(safe-area-inset-right, 0px));

    /* movimento: um toque, uma troca, uma entrada. Sempre desacelerando, nunca quicando */
    --tempo-toque: 120ms;
    --tempo: 220ms;
    --tempo-pagina: 320ms;
    --tempo-lento: 480ms;
    --curva: cubic-bezier(0.22, 1, 0.36, 1);

    /* altura da barra de navegação de baixo no celular (56 de toque + 1 de borda) */
    --barra-inferior: 57px;

    @media (min-width: 768px) {
      --borda-pagina: max(24px, env(safe-area-inset-left, 0px), env(safe-area-inset-right, 0px));
      --topo-pagina: 124px;
    }
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;
  }

  html {
    height: 100%;
  }

  body {
    font-family: ${props => props.theme.fonts.body};
    font-size: 1.08rem;
    background-color: var(--fundo-pagina, ${props => props.theme.colors.background});
    color: ${props => props.theme.colors.text};
    line-height: 1.65;
    height: 100%;
    overflow-x: hidden;
    font-feature-settings: 'kern', 'liga', 'onum';
    -webkit-font-smoothing: antialiased;
    -webkit-text-size-adjust: 100%;
    caret-color: ${props => props.theme.colors.gold};
    accent-color: ${props => props.theme.colors.primary};
  }

  h1, h2, h3 {
    font-family: ${props => props.theme.fonts.heading};
    font-weight: 600;
    letter-spacing: 0;
    text-wrap: balance;
  }

  p, li, blockquote {
    text-wrap: pretty;
  }

  /* controles e navegação na mesma serifa do livro, com algarismos alinhados */
  button, input, select, textarea, nav, label {
    font-family: ${props => props.theme.fonts.ui};
    font-feature-settings: 'kern', 'liga', 'lnum';
  }

  /* A barra de navegação de baixo (celular) cobre o fim da página. Quem abre o espaço para ela
     é o rodapé (Footer.tsx), com --barra-inferior: o body tem altura fixa, então um
     padding-bottom aqui não empurrava nada e a última linha do rodapé ficava escondida. */

  #root {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    min-height: 100dvh;
    overflow-x: hidden;
  }

  img {
    max-width: 100%;
    height: auto;
    display: block;
  }

  ::selection {
    background: ${props => props.theme.colors.gold};
    color: #fff;
  }

  a {
    color: ${props => props.theme.colors.accent};
    text-decoration: none;
    text-underline-offset: 0.18em;
    text-decoration-thickness: 1px;
    transition: color var(--tempo) var(--curva);
  }

  @media (hover: hover) and (pointer: fine) {
    a:hover {
      color: ${props => props.theme.colors.titleColor};
    }
  }

  *:focus-visible {
    outline: 2px solid ${props => props.theme.colors.accent};
    outline-offset: 2px;
  }

  button {
    border: none;
    background: none;
    cursor: pointer;
  }

  /* O toque dispara na hora: sem isto alguns navegadores esperam para ver se vem um segundo
     toque (o do zoom) antes de avisar o clique. */
  a,
  button,
  summary,
  [role='button'],
  [role='tab'] {
    touch-action: manipulation;
  }

  /* Botão não é texto: segurar o dedo nele não seleciona o rótulo. O texto das páginas
     (leituras, orações, versículos) continua podendo ser selecionado e copiado. */
  button,
  summary,
  [role='tab'] {
    user-select: none;
    -webkit-user-select: none;
  }

  /* Resposta ao toque: tudo que se toca esmaece na hora (o realce azul do navegador
     está desligado lá em cima, então é este o sinal de que o toque pegou). */
  a:active,
  button:active:not(:disabled),
  [role='button']:active {
    opacity: 0.7;
  }

  * {
    scrollbar-width: thin;
    scrollbar-color: ${props => props.theme.colors.borderColor} transparent;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

export default GlobalStyles;
