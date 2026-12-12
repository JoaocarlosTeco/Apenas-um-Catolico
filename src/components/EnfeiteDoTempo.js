import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import { datasMoveis, diasEntre } from '../services/anoLiturgico';
import { diaLiturgico } from '../services/calendarioLiturgico';

// Um enfeite pequeno na home que muda com o tempo litúrgico, como a igreja muda de enfeite:
// a coroa do Advento acende uma vela por semana, a estrela de Belém no Natal, o pano roxo na
// cruz da Quaresma, o círio aceso na Páscoa, as chamas em Pentecostes e o ramo verde no Tempo Comum.

const tremular = keyframes`
  0%, 100% { transform: scale(1, 1) skewX(0deg); }
  30% { transform: scale(0.9, 1.1) skewX(-4deg); }
  60% { transform: scale(1.05, 0.94) skewX(3deg); }
`;

const cintilar = keyframes`
  0%, 100% { opacity: 0.35; transform: scale(0.7); }
  50% { opacity: 1; transform: scale(1.15); }
`;

const balancar = keyframes`
  0%, 100% { transform: rotate(-3deg); }
  50% { transform: rotate(3deg); }
`;

const girar = keyframes`
  to { transform: rotate(360deg); }
`;

const ondular = keyframes`
  0%, 100% { transform: skewX(0deg); }
  50% { transform: skewX(-5deg); }
`;

const Caixa = styled.figure`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 22px;

  svg {
    flex: 0 0 auto;
    width: 92px;
    height: 76px;
    overflow: visible;
  }

  figcaption {
    font-size: 1.04rem;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.textSecondary};
  }

  figcaption b {
    display: block;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.2rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.titleColor};
  }

  /* Traço fino na cor do título, como as medalhas dos santos;
     só a cera, o verde e a chama levam cor, em tons velhos. */
  svg {
    color: ${({ theme }) => theme.colors.titleColor};
  }

  .traco {
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  path.traco {
    fill: none;
  }

  /* contorno de uma forma que também leva cor */
  .contorno {
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .tinta {
    fill: currentColor;
  }

  .cera-clara {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#E8E2D5' : '#FFFDF8')};
  }

  .madeira {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#9A8160' : '#C3A985')};
  }

  .vermelho {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#D4695E' : '#A5392F')};
  }

  .risco-vermelho {
    fill: none;
    stroke: ${({ theme }) => (theme.modo === 'escuro' ? '#B5433A' : '#A5392F')};
    stroke-width: 1.15;
  }

  .letra {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#B5433A' : '#A5392F')};
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 6.4px;
    font-weight: 700;
    text-anchor: middle;
  }

  .folha {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#7FA98C' : '#55795F')};
  }

  .folha-clara {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#3C5647' : '#CBD9CD')};
  }

  .raio {
    fill: none;
    stroke: ${({ theme }) => (theme.modo === 'escuro' ? '#E3C272' : '#B08C3A')};
    stroke-width: 0.6;
    stroke-linecap: round;
  }

  .cera-roxa {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#8D73BA' : '#67468F')};
  }

  .cera-rosa {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#D390AD' : '#BC6C8E')};
  }

  .sombra {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#0F1520' : '#14284B')};
    opacity: 0.22;
  }

  .agulha {
    fill: none;
    stroke: ${({ theme }) => (theme.modo === 'escuro' ? '#8FB89C' : '#35573F')};
    stroke-width: 0.95;
    stroke-linecap: round;
  }

  .agulha-fundo {
    stroke: ${({ theme }) => (theme.modo === 'escuro' ? '#6C927A' : '#5C7F68')};
  }

  .agulha-clara {
    stroke: ${({ theme }) => (theme.modo === 'escuro' ? '#4C6B58' : '#9DB5A3')};
  }

  .lume {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#E3C272' : '#C9A54C')};
  }

  .lume-miolo {
    fill: ${({ theme }) => (theme.modo === 'escuro' ? '#FBF0CC' : '#F8ECC4')};
  }

  .halo {
    fill: none;
    stroke: ${({ theme }) => (theme.modo === 'escuro' ? '#E3C272' : '#B08C3A')};
    stroke-width: 0.7;
    stroke-linecap: round;
    stroke-dasharray: 0.1 2.55;
    opacity: 0.8;
  }

  .chama {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: ${tremular} 1.4s ease-in-out infinite;
  }

  .chama:nth-of-type(2n) {
    animation-duration: 1.7s;
    animation-delay: -0.4s;
  }

  .brilho {
    transform-box: fill-box;
    transform-origin: center;
    animation: ${cintilar} 2.6s ease-in-out infinite;
  }

  .ramo {
    transform-box: fill-box;
    transform-origin: 10% 90%;
    animation: ${balancar} 4.5s ease-in-out infinite;
  }

  .raios {
    transform-box: fill-box;
    transform-origin: center;
    animation: ${girar} 40s linear infinite;
  }

  .pano {
    transform-box: fill-box;
    transform-origin: 50% 0;
    animation: ${ondular} 5s ease-in-out infinite;
  }

  ${({ $apagado }) =>
    $apagado &&
    css`
      svg {
        opacity: 0.85;
      }
    `}

  @media (prefers-reduced-motion: reduce) {
    .chama,
    .brilho,
    .ramo,
    .raios,
    .pano {
      animation: none;
    }
  }
`;

