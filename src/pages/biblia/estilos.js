// Peças visuais que as telas da Bíblia dividem: mesma linguagem de missal das orações
// e da liturgia (serifa de livro, versalete, fio fino, ouro só no detalhe).
import styled, { css } from 'styled-components';
import { Link } from 'react-router-dom';
import { versalete } from '../../styles/pagina';

// o cabeçalho de página é o do site inteiro: as telas da Bíblia e do terço só repassam
export {
  Pagina,
  Topo,
  Titulo,
  Subtitulo,
  versalete,
} from '../../styles/pagina';

export const Sobretitulo = styled.p`
  ${versalete}
  font-size: 1.1rem;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: 2px;
`;

export const TituloSecao = styled.h2`
  ${versalete}
  font-size: 1.15rem;
  color: ${({ theme }) => theme.colors.accent};
  padding: 26px 0 10px;
`;

export const linkDeTexto = css`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 1.05rem;
  color: ${({ theme }) => theme.colors.accent};
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
  text-decoration-color: ${({ theme }) => theme.colors.borderColor};
  transition:
    text-decoration-color 0.2s ease,
    color 0.2s ease;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: ${({ theme }) => theme.colors.titleColor};
      text-decoration-color: currentColor;
    }
  }
`;

export const LinkTexto = styled(Link)`
  ${linkDeTexto}
`;

export const LinkExterno = styled.a`
  ${linkDeTexto}
`;

export const BotaoTexto = styled.button`
  ${linkDeTexto}
`;

export const BotaoPrincipal = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 20px;
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.primary};
  color: #fff;
  font-weight: 600;
  transition: transform 0.15s ease;

  &:active {
    transform: scale(0.97);
  }
`;

export const Linhas = styled.ul`
  list-style: none;

  > li {
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
  }

  > li:first-child {
    border-top: 1px solid ${({ theme }) => theme.colors.borderColor};
  }
`;

export const LinhaLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 60px;
  padding: 10px 2px;
  color: ${({ theme }) => theme.colors.text};
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.2s ease;

  &:active {
    background: ${({ theme }) => theme.colors.sky};
  }

  > svg {
    flex: 0 0 auto;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

export const TextoLinha = styled.span`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.22rem;
    font-weight: 600;
    line-height: 1.3;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  small {
    font-size: 0.98rem;
    font-style: italic;
    line-height: 1.45;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

export const Barra = styled.span`
  display: block;
  height: 4px;
  margin-top: 6px;
  border-radius: 2px;
  background: ${({ theme }) => theme.colors.borderColor};
  overflow: hidden;

  &::after {
    content: '';
    display: block;
    width: ${({ $pct }) => $pct}%;
    height: 100%;
    background: ${({ theme }) => theme.colors.gold};
    transition: width 0.4s ease;
  }
`;

export const Aviso = styled.div`
  text-align: center;
  padding: 32px 8px;
  color: ${({ theme }) => theme.colors.text};
  font-size: 1.05rem;
  line-height: 1.6;

  p + p,
  p + a,
  p + button {
    margin-top: 12px;
  }
`;

export const Esqueleto = styled.div`
  height: ${({ $altura }) => $altura}px;
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.borderColor};
  opacity: 0.6;
  margin-bottom: 12px;
`;

export const Credito = styled.p`
  margin-top: 32px;
  text-align: center;
  font-size: 0.82rem;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.textSecondary};

  a {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

// Tom de fundo de uma marcação, mais escuro no tema escuro
export const fundoMarcacao = (theme, cor) =>
  theme.modo === 'escuro' ? cor.escuro : cor.claro;
