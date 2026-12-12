// "Ler sem internet": guarda todos os livros da Bíblia no aparelho de uma vez.
// Sem isto, cada livro só fica guardado depois de aberto pela primeira vez.
import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { FiCheck, FiDownload } from 'react-icons/fi';
import {
  PESO_DA_BIBLIA,
  guardarBiblia,
  livrosGuardados,
  podeGuardarBiblia,
  tirarBibliaDoAparelho,
} from '../../services/biblia';
import { Barra, BotaoPrincipal, BotaoTexto, TituloSecao } from './estilos';

const Texto = styled.p`
  color: ${({ theme }) => theme.colors.text};
  font-size: 1.05rem;
  line-height: 1.6;
  margin-bottom: 14px;

  svg {
    vertical-align: -2px;
    margin-right: 6px;
    color: ${({ theme }) => theme.colors.gold};
  }
`;

const megas = bytes => (bytes / 1e6).toFixed(1).replace('.', ',');

const SemInternet = () => {
  const [estado, setEstado] = useState(null); // { guardados, total }
  const [andamento, setAndamento] = useState(null); // { feitos, total } enquanto guarda
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    let ativo = true;
    livrosGuardados().then(resultado => ativo && setEstado(resultado));
    return () => {
      ativo = false;
    };
  }, []);

  if (!podeGuardarBiblia() || !estado) return null;

  const guardar = async () => {
    setFalhou(false);
    setAndamento({ feitos: estado.guardados, total: estado.total });
    try {
      await guardarBiblia({
        aoAvancar: (feitos, total) => setAndamento({ feitos, total }),
      });
    } catch {
      setFalhou(true);
    }
    setEstado(await livrosGuardados());
    setAndamento(null);
  };

  const tirar = async () => {
    await tirarBibliaDoAparelho();
    setEstado(await livrosGuardados());
  };

  const completa = estado.guardados >= estado.total;

  return (
    <section aria-labelledby="biblia-sem-internet">
      <TituloSecao id="biblia-sem-internet">Ler sem internet</TituloSecao>

      {andamento ? (
        <Texto role="status">
          Guardando {andamento.feitos} de {andamento.total} livros…
          <Barra $pct={(andamento.feitos / andamento.total) * 100} />
        </Texto>
      ) : completa ? (
        <>
          <Texto>
            <FiCheck aria-hidden="true" />
            Os {estado.total} livros estão guardados neste aparelho. Dá para ler
            e buscar sem internet.
          </Texto>
          <BotaoTexto type="button" onClick={tirar}>
            Tirar do aparelho
          </BotaoTexto>
        </>
      ) : (
        <>
          <Texto>
            {falhou
              ? 'Não deu para guardar tudo agora. Confira a internet e tente de novo.'
              : 'Guarde a Bíblia no aparelho para ler onde não tem sinal.'}{' '}
            {estado.guardados > 0 &&
              `${estado.guardados} de ${estado.total} livros já estão guardados. `}
            {PESO_DA_BIBLIA > 0 && `Ao todo são ${megas(PESO_DA_BIBLIA)} MB.`}
          </Texto>
          <BotaoPrincipal type="button" onClick={guardar}>
            <FiDownload aria-hidden="true" />
            Guardar no aparelho
          </BotaoPrincipal>
        </>
      )}
    </section>
  );
};

export default SemInternet;
