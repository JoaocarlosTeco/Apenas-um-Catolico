import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import styled, { css, keyframes } from 'styled-components';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiChevronLeft,
  FiChevronRight,
  FiCopy,
  FiMinus,
  FiPlus,
  FiShare2,
  FiX,
} from 'react-icons/fi';
import { LIVRO_POR_ID } from '../../data/biblia';
import {
  CORES_MARCACAO,
  buscarLivro,
  capituloDisponivel,
  capituloVizinho,
  diasDoPlano,
  enderecoBiblia,
  formatarReferencia,
  gravarUltimaLeitura,
  idVersiculo,
  lerMarcacoes,
  marcarDiaDoPlano,
  marcarVersiculos,
  nomeDoCapitulo,
} from '../../services/biblia';
import {
  Aviso,
  BotaoPrincipal,
  Credito,
  Esqueleto,
  LinkTexto,
  Pagina,
  Titulo,
  Topo,
  fundoMarcacao,
  versalete,
} from './estilos';

// mesmo tamanho de letra escolhido na Liturgia Diária
const CHAVE_FONTE = 'tamanhoFonte';
const FONTE_MIN = 15;
const FONTE_MAX = 26;

function lerTamanhoFonte() {
  try {
    const salvo = Number(window.localStorage.getItem(CHAVE_FONTE));
    if (salvo >= FONTE_MIN && salvo <= FONTE_MAX) return salvo;
  } catch {
    // sem localStorage, fica o padrão
  }
  return 19;
}

async function copiarTexto(texto) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(texto);
    return;
  }
  const campo = document.createElement('textarea');
  campo.value = texto;
  campo.setAttribute('readonly', '');
  campo.style.position = 'fixed';
  campo.style.opacity = '0';
  document.body.appendChild(campo);
  campo.select();
  document.execCommand('copy');
  document.body.removeChild(campo);
}

/* ---------- Estilos ---------- */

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

const NomeLivro = styled(Link)`
  ${versalete}
  display: inline-block;
  font-size: 1.1rem;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: 2px;
`;

const Sumario = styled.p`
  max-width: 560px;
  margin: 10px auto 0;
  font-size: 0.98rem;
  font-style: italic;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Ferramentas = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  margin-bottom: 18px;
  border-top: 1px solid ${({ theme }) => theme.colors.borderColor};
  border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Fonte = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const BotaoIcone = styled.button`
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 3px;
  border: 1px solid ${({ theme }) => theme.colors.borderColor};
  color: ${({ theme }) => theme.colors.text};

  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
`;

const Dica = styled.span`
  font-style: italic;
`;

const entrar = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
`;

const Texto = styled.div`
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ $tamanho }) => $tamanho}px;
  line-height: 1.75;
  animation: ${entrar} var(--tempo-lento) var(--curva);

  /* o número do capítulo abre o texto como capitular, no lugar do "1" do primeiro versículo */
  .capitulo {
    float: left;
    margin: 0.1em 0.12em 0 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 3.8em;
    font-weight: 600;
    font-feature-settings: 'lnum';
    line-height: 0.8;
    color: ${({ theme }) => theme.colors.gold};
    user-select: none;
  }

  .capitulo + span > sup {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const TituloSalmo = styled.p`
  font-style: italic;
  font-size: 0.92em;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 10px;
`;

const brilho = keyframes`
  0%, 100% { background-color: transparent; }
  30% { background-color: rgba(200, 169, 99, 0.35); }
