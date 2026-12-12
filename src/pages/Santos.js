import React, { useMemo } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { Emblema } from '../components/Emblemas';
import { santos } from '../data/santos';
import { somarDias } from '../services/anoLiturgico';
import { diaLiturgico } from '../services/calendarioLiturgico';
import { tom } from './santos/comum';
import { Pagina, Topo, Titulo, Subtitulo } from '../styles/pagina';

// A lista dos santos como o índice de um santoral: a medalha de cada um numa placa com a cor
// da página dele, o nome, a festa com a contagem de dias, quem ele protege e uma frase.
// Fica na ordem das próximas festas, então a de cima é sempre a que está chegando.

const SITE = 'https://joaocarlosteco.github.io/Apenas-um-Catolico';

// a próxima data de cada santo no calendário (para Nossa Senhora, a próxima festa mariana do site)
function proximasFestas(hoje) {
  const faltam = {};
  for (
    let n = 0;
    n <= 366 && Object.keys(faltam).length < santos.length;
    n += 1
  ) {
    const info = diaLiturgico(somarDias(hoje, n));
    [info.principal, ...info.outras].forEach(c => {
      if (c?.santo && !(c.santo in faltam))
        faltam[c.santo] = { dias: n, nome: c.nome, data: info.data };
    });
  }
  return faltam;
}

const quando = n =>
  n === 0 ? 'hoje' : n === 1 ? 'amanhã' : `daqui a ${n} dias`;

// Um índice, não uma pilha de cartões: as entradas ficam soltas na página, separadas por filetes
const Lista = styled.ol`
  list-style: none;
  border-top: 1px solid ${({ theme }) => theme.colors.borderColor};

  li {
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
  }

  @media (min-width: 900px) {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 56px;
    border-top: 0;

    li:nth-child(-n + 2) {
      border-top: 1px solid ${({ theme }) => theme.colors.borderColor};
    }
  }
`;

const Santinho = styled(Link)`
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  gap: 18px;
  height: 100%;
  padding: 22px 0 24px;
  color: ${({ theme }) => theme.colors.text};
  -webkit-tap-highlight-color: transparent;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: ${({ theme }) => theme.colors.text};
    }

    &:hover h2 {
      text-decoration-color: currentColor;
    }
  }

  /* a medalha gira como moeda ao passar o mouse, tocar ou focar pelo teclado */
  &:hover svg,
  &:focus-visible svg,
  &:active svg {
    transform: perspective(400px) rotateY(360deg);
  }

  &:active h2 {
    color: ${({ theme, $cor }) => tom(theme, $cor)};
  }

  @media (min-width: 560px) {
    grid-template-columns: 132px minmax(0, 1fr);
    gap: 26px;
    padding: 30px 0 32px;
  }
`;

// a placa da medalha, na cor de fundo da página do santo
const Placa = styled.div`
  align-self: start;
  aspect-ratio: 3 / 4;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 3px;
  background: ${({ $fundo }) => $fundo};
  border: 1px solid ${({ $borda }) => $borda};
  /* as medalhas desenham parte dos traços com currentColor: usa a tinta da página do santo */
  color: ${({ $tinta }) => $tinta};

  svg {
    width: 82%;
    height: auto;
    transition: transform 0.9s var(--curva);
  }

  @media (prefers-reduced-motion: reduce) {
    svg {
      transition: none;
      transform: none !important;
    }
  }
`;

