import React, { useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiX } from 'react-icons/fi';
import { enderecoBiblia, interpretarReferencia } from '../../services/biblia';

const Formulario = styled.form`
  position: relative;
  margin-bottom: 8px;

  > svg {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: ${({ theme }) => theme.colors.textSecondary};
    pointer-events: none;
  }

  input {
    width: 100%;
    min-height: 48px;
    padding: 0 48px 0 42px;
    border-radius: 3px;
    border: 1px solid ${({ theme }) => theme.colors.borderColor};
    background: ${({ theme }) => theme.colors.cardBackground};
    color: ${({ theme }) => theme.colors.text};
    font-size: 1rem;
    appearance: none;

    &::placeholder {
      color: ${({ theme }) => theme.colors.textSecondary};
    }

    &::-webkit-search-cancel-button {
      appearance: none;
    }

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.colors.titleColor};
    }
  }
`;

const Limpar = styled.button`
  position: absolute;
  right: 2px;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Dica = styled.p`
  font-size: 0.88rem;
  font-style: italic;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

/**
 * Um campo só para as duas coisas: "Jo 3,16" abre a passagem; qualquer outra coisa procura
 * as palavras no texto.
 */
const CampoBusca = ({ inicial = '', mostrarDica = true }) => {
  const [busca, setBusca] = useState(inicial);
  const navigate = useNavigate();

  const enviar = evento => {
    evento.preventDefault();
    const termo = busca.trim();
    if (!termo) return;
    const referencia = /\d/.test(termo) ? interpretarReferencia(termo) : null;
    if (referencia) {
      navigate(
        enderecoBiblia({
          livro: referencia.livro,
          capitulo: referencia.capitulo,
          versiculos: referencia.versiculos,
        })
      );
    } else {
      navigate(enderecoBiblia({ busca: termo }));
    }
  };

  return (
    <>
      <Formulario role="search" onSubmit={enviar}>
        <FiSearch aria-hidden="true" />
        <input
          type="search"
          enterKeyHint="search"
          value={busca}
          onChange={evento => setBusca(evento.target.value)}
          placeholder="Jo 3,16 ou palavras do texto"
          aria-label="Abrir uma passagem ou procurar palavras na Bíblia"
        />
        {busca && (
          <Limpar
            type="button"
            onClick={() => setBusca('')}
            aria-label="Limpar a busca"
          >
            <FiX />
          </Limpar>
        )}
      </Formulario>
      {mostrarDica && (
        <Dica>
          Digite uma passagem, como Sl 22 ou 1Cor 13,4, ou palavras como “pão da
          vida”.
        </Dica>
      )}
    </>
  );
};

export default CampoBusca;