// A chama: ouro com o miolo claro e um halo pontilhado, como o nimbo das gravuras
const Lume = ({ x, y, escala = 1, atraso = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${escala})`}>
    <circle className="halo" cy="-5" r="7.6" />
    <g className="chama" style={{ animationDelay: `${atraso}s` }}>
      <path
        className="lume"
        d="M0 0.6C-3.5 0.1 -3.7 -4.3 0.5 -11C3.1 -6.4 3.6 -0.3 0 0.6Z"
      />
      <path
        className="lume-miolo"
        d="M0 -0.1C-1.6 -0.5 -1.6 -2.6 0.3 -5.6C1.6 -3.2 1.6 -0.7 0 -0.1Z"
      />
    </g>
  </g>
);

// Números "ao acaso" que não mudam: as agulhas saem sempre iguais, sem parecer carimbadas
const sorteio = semente => {
  let s = semente;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

/* ---------- Advento: a coroa, em traço de gravura ---------- */

// O aro visto um pouco de cima. As velas ficam sobre ele: duas no fundo, duas na frente.
const ARO = { cx: 46, cy: 56.5, rx: 36, ry: 10.5 };
const noAro = angulo => ({
  x: ARO.cx + Math.cos(angulo) * ARO.rx,
  y: ARO.cy + Math.sin(angulo) * ARO.ry,
});
const GRAUS = Math.PI / 180;

// Na ordem em que se acendem, dando a volta na coroa. A terceira é a rosa, do domingo Gaudete.
const VELAS = [
  { ...noAro(158 * GRAUS), altura: 34, largura: 6.6, frente: true },
  { ...noAro(250 * GRAUS), altura: 30, largura: 5.6 },
  { ...noAro(290 * GRAUS), altura: 30, largura: 5.6, rosa: true },
  { ...noAro(22 * GRAUS), altura: 34, largura: 6.6, frente: true },
];
// quanto cada vela encurta por semana acesa
const GASTO = 3.5;

// Agulhas de pinheiro num trecho do aro: para fora dele (lado 1) ou para o miolo (lado -1).
// "raio" afasta a fileira do aro (1 = em cima dele), para a guirlanda ganhar corpo.
function agulhas(de, ate, quantas, lado, raio, semente) {
  const acaso = sorteio(semente);
  let d = '';
  for (let i = 0; i < quantas; i += 1) {
    const angulo = de + ((ate - de) * (i + acaso() * 0.8)) / quantas;
    const x = ARO.cx + Math.cos(angulo) * ARO.rx * raio;
    const y = ARO.cy + Math.sin(angulo) * ARO.ry * raio;
    const tx = -Math.sin(angulo) * ARO.rx;
    const ty = Math.cos(angulo) * ARO.ry;
    const t = Math.hypot(tx, ty);
    const abertura = 0.55 + acaso() * 0.8;
    const tamanho = 3.6 + acaso() * 2.6;
    const dx =
      ((tx / t) * Math.cos(abertura) +
        lado * Math.cos(angulo) * Math.sin(abertura)) *
      tamanho;
    const dy =
      ((ty / t) * Math.cos(abertura) +
        lado * Math.sin(angulo) * Math.sin(abertura)) *
      tamanho *
      0.85;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}l${dx.toFixed(1)} ${dy.toFixed(1)}`;
  }
  return d;
}

