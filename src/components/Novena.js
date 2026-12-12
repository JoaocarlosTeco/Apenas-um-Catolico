import React, { useEffect, useRef, useState } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { PiArrowCounterClockwise } from 'react-icons/pi';
import { toque, versalete } from '../styles/pagina';

// Novena de nove dias. O progresso fica salvo neste aparelho (localStorage),
// para a pessoa voltar no dia seguinte e continuar de onde parou.
// Cada dia rezado ganha um aro de ouro e um visto. Tudo que se mexe para quando
// o sistema pede menos movimento.
// A folha é composta como um santinho: tudo no eixo do meio, a oração entre dois filetes de ouro.

const lerFeitos = chave => {
  try {
    const salvo = JSON.parse(window.localStorage.getItem(chave) || '[]');
    return Array.isArray(salvo)
      ? salvo.filter(n => Number.isInteger(n) && n >= 0 && n < 9)
      : [];
  } catch {
    return [];
  }
};

// Ouro velho do missal
const OURO = '#C9A54C';
const OURO_CLARO = '#D9BB6A';
const OURO_ESCURO = '#9C7C38';

// Comprimentos do aro (raio 15) e do visto, desenhados num quadro de 40
const ARO = 2 * Math.PI * 15;
const VISTO = 19;

const poucoMovimento = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

