import React, { useEffect, useState } from 'react';
import styled, { useTheme } from 'styled-components';
import { Link } from 'react-router-dom';
import { PiArrowRight } from 'react-icons/pi';
import { Emblema } from './Emblemas';
import { ChuvaDeRosas, Estrelas, Passaros } from './Ambiente';
import { santoPorSlug } from '../data/santos';
import { diaLiturgico } from '../services/calendarioLiturgico';

// No dia da festa de um dos santos do site, a home ganha uma faixa de festa com o efeito dele:
// pássaros para Francisco, rosas para Teresinha (e uma chuva de rosas na tela ao abrir),
// três estrelinhas no canto para Padre Pio e para Nossa Senhora.
// A faixa usa a paleta da página do santo, a clara de dia e a escura no tema escuro.

const Faixa = styled(Link)`
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
  padding: 18px 20px;
  border-radius: 4px;
  border: 1px solid ${({ $cor }) => $cor};
  background: ${({ $fundo }) => $fundo};
  color: ${({ $texto }) => $texto};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: ${({ $texto }) => $texto};
    }
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover span {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  }

  > svg {
    width: 64px;
    height: 64px;
  }

  /* a frase que abre a faixa: corre para dentro do nome da festa, como uma rubrica */
  em {
    display: block;
    font-size: 1.08rem;
    line-height: 1.3;
    color: ${({ $cor }) => $cor};
  }

  strong {
    display: block;
    margin-top: 2px;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: clamp(1.35rem, 5vw, 1.7rem);
    line-height: 1.15;
  }

  span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
    font-family: ${({ theme }) => theme.fonts.ui};
    font-size: 0.86rem;
    font-weight: 600;
    color: ${({ $cor }) => $cor};
  }
`;

const Efeito = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  color: ${({ $cor }) => $cor};
`;

// As três estrelas do véu de Nossa Senhora nos ícones antigos. Ficam no canto de cima,
// na altura da primeira linha, que é curta: assim nunca passam por cima do nome da festa.
const TRES_ESTRELAS = [
  { x: 86, y: 11, tamanho: 11 },
  { x: 93.5, y: 24, tamanho: 7 },
  { x: 78.5, y: 8, tamanho: 6 },
];

function efeitoDo(slug, cor) {
  if (slug === 'sao-francisco')
    return <Passaros cor="currentColor" faixa={60} />;
  if (slug === 'santa-teresinha')
    return <ChuvaDeRosas quantidade={10} semente={9} />;
  if (slug === 'padre-pio')
    return <Estrelas cor="#E0B25A" pontos={TRES_ESTRELAS} />;
  return <Estrelas cor={cor} pontos={TRES_ESTRELAS} />;
}

const FestaDoSanto = ({ dia }) => {
  const theme = useTheme();
  const info = diaLiturgico(dia);
  const celebracao = [info.principal, ...info.outras].find(c => c?.santo);
  const santo = celebracao ? santoPorSlug(celebracao.santo) : null;
  // no dia de Santa Teresinha, uma chuva de rosas cobre a tela por alguns segundos ao abrir
  const [chuva, setChuva] = useState(santo?.slug === 'santa-teresinha');

  useEffect(() => {
    if (!chuva) return undefined;
    const fim = setTimeout(() => setChuva(false), 9000);
    return () => clearTimeout(fim);
  }, [chuva]);

  if (!santo) return null;
  const noEscuro = theme.modo === 'escuro';
  const paleta = santo.paleta?.[noEscuro ? 'escuro' : 'claro'] || {};
  // sobre fundo escuro a cor do santo some: quem aparece é o brilho dele
  const cor =
    noEscuro || paleta.modo === 'escuro'
      ? santo.cores.brilho
      : santo.cores.principal;
  const chamada =
    santo.slug === 'nossa-senhora'
      ? 'Conhecer Nossa Senhora'
      : 'Conhecer a história';

  return (
    <>
      {chuva && <ChuvaDeRosas fixa quantidade={26} semente={31} />}
      <Faixa
        to={`/santos/${santo.slug}`}
        $cor={cor}
        $fundo={
          (noEscuro ? paleta.cartao : paleta.fundo) ||
          theme.colors.cardBackground
        }
        $texto={paleta.titulo || theme.colors.titleColor}
      >
        <Efeito aria-hidden="true" $cor={cor}>
          {efeitoDo(santo.slug, santo.cores.brilho)}
        </Efeito>
        <Emblema slug={santo.slug} />
        <div>
          <em>Hoje é dia de festa</em>
          <strong>{celebracao.nome}</strong>
          <span>
            {chamada} <PiArrowRight aria-hidden="true" />
          </span>
        </div>
      </Faixa>
    </>
  );
};

export default FestaDoSanto;
