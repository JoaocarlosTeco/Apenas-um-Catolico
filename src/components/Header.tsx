import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Link, NavLink, useLocation } from 'react-router-dom';
import type { IconType } from 'react-icons';
import {
  PiArticle,
  PiBookBookmark,
  PiBookBookmarkFill,
  PiBookOpenText,
  PiBookOpenTextFill,
  PiCalendarBlank,
  PiCaretRight,
  PiCross,
  PiDotsThreeOutline,
  PiDotsThreeOutlineFill,
  PiHandsPraying,
  PiHandsPrayingFill,
  PiHouse,
  PiHouseFill,
  PiInfo,
  PiList,
  PiMoon,
  PiStarFour,
  PiSunDim,
  PiSunHorizon,
  PiX,
} from 'react-icons/pi';
import Logo from './Logo';
import { useTheme } from '../context/ThemeContext';

interface Destino {
  to: string;
  rotulo: string;
  descricao: string;
  Icone: IconType;
}

const DESTINOS: Destino[] = [
  { to: '/liturgia-diaria', rotulo: 'Liturgia', descricao: 'Leituras e orações da Missa de hoje', Icone: PiBookOpenText },
  { to: '/biblia', rotulo: 'Bíblia', descricao: 'Leitura, busca, marcações e planos', Icone: PiBookBookmark },
  { to: '/laudes', rotulo: 'Laudes', descricao: 'Roteiro da oração da manhã', Icone: PiSunHorizon },
  { to: '/santos', rotulo: 'Santos', descricao: 'Vida, linha do tempo e oração', Icone: PiStarFour },
  { to: '/oracao', rotulo: 'Orações', descricao: 'Orações tradicionais para cada momento', Icone: PiHandsPraying },
  { to: '/terco', rotulo: 'Terço', descricao: 'Conta por conta, com os mistérios do dia', Icone: PiCross },
  { to: '/calendario', rotulo: 'Calendário', descricao: 'Festas e tempos do ano litúrgico', Icone: PiCalendarBlank },
  { to: '/blog', rotulo: 'Blog', descricao: 'Reflexões e textos', Icone: PiArticle },
  { to: '/sobre', rotulo: 'Sobre', descricao: 'Quem faz o Apenas um Católico', Icone: PiInfo },
];

/* ---------- Barra do topo ---------- */

const Barra = styled.header`
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 1000;
  /* instalado no iPhone o site vai até a borda de cima: o topo desce o tamanho do entalhe */
  padding-top: var(--seguro-topo);
  /* as páginas dos santos trocam a cor do topo por --topo-fundo */
  background: var(--topo-fundo, ${({ theme }) => theme.colors.headerBg});
  transition: background var(--tempo-pagina) var(--curva);
  backdrop-filter: saturate(160%) blur(12px);
  -webkit-backdrop-filter: saturate(160%) blur(12px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
`;

// a mesma coluna das páginas: o logo começa onde o texto começa
const Conteudo = styled.div`
  max-width: var(--pagina);
  height: 64px;
  margin: 0 auto;
  padding: 0 var(--borda-pagina);
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Marca = styled(Link)`
  display: flex;
  align-items: center;
  margin-right: auto;
  color: #fff;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: #fff;
    }
  }
`;

const NavTopo = styled.nav`
  display: none;
  align-items: center;
  margin-right: 8px;

  @media (min-width: 1024px) {
    display: flex;
  }

  /* cada página do menu é uma palavra; a aberta ganha um fio de ouro, como as abas da liturgia */
  a {
    position: relative;
    padding: 10px 11px;
    color: rgba(255, 255, 255, 0.76);
    font-size: 1rem;
    font-weight: 500;
    transition: color var(--tempo) var(--curva);

    &::after {
      content: '';
      position: absolute;
      left: 11px;
      right: 11px;
      bottom: 5px;
      height: 1px;
      background: #d9bb6a;
      opacity: 0;
      transform: scaleX(0.4);
      transition: opacity var(--tempo) var(--curva), transform var(--tempo) var(--curva);
    }

    @media (hover: hover) and (pointer: fine) {
      &:hover {
        color: #fff;
      }
    }

    @media (hover: hover) and (pointer: fine) {
      &:hover::after {
        opacity: 0.55;
        transform: none;
      }
    }

    &.active {
      color: #fff;
    }

    &.active::after {
      opacity: 1;
      transform: none;
    }
  }
`;

const BotaoIcone = styled.button`
  width: 44px;
  height: 44px;
  margin-right: -10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 3px;
  color: rgba(255, 255, 255, 0.86);
  font-size: 1.3rem;
  transition: color var(--tempo) var(--curva);

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: #d9bb6a;
    }
  }
`;

const BotaoMenu = styled(BotaoIcone)`
  display: none;

  @media (min-width: 769px) and (max-width: 1023px) {
    display: inline-flex;
  }