const Texto = styled.div`
  min-width: 0;

  h2 {
    font-size: clamp(1.5rem, 5.2vw, 1.85rem);
    line-height: 1.15;
    color: ${({ theme }) => theme.colors.titleColor};
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 5px;
    text-decoration-color: transparent;
    transition:
      text-decoration-color var(--tempo) var(--curva),
      color var(--tempo-toque) var(--curva);
  }

  /* a festa vem logo abaixo do nome, como no santoral: a data e quanto falta */
  .quando {
    margin-top: 5px;
    font-size: 1.06rem;
    font-style: italic;
    line-height: 1.4;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  .quando b {
    font-style: normal;
    font-weight: 600;
    color: ${({ theme, $cor }) => tom(theme, $cor)};
  }

  p {
    margin-top: 10px;
    font-size: 1.06rem;
    line-height: 1.55;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  /* a festa mariana que vem a seguir (Guadalupe, Aparecida...) */
  p.festa {
    margin-top: 2px;
    font-style: italic;
    color: ${({ theme }) => theme.colors.text};
  }

  blockquote {
    display: none;
    margin-top: 14px;
    font-size: 1.06rem;
    font-style: italic;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.text};
  }

  blockquote cite {
    display: block;
    margin-top: 2px;
    font-style: normal;
    font-size: 0.98rem;
    font-variant: small-caps;
    letter-spacing: 0.04em;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  @media (min-width: 560px) {
    blockquote {
      display: block;
    }
  }
`;

const Caderno = styled.p`
  max-width: 560px;
  margin: 40px auto 0;
  text-align: center;
  font-size: 1.05rem;
  font-style: italic;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.textSecondary};

  a {
    color: ${({ theme }) => theme.colors.accent};
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

const juntar = lista =>
  lista.length > 1
    ? `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}`
    : lista[0];

const Santos = () => {
  const hoje = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);
  const festas = useMemo(() => proximasFestas(hoje), [hoje]);
  const ordem = useMemo(
    () =>
      [...santos].sort(
        (a, b) => (festas[a.slug]?.dias ?? 999) - (festas[b.slug]?.dias ?? 999)
      ),
    [festas]
  );

  return (
    <Pagina $largura="pagina">
      <SEO
        title="Santos"
        description="São Francisco, Santa Teresinha, Padre Pio e Nossa Senhora: a vida, os escritos, a novena e a oração de cada um, numa página desenhada para ele."
        keywords="santos católicos, São Francisco, Santa Teresinha, Padre Pio, Nossa Senhora"
        url={`${SITE}/santos/`}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Santos',
          url: `${SITE}/santos`,
        }}
      />

      <Topo>
        <Titulo>Santos</Titulo>
        <Subtitulo>
          Quatro vidas, quatro jeitos de viver o Evangelho. Cada página foi
          desenhada para combinar com quem ela conta.
        </Subtitulo>
      </Topo>

      <Lista>
        {ordem.map(santo => {
          const cor = santo.cores.principal;
          const placa = santo.paleta?.claro || {};
          const festa = festas[santo.slug];
          const nomeDaFesta =
            santo.slug === 'nossa-senhora' && festa ? festa.nome : null;
          return (
            <li key={santo.slug}>
              <Santinho to={`/santos/${santo.slug}`} $cor={cor}>
                <Placa
                  $fundo={placa.fundo || '#fbf8f1'}
                  $borda={placa.borda || '#e1d7c2'}
                  $tinta={placa.titulo || '#14284b'}
                  aria-hidden="true"
                >
                  <Emblema slug={santo.slug} />
                </Placa>
                <Texto $cor={cor}>
                  <h2>{santo.nome}</h2>
                  <p className="quando">
                    <b>
                      {nomeDaFesta
                        ? festa.data.toLocaleDateString('pt-BR', {
                            day: 'numeric',
                            month: 'long',
                          })
                        : santo.festa}
                    </b>
                    {festa && `, ${quando(festa.dias)}`}
                  </p>
                  {nomeDaFesta && <p className="festa">{nomeDaFesta}</p>}
                  <p>
                    {santo.rotuloPadroeiro || 'Padroeiro'}:{' '}
                    {juntar(santo.padroeiro)}. {santo.resumo}
                  </p>
                  {santo.frase?.texto && (
                    <blockquote>
                      “{santo.frase.texto}”<cite>{santo.frase.autor}</cite>
                    </blockquote>
                  )}
                </Texto>
              </Santinho>
            </li>
          );
        })}
      </Lista>

      <Caderno>
        Mais santos estão no <Link to="/sobre">caderno de ideias</Link>: Santo
        Antônio, São José, Santa Rita, São Bento e São Carlo Acutis.
      </Caderno>
    </Pagina>
  );
};

export default Santos;