// Números "aleatórios" estáveis: a festa é sempre a mesma
const sorteio = semente => {
  let s = semente;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

// Estrelinhas e cruzes que sobem dos nove dias, da esquerda para a direita
const FAISCAS = (() => {
  const r = sorteio(9);
  return Array.from({ length: 18 }, (_, i) => {
    const tamanho = 7 + Math.round(r() * 5);
    return {
      cruz: i % 4 === 1,
      estilo: {
        left: `${(6 + (i / 17) * 88 + (r() - 0.5) * 6).toFixed(1)}%`,
        top: `calc(50% + 60px + ${Math.round((r() - 0.5) * 24)}px)`,
        width: tamanho,
        height: tamanho,
        marginLeft: -tamanho / 2,
        marginTop: -tamanho / 2,
        color: [OURO, OURO_CLARO, OURO_ESCURO][i % 3],
        animationDelay: `${Math.round(i * 22 + r() * 100)}ms`,
        animationDuration: `${900 + Math.round(r() * 200)}ms`,
        '--dx': `${Math.round((r() - 0.5) * 36)}px`,
        '--dy': `${-Math.round(60 + r() * 60)}px`,
        '--giro': `${Math.round((r() - 0.5) * 240)}deg`,
      },
    };
  });
})();

// Ao voltar com progresso salvo, os nove dias acendem um depois do outro
const acenderDia = keyframes`
  0% {
    opacity: 0.2;
    transform: scale(0.8);
    box-shadow: 0 0 0 0 rgba(201, 165, 76, 0);
  }
  55% {
    opacity: 1;
    transform: scale(1.08);
    box-shadow: 0 0 0 5px rgba(201, 165, 76, 0.35);
  }
  100% {
    opacity: 1;
    transform: scale(1);
    box-shadow: 0 0 0 9px rgba(201, 165, 76, 0);
  }
`;

// O número da contagem entra por baixo quando sobe e por cima quando desce
const entrarSubindo = keyframes`
  from { opacity: 0; transform: translateY(0.6em); }
  to { opacity: 1; transform: none; }
`;

const entrarDescendo = keyframes`
  from { opacity: 0; transform: translateY(-0.6em); }
  to { opacity: 1; transform: none; }
`;

const surgir = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`;

const subir = keyframes`
  0% { opacity: 0; transform: translate(0, 0) scale(0.3) rotate(0deg); }
  18%, 65% { opacity: 1; }
  100% {
    opacity: 0;
    transform: translate(var(--dx), var(--dy)) scale(1) rotate(var(--giro));
  }
`;

// A cor do santo clareia no tema escuro para continuar legível como texto
const tinta = (theme, cor) =>
  theme.modo === 'escuro' ? `color-mix(in srgb, ${cor} 55%, white)` : cor;

const ouroDoTema = theme =>
  theme.modo === 'escuro' ? OURO_CLARO : OURO_ESCURO;

const Caixa = styled.div`
  border-radius: 4px;
  padding: var(--esp-6) var(--esp-5);
  background: ${({ theme }) => theme.colors.cardBackground};
  border: 1px solid ${({ theme }) => theme.colors.borderColor};
  text-align: center;

  @media (min-width: 768px) {
    padding: var(--esp-7);
  }
`;

const Quando = styled.p`
  max-width: 30em;
  margin: 0 auto var(--esp-6);
  font-size: var(--tipo-nota);
  font-style: italic;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Progresso = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0 var(--esp-4);
  min-height: 44px;
  margin-bottom: var(--esp-5);
  font-size: var(--tipo-nota);
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Numero = styled.span`
  display: inline-block;
  min-width: 0.65em;
  text-align: center;
  font-variant-numeric: lining-nums tabular-nums;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.titleColor};

  @media (prefers-reduced-motion: no-preference) {
    ${({ $sentido }) =>
      $sentido !== 0 &&
      css`
        animation: ${$sentido > 0 ? entrarSubindo : entrarDescendo}
          var(--tempo-pagina) var(--curva);
      `}
  }
`;

// Região viva: fica vazia e só fala quando a novena se completa
const Mensagem = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.25rem;
  font-style: italic;
  font-weight: 600;
  line-height: 1.25;
  color: ${({ theme }) => theme.colors.titleColor};

  > span {
    display: inline-block;
  }

  @media (prefers-reduced-motion: no-preference) {
    > span {
      animation: ${surgir} 0.6s var(--curva) 0.25s backwards;
    }
  }
`;

// Envolve os dias e a camada da festa
const Fileira = styled.div`
  position: relative;
`;

const Dias = styled.div`
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  row-gap: 8px;
  max-width: 300px;
  margin: 0 auto var(--esp-2);

  /* no celular, cinco em cima e quatro embaixo: cada dia com 44px de toque */
  > * {
    grid-column: span 2;
  }

  > :nth-child(6) {
    grid-column: 2 / span 2;
  }

  @media (min-width: 600px) {
    grid-template-columns: repeat(9, minmax(0, 1fr));
    gap: 8px;
    max-width: 480px;

    > :nth-child(n) {
      grid-column: auto;
    }
  }
`;

const Dia = styled.button`
  position: relative;
  isolation: isolate;
  aspect-ratio: 1;
  width: 100%;
  max-width: 44px;
  justify-self: center;
  padding: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.15rem;
  font-weight: 600;
  font-variant-numeric: lining-nums;
  border: 1.5px solid
    ${({ $cor, $aberto, theme }) =>
      $aberto ? tinta(theme, $cor) : theme.colors.borderColor};
  background: transparent;
  color: ${({ $aberto, theme }) =>
    $aberto ? theme.colors.titleColor : theme.colors.textSecondary};

  /* o dia rezado ganha um fundo leve da cor do santo, sem disco cheio */
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: 50%;
    background: ${({ $cor, theme }) =>
      `color-mix(in srgb, ${tinta(theme, $cor)} 14%, transparent)`};
    transform: scale(${({ $feito }) => ($feito ? 1 : 0)});
  }

  .numero {
    display: inline-block;
    opacity: ${({ $feito }) => ($feito ? 0 : 1)};
    transform: scale(${({ $feito }) => ($feito ? 0.4 : 1)});
  }

  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .aro {
    fill: none;
    stroke: ${OURO};
    stroke-width: 1.4;
    stroke-dasharray: ${ARO.toFixed(2)};
    stroke-dashoffset: ${({ $feito }) => ($feito ? 0 : ARO.toFixed(2))};
  }

  .visto {
    fill: none;
    stroke: ${({ theme }) => ouroDoTema(theme)};
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: ${VISTO};
    stroke-dashoffset: ${({ $feito }) => ($feito ? 0 : VISTO)};
  }

  @media (prefers-reduced-motion: no-preference) {
    transition:
      border-color var(--tempo) var(--curva),
      color var(--tempo) var(--curva);

    /* ao marcar: o fundo enche, o aro de ouro se desenha e depois o visto */
    ${({ $feito }) =>
      $feito
        ? css`
            &::before {
              transition: transform 0.4s var(--curva);
            }
            .numero {
              transition:
                opacity 0.15s ease,
                transform 0.2s ease;
            }
            .aro {
              transition: stroke-dashoffset 0.55s ease-out 0.1s;
            }
            .visto {
              transition: stroke-dashoffset 0.3s ease-out 0.35s;
            }
          `
        : css`
            &::before {
              transition: transform 0.25s ease-in;
            }
            .numero {
              transition:
                opacity 0.2s ease 0.1s,
                transform 0.25s ease 0.1s;
            }
            .aro {
              transition: stroke-dashoffset 0.3s ease-in;
            }
            .visto {
              transition: stroke-dashoffset 0.2s ease-in;
            }
          `}

    ${({ $intro }) =>
      $intro &&
      css`
        animation: ${acenderDia} 0.5s var(--curva) calc(var(--ordem) * 40ms)
          backwards;
        animation-play-state: ${$intro === 'espera' ? 'paused' : 'running'};
      `}
  }
