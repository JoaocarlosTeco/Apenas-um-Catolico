import React from 'react';
import { Helmet } from 'react-helmet';
import { useSearchParams } from 'react-router-dom';
import {
  DEVOCOES,
  MISTERIOS,
  devocaoValida,
  grupoValido,
  misteriosDeHoje,
} from '../data/terco';
import { Pagina } from './biblia/estilos';
import Inicio from './terco/Inicio';
import Rezando from './terco/Rezando';

// O terço guiado mora num endereço só:
//   /terco                                 escolher o que rezar
//   /terco?rezar=terco&misterios=gozosos   Santo Terço
//   /terco?rezar=misericordia              Terço da Divina Misericórdia
// O passo em que a pessoa está não vai para o endereço: fica guardado no aparelho.

const DESCRICAO =
  'Reze o Santo Terço e o Terço da Divina Misericórdia passo a passo: a oração de cada conta na tela, os mistérios do dia e a passagem bíblica de cada um.';

const TercoGuiado = () => {
  const [params] = useSearchParams();
  const pedido = params.get('rezar');
  const devocao = devocaoValida(pedido) ? pedido : null;
  const misterios = params.get('misterios');
  let grupo = null;
  if (devocao === 'terco')
    grupo = grupoValido(misterios) ? misterios : misteriosDeHoje();

  let titulo = 'Terço';
  if (devocao === 'terco')
    titulo = `Mistérios ${MISTERIOS[grupo].nome} - Terço`;
  else if (devocao) titulo = DEVOCOES[devocao].nome;

  return (
    <Pagina>
      <Helmet>
        <title>{titulo} - Apenas um Católico</title>
        <meta name="description" content={DESCRICAO} />
      </Helmet>
      {devocao ? (
        <Rezando key={`${devocao}:${grupo}`} devocao={devocao} grupo={grupo} />
      ) : (
        <Inicio />
      )}
    </Pagina>
  );
};

export default TercoGuiado;
