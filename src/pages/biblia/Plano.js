import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import { FiCheck, FiChevronRight } from 'react-icons/fi';
import {
  comecarPlano,
  deixarPlano,
  diasDoPlano,
  enderecoBiblia,
  lerPlanos,
  marcarDiaDoPlano,
  proximoDia,
  resumoDoDia,
} from '../../services/biblia';
import {
  Barra,
  BotaoPrincipal,
  BotaoTexto,
  Pagina,
  Sobretitulo,
  Subtitulo,
  Titulo,
  TituloSecao,
  Topo,
} from './estilos';

const Trilha = styled.nav`
  margin-bottom: 18px;
  font-size: 0.9rem;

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

const Resumo = styled.div`
  text-align: center;
  margin-bottom: 8px;

  p {
    font-size: 0.95rem;
    color: ${({ theme }) => theme.colors.textSecondary};
    margin-bottom: 14px;
  }

  > span {
    max-width: 320px;
    margin: 0 auto 18px;
  }
`;

const Dias = styled.ol`
  list-style: none;

  > li {
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderColor};
  }

  > li:first-child {
    border-top: 1px solid ${({ theme }) => theme.colors.borderColor};
  }
`;

const Marcador = styled.button`
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1.5px solid
    ${({ $feito, theme }) =>
      $feito ? theme.colors.gold : theme.colors.borderColor};
  background: ${({ $feito, theme }) =>
    $feito ? theme.colors.gold : 'transparent'};
  color: #fff;
  transition:
    background 0.2s ease,
    transform 0.15s ease;

  &:active {
    transform: scale(0.88);
  }
`;

const LinkDia = styled(Link)`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 56px;
  padding: 8px 2px;

  span {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
  }

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 1.15rem;
    font-weight: 600;
    color: ${({ $hoje, theme }) =>
      $hoje ? theme.colors.accent : theme.colors.titleColor};
  }

  small {
    font-size: 0.95rem;
    font-style: italic;
    color: ${({ theme }) => theme.colors.textSecondary};
    text-decoration: ${({ $feito }) => ($feito ? 'line-through' : 'none')};
  }

  svg {
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const Rodape = styled.div`
  margin-top: 24px;
  text-align: center;
`;

const Plano = ({ plano }) => {
  const navigate = useNavigate();
  const [progresso, setProgresso] = useState(() => lerPlanos()[plano.id]);
  const dias = useMemo(() => diasDoPlano(plano), [plano]);
  const feitos = new Set(progresso?.feitos || []);
  const hoje = proximoDia(progresso, dias.length);
  const terminou = feitos.size >= dias.length;

  const lerDia = dia =>
    enderecoBiblia({ ...dias[dia][0], plano: plano.id, dia });

  const alternarDia = dia =>
    setProgresso(marcarDiaDoPlano(plano.id, dia, !feitos.has(dia))[plano.id]);

  return (
    <Pagina>
      <Helmet>
        <title>{`${plano.nome} - Bíblia - Apenas um Católico`}</title>
      </Helmet>

      <Trilha aria-label="Você está em">
        <Link to="/biblia">Bíblia</Link>
      </Trilha>

      <Topo>
        <Sobretitulo>Plano de leitura</Sobretitulo>
        <Titulo>{plano.nome}</Titulo>
        <Subtitulo>{plano.descricao}</Subtitulo>
      </Topo>

      <Resumo>
        {progresso ? (
          <>
            <p>
              {feitos.size} de {dias.length} dias lidos
            </p>
            <Barra
              $pct={Math.round((feitos.size / dias.length) * 100)}
              aria-hidden="true"
            />
            {terminou ? (
              <p>Plano concluído. Graças a Deus!</p>
            ) : (
              <BotaoPrincipal
                type="button"
                onClick={() => navigate(lerDia(hoje))}
              >
                Ler o dia {hoje + 1}
              </BotaoPrincipal>
            )}
          </>
        ) : (
          <>
            <p>
              {dias.length} dias. O progresso fica guardado só neste aparelho.
            </p>
            <BotaoPrincipal
              type="button"
              onClick={() => {
                setProgresso(comecarPlano(plano.id)[plano.id]);
                navigate(lerDia(0));
              }}
            >
              Começar hoje
            </BotaoPrincipal>
          </>
        )}
      </Resumo>

      <TituloSecao>Os dias</TituloSecao>
      <Dias>
        {dias.map((leituras, dia) => {
          const feito = feitos.has(dia);
          return (
            <li key={dia}>
              <Marcador
                type="button"
                $feito={feito}
                aria-pressed={feito}
                aria-label={`Dia ${dia + 1} lido`}
                onClick={() => alternarDia(dia)}
              >
                {feito && <FiCheck aria-hidden="true" />}
              </Marcador>
              <LinkDia
                to={lerDia(dia)}
                $feito={feito}
                $hoje={progresso && dia === hoje && !terminou}
              >
                <span>
                  <strong>Dia {dia + 1}</strong>
                  <small>{resumoDoDia(leituras)}</small>
                </span>
                <FiChevronRight aria-hidden="true" />
              </LinkDia>
            </li>
          );
        })}
      </Dias>

      {progresso && (
        <Rodape>
          <BotaoTexto
            type="button"
            onClick={() => {
              deixarPlano(plano.id);
              setProgresso(undefined);
            }}
          >
            Recomeçar do zero
          </BotaoTexto>
        </Rodape>
      )}
    </Pagina>
  );
};

export default Plano;