const FUNDO = [Math.PI, 2 * Math.PI];
const FRENTE = [0, Math.PI];
// Cada camada é desenhada antes ou depois das velas, para elas ficarem fincadas no verde
const AGULHAS = {
  fundoAtras: [
    agulhas(...FUNDO, 30, 1, 1.1, 7),
    agulhas(...FUNDO, 30, -1, 1.1, 11),
    agulhas(...FUNDO, 30, 1, 1, 13),
  ].join(''),
  fundoNaFrente: [
    agulhas(...FUNDO, 30, -1, 1, 19),
    agulhas(...FUNDO, 26, 1, 0.9, 23),
    agulhas(...FUNDO, 26, -1, 0.9, 29),
  ].join(''),
  frenteAtras: [
    agulhas(...FRENTE, 30, -1, 0.9, 31),
    agulhas(...FRENTE, 30, 1, 0.9, 37),
    agulhas(...FRENTE, 34, -1, 1, 41),
  ].join(''),
  frenteNaFrente: [
    agulhas(...FRENTE, 36, 1, 1, 43),
    agulhas(...FRENTE, 38, -1, 1.1, 47),
    agulhas(...FRENTE, 40, 1, 1.1, 53),
  ].join(''),
  // um verde mais claro por baixo, para dar volume
  claroFundo:
    agulhas(...FUNDO, 34, 1, 1.02, 59) + agulhas(...FUNDO, 30, -1, 0.96, 61),
  claroFrente:
    agulhas(...FRENTE, 40, 1, 1.04, 67) + agulhas(...FRENTE, 36, -1, 0.96, 71),
};

const Vela = ({ x, y, altura, largura, rosa, acesa, atraso }) => {
  const meio = largura / 2;
  const topo = y - altura;
  // o topo é uma elipse achatada, como o aro
  const chato = largura * 0.17;
  return (
    <g>
      <path
        className={rosa ? 'cera-rosa' : 'cera-roxa'}
        d={`M${x - meio} ${topo}V${y + 1.5}H${x + meio}V${topo}Z`}
      />
      {/* o lado da sombra, de uma cor só, como na xilogravura */}
      <path
        className="sombra"
        d={`M${x + meio * 0.3} ${topo}V${y + 1.5}H${x + meio}V${topo}Z`}
      />
      <path
        className="traco"
        strokeWidth="0.9"
        d={`M${x - meio} ${topo}V${y + 1.5}M${x + meio} ${topo}V${y + 1.5}`}
      />
      <ellipse
        className={`traco ${rosa ? 'cera-rosa' : 'cera-roxa'}`}
        strokeWidth="0.9"
        cx={x}
        cy={topo}
        rx={meio}
        ry={chato}
      />
      <path
        className="traco"
        strokeWidth="0.9"
        d={`M${x} ${topo}q0.9 -1.7 0.1 -3.2`}
      />
      {acesa && <Lume x={x + 0.1} y={topo - 3} atraso={atraso} />}
    </g>
  );
};

function CoroaDoAdvento({ acesas }) {
  const velas = VELAS.map((vela, i) => ({
    ...vela,
    acesa: i < acesas,
    // as primeiras velas já queimaram mais semanas e estão mais baixas
    altura: vela.altura - (i < acesas ? (acesas - i) * GASTO : 0),
    atraso: -i * 0.45,
  }));
  return (
    <svg viewBox="0 0 92 76" aria-hidden="true">
      <path className="agulha agulha-clara" d={AGULHAS.claroFundo} />
      <path className="agulha agulha-fundo" d={AGULHAS.fundoAtras} />
      {velas
        .filter(vela => !vela.frente)
        .map(vela => (
          <Vela key={vela.x} {...vela} />
        ))}
      <path className="agulha agulha-fundo" d={AGULHAS.fundoNaFrente} />
      <path className="agulha agulha-clara" d={AGULHAS.claroFrente} />
      <path className="agulha" d={AGULHAS.frenteAtras} />
      {velas
        .filter(vela => vela.frente)
        .map(vela => (
          <Vela key={vela.x} {...vela} />
        ))}
      <path className="agulha" d={AGULHAS.frenteNaFrente} />
    </svg>
  );
}

