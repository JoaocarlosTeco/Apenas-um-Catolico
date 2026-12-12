import React, { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiX } from 'react-icons/fi';
import { LIVROS } from '../../data/biblia';
import {
  CORES_MARCACAO,
  buscarLivro,
  enderecoBiblia,
  formatarReferencia,
  lerMarcacoes,
  marcarVersiculos,
} from '../../services/biblia';
import {
  Aviso,
  Esqueleto,
  LinkTexto,
  Pagina,
  Sobretitulo,
  Subtitulo,
  Titulo,
  Topo,
  fundoMarcacao,
  versalete,
} from './estilos';

const ORDEM_LIVRO = new Map(LIVROS.map((livro, i) => [livro.id, i]));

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

const Filtros = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 18px;
`;

const Filtro = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid
    ${({ $ativo, theme }) =>
      $ativo ? theme.colors.titleColor : theme.colors.borderColor};
  font-size: 0.85rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.titleColor};

  i {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: ${({ $cor, theme }) =>
      $cor ? fundoMarcacao(theme, $cor) : 'transparent'};
  }
`;

const Lista = styled.ul`
  list-style: none;

  > li {
    display: flex;
    gap: 10px;
    padding: 14px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
  }

  > li:first-child {
    border-top: 1px solid ${({ theme }) => theme.colors.borderColor};
  }
`;

const Corpo = styled(Link)`
  flex: 1 1 auto;
  min-width: 0;

  strong {
    ${versalete}
    display: block;
    font-size: 1.05rem;
    color: ${({ theme }) => theme.colors.accent};
    margin-bottom: 4px;
  }

  span {
    font-size: 1.05rem;
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.text};
    padding: 1px 2px;
    border-radius: 2px;
    background: ${({ $cor, theme }) => fundoMarcacao(theme, $cor)};
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
  }
`;

const Tirar = styled.button`
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.textSecondary};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: ${({ theme }) => theme.colors.titleColor};
    }
  }
`;

function partes(id) {
  const [livro, capitulo, versiculo] = id.split('.');
  return { livro, capitulo: Number(capitulo), versiculo: Number(versiculo) };
}

const Marcacoes = () => {
  const [marcacoes, setMarcacoes] = useState(lerMarcacoes);
  const [textos, setTextos] = useState(null);
  const [filtro, setFiltro] = useState(null);

  const itens = useMemo(
    () =>
      Object.entries(marcacoes)
        .map(([id, marca]) => ({
          id,
          ...partes(id),
          cor:
            CORES_MARCACAO.find(c => c.id === marca.cor) || CORES_MARCACAO[0],
        }))
        .sort(
          (a, b) =>
            ORDEM_LIVRO.get(a.livro) - ORDEM_LIVRO.get(b.livro) ||
            a.capitulo - b.capitulo ||
            a.versiculo - b.versiculo
        ),
    [marcacoes]
  );

  // baixa só os livros que têm marcação
  const livros = useMemo(
    () => [...new Set(itens.map(i => i.livro))].join(','),
    [itens]
  );
  useEffect(() => {
    let ativo = true;
    const ids = livros ? livros.split(',') : [];
    Promise.all(ids.map(id => buscarLivro(id).catch(() => null))).then(
      lista => {
        if (!ativo) return;
        const mapa = {};
        lista.forEach((livro, i) => {
          if (livro) mapa[ids[i]] = livro;
        });
        setTextos(mapa);
      }
    );
    return () => {
      ativo = false;
    };
  }, [livros]);

  const coresUsadas = CORES_MARCACAO.filter(cor =>
    itens.some(i => i.cor.id === cor.id)
  );
  const visiveis = filtro ? itens.filter(i => i.cor.id === filtro) : itens;

  const textoDe = item => {
    const versiculo = textos?.[item.livro]?.capitulos[item.capitulo]?.v.find(
      ([n]) => n === item.versiculo
    );
    return versiculo ? versiculo[1].replace(/\n/g, ' ') : '';
  };

  return (
    <Pagina>
      <Helmet>
        <title>Minhas marcações - Bíblia - Apenas um Católico</title>
      </Helmet>

      <Trilha aria-label="Você está em">
        <Link to="/biblia">Bíblia</Link>
      </Trilha>

      <Topo>
        <Sobretitulo>Bíblia</Sobretitulo>
        <Titulo>Minhas marcações</Titulo>
        <Subtitulo>Guardadas só neste aparelho.</Subtitulo>
      </Topo>

      {!itens.length && (
        <Aviso>
          <p>
            Nenhum versículo marcado ainda. Na leitura, toque num versículo e
            escolha uma cor.
          </p>
          <LinkTexto to="/biblia">Ir para a Bíblia</LinkTexto>
        </Aviso>
      )}

      {coresUsadas.length > 1 && (
        <Filtros role="group" aria-label="Filtrar por cor">
          <Filtro
            type="button"
            $ativo={!filtro}
            aria-pressed={!filtro}
            onClick={() => setFiltro(null)}
          >
            Todas
          </Filtro>
          {coresUsadas.map(cor => (
            <Filtro
              key={cor.id}
              type="button"
              $cor={cor}
              $ativo={filtro === cor.id}
              aria-pressed={filtro === cor.id}
              onClick={() => setFiltro(cor.id)}
            >
              <i aria-hidden="true" />
              {cor.nome}
            </Filtro>
          ))}
        </Filtros>
      )}

      {itens.length > 0 && !textos && (
        <div aria-busy="true">
          <Esqueleto $altura={72} />
          <Esqueleto $altura={72} />
        </div>
      )}

      {textos && (
        <Lista>
          {visiveis.map(item => (
            <li key={item.id}>
              <Corpo
                to={enderecoBiblia({
                  livro: item.livro,
                  capitulo: item.capitulo,
                  versiculos: [item.versiculo],
                })}
                $cor={item.cor}
              >
                <strong>
                  {formatarReferencia(item.livro, item.capitulo, [
                    item.versiculo,
                  ])}
                </strong>
                <span>{textoDe(item)}</span>
              </Corpo>
              <Tirar
                type="button"
                aria-label={`Tirar a marcação de ${formatarReferencia(item.livro, item.capitulo, [item.versiculo])}`}
                onClick={() =>
                  setMarcacoes({ ...marcarVersiculos([item.id], null) })
                }
              >
                <FiX />
              </Tirar>
            </li>
          ))}
        </Lista>
      )}
    </Pagina>
  );
};

export default Marcacoes;
