import React, { useState } from 'react';
import { FiChevronRight, FiCornerDownRight } from 'react-icons/fi';
import {
  DEVOCOES,
  DIAS_DA_SEMANA,
  MISTERIOS,
  descreverAndamento,
  diasDoGrupo,
  lerAndamento,
  misteriosDeHoje,
  passosDaDevocao,
} from '../../data/terco';
import {
  Credito,
  LinhaLink,
  Linhas,
  Subtitulo,
  TextoLinha,
  Titulo,
  TituloSecao,
  Topo,
} from '../biblia/estilos';

export const enderecoDoTerco = (devocao, grupo) =>
  devocao === 'terco'
    ? `/terco?rezar=terco&misterios=${grupo}`
    : `/terco?rezar=${devocao}`;

const maiuscula = texto => texto.charAt(0).toUpperCase() + texto.slice(1);

const Inicio = () => {
  const [hoje] = useState(() => new Date());
  const [andamento] = useState(() => lerAndamento(hoje));
  const deHoje = misteriosDeHoje(hoje);
  // os mistérios do dia vêm primeiro; os outros seguem na ordem de sempre
  const grupos = [
    deHoje,
    ...Object.keys(MISTERIOS).filter(id => id !== deHoje),
  ];

  const ondeParou = andamento
    ? [
        andamento.devocao === 'terco'
          ? `Mistérios ${MISTERIOS[andamento.grupo].nome}`
          : DEVOCOES[andamento.devocao].nome,
        descreverAndamento(
          passosDaDevocao(andamento.devocao, andamento.grupo),
          andamento.passo,
          andamento.contas
        ),
      ].join(' · ')
    : '';

  return (
    <>
      <Topo>
        <Titulo>Terço</Titulo>
        <Subtitulo>
          Conta por conta, com a oração de cada passo na tela.
        </Subtitulo>
      </Topo>

      {andamento && (
        <Linhas>
          <li>
            <LinhaLink to={enderecoDoTerco(andamento.devocao, andamento.grupo)}>
              <FiCornerDownRight aria-hidden="true" />
              <TextoLinha>
                <strong>Continuar de onde parou</strong>
                <small>{ondeParou}</small>
              </TextoLinha>
              <FiChevronRight aria-hidden="true" />
            </LinhaLink>
          </li>
        </Linhas>
      )}

      <TituloSecao>Santo Terço</TituloSecao>
      <Linhas>
        {grupos.map(id => (
          <li key={id}>
            <LinhaLink to={enderecoDoTerco('terco', id)}>
              <TextoLinha>
                <strong>Mistérios {MISTERIOS[id].nome}</strong>
                <small>
                  {id === deHoje
                    ? `Os de hoje, ${DIAS_DA_SEMANA[hoje.getDay()]}`
                    : maiuscula(diasDoGrupo(id))}
                </small>
              </TextoLinha>
              <FiChevronRight aria-hidden="true" />
            </LinhaLink>
          </li>
        ))}
      </Linhas>

      <TituloSecao>Terço da Misericórdia</TituloSecao>
      <Linhas>
        <li>
          <LinhaLink to={enderecoDoTerco('misericordia')}>
            <TextoLinha>
              <strong>{DEVOCOES.misericordia.nome}</strong>
              <small>{DEVOCOES.misericordia.resumo}</small>
            </TextoLinha>
            <FiChevronRight aria-hidden="true" />
          </LinhaLink>
        </li>
      </Linhas>

      <TituloSecao>Depois do terço</TituloSecao>
      <Linhas>
        <li>
          <LinhaLink to="/oracao?oracao=ladainha-de-nossa-senhora">
            <TextoLinha>
              <strong>Ladainha de Nossa Senhora</strong>
              <small>Costuma-se rezar logo depois da Salve-Rainha</small>
            </TextoLinha>
            <FiChevronRight aria-hidden="true" />
          </LinhaLink>
        </li>
        <li>
          <LinhaLink to="/oracao">
            <TextoLinha>
              <strong>Todas as orações</strong>
              <small>As de sempre, para cada momento do dia</small>
            </TextoLinha>
            <FiChevronRight aria-hidden="true" />
          </LinhaLink>
        </li>
      </Linhas>

      <Credito>
        O ponto em que você parou fica guardado neste aparelho até o fim do dia.
        A tela não apaga enquanto você reza.
      </Credito>
    </>
  );
};

export default Inicio;
