// Bíblia: uma rota só (/biblia) e a tela escolhida pelos parâmetros, como na página de orações.
//   /biblia                          livros, planos e o que a pessoa guardou
//   /biblia?livro=joao               capítulos do livro
//   /biblia?livro=joao&cap=3&v=16    leitura, com o versículo em destaque
//   /biblia?plano=evangelhos         plano de leitura
//   /biblia?ver=marcacoes            versículos marcados
//   /biblia?busca=pão da vida        busca no texto
import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import RolagemDaPagina from '../components/RolagemDaPagina';
import { LIVRO_POR_ID, PLANO_POR_ID } from '../data/biblia';
import Inicio from './biblia/Inicio';
import Livro from './biblia/Livro';
import Leitor from './biblia/Leitor';
import Plano from './biblia/Plano';
import Marcacoes from './biblia/Marcacoes';
import Busca from './biblia/Busca';

const Biblia = () => {
  const [params] = useSearchParams();
  const livro = LIVRO_POR_ID.get(params.get('livro'));
  const capitulo = Number(params.get('cap'));
  const plano = PLANO_POR_ID.get(params.get('plano'));
  const dia = Number(params.get('dia')) - 1;
  const versiculos = params.get('v') || '';
  const busca = (params.get('busca') || '').trim();

  const alvo = useMemo(() => {
    const partes = /^(\d+)(?:-(\d+))?$/.exec(versiculos);
    return partes ? [Number(partes[1]), Number(partes[2] || partes[1])] : null;
  }, [versiculos]);

  // Cada tela da Bíblia (início, livro, capítulo, plano, busca) muda só os parâmetros do
  // endereço. Para a rolagem, cada uma conta como uma página: a nova abre no topo e, no
  // voltar, a lista de livros reaparece onde estava. Marcar versículos (o "v") não conta.
  const vista = useMemo(() => {
    const semVersiculos = new URLSearchParams(params);
    semVersiculos.delete('v');
    return semVersiculos.toString();
  }, [params]);

  let tela = <Inicio />;
  if (livro && capitulo >= 1 && capitulo <= livro.capitulos) {
    tela = (
      <Leitor
        livroId={livro.id}
        capitulo={capitulo}
        alvo={alvo}
        plano={plano}
        dia={plano && dia >= 0 ? dia : null}
      />
    );
  } else if (livro) tela = <Livro livro={livro} />;
  else if (plano) tela = <Plano plano={plano} />;
  else if (params.get('ver') === 'marcacoes') tela = <Marcacoes />;
  else if (busca) tela = <Busca termo={busca} />;

  return (
    <>
      <RolagemDaPagina key={vista} />
      {tela}
    </>
  );
};

export default Biblia;