`;

const Versiculo = styled.span`
  display: ${({ $bloco }) => ($bloco ? 'block' : 'inline')};
  margin-bottom: ${({ $bloco }) => ($bloco ? '8px' : '0')};
  padding: 1px 0;
  border-radius: 2px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  scroll-margin-top: 120px;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
  background-color: ${({ $marca, theme }) =>
    $marca ? fundoMarcacao(theme, $marca) : 'transparent'};

  ${({ $selecionado, theme }) =>
    $selecionado &&
    css`
      text-decoration: underline dotted;
      text-decoration-color: ${theme.colors.gold};
      text-decoration-thickness: 2px;
      text-underline-offset: 5px;
    `}

  ${({ $alvo, $marca }) =>
    $alvo &&
    !$marca &&
    css`
      animation: ${brilho} 2.4s ease-in-out 0.4s;
    `}

  /* o número sobe sem empurrar a linha */
  sup {
    position: relative;
    top: -0.5em;
    vertical-align: baseline;
    line-height: 0;
    margin: 0 0.16em 0 0.1em;
    font-size: 0.62em;
    font-weight: 600;
    font-feature-settings: 'lnum';
    color: ${({ theme }) => theme.colors.gold};
    user-select: none;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: 2px;
  }
`;

const Passos = styled.nav`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 36px;
  padding-top: 18px;
  border-top: 1px solid ${({ theme }) => theme.colors.borderColor};
`;

const Passo = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 3px;
  border: 1px solid ${({ theme }) => theme.colors.borderColor};
  color: ${({ theme }) => theme.colors.titleColor};
  font-weight: 600;
  font-size: 0.92rem;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      border-color: currentColor;
    }
  }

  &:only-child[data-lado='depois'] {
    margin-left: auto;
  }
`;

const CaixaPlano = styled.aside`
  margin-top: 28px;
  padding: 16px;
  border-left: 3px solid ${({ theme }) => theme.colors.gold};
  background: ${({ theme }) => theme.colors.sky};
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  p {
    font-size: 0.95rem;
    line-height: 1.5;
  }

  strong {
    display: block;
    color: ${({ theme }) => theme.colors.titleColor};
  }
`;

const subir = keyframes`
  from { transform: translate(-50%, 24px); opacity: 0; }
  to { transform: translate(-50%, 0); opacity: 1; }
`;

// faixa de ações que aparece ao tocar em versículos, acima da barra de navegação do celular
const BarraAcoes = styled.div`
  position: fixed;
  left: 50%;
  bottom: calc(72px + var(--seguro-baixo));
  transform: translateX(-50%);
  z-index: 1010;
  width: min(680px, calc(100% - 24px));
  padding: 12px 14px;
  border-radius: 6px;
  background: ${({ theme }) => theme.colors.cardBackground};
  border: 1px solid ${({ theme }) => theme.colors.borderColor};
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
  animation: ${subir} 0.25s var(--curva);

  @media (min-width: 769px) {
    bottom: 24px;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const LinhaAcoes = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  & + & {
    margin-top: 10px;
  }
`;

const RefSelecao = styled.strong`
  ${versalete}
  flex: 1 1 auto;
  font-size: 1.05rem;
  color: ${({ theme }) => theme.colors.titleColor};
`;

const BotaoCor = styled.button`
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px solid
    ${({ $ativa, theme }) =>
      $ativa ? theme.colors.titleColor : theme.colors.borderColor};
  background: ${({ $cor, theme }) => fundoMarcacao(theme, $cor)};
  transition: transform 0.15s ease;

  &:active {
    transform: scale(0.9);
  }
`;

const BotaoAcao = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 3px;
  border: 1px solid ${({ theme }) => theme.colors.borderColor};
  color: ${({ theme }) => theme.colors.titleColor};
  font-size: 0.88rem;
  font-weight: 600;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      border-color: currentColor;
    }
  }
