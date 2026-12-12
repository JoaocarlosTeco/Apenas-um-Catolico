import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { LIVRO_POR_ID } from '../../data/biblia';
import {
  enderecoBiblia,
  formatarReferencia,
  interpretarReferencia,
  procurarNoTexto,
  semAcento,
} from '../../services/biblia';
import CampoBusca from './CampoBusca';
import {
  Aviso,
  BotaoPrincipal,
  Esqueleto,
  LinkTexto,
  Pagina,
  Sobretitulo,
  Titulo,
  Topo,
  versalete,
} from './estilos';

const Trilha = styled.nav`
  margin-bottom: 18px;
  font-size: 0.9rem;

  a {
    position: relative;
    color: ${({ theme }) => theme.colors.accent};
    text-decoration: underline;
    text-underline-offset: 3px;
    text-decoration-color: ${({ theme }) => theme.colors.borderColor};
  }

  /* o dedo pega uma área maior que a palavra */
  a::after {
    content: '';
    position: absolute;
    inset: -12px -8px;
  }
`;

const Contagem = styled.p`
  margin: 18px 0 10px;
  font-style: italic;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Resultados = styled.ol`
  list-style: none;

  > li {
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
  }

  > li:first-child {
    border-top: 1px solid ${({ theme }) => theme.colors.borderColor};
  }

  /* fim dos versículos com o trecho exato */
  > li[data-separa] {
    border-top: 3px double ${({ theme }) => theme.colors.borderColor};
  }
`;

const Resultado = styled(Link)`
  display: block;
  padding: 12px 2px;
  -webkit-tap-highlight-color: transparent;

  &:active {
    background: ${({ theme }) => theme.colors.sky};
  }

  strong {
    ${versalete}
    display: block;
    font-size: 1.05rem;
    color: ${({ theme }) => theme.colors.accent};
    margin-bottom: 2px;
  }

  span {
    font-size: 1.02rem;
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.text};
  }

  mark {
    background: color-mix(
      in srgb,
      ${({ theme }) => theme.colors.gold} 35%,
      transparent
    );
    color: inherit;
    border-radius: 2px;
    padding: 0 1px;
  }
`;

// Marca no texto original as palavras que começam como as da busca, com ou sem acento
const Destaque = ({ texto, palavras }) =>
  texto
    .replace(/\n/g, ' ')
    .split(/([A-Za-zÀ-ÿ0-9]+)/)
    .map((pedaco, i) =>
      i % 2 === 1 && palavras.some(p => semAcento(pedaco).startsWith(p)) ? (
        <mark key={i}>{pedaco}</mark>
      ) : (
        pedaco
      )
    );

const Busca = ({ termo }) => {
  const [estado, setEstado] = useState({ carregando: true });
  const [tentativa, setTentativa] = useState(0);
  const livroCitado = interpretarReferencia(termo);

  useEffect(() => {
    let ativo = true;
    setEstado({ carregando: true, feitos: 0, total: 0 });
    procurarNoTexto(termo, {
      aoAvancar: (feitos, total) =>
        ativo && setEstado(atual => ({ ...atual, feitos, total })),
    })
      .then(resposta => ativo && setEstado({ carregando: false, ...resposta }))
      .catch(() => ativo && setEstado({ carregando: false, erro: true }));
    return () => {
      ativo = false;
    };
  }, [termo, tentativa]);

  return (
    <Pagina>
      <Helmet>
        <title>{`“${termo}” na Bíblia - Apenas um Católico`}</title>
      </Helmet>

      <Trilha aria-label="Você está em">
        <Link to="/biblia">Bíblia</Link>
      </Trilha>

      <Topo>
        <Sobretitulo>Busca na Bíblia</Sobretitulo>
        <Titulo>“{termo}”</Titulo>
      </Topo>

      <CampoBusca key={termo} inicial={termo} mostrarDica={false} />

      {livroCitado && (
        <p>
          <LinkTexto to={enderecoBiblia({ livro: livroCitado.livro })}>
            Abrir o livro de {LIVRO_POR_ID.get(livroCitado.livro).nome}
          </LinkTexto>
        </p>
      )}

      {estado.carregando && (
        <div aria-busy="true">
          <Contagem role="status">
            Procurando
            {estado.total
              ? ` em ${estado.feitos} de ${estado.total} livros`
              : ''}
            …
          </Contagem>
          <Esqueleto $altura={70} />
          <Esqueleto $altura={70} />
          <Esqueleto $altura={70} />
        </div>
      )}

      {estado.erro && (
        <Aviso role="alert">
          <p>
            Não foi possível procurar agora. Confira sua conexão e tente de
            novo.
          </p>
          <BotaoPrincipal
            type="button"
            onClick={() => setTentativa(t => t + 1)}
          >
            Tentar de novo
          </BotaoPrincipal>
        </Aviso>
      )}

      {!estado.carregando && !estado.erro && (
        <>
          <Contagem role="status">
            {estado.total === 0
              ? 'Nenhum versículo com essas palavras.'
              : estado.total === 1
                ? '1 versículo encontrado.'
                : estado.total > estado.resultados.length
                  ? `${estado.total} versículos. Mostrando os ${estado.resultados.length} primeiros.`
                  : `${estado.total} versículos encontrados.`}
            {estado.exatos > 0 &&
              estado.exatos < estado.total &&
              ` ${estado.exatos === 1 ? 'O que tem' : `Os ${estado.exatos} que têm`} o trecho exato vêm primeiro.`}
          </Contagem>
          <Resultados>
            {estado.resultados.map((r, i) => (
              <li
                key={`${r.livro}.${r.capitulo}.${r.versiculo}`}
                data-separa={
                  i > 0 && estado.resultados[i - 1].exato && !r.exato
                    ? 'sim'
                    : undefined
                }
              >
                <Resultado
                  to={enderecoBiblia({
                    livro: r.livro,
                    capitulo: r.capitulo,
                    versiculos: [r.versiculo],
                  })}
                >
                  <strong>
                    {formatarReferencia(r.livro, r.capitulo, [r.versiculo])}
                  </strong>
                  <span>
                    <Destaque texto={r.texto} palavras={estado.palavras} />
                  </span>
                </Resultado>
              </li>
            ))}
          </Resultados>
        </>
      )}
    </Pagina>
  );
};

export default Busca;
