// Referências bíblicas que viram link para a Bíblia do site.
// <ComReferencias texto="registrada em Mt 6,9-13 e Lc 11,2-4." /> deixa o texto como está e
// liga só o que der para abrir. <ReferenciaDaLiturgia texto="Jo 18,1–19,42" /> liga a
// referência inteira de uma leitura da Missa. O que não for referência, ou for de um livro
// que ainda não tem texto, continua texto comum.
import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import {
  destinoDaReferencia,
  enderecoBiblia,
  partirPorReferencias,
} from '../services/biblia';

const LinkRef = styled(Link)`
  color: inherit;
  text-decoration: underline;
  text-decoration-style: dotted;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
  text-decoration-color: currentColor;
  text-decoration-color: color-mix(in srgb, currentColor 55%, transparent);

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      text-decoration-style: solid;
    }
  }
`;

export const ComReferencias = ({ texto }) =>
  partirPorReferencias(texto).map((parte, i) =>
    typeof parte === 'string' ? (
      <React.Fragment key={i}>{parte}</React.Fragment>
    ) : (
      <LinkRef
        key={i}
        to={enderecoBiblia(parte.destino)}
        title={`Abrir ${parte.destino.rotulo} na Bíblia`}
      >
        {parte.texto}
      </LinkRef>
    )
  );

export const ReferenciaDaLiturgia = ({ texto }) => {
  const destino = destinoDaReferencia(texto, { salmoLiturgico: true });
  if (!destino) return texto;
  return (
    <LinkRef
      to={enderecoBiblia(destino)}
      title={`Abrir ${destino.rotulo} na Bíblia`}
    >
      {texto}
    </LinkRef>
  );
};

export default ComReferencias;