/* ---------- Natal: a estrela parada sobre o presépio ---------- */

const n1 = numero => Number(numero.toFixed(1));

// Estrela de oito pontas lapidada como rosa dos ventos: cada ponta tem uma face clara e
// uma escura. "raios" dá o tamanho das pontas a partir do norte, no sentido do relógio.
function lapidar(cx, cy, raios, miolo) {
  let claras = '';
  let escuras = '';
  let contorno = '';
  raios.forEach((raio, k) => {
    const angulo = -Math.PI / 2 + (k * Math.PI) / 4;
    const ponto = (a, r) =>
      `${n1(cx + Math.cos(a) * r)} ${n1(cy + Math.sin(a) * r)}`;
    const ponta = ponto(angulo, raio);
    const antes = ponto(angulo - Math.PI / 8, miolo);
    const depois = ponto(angulo + Math.PI / 8, miolo);
    escuras += `M${cx} ${cy}L${antes}L${ponta}Z`;
    claras += `M${cx} ${cy}L${ponta}L${depois}Z`;
    contorno += `${k ? 'L' : 'M'}${antes}L${ponta}`;
  });
  return { claras, escuras, contorno: `${contorno}Z` };
}

// a ponta de baixo é mais comprida: aponta o lugar onde está o Menino
const ESTRELA = lapidar(46, 20, [15, 7, 15, 7, 28, 7, 15, 7], 3.3);

const FAISCAS = [
  [15, 11],
  [78, 8],
  [22, 38],
  [72, 33],
];

function EstrelaDeBelem() {
  return (
    <svg viewBox="0 0 92 76" aria-hidden="true">
      {FAISCAS.map(([x, y], i) => (
        <path
          key={x}
          className="brilho lume"
          style={{ animationDelay: `${-i * 0.7}s` }}
          d={`M${x} ${y - 2.8}l0.7 2.1l2.1 0.7l-2.1 0.7l-0.7 2.1l-0.7 -2.1l-2.1 -0.7l2.1 -0.7Z`}
        />
      ))}
      <path className="lume" d={ESTRELA.escuras} />
      <path className="lume-miolo" d={ESTRELA.claras} />
      <path className="traco" strokeWidth="0.8" d={ESTRELA.contorno} />
      {/* o presépio: o telhado, as duas estacas, a manjedoura e a luz do Menino */}
      <path
        className="traco"
        strokeWidth="1"
        d="M27.5 63.6L46 51.4L64.5 63.6M32.6 61V74.2M59.4 61V74.2"
      />
      <path
        className="traco"
        strokeWidth="0.8"
        d="M24 74.4H68M40.4 68.8H51.6M41.6 68.8L50 74.2M50.4 68.8L42 74.2"
      />
      <circle className="halo" cx="46" cy="65.6" r="3.3" />
      <circle className="lume" cx="46" cy="65.6" r="1.2" />
    </svg>
  );
}

/* ---------- Quaresma e Tríduo: a cruz com o pano ---------- */

