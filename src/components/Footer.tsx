import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import {
  PiArrowUpRight,
  PiEnvelopeSimple,
  PiGithubLogo,
  PiInstagramLogo,
} from 'react-icons/pi';
import Logo from './Logo';

// O rodapé fecha a página como o colofão de um livro: o nome, uma frase, os contatos
// e as listas em versalete. Usa a mesma coluna das páginas, para alinhar com o texto de cima.
const OURO = '#d9bb6a';

const Rodape = styled.footer`
  position: relative;
  background: ${({ theme }) => theme.colors.footerBg};
  color: rgba(255, 255, 255, 0.82);
  padding: var(--esp-8) var(--borda-pagina) var(--esp-6);

  /* no celular a barra de navegação fica por cima do fim da página: o rodapé desce o bastante
     para a última linha aparecer acima dela */
  @media (max-width: 768px) {
    padding-bottom: calc(
      var(--esp-5) + var(--barra-inferior) + var(--seguro-baixo)
    );
  }

  /* filete dourado no alto do rodapé */
  &::before {
    content: '';
    position: absolute;
    inset: 0 0 auto 0;
    height: 1px;
    background: #b8924a;
  }

  a {
    color: rgba(255, 255, 255, 0.82);
    transition: color var(--tempo) var(--curva);
  }

  @media (hover: hover) and (pointer: fine) {
    a:hover {
      color: ${OURO};
    }
  }
`;

const Grade = styled.div`
  max-width: calc(var(--pagina) - 2 * var(--borda-pagina));
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--esp-7) var(--esp-5);

  @media (min-width: 769px) {
    grid-template-columns: 1.5fr 1fr 1fr 1fr;
    gap: var(--esp-6);
  }
`;

const Sobre = styled.div`
  grid-column: 1 / -1;

  @media (min-width: 769px) {
    grid-column: auto;
  }

  p {
    margin-top: var(--esp-4);
    max-width: 21em;
    font-size: var(--tipo-corpo);
    line-height: 1.6;
  }
`;

// os contatos são só o desenho, sem caixa: o primeiro encosta na margem do texto
const Redes = styled.div`
  display: flex;
  gap: var(--esp-1);
  margin: var(--esp-3) 0 0 -11px;

  a {
    width: 44px;
    height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 1.35rem;
  }
`;

const Coluna = styled.nav<{ $soNoComputador?: boolean }>`
  /* no celular a barra de baixo já leva a todas as páginas: a lista só se repetiria */
  display: ${({ $soNoComputador }) => ($soNoComputador ? 'none' : 'block')};

  @media (min-width: 769px) {
    display: block;
  }

  /* versalete dourado, como os outros rótulos do site */
  h2 {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.15rem;
    font-weight: 600;
    font-variant: small-caps;
    letter-spacing: 0.06em;
    color: ${OURO};
    margin-bottom: var(--esp-2);
  }

  ul {
    list-style: none;
  }

  a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 36px;
    font-size: 1rem;
    line-height: 1.3;
  }
`;

const Base = styled.div`
  max-width: calc(var(--pagina) - 2 * var(--borda-pagina));
  margin: var(--esp-7) auto 0;
  padding-top: var(--esp-5);
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--esp-1) var(--esp-5);
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.62);

  a {
    text-decoration: underline;
    text-decoration-color: rgba(255, 255, 255, 0.3);
  }
`;

/* os dois links de regra do site: área de toque maior que a letra */
const Legais = styled.nav`
  display: flex;
  gap: var(--esp-4);

  a {
    position: relative;
  }

  a::after {
    content: '';
    position: absolute;
    inset: -12px -6px;
  }
`;

const NAVEGAR = [
  { rotulo: 'Liturgia Diária', to: '/liturgia-diaria' },
  { rotulo: 'Bíblia', to: '/biblia' },
  { rotulo: 'Laudes', to: '/laudes' },
  { rotulo: 'Orações', to: '/oracao' },
  { rotulo: 'Terço', to: '/terco' },
  { rotulo: 'Calendário', to: '/calendario' },
  { rotulo: 'Blog', to: '/blog' },
  { rotulo: 'Sobre', to: '/sobre' },
];

const SANTOS = [
  { rotulo: 'São Francisco de Assis', to: '/santos/sao-francisco' },
  { rotulo: 'Santa Teresinha', to: '/santos/santa-teresinha' },
  { rotulo: 'São Padre Pio', to: '/santos/padre-pio' },
  { rotulo: 'Nossa Senhora', to: '/santos/nossa-senhora' },
];

const IGREJA = [
  {
    rotulo: 'Vaticano',
    href: 'https://www.vatican.va/content/vatican/pt.html',
  },
  { rotulo: 'CNBB', href: 'https://www.cnbb.org.br' },
  {
    rotulo: 'Catecismo',
    href: 'https://www.vatican.va/archive/cathechism_po/index_new/prima-pagina-cic_po.html',
  },
];

const Footer: React.FC = () => (
  <Rodape>
    <Grade>
      <Sobre>
        <Logo tamanho={40} />
        <p>
          Um espaço para rezar todos os dias: a liturgia de hoje, a vida dos
          santos e orações para cada momento.
        </p>
        <Redes>
          <a
            href="https://www.instagram.com/joaotdev/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <PiInstagramLogo />
          </a>
          <a
            href="https://github.com/JoaocarlosTeco/Apenas-um-Catolico"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Código no GitHub"
          >
            <PiGithubLogo />
          </a>
          <a href="mailto:joao.carlosdev23@gmail.com" aria-label="E-mail">
            <PiEnvelopeSimple />
          </a>
        </Redes>
      </Sobre>

      <Coluna aria-label="Páginas" $soNoComputador>
        <h2>Navegar</h2>
        <ul>
          {NAVEGAR.map(item => (
            <li key={item.to}>
              <Link to={item.to}>{item.rotulo}</Link>
            </li>
          ))}
        </ul>
      </Coluna>

      <Coluna aria-label="Santos">
        <h2>Santos</h2>
        <ul>
          {SANTOS.map(item => (
            <li key={item.to}>
              <Link to={item.to}>{item.rotulo}</Link>
            </li>
          ))}
        </ul>
      </Coluna>

      <Coluna aria-label="Links da Igreja">
        <h2>Igreja</h2>
        <ul>
          {IGREJA.map(item => (
            <li key={item.href}>
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                {item.rotulo} <PiArrowUpRight aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </Coluna>
    </Grade>

    <Base>
      <span>© {new Date().getFullYear()} Apenas um Católico</span>
      <Legais aria-label="Privacidade e termos">
        <Link to="/privacidade">Privacidade</Link>
        <Link to="/termos">Termos de uso</Link>
      </Legais>
      <span>
        Liturgia via{' '}
        <a
          href="https://github.com/Dancrf/liturgia-diaria"
          target="_blank"
          rel="noopener noreferrer"
        >
          API liturgia-diaria
        </a>
      </span>
    </Base>
  </Rodape>
);

export default Footer;