`;

/* ---------- Componente ---------- */

const Leitor = ({ livroId, capitulo, alvo, plano, dia }) => {
  const livro = LIVRO_POR_ID.get(livroId);
  const navigate = useNavigate();
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [tamanho, setTamanho] = useState(lerTamanhoFonte);
  const [selecionados, setSelecionados] = useState([]);
  const [marcacoes, setMarcacoes] = useState(lerMarcacoes);
  const [recado, setRecado] = useState('');
  const toque = useRef(null);
  const disponivel = capituloDisponivel(livroId, capitulo);

  useEffect(() => {
    if (!disponivel) return undefined;
    let ativo = true;
    setDados(null);
    setErro(false);
    buscarLivro(livroId)
      .then(texto => {
        if (!ativo) return;
        setDados(texto.capitulos[capitulo] || null);
        gravarUltimaLeitura(livroId, capitulo);
      })
      .catch(() => ativo && setErro(true));
    return () => {
      ativo = false;
    };
  }, [livroId, capitulo, disponivel, tentativa]);

  // capítulo novo começa sem versículo escolhido
  useEffect(() => {
    setSelecionados([]);
  }, [livroId, capitulo]);

  useEffect(() => {
    if (!dados || !alvo) return;
    const elemento = document.getElementById(`v${alvo[0]}`);
    const reduzir = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    elemento?.scrollIntoView({
      block: 'center',
      behavior: reduzir ? 'auto' : 'smooth',
    });
  }, [dados, alvo]);

  const mudarFonte = delta => {
    setTamanho(atual => {
      const novo = Math.min(FONTE_MAX, Math.max(FONTE_MIN, atual + delta));
      try {
        window.localStorage.setItem(CHAVE_FONTE, String(novo));
      } catch {
        // ignora
      }
      return novo;
    });
  };

  const anterior = capituloVizinho(livroId, capitulo, -1);
  const proximo = capituloVizinho(livroId, capitulo, 1);

  // o plano em andamento leva de uma leitura do dia à outra
  const leiturasDoDia = useMemo(
    () => (plano ? diasDoPlano(plano)[dia] || [] : []),
    [plano, dia]
  );
  const posicaoNoDia = leiturasDoDia.findIndex(
    l => l.livro === livroId && l.capitulo === capitulo
  );
  const proximaDoPlano =
    posicaoNoDia >= 0 ? leiturasDoDia[posicaoNoDia + 1] : null;
  const comPlano = destino =>
    plano && posicaoNoDia >= 0 ? { ...destino, plano: plano.id, dia } : destino;

  const irPara = useCallback(
    destino => {
      if (destino) navigate(enderecoBiblia(destino));
    },
    [navigate]
  );

  const inicioDoToque = evento => {
    const t = evento.touches[0];
    toque.current = { x: t.clientX, y: t.clientY };
  };
  const fimDoToque = evento => {
    if (!toque.current) return;
    const t = evento.changedTouches[0];
    const dx = t.clientX - toque.current.x;
    const dy = t.clientY - toque.current.y;
    toque.current = null;
    if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 2)
      irPara(dx < 0 ? proximo : anterior);
  };

  const alternar = n =>
    setSelecionados(atual =>
      atual.includes(n)
        ? atual.filter(x => x !== n)
        : [...atual, n].sort((a, b) => a - b)
    );

  const avisar = texto => {
    setRecado(texto);
    setTimeout(() => setRecado(''), 2200);
  };

  const ids = selecionados.map(n => idVersiculo(livroId, capitulo, n));
  const corEmComum = (() => {
    const cores = new Set(ids.map(id => marcacoes[id]?.cor));
    return cores.size === 1 ? [...cores][0] : null;
  })();
  const algumMarcado = ids.some(id => marcacoes[id]);
  const referencia = formatarReferencia(livroId, capitulo, selecionados);

  const marcar = cor => {
    setMarcacoes(marcarVersiculos(ids, cor));
    setSelecionados([]);
  };

  const textoEscolhido = () => {
    const linhas = (dados?.v || [])
      .filter(([n]) => selecionados.includes(n))
      .map(([, t]) => t.replace(/\n/g, ' '));
    return `${linhas.join(' ')} (${referencia})`;
  };

  const enderecoCompleto = () => {
    const inicio = selecionados[0];
    const fim = selecionados[selecionados.length - 1];
    const caminho = enderecoBiblia({
      livro: livroId,
      capitulo,
      versiculos: [inicio, fim],
    });
    return `${window.location.origin}${process.env.PUBLIC_URL}${caminho}`;
  };

  const copiar = async () => {
    try {
      await copiarTexto(textoEscolhido());
      avisar('Texto copiado');
      setSelecionados([]);
    } catch {
      avisar('Não deu para copiar');
    }
  };

  const enviar = async () => {
    const texto = textoEscolhido();
    const url = enderecoCompleto();
    if (navigator.share) {
      try {
        await navigator.share({ title: referencia, text: texto, url });
        setSelecionados([]);
      } catch {
        // pessoa cancelou
      }
      return;
    }
    try {
      await copiarTexto(`${texto}\n${url}`);
      avisar('Texto e link copiados');
      setSelecionados([]);
    } catch {
      avisar('Não deu para copiar');
    }
  };

  const concluirDia = () => {
    marcarDiaDoPlano(plano.id, dia, true);
    navigate(enderecoBiblia({ plano: plano.id }));
  };

  const emBloco = dados?.v.some(([, t]) => t.includes('\n'));
  const [alvoInicio, alvoFim] = alvo || [];

  return (
    <Pagina $largura="leitura">
      <Helmet>
        <title>{`${livro.nome} ${capitulo} - Bíblia - Apenas um Católico`}</title>
        <meta
          name="description"
          content={`${livro.titulo}, ${nomeDoCapitulo(livroId, capitulo).toLowerCase()}, na tradução do Pe. Figueiredo.`}
        />
      </Helmet>

      <Trilha aria-label="Você está em">
        <Link to="/biblia">Bíblia</Link>
        <FiChevronRight aria-hidden="true" />
        <Link to={enderecoBiblia({ livro: livroId })}>{livro.nome}</Link>
      </Trilha>

      <Topo>
        <NomeLivro to={enderecoBiblia({ livro: livroId })}>
          {livro.titulo}
        </NomeLivro>
        <Titulo>{nomeDoCapitulo(livroId, capitulo)}</Titulo>
        {dados?.s && <Sumario>{dados.s}</Sumario>}
      </Topo>

      {!disponivel && (
        <Aviso>
          <p>Este capítulo ainda está sendo transcrito.</p>
          <LinkTexto to={enderecoBiblia({ livro: livroId })}>
            Ver os capítulos de {livro.nome}
          </LinkTexto>
        </Aviso>
      )}

      {disponivel && erro && (
        <Aviso role="alert">
          <p>
            Não foi possível abrir este capítulo agora. Confira sua conexão e
            tente de novo.
          </p>
          <BotaoPrincipal
            type="button"
            onClick={() => setTentativa(t => t + 1)}
          >
            Tentar de novo
          </BotaoPrincipal>
        </Aviso>
      )}

      {disponivel && !erro && !dados && (
        <div aria-busy="true" aria-label="Carregando o capítulo">
          <Esqueleto $altura={30} />
          <Esqueleto $altura={360} />
        </div>
      )}

      {dados && (
        <>
          <Ferramentas>
            <Fonte>
              <span>Texto</span>
              <BotaoIcone
                type="button"
                onClick={() => mudarFonte(-1)}
                disabled={tamanho <= FONTE_MIN}
                aria-label="Diminuir texto"
              >
                <FiMinus />
              </BotaoIcone>
              <BotaoIcone
                type="button"
                onClick={() => mudarFonte(1)}
                disabled={tamanho >= FONTE_MAX}
                aria-label="Aumentar texto"
              >
                <FiPlus />
              </BotaoIcone>
            </Fonte>
            <Dica>Toque num versículo para marcar ou enviar</Dica>
          </Ferramentas>

          <Texto
            $tamanho={tamanho}
            key={`${livroId}-${capitulo}`}
            onTouchStart={inicioDoToque}
            onTouchEnd={fimDoToque}
          >
            {dados.v.map(([n, texto]) => {
              if (n === 0)
                return <TituloSalmo key="titulo">{texto}</TituloSalmo>;
              const marca = marcacoes[idVersiculo(livroId, capitulo, n)];
              const cor = marca && CORES_MARCACAO.find(c => c.id === marca.cor);
              const selecionado = selecionados.includes(n);
              const linhas = texto.split('\n');
              return (
                <React.Fragment key={n}>
                  {n === 1 && !emBloco && (
                    <span className="capitulo" aria-hidden="true">
                      {capitulo}
                    </span>
                  )}
                  <Versiculo
                    id={`v${n}`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={selecionado}
                    $bloco={emBloco}
                    $marca={cor}
                    $selecionado={selecionado}
                    $alvo={alvo && n >= alvoInicio && n <= alvoFim}
                    onClick={() => alternar(n)}
                    onKeyDown={evento => {
                      if (evento.key === 'Enter' || evento.key === ' ') {
                        evento.preventDefault();
                        alternar(n);
                      }
                    }}
                  >
                    <sup>{n}</sup>
                    {linhas.map((linha, i) => (
                      <React.Fragment key={i}>
                        {i > 0 && <br />}
                        {linha}
                      </React.Fragment>
                    ))}
                  </Versiculo>
                  {!emBloco && ' '}
                </React.Fragment>
              );
            })}
          </Texto>

          {plano && posicaoNoDia >= 0 && (
            <CaixaPlano>
              <p>
                <strong>{plano.nome}</strong>
                Dia {dia + 1} · leitura {posicaoNoDia + 1} de{' '}
                {leiturasDoDia.length}
              </p>
              {proximaDoPlano ? (
                <BotaoPrincipal
                  type="button"
                  onClick={() => irPara(comPlano(proximaDoPlano))}
                >
                  Próxima leitura <FiChevronRight aria-hidden="true" />
                </BotaoPrincipal>
              ) : (
                <BotaoPrincipal type="button" onClick={concluirDia}>
                  Concluir o dia {dia + 1}
                </BotaoPrincipal>
              )}
            </CaixaPlano>
          )}

          <Passos aria-label="Outros capítulos">
            {anterior && (
              <Passo to={enderecoBiblia(anterior)} data-lado="antes">
                <FiChevronLeft aria-hidden="true" />
                {LIVRO_POR_ID.get(anterior.livro).abrev} {anterior.capitulo}
              </Passo>
            )}
            {proximo && (
              <Passo to={enderecoBiblia(proximo)} data-lado="depois">
                {LIVRO_POR_ID.get(proximo.livro).abrev} {proximo.capitulo}
                <FiChevronRight aria-hidden="true" />
              </Passo>
            )}
          </Passos>

          <Credito>
            Tradução do Pe. Antônio Pereira de Figueiredo, em domínio público.
            Texto da edição de 1950 transcrito pelo projeto{' '}
            <a
              href="https://bibliatraduzida.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Bíblia Traduzida
            </a>
            , com a grafia atualizada.
          </Credito>
        </>
      )}

      {(selecionados.length > 0 || recado) && (
        <BarraAcoes role="toolbar" aria-label="Versículos escolhidos">
          {recado && !selecionados.length ? (
            <LinhaAcoes>
              <RefSelecao role="status">{recado}</RefSelecao>
            </LinhaAcoes>
          ) : (
            <>
              <LinhaAcoes>
                <RefSelecao>{referencia}</RefSelecao>
                <BotaoAcao type="button" onClick={copiar}>
                  <FiCopy aria-hidden="true" /> Copiar
                </BotaoAcao>
                <BotaoAcao type="button" onClick={enviar}>
                  <FiShare2 aria-hidden="true" /> Enviar
                </BotaoAcao>
                <BotaoIcone
                  type="button"
                  onClick={() => setSelecionados([])}
                  aria-label="Cancelar a escolha"
                >
                  <FiX />
                </BotaoIcone>
              </LinhaAcoes>
              <LinhaAcoes role="group" aria-label="Marcar com uma cor">
                {CORES_MARCACAO.map(cor => (
                  <BotaoCor
                    key={cor.id}
                    type="button"
                    $cor={cor}
                    $ativa={corEmComum === cor.id}
                    aria-label={`Marcar de ${cor.nome.toLowerCase()}`}
                    onClick={() => marcar(cor.id)}
                  />
                ))}
                {algumMarcado && (
                  <BotaoAcao type="button" onClick={() => marcar(null)}>
                    Tirar a marcação
                  </BotaoAcao>
                )}
              </LinhaAcoes>
            </>
          )}
        </BarraAcoes>
      )}
    </Pagina>
  );
};

export default Leitor;
