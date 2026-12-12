import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { FiBookmark, FiChevronRight, FiCornerDownRight } from 'react-icons/fi';
import { GRUPOS, LIVROS, LIVRO_POR_ID, PLANOS } from '../../data/biblia';
import {
  diasDoPlano,
  enderecoBiblia,
  lerMarcacoes,
  lerPlanos,
  lerUltimaLeitura,
  livroDisponivel,
  nomeDoCapitulo,
  proximoDia,
  resumoDoDia,
  totalDisponivel,
} from '../../services/biblia';
import CampoBusca from './CampoBusca';
import SemInternet from './SemInternet';
import {
  Barra,
  Credito,
  LinhaLink,
  Linhas,
  Pagina,
  Subtitulo,
  TextoLinha,
  Titulo,
  TituloSecao,
  Topo,
  versalete,
} from './estilos';

const Abas = styled.div`
  display: flex;
  gap: 22px;
  margin-bottom: 6px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
`;

const Aba = styled.button`
  padding: 12px 0;
  margin-bottom: -1px;
  font-size: 0.95rem;
  font-weight: 600;
  color: ${({ $ativa, theme }) =>
    $ativa ? theme.colors.titleColor : theme.colors.textSecondary};
  border-bottom: 2px solid
    ${({ $ativa, theme }) => ($ativa ? theme.colors.gold : 'transparent')};
`;

const NomeGrupo = styled.h3`
  ${versalete}
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 18px 0 8px;
`;

const GradeLivros = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 8px;
`;

const CartaoLivro = styled(Link)`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1px;
  min-height: 58px;
  height: 100%;
  padding: 8px 12px;
  border-radius: 3px;
  border: 1px solid ${({ theme }) => theme.colors.borderColor};
  background: ${({ theme }) => theme.colors.cardBackground};
  opacity: ${({ $indisponivel }) => ($indisponivel ? 0.62 : 1)};
  transition:
    border-color 0.2s ease,
    transform 0.15s ease;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.15rem;
    font-weight: 600;
    line-height: 1.2;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  small {
    font-size: 0.78rem;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      border-color: ${({ theme }) => theme.colors.gold};
    }
  }

  &:active {
    transform: scale(0.98);
  }
`;

const Inicio = () => {
  const [testamento, setTestamento] = useState('AT');
  const ultima = useMemo(lerUltimaLeitura, []);
  const progresso = useMemo(lerPlanos, []);
  const totalMarcacoes = useMemo(() => Object.keys(lerMarcacoes()).length, []);
  const livroUltimo = ultima && LIVRO_POR_ID.get(ultima.livro);

  return (
    <Pagina>
      <Helmet>
        <title>Bíblia - Apenas um Católico</title>
        <meta
          name="description"
          content="A Bíblia católica na tradução do Pe. Antônio Pereira de Figueiredo, com busca, marcações e planos de leitura."
        />
      </Helmet>

      <Topo>
        <Titulo>Bíblia</Titulo>
        <Subtitulo>Tradução do Pe. Antônio Pereira de Figueiredo</Subtitulo>
      </Topo>

      <CampoBusca />

      {(livroUltimo || totalMarcacoes > 0) && (
        <>
          <TituloSecao>Sua leitura</TituloSecao>
          <Linhas>
            {livroUltimo && (
              <li>
                <LinhaLink
                  to={enderecoBiblia({
                    livro: ultima.livro,
                    capitulo: ultima.capitulo,
                  })}
                >
                  <FiCornerDownRight aria-hidden="true" />
                  <TextoLinha>
                    <strong>
                      {livroUltimo.nome},{' '}
                      {nomeDoCapitulo(
                        ultima.livro,
                        ultima.capitulo
                      ).toLowerCase()}
                    </strong>
                    <small>Continuar de onde parou</small>
                  </TextoLinha>
                  <FiChevronRight aria-hidden="true" />
                </LinhaLink>
              </li>
            )}
            {totalMarcacoes > 0 && (
              <li>
                <LinhaLink to={enderecoBiblia({ ver: 'marcacoes' })}>
                  <FiBookmark aria-hidden="true" />
                  <TextoLinha>
                    <strong>Minhas marcações</strong>
                    <small>
                      {totalMarcacoes}{' '}
                      {totalMarcacoes === 1
                        ? 'versículo marcado'
                        : 'versículos marcados'}
                    </small>
                  </TextoLinha>
                  <FiChevronRight aria-hidden="true" />
                </LinhaLink>
              </li>
            )}
          </Linhas>
        </>
      )}

      <TituloSecao>Planos de leitura</TituloSecao>
      <Linhas>
        {PLANOS.map(plano => {
          const andamento = progresso[plano.id];
          const dias = andamento ? diasDoPlano(plano) : null;
          const lidos = andamento?.feitos.length || 0;
          const hoje = andamento ? proximoDia(andamento, dias.length) : 0;
          return (
            <li key={plano.id}>
              <LinhaLink to={enderecoBiblia({ plano: plano.id })}>
                <TextoLinha>
                  <strong>{plano.nome}</strong>
                  <small>
                    {andamento
                      ? lidos >= dias.length
                        ? 'Plano concluído. Graças a Deus!'
                        : `Dia ${hoje + 1} de ${dias.length}: ${resumoDoDia(dias[hoje])}`
                      : plano.descricao}
                  </small>
                  {andamento && (
                    <Barra
                      $pct={Math.round((lidos / dias.length) * 100)}
                      aria-hidden="true"
                    />
                  )}
                </TextoLinha>
                <FiChevronRight aria-hidden="true" />
              </LinhaLink>
            </li>
          );
        })}
      </Linhas>

      <TituloSecao>Livros</TituloSecao>
      <Abas role="tablist" aria-label="Testamento">
        {[
          ['AT', 'Antigo Testamento'],
          ['NT', 'Novo Testamento'],
        ].map(([id, nome]) => (
          <Aba
            key={id}
            type="button"
            role="tab"
            aria-selected={testamento === id}
            $ativa={testamento === id}
            onClick={() => setTestamento(id)}
          >
            {nome}
          </Aba>
        ))}
      </Abas>

      {GRUPOS.filter(grupo => grupo.testamento === testamento).map(grupo => (
        <section key={grupo.id} aria-label={grupo.nome}>
          <NomeGrupo>{grupo.nome}</NomeGrupo>
          <GradeLivros>
            {LIVROS.filter(livro => livro.grupo === grupo.id).map(livro => {
              const pronto = livroDisponivel(livro.id);
              return (
                <li key={livro.id}>
                  <CartaoLivro
                    to={enderecoBiblia({ livro: livro.id })}
                    $indisponivel={!pronto}
                  >
                    <strong>{livro.nome}</strong>
                    <small>
                      {pronto
                        ? `${livro.capitulos} ${livro.capitulos === 1 ? 'capítulo' : 'capítulos'}`
                        : 'em transcrição'}
                    </small>
                  </CartaoLivro>
                </li>
              );
            })}
          </GradeLivros>
        </section>
      ))}

      <SemInternet />

      <Credito>
        Tradução do Pe. Antônio Pereira de Figueiredo, feita da Vulgata no
        século XVIII e hoje em domínio público. O texto vem da edição de 1950,
        transcrita pelo projeto{' '}
        <a
          href="https://bibliatraduzida.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Bíblia Traduzida
        </a>
        , com a grafia atualizada. {totalDisponivel} dos 73 livros já estão
        aqui. Os outros entram conforme a transcrição avança.
      </Credito>
    </Pagina>
  );
};

export default Inicio;
