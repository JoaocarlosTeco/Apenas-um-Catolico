import React from 'react';
import styled from 'styled-components';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import { GRUPOS } from '../../data/biblia';
import {
  capituloDisponivel,
  enderecoBiblia,
  livroDisponivel,
  salmoHebraico,
} from '../../services/biblia';
import {
  Aviso,
  LinkExterno,
  LinkTexto,
  Pagina,
  Sobretitulo,
  Subtitulo,
  Titulo,
  Topo,
} from './estilos';

const Trilha = styled.nav`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 18px;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textSecondary};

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

const Grade = styled.ol`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(58px, 1fr));
  gap: 8px;
`;

const Numero = styled(Link)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 56px;
  border-radius: 3px;
  border: 1px solid ${({ theme }) => theme.colors.borderColor};
  background: ${({ theme }) => theme.colors.cardBackground};
  color: ${({ theme }) => theme.colors.titleColor};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.3rem;
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: lining-nums;
  transition:
    border-color 0.2s ease,
    transform 0.15s ease;

  small {
    margin-top: 3px;
    font-family: ${({ theme }) => theme.fonts.ui};
    font-size: 0.62rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      border-color: ${({ theme }) => theme.colors.gold};
    }
  }

  &:active {
    transform: scale(0.95);
  }
`;

const Faltando = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56px;
  border-radius: 3px;
  border: 1px dashed ${({ theme }) => theme.colors.borderColor};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.2rem;
`;

const Livro = ({ livro }) => {
  const pronto = livroDisponivel(livro.id);
  const grupo = GRUPOS.find(g => g.id === livro.grupo);
  const numeros = Array.from({ length: livro.capitulos }, (_, i) => i + 1);

  return (
    <Pagina>
      <Helmet>
        <title>{`${livro.nome} - Bíblia - Apenas um Católico`}</title>
      </Helmet>

      <Trilha aria-label="Você está em">
        <Link to="/biblia">Bíblia</Link>
        <FiChevronRight aria-hidden="true" />
        <span>{livro.nome}</span>
      </Trilha>

      <Topo>
        <Sobretitulo>{grupo.nome}</Sobretitulo>
        <Titulo>{livro.titulo}</Titulo>
        <Subtitulo>
          {livro.capitulos} {livro.capitulos === 1 ? 'capítulo' : 'capítulos'}
          {livro.id === 'salmos' &&
            ', na numeração da Vulgata, com a hebraica embaixo'}
        </Subtitulo>
      </Topo>

      {!pronto ? (
        <Aviso>
          <p>
            {livro.nome} ainda está sendo transcrito pelo projeto Bíblia
            Traduzida. Assim que o texto ficar pronto, ele aparece aqui.
          </p>
          <p>
            Enquanto isso, dá para ler o livro no fac-símile da edição impressa:
          </p>
          <LinkExterno
            href="https://bibliatraduzida.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Abrir a Bíblia Traduzida
          </LinkExterno>
          <p>
            <LinkTexto to="/biblia">Voltar para os livros</LinkTexto>
          </p>
        </Aviso>
      ) : (
        <Grade aria-label="Capítulos">
          {numeros.map(n => {
            const hebraico = livro.id === 'salmos' ? salmoHebraico(n) : null;
            return (
              <li key={n}>
                {capituloDisponivel(livro.id, n) ? (
                  <Numero
                    to={enderecoBiblia({ livro: livro.id, capitulo: n })}
                    aria-label={
                      hebraico
                        ? `Salmo ${n}, ${hebraico} na numeração hebraica`
                        : `Capítulo ${n}`
                    }
                  >
                    {n}
                    {hebraico && <small>{hebraico}</small>}
                  </Numero>
                ) : (
                  <Faltando aria-label={`Capítulo ${n}, em transcrição`}>
                    {n}
                  </Faltando>
                )}
              </li>
            );
          })}
        </Grade>
      )}
    </Pagina>
  );
};

export default Livro;