function CruzComPano({ vermelho }) {
  const tecido = `contorno ${vermelho ? 'vermelho' : 'cera-roxa'}`;
  return (
    <svg viewBox="0 0 92 76" aria-hidden="true">
      <path
        className="traco"
        strokeWidth="0.8"
        d="M31 73.6H61M35 75.6H40.5M51 75.6H58"
      />
      <path
        className="contorno madeira"
        strokeWidth="0.9"
        d="M43 5H49V19H67V25H49V73.6H43V25H25V19H43Z"
      />
      <path
        className="sombra"
        d="M47.1 5H49V19H47.1ZM47.1 25H49V73.6H47.1ZM25 23.2H43V25H25ZM49 23.2H67V25H49Z"
      />
      {/* os veios da madeira */}
      <path
        className="traco"
        strokeWidth="0.45"
        opacity="0.55"
        d="M45 8V16.5M45.3 41V56M44.7 60V70.5M27.5 21.3H33M64.5 21.5H66"
      />
      {/* o pano: cai dos dois braços e faz a barriga na frente da haste */}
      <g className="pano">
        <path
          className={tecido}
          strokeWidth="0.9"
          d="M28.6 19.3H35.4L35.8 30L34.6 42.4L31.6 39.8L28.8 43.8L28.2 30Z"
        />
        <path
          className="traco"
          strokeWidth="0.5"
          opacity="0.7"
          d="M31.2 21V38.4M33.5 26V40.2"
        />
      </g>
      <path
        className={tecido}
        strokeWidth="0.9"
        d="M35.4 19.3C39 29.4 53 29.4 56.6 19.3V25.8C52.4 37.4 39.6 37.4 35.4 25.8Z"
      />
      <path
        className="traco"
        strokeWidth="0.5"
        opacity="0.7"
        d="M36.4 22.4C40.4 32.2 51.6 32.2 55.6 22.4M36.6 26.2C41 36 51 36 55.4 26.2"
      />
      <g className="pano" style={{ animationDelay: '-1.6s' }}>
        <path
          className={tecido}
          strokeWidth="0.9"
          d="M56.6 19.3H63.4L63.9 31L64.4 47.2L61.4 44.4L58.4 48.2L57.4 31Z"
        />
        <path
          className="traco"
          strokeWidth="0.5"
          opacity="0.7"
          d="M59.4 21V43.2M61.7 27V43.8"
        />
      </g>
    </svg>
  );
}

/* ---------- Páscoa: o círio no castiçal ---------- */

const RAIOS_DO_CIRIO = Array.from({ length: 12 }, (_, i) => {
  const angulo = (i * Math.PI) / 6 + Math.PI / 12;
  const fim = i % 2 ? 14.2 : 16.8;
  return `M${n1(46 + Math.cos(angulo) * 11.4)} ${n1(15 + Math.sin(angulo) * 11.4)}L${n1(46 + Math.cos(angulo) * fim)} ${n1(15 + Math.sin(angulo) * fim)}`;
}).join('');

function CirioPascal() {
  return (
    <svg viewBox="0 0 92 76" aria-hidden="true">
      <path className="raios raio" d={RAIOS_DO_CIRIO} />
      {/* o castiçal: o prato, a haste com o nó e o pé */}
      <path
        className="traco"
        strokeWidth="0.9"
        d="M36.5 61.6H55.5M38.6 61.6Q46 66.8 53.4 61.6M45 64.6V70M47 64.6V70M38.4 74.6C43 73.6 44.8 72 45 70H47C47.2 72 49 73.6 53.6 74.6M36 74.6H56"
      />
      <ellipse
        className="traco cera-clara"
        strokeWidth="0.8"
        cx="46"
        cy="67.2"
        rx="2.5"
        ry="1.3"
      />
      <path className="cera-clara" d="M39.6 24.4V61.6H52.4V24.4Z" />
      <path className="sombra" d="M49.6 24.4V61.6H52.4V24.4Z" />
      <path
        className="traco"
        strokeWidth="0.9"
        d="M39.6 24.4V61.6M52.4 24.4V61.6"
      />
      <ellipse
        className="traco cera-clara"
        strokeWidth="0.9"
        cx="46"
        cy="24.4"
        rx="6.4"
        ry="1.5"
      />
      <path
        className="traco"
        strokeWidth="0.9"
        d="M46 24.4q0.9 -1.7 0.1 -3.2"
      />
      <Lume x={46.1} y={21.4} escala={1.2} />
      {/* a cruz com os cinco cravos, o Alfa em cima e o Ômega embaixo */}
      <path className="risco-vermelho" d="M46 33.6V52.4M41.4 39.6H50.6" />
      {[
        [46, 34],
        [46, 39.6],
        [46, 52],
        [41.8, 39.6],
        [50.2, 39.6],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} className="tinta" cx={x} cy={y} r="0.95" />
      ))}
      <text className="letra" x="46" y="31.6">
        Α
      </text>
      <text className="letra" x="46" y="59.4">
        Ω
      </text>
    </svg>
  );
}

/* ---------- Pentecostes: a pomba e as sete línguas de fogo ---------- */