`;

/* ---------- Barra inferior (celular) ---------- */

const BarraInferior = styled.nav`
  position: fixed;
  inset: auto 0 0 0;
  z-index: 1000;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  padding: 0 8px var(--seguro-baixo);
  --fio: ${({ theme }) => theme.colors.gold};
  background: var(--barra-fundo, ${({ theme }) => (theme.modo === 'escuro' ? 'rgba(10, 15, 24, 0.94)' : 'rgba(255, 253, 248, 0.94)')});
  backdrop-filter: saturate(160%) blur(12px);
  -webkit-backdrop-filter: saturate(160%) blur(12px);
  border-top: 1px solid ${({ theme }) => theme.colors.borderColor};

  @media (min-width: 769px) {
    display: none;
  }
`;

const itemInferior = `
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-height: 56px;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  transition: color var(--tempo) var(--curva);
  /* é barra de aplicativo: segurar o dedo não abre o menu de link nem seleciona o nome */
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;

  svg {
    width: 24px;
    height: 24px;
  }

  /* o fio que marca a aba aberta: fica na borda de cima da barra */
  &::before {
    content: '';
    position: absolute;
    top: -1px;
    left: 50%;
    width: 28px;
    height: 2px;
    margin-left: -14px;
    background: var(--barra-destaque, var(--fio));
    transform: scaleX(0);
    transition: transform var(--tempo) var(--curva);
  }
`;

const ItemInferior = styled(NavLink)`
  ${itemInferior}
  color: var(--barra-texto, ${({ theme }) => theme.colors.textSecondary});

  .cheio {
    display: none;
  }

  &.active {
    color: var(--barra-destaque, ${({ theme }) => theme.colors.titleColor});

    &::before {
      transform: none;
    }

    .cheio {
      display: block;
    }

    .vazio {
      display: none;
    }
  }
`;

const BotaoInferior = styled.button<{ $ativo: boolean }>`
  ${itemInferior}
  color: ${({ theme, $ativo }) =>
    $ativo ? `var(--barra-destaque, ${theme.colors.titleColor})` : `var(--barra-texto, ${theme.colors.textSecondary})`};

  &::before {
    transform: ${({ $ativo }) => ($ativo ? 'none' : 'scaleX(0)')};
  }
`;

/* ---------- Menu completo ---------- */

const Folha = styled.div<{ $aberta: boolean }>`
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  flex-direction: column;
  background: #10203c;
  color: #fff;
  padding: var(--seguro-topo) 16px calc(24px + var(--seguro-baixo));
  overflow-y: auto;
  overscroll-behavior: contain;
  opacity: ${({ $aberta }) => ($aberta ? 1 : 0)};
  visibility: ${({ $aberta }) => ($aberta ? 'visible' : 'hidden')};
  transform: translateY(${({ $aberta }) => ($aberta ? '0' : '12px')});
  transition: opacity var(--tempo) var(--curva), transform var(--tempo-pagina) var(--curva), visibility var(--tempo);
`;

const FolhaTopo = styled.div`
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 640px;
  width: 100%;
  margin: 0 auto;
`;

const ListaMenu = styled.ul`
  list-style: none;
  max-width: 640px;
  width: 100%;
  margin: 8px auto 0;
  border-top: 1px solid rgba(244, 239, 228, 0.16);

  li {
    border-bottom: 1px solid rgba(244, 239, 228, 0.16);
  }

  /* índice de livro: título em serifa, descrição em itálico, sem caixas */
  a {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 4px;
    color: #f4efe4;
    font-family: 'EB Garamond', Georgia, serif;

    &.active {
      color: #fff;
    }

    @media (hover: hover) and (pointer: fine) {
      &:hover {
        color: #fff;
      }
    }

    &.active strong::before {
      content: '';
      display: inline-block;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      margin-right: 8px;
      vertical-align: 4px;
      background: #d9bb6a;
    }

    > svg:first-child {
      width: 22px;
      height: 22px;
      color: #d9bb6a;
      flex-shrink: 0;
      opacity: 0.85;
    }

    > svg:last-child {
      margin-left: auto;
      opacity: 0.4;
    }
  }

  strong {
    display: block;
    font-family: 'Cormorant Garamond', Georgia, serif;
    font-size: 1.4rem;
    font-weight: 600;
    line-height: 1.15;
  }

  small {
    display: block;
    font-size: 0.98rem;
    font-style: italic;
    opacity: 0.7;
  }
`;

const TrocaTema = styled.button`
  max-width: 640px;
  width: 100%;
  margin: 16px auto 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #fff;
  font-size: 1rem;
  font-weight: 600;

  svg {
    width: 22px;
    height: 22px;
  }
`;

const SaltarParaConteudo = styled.a`
  position: absolute;
  left: 8px;
  top: -48px;
  z-index: 2000;
  padding: 8px 16px;
  border-radius: 3px;
  background: #fff;
  color: #122b52;
  font-weight: 600;

  &:focus {
    top: 8px;
  }