`;

// Camada da festa: decorativa, não ocupa lugar nem recebe toques
const Festa = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  top: -120px;
  bottom: 0;
  overflow: hidden;
  pointer-events: none;

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;

const Faisca = styled.span`
  position: absolute;
  display: block;
  opacity: 0;
  animation: ${subir} 1s var(--curva) forwards;

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
`;

// O dia aberto: o número corre na mesma linha do tema, a reflexão vem em letra de leitura
// e a oração fica entre dois filetes de ouro, como nos santinhos.
const DiaAberto = styled.div`
  h3 {
    max-width: 18em;
    margin: 0 auto;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: clamp(1.5rem, 5.4vw, 1.8rem);
    font-weight: 600;
    line-height: 1.2;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  h3 .dia {
    ${versalete}
    font-size: 0.72em;
    color: ${({ $cor, theme }) => tinta(theme, $cor)};
  }

  h3 .dia::after {
    content: '·';
    margin: 0 0.4em;
    color: ${OURO};
  }

  > p {
    max-width: 30em;
    margin: var(--esp-3) auto 0;
    font-size: var(--tipo-corpo);
    line-height: 1.65;
  }

  blockquote {
    max-width: 26em;
    margin: var(--esp-6) auto 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.28rem;
    font-style: italic;
    font-weight: 500;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.titleColor};
    text-wrap: pretty;
  }

  blockquote::before,
  blockquote::after {
    content: '';
    display: block;
    width: 44px;
    height: 1px;
    margin: 0 auto var(--esp-5);
    background: ${OURO};
  }

  blockquote::after {
    margin: var(--esp-5) auto 0;
  }
`;

const Passos = styled.p`
  && {
    font-size: var(--tipo-nota);
    font-style: italic;
    color: ${({ theme }) => theme.colors.textSecondary};
    margin-top: var(--esp-5);
  }
`;

const Botoes = styled.div`
  display: flex;
  justify-content: center;
  margin-top: var(--esp-5);
`;

const Botao = styled.button`
  ${toque}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  max-width: 320px;
  min-height: 52px;
  padding: 0 24px;
  border-radius: 3px;
  font-size: 1.02rem;
  font-weight: 600;
  background: ${({ $cor, $leve }) => ($leve ? 'transparent' : $cor)};
  color: ${({ $leve, theme }) => ($leve ? theme.colors.text : '#fff')};
  border: 1px solid
    ${({ $cor, $leve, theme }) => ($leve ? theme.colors.borderColor : $cor)};
  touch-action: manipulation;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      filter: brightness(1.08);
    }
  }