// meia pomba (cauda em cima, asa aberta, cabeça embaixo); a outra metade é o espelho
const ASA =
  'M43.6 12.8C38 7.6 29.6 5.4 22 8.8Q21.4 13 27 13.2Q25.4 17 31.2 16.8Q30.4 20.6 36.4 19.6Q40.2 19.4 43.6 18.2';
const PENAS =
  'M41 11.8C36.4 9.4 31.4 8.8 27.4 9.8M41.4 14.8C37.6 13.4 34 13.2 31 13.8';

const LINGUAS = [10, 22, 34, 46, 58, 70, 82].map((x, i) => {
  const longe = Math.abs(i - 3);
  return { x, y: 71 - longe * 1.6, escala: 1.15 - longe * 0.09 };
});

function ChamasDePentecostes() {
  return (
    <svg viewBox="0 0 92 76" aria-hidden="true">
      {/* os raios que descem da pomba até cada língua de fogo */}
      <path
        className="halo"
        d={LINGUAS.map(
          ({ x, y, escala }) =>
            `M${n1(46 + (x - 46) * 0.16)} 33L${x} ${n1(y - 14 * escala)}`
        ).join('')}
      />
      <circle className="halo" cx="46" cy="25" r="5.6" />
      {/* a cauda em leque */}
      <path
        className="contorno cera-clara"
        strokeWidth="0.85"
        d="M43.8 11.2C42 8 41.4 5 42.4 2.8C43.6 3.4 44.4 4.4 44.8 5.6C45 4 45.4 2.8 46 1.8C46.6 2.8 47 4 47.2 5.6C47.6 4.4 48.4 3.4 49.6 2.8C50.6 5 50 8 48.2 11.2Z"
      />
      {[1, -1].map(lado => (
        <g
          key={lado}
          transform={lado === 1 ? undefined : 'translate(92 0) scale(-1 1)'}
        >
          <path className="contorno cera-clara" strokeWidth="0.85" d={ASA} />
          <path className="traco" strokeWidth="0.5" opacity="0.7" d={PENAS} />
        </g>
      ))}
      {/* o corpo e a cabeça, voltada para baixo */}
      <path
        className="contorno cera-clara"
        strokeWidth="0.85"
        d="M43.2 10.8C41.6 15 42.2 20.6 44.2 23.6C43.4 26.4 44.6 28.4 46 28.4C47.4 28.4 48.6 26.4 47.8 23.6C49.8 20.6 50.4 15 48.8 10.8Z"
      />
      <path className="lume" d="M45.2 28L46 30.6L46.8 28Z" />
      <circle className="tinta" cx="45" cy="25.6" r="0.5" />
      <circle className="tinta" cx="47" cy="25.6" r="0.5" />
      {LINGUAS.map(({ x, y, escala }, i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${escala})`}>
          <g className="chama" style={{ animationDelay: `${-i * 0.37}s` }}>
            <path
              className="vermelho"
              d="M0 0.6C-3.5 0.1 -3.7 -4.3 0.5 -11C3.1 -6.4 3.6 -0.3 0 0.6Z"
            />
            <path
              className="lume"
              d="M0 -0.1C-1.8 -0.5 -1.8 -2.9 0.3 -6.4C1.8 -3.6 1.8 -0.7 0 -0.1Z"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

/* ---------- Tempo Comum: o ramo ---------- */

// A haste é uma curva só; as folhas saem dela alternando os lados e diminuem até a ponta
const HASTE = [
  [15, 71],
  [34, 60],
  [58, 39],
  [77, 11],
];

function naHaste(t) {
  const u = 1 - t;
  const eixo = i =>
    u * u * u * HASTE[0][i] +
    3 * u * u * t * HASTE[1][i] +
    3 * u * t * t * HASTE[2][i] +
    t * t * t * HASTE[3][i];
  const inclinacao = i =>
    3 * u * u * (HASTE[1][i] - HASTE[0][i]) +
    6 * u * t * (HASTE[2][i] - HASTE[1][i]) +
    3 * t * t * (HASTE[3][i] - HASTE[2][i]);
  return {
    x: n1(eixo(0)),
    y: n1(eixo(1)),
    angulo: (Math.atan2(inclinacao(1), inclinacao(0)) * 180) / Math.PI,
  };
}

const FOLHAS = [
  ...[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((t, i) => {
    const lado = i % 2 ? 1 : -1;
    const ponto = naHaste(t);
    return {
      ...ponto,
      angulo: n1(ponto.angulo + lado * (46 - t * 12)),
      tamanho: n1(19 - t * 8),
      lado,
    };
  }),
  // a folha da ponta segue a haste
  { ...naHaste(1), tamanho: 11, lado: -1 },
];

function RamoVerde() {
  return (
    <svg viewBox="0 0 92 76" aria-hidden="true">
      <g className="ramo">
        <path
          className="traco"
          strokeWidth="1"
          d={`M${HASTE[0]}C${HASTE[1]} ${HASTE[2]} ${HASTE[3]}`}
        />
        {FOLHAS.map(({ x, y, angulo, tamanho, lado }) => {
          const meio = tamanho / 2;
          const gordura = tamanho * 0.34;
          return (
            <g
              key={`${x}-${y}`}
              transform={`translate(${x} ${y}) rotate(${n1(angulo)})`}
            >
              <path
                className="contorno folha-clara"
                strokeWidth="0.8"
                d={`M0 0Q${meio} ${-gordura} ${tamanho} 0Q${meio} ${gordura} 0 0Z`}
              />
              {/* metade da folha na sombra, como na gravura */}
              <path
                className="folha"
                d={`M0 0Q${meio} ${lado * gordura} ${tamanho} 0Z`}
              />
              <path
                className="traco"
                strokeWidth="0.5"
                d={`M0 0H${n1(tamanho * 0.86)}`}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

const EnfeiteDoTempo = ({ dia }) => {
  const info = diaLiturgico(dia);
  const m = datasMoveis(dia.getFullYear());
  const natal = new Date(dia.getFullYear(), 11, 25);
  const faltam = (alvo, nome) => {
    const n = diasEntre(dia, alvo);
    return n === 1
      ? `Falta 1 dia para ${nome}.`
      : `Faltam ${n} dias para ${nome}.`;
  };

  let desenho;
  let titulo;
  let texto;

  if (info.tempo === 'advento') {
    const acesas = Math.min(4, Math.max(1, info.semana || 1));
    desenho = <CoroaDoAdvento acesas={acesas} />;
    titulo =
      `${acesas}ª vela do Advento ${acesas === 3 ? '(a rosa, da alegria)' : ''}`.trim();
    texto = faltam(natal, 'o Natal');
  } else if (info.tempo === 'natal') {
    desenho = <EstrelaDeBelem />;
    titulo =
      dia.getMonth() === 11 && dia.getDate() === 25
        ? 'Feliz Natal!'
        : 'Tempo do Natal';
    texto = 'O Verbo se fez carne e habitou entre nós.';
  } else if (info.tempo === 'quaresma') {
    desenho = <CruzComPano />;
    titulo = 'Quaresma';
    texto = `Oração, jejum e caridade. ${faltam(m.pascoa, 'a Páscoa')}`;
  } else if (info.tempo === 'triduo') {
    desenho = <CruzComPano vermelho />;
    titulo = 'Tríduo Pascal';
    texto =
      'A paixão, a morte e a ressurreição do Senhor: o centro de todo o ano.';
  } else if (info.tempo === 'pascoa' && info.titulo.includes('Pentecostes')) {
    desenho = <ChamasDePentecostes />;
    titulo = 'Pentecostes';
    texto = 'Vinde, Espírito Santo, enchei os corações dos vossos fiéis.';
  } else if (info.tempo === 'pascoa') {
    desenho = <CirioPascal />;
    titulo = 'Cristo ressuscitou, aleluia!';
    texto = `Tempo Pascal. ${faltam(m.pentecostes, 'Pentecostes')}`;
  } else {
    desenho = <RamoVerde />;
    titulo = 'Tempo Comum';
    texto = 'O verde da esperança: a fé que cresce no dia a dia.';
  }

  return (
    <Caixa aria-label={`${titulo}. ${texto}`}>
      {desenho}
      <figcaption>
        <b>{titulo}</b>
        {texto}
      </figcaption>
    </Caixa>
  );
};

export default EnfeiteDoTempo;