`;

const Header: React.FC = () => {
  const [menuAberto, setMenuAberto] = useState(false);
  const { isDarkMode, toggleTheme } = useTheme();
  const location = useLocation();

  // fecha o menu ao trocar de página
  useEffect(() => {
    setMenuAberto(false);
  }, [location.pathname]);

  // Esc fecha o menu e a página de trás não rola enquanto ele está aberto
  useEffect(() => {
    if (!menuAberto) return undefined;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setMenuAberto(false);
    };
    const overflowAntes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', aoTeclar);
    return () => {
      document.body.style.overflow = overflowAntes;
      window.removeEventListener('keydown', aoTeclar);
    };
  }, [menuAberto]);

  const IconeTema = isDarkMode ? PiSunDim : PiMoon;
  const rotuloTema = isDarkMode ? 'Usar tema claro' : 'Usar tema escuro';
  // Início, Liturgia, Bíblia e Orações têm lugar na barra; o resto (Santos, Terço, Laudes...) acende o "Mais"
  const noMenuMais = !['/', '/liturgia-diaria', '/biblia', '/oracao'].some(rota =>
    rota === '/' ? location.pathname === '/' : location.pathname.startsWith(rota)
  );

  return (
    <>
      <SaltarParaConteudo href="#main-content">Pular para o conteúdo</SaltarParaConteudo>

      <Barra>
        <Conteudo>
          <Marca to="/" aria-label="Apenas um Católico, página inicial">
            <Logo tamanho={36} animar />
          </Marca>

          <NavTopo aria-label="Navegação principal">
            {DESTINOS.map(({ to, rotulo }) => (
              <NavLink key={to} to={to}>
                {rotulo}
              </NavLink>
            ))}
          </NavTopo>

          <BotaoIcone type="button" onClick={toggleTheme} aria-label={rotuloTema} title={rotuloTema}>
            <IconeTema />
          </BotaoIcone>
          <BotaoMenu type="button" onClick={() => setMenuAberto(true)} aria-label="Abrir menu" aria-expanded={menuAberto}>
            <PiList />
          </BotaoMenu>
        </Conteudo>
      </Barra>

      <BarraInferior aria-label="Navegação">
        <ItemInferior to="/" end>
          <PiHouse className="vazio" aria-hidden="true" />
          <PiHouseFill className="cheio" aria-hidden="true" />
          Início
        </ItemInferior>
        <ItemInferior to="/liturgia-diaria">
          <PiBookOpenText className="vazio" aria-hidden="true" />
          <PiBookOpenTextFill className="cheio" aria-hidden="true" />
          Liturgia
        </ItemInferior>
        <ItemInferior to="/biblia">
          <PiBookBookmark className="vazio" aria-hidden="true" />
          <PiBookBookmarkFill className="cheio" aria-hidden="true" />
          Bíblia
        </ItemInferior>
        <ItemInferior to="/oracao">
          <PiHandsPraying className="vazio" aria-hidden="true" />
          <PiHandsPrayingFill className="cheio" aria-hidden="true" />
          Orações
        </ItemInferior>
        <BotaoInferior
          type="button"
          $ativo={noMenuMais}
          onClick={() => setMenuAberto(true)}
          aria-expanded={menuAberto}
          aria-controls="menu-completo"
        >
          {noMenuMais ? <PiDotsThreeOutlineFill aria-hidden="true" /> : <PiDotsThreeOutline aria-hidden="true" />}
          Mais
        </BotaoInferior>
      </BarraInferior>

      <Folha
        id="menu-completo"
        $aberta={menuAberto}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!menuAberto}
      >
        <FolhaTopo>
          <Logo tamanho={36} />
          <BotaoIcone type="button" onClick={() => setMenuAberto(false)} aria-label="Fechar menu">
            <PiX />
          </BotaoIcone>
        </FolhaTopo>
        <ListaMenu>
          <li>
            <NavLink to="/" end tabIndex={menuAberto ? 0 : -1}>
              <PiHouse aria-hidden="true" />
              <span>
                <strong>Início</strong>
                <small>O dia de hoje na liturgia</small>
              </span>
              <PiCaretRight aria-hidden="true" />
            </NavLink>
          </li>
          {DESTINOS.map(({ to, rotulo, descricao, Icone }) => (
            <li key={to}>
              <NavLink to={to} tabIndex={menuAberto ? 0 : -1}>
                <Icone aria-hidden="true" />
                <span>
                  <strong>{rotulo}</strong>
                  <small>{descricao}</small>
                </span>
                <PiCaretRight aria-hidden="true" />
              </NavLink>
            </li>
          ))}
        </ListaMenu>
        <TrocaTema type="button" onClick={toggleTheme} tabIndex={menuAberto ? 0 : -1}>
          <IconeTema aria-hidden="true" />
          {rotuloTema}
        </TrocaTema>
      </Folha>
    </>
  );
};

export default Header;
