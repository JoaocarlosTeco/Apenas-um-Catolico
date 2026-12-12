import React from 'react';
import styled from 'styled-components';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { Pagina, Topo, Titulo, Subtitulo } from '../styles/pagina';

// Os textos do blog, do mais novo para o mais antigo. Só entra aqui o que já foi escrito:
// ideia de texto fica em NO_CADERNO até virar página.
const TEXTOS = [
  {
    titulo: 'Seu celular está destruindo sua vida',
    resumo:
      'Uma reflexão sincera sobre como nosso relacionamento com o celular está afetando nossa capacidade de viver o momento presente.',
    data: '2024-03-15',
    path: '/blog/celular',
  },
];

const NO_CADERNO = [
  'Como rezar o Terço com devoção',
  'A importância da Eucaristia',
  'O exemplo de Santa Teresinha',
];

const DESCRICAO =
  'Reflexões escritas sem pressa por quem faz o Apenas um Católico. A primeira: o que o celular faz com a nossa capacidade de estar inteiro em alguma coisa.';

// "2024-03-15" -> "15 de março de 2024"
const porExtenso = data =>
  new Date(`${data}T12:00:00`).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const juntar = lista =>
  lista.length > 1
    ? `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}`
    : lista[0];

// Índice de textos, como o sumário de um livro: entradas separadas por filetes
const Lista = styled.ul`
  list-style: none;
  border-top: 1px solid ${({ theme }) => theme.colors.borderColor};
`;

const Entrada = styled.article`
  position: relative;
  padding: ${({ $destaque }) => ($destaque ? '30px 0 32px' : '24px 0 26px')};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};

  @media (min-width: 768px) {
    padding: ${({ $destaque }) => ($destaque ? '40px 0 42px' : '28px 0 30px')};
  }
`;

const TituloPost = styled.h2`
  font-size: ${({ $destaque }) =>
    $destaque
      ? 'clamp(1.75rem, 5.5vw, 2.3rem)'
      : 'clamp(1.4rem, 4.5vw, 1.6rem)'};
  line-height: 1.15;
  color: ${({ theme }) => theme.colors.titleColor};
  margin-bottom: 8px;
`;

// O link cobre a entrada inteira, mas só o título é lido como texto do link
const LinkPost = styled(Link)`
  color: inherit;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 5px;
  text-decoration-color: transparent;
  transition: text-decoration-color var(--tempo) var(--curva);

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: inherit;
      text-decoration-color: currentColor;
    }
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
  }
`;

const Resumo = styled.p`
  max-width: 34em;
  font-size: ${({ $destaque }) => ($destaque ? '1.15rem' : '1.08rem')};
  line-height: 1.7;
  color: ${({ theme }) => theme.colors.text};
`;

/* a data e a chamada, na mesma linha de base */
const Pe = styled.p`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 20px;
  margin-top: 14px;
  font-size: 1.02rem;
  color: ${({ theme }) => theme.colors.textSecondary};

  span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 1.05rem;
    font-style: italic;
    color: ${({ theme }) => theme.colors.accent};
  }
`;

const Caderno = styled.p`
  max-width: 32em;
  margin: var(--esp-6) auto 0;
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

const Blog = () => (
  <Pagina>
    <Helmet>
      <title>Blog - Apenas um Católico</title>
      <meta name="description" content={DESCRICAO} />
      <meta property="og:title" content="Blog - Apenas um Católico" />
      <meta property="og:description" content={DESCRICAO} />
      <meta property="og:type" content="website" />
    </Helmet>

    <Topo>
      <Titulo>Blog</Titulo>
      <Subtitulo>
        Reflexões que eu escrevo de vez em quando, sem pressa.
      </Subtitulo>
    </Topo>

    <Lista>
      {TEXTOS.map((texto, indice) => (
        <li key={texto.path}>
          <Entrada $destaque={indice === 0}>
            <TituloPost $destaque={indice === 0}>
              <LinkPost to={texto.path}>{texto.titulo}</LinkPost>
            </TituloPost>
            <Resumo $destaque={indice === 0}>{texto.resumo}</Resumo>
            <Pe>
              <time dateTime={texto.data}>{porExtenso(texto.data)}</time>
              <span aria-hidden="true">
                Ler o texto <FiArrowRight />
              </span>
            </Pe>
          </Entrada>
        </li>
      ))}
    </Lista>

    <Caderno>
      Ainda no <Link to="/sobre">caderno</Link>, esperando a vez:{' '}
      {juntar(NO_CADERNO)}.
    </Caderno>
  </Pagina>
);

export default Blog;
