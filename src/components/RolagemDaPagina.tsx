import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Página nova abre no topo (o React Router não sobe sozinho). No "voltar", e ao recarregar,
// ela reabre no ponto em que a pessoa estava, como num aplicativo: quem saiu do meio da
// lista de orações volta para o meio da lista.
//
// Fica dentro do <main>, que é remontado a cada troca de página: este componente nasce e
// morre junto com a página. Uma página com várias telas no mesmo endereço (a Bíblia) usa
// outro destes, com uma key por tela.

const CHAVE = 'rolagem-das-paginas';
const MAXIMO = 40;
const ESPERA = 2500;

type Rolagens = Record<string, number>;

let guardadas: Rolagens | null = null;

function ler(): Rolagens {
  if (guardadas) return guardadas;
  try {
    guardadas = JSON.parse(
      window.sessionStorage.getItem(CHAVE) || '{}'
    ) as Rolagens;
  } catch {
    guardadas = {};
  }
  return guardadas as Rolagens;
}

function anotar(chave: string, y: number) {
  const todas = ler();
  // sai e entra de novo para a mais recente ficar no fim da fila
  delete todas[chave];
  todas[chave] = Math.round(y);
  const chaves = Object.keys(todas);
  chaves
    .slice(0, Math.max(0, chaves.length - MAXIMO))
    .forEach(velha => delete todas[velha]);
  try {
    window.sessionStorage.setItem(CHAVE, JSON.stringify(todas));
  } catch {
    // sem lugar para guardar (aba anônima cheia): a rolagem só não sobrevive à recarga
  }
}

// A rolagem é nossa: o navegador tentava devolver por conta própria, antes de a página
// existir, e errava o ponto.
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

// A primeira página de cada carregamento chega como 'POP' mesmo quando a pessoa acabou de
// digitar o endereço ou veio de outro site. Só devolve a rolagem se foi recarga ou o voltar
// do navegador; senão uma visita nova abriria rolada.
let primeiraPagina = true;

function chegouDeVolta(): boolean {
  if (!primeiraPagina) return true;
  const entrada = window.performance?.getEntriesByType?.('navigation')[0] as
    | PerformanceNavigationTiming
    | undefined;
  return entrada?.type === 'reload' || entrada?.type === 'back_forward';
}

const RolagemDaPagina: React.FC = () => {
  const { key, pathname } = useLocation();
  const tipo = useNavigationType();

  // a primeira página de todo carregamento tem a mesma chave: o endereço desfaz o empate
  const marca = `${key} ${pathname}`;

  // lido uma vez, quando a página nasce: 'POP' é o voltar, o avançar e a recarga
  const [destino] = useState(() =>
    tipo === 'POP' && chegouDeVolta() ? ler()[marca] || 0 : 0
  );
  useEffect(() => {
    primeiraPagina = false;
  }, []);

  // abrir uma oração ou trocar o dia muda o endereço sem trocar de página: a chave acompanha
  const chave = useRef(marca);
  useEffect(() => {
    chave.current = marca;
  }, [marca]);

  // Ao sair, guarda onde a página estava. O React chama esta limpeza antes de tirar a
  // página da tela, então a rolagem lida ainda é a dela.
  useLayoutEffect(() => {
    const guardar = () => anotar(chave.current, window.scrollY);
    window.addEventListener('pagehide', guardar);
    return () => {
      window.removeEventListener('pagehide', guardar);
      guardar();
    };
  }, []);

  useEffect(() => {
    if (!destino) {
      window.scrollTo(0, 0);
      return undefined;
    }

    // A página ainda está montando (o código dela chega depois, a liturgia vem da rede):
    // insiste até ela ter altura para chegar lá, e desiste se a pessoa mexer na tela antes.
    let quadro = 0;
    const limite = performance.now() + ESPERA;
    const parar = () => {
      window.cancelAnimationFrame(quadro);
      window.removeEventListener('touchstart', parar);
      window.removeEventListener('pointerdown', parar);
      window.removeEventListener('wheel', parar);
      window.removeEventListener('keydown', parar);
    };
    const tentar = () => {
      const alcance =
        document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, Math.min(destino, Math.max(0, alcance)));
      if (alcance >= destino || performance.now() > limite) parar();
      else quadro = window.requestAnimationFrame(tentar);
    };
    window.addEventListener('touchstart', parar, { passive: true });
    window.addEventListener('pointerdown', parar, { passive: true });
    window.addEventListener('wheel', parar, { passive: true });
    window.addEventListener('keydown', parar);
    tentar();
    return parar;
  }, [destino]);

  return null;
};

export default RolagemDaPagina;