`;

const BotaoLeve = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 4px;
  font-size: 0.95rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Novena = ({ slug, novena, cor }) => {
  const chave = `novena:${slug}`;
  const [feitos, setFeitos] = useState(() => lerFeitos(chave));
  const primeiroPendente = [...Array(9).keys()].find(i => !feitos.includes(i));
  const [aberto, setAberto] = useState(primeiroPendente ?? 8);
  // direção da última mudança na contagem (0 = ainda não mudou)
  const [sentido, setSentido] = useState(0);
  // cada novena completada aqui conta uma festa nova
  const [festa, setFesta] = useState(0);
  // com progresso salvo, os dias esperam aparecer na tela para acender
  const [intro, setIntro] = useState(() =>
    feitos.length > 0 && !poucoMovimento() ? 'espera' : null
  );
  const fileira = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(chave, JSON.stringify(feitos));
    } catch {
      // sem localStorage, o progresso vale só nesta visita
    }
  }, [chave, feitos]);

  useEffect(() => {
    if (intro !== 'espera') return undefined;
    const alvo = fileira.current;
    if (!alvo || typeof IntersectionObserver === 'undefined') {
      setIntro('rodando');
      return undefined;
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setIntro('rodando');
          observador.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    observador.observe(alvo);
    return () => observador.disconnect();
  }, [intro]);

  const dia = novena.dias[aberto];
  const feito = feitos.includes(aberto);
  const completa = feitos.length === 9;

  const marcar = () => {
    if (feito) {
      setSentido(-1);
      setFeitos(feitos.filter(n => n !== aberto));
      return;
    }
    const novos = [...feitos, aberto].sort((a, b) => a - b);
    setSentido(1);
    setFeitos(novos);
    if (novos.length === 9) setFesta(f => f + 1);
    const proximo = [...Array(9).keys()].find(i => !novos.includes(i));
    if (proximo !== undefined) setAberto(proximo);
  };

  const recomecar = () => {
    setSentido(-1);
    setFesta(0);
    setFeitos([]);
  };

  return (
    <Caixa>
      <Quando>{novena.quando}</Quando>

      <Fileira ref={fileira}>
        <Dias role="group" aria-label="Dias da novena">
          {novena.dias.map((d, i) => (
            <Dia
              key={d.tema}
              type="button"
              $cor={cor}
              $feito={feitos.includes(i)}
              $aberto={i === aberto}
              $intro={intro}
              style={{ '--ordem': i }}
              aria-pressed={i === aberto}
              aria-label={`Dia ${i + 1}: ${d.tema}${feitos.includes(i) ? ', rezado' : ''}`}
              onClick={() => setAberto(i)}
            >
              <span className="numero">{i + 1}</span>
              <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
                <circle
                  className="aro"
                  cx="20"
                  cy="20"
                  r="15"
                  transform="rotate(-90 20 20)"
                />
                <path className="visto" d="M13.5 20.5l4.5 4.5 8.5-9" />
              </svg>
            </Dia>
          ))}
        </Dias>
        {festa > 0 && (
          <Festa key={festa} aria-hidden="true">
            {FAISCAS.map((f, i) => (
              <Faisca key={i} style={f.estilo}>
                <svg viewBox="0 0 10 10" focusable="false">
                  {f.cruz ? (
                    <path
                      d="M5 .6v8.8M1.9 3.6h6.2"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  ) : (
                    <path
                      d="M5 0C5.4 3.6 6.4 4.6 10 5 6.4 5.4 5.4 6.4 5 10 4.6 6.4 3.6 5.4 0 5 3.6 4.6 4.6 3.6 5 0Z"
                      fill="currentColor"
                    />
                  )}
                </svg>
              </Faisca>
            ))}
          </Festa>
        )}
      </Fileira>

      <Progresso>
        <span>
          {!completa && (
            <>
              <Numero key={feitos.length} $sentido={sentido}>
                {feitos.length}
              </Numero>{' '}
              de 9 dias rezados
            </>
          )}
          <Mensagem aria-live="polite">
            {completa && (
              <span key={festa}>Novena completa! Nove dias de oração.</span>
            )}
          </Mensagem>
        </span>
        {feitos.length > 0 && (
          <BotaoLeve type="button" onClick={recomecar}>
            <PiArrowCounterClockwise aria-hidden="true" /> Recomeçar
          </BotaoLeve>
        )}
      </Progresso>

      <DiaAberto $cor={cor} aria-live="polite">
        <h3>
          <span className="dia">{`${aberto + 1}º dia`}</span>
          {dia.tema}
        </h3>
        <p>{dia.reflexao}</p>
        <blockquote>{novena.oracao}</blockquote>
        <Passos>Depois, reze um Pai-Nosso, uma Ave-Maria e um Glória.</Passos>
        <Botoes>
          <Botao type="button" $cor={cor} $leve={feito} onClick={marcar}>
            {feito ? 'Desmarcar este dia' : `Rezei o ${aberto + 1}º dia`}
          </Botao>
        </Botoes>
      </DiaAberto>
    </Caixa>
  );
};

export default Novena;
