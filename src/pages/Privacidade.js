import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Pagina, Topo, Titulo, Subtitulo } from '../styles/pagina';
import { Revisao, Secao, TituloSecao, Texto, Lista } from '../styles/documento';
import { EMAIL, INSTAGRAM } from '../data/contato';

// O que o site guarda, onde guarda e com quem fala. Mudou alguma dessas coisas no código
// (uma chave nova no localStorage, um serviço de fora)? Mude aqui também, e a data junto.

const fora = { target: '_blank', rel: 'noopener noreferrer' };

const Privacidade = () => (
  <Pagina $largura="leitura">
    <Helmet>
      <title>Privacidade - Apenas um Católico</title>
      <meta
        name="description"
        content="O Apenas um Católico não pede cadastro, não usa cookies e não acompanha o que você faz. Veja o que fica guardado no seu aparelho e quais serviços de fora o site usa."
      />
    </Helmet>

    <Topo $filete>
      <Titulo>Privacidade</Titulo>
      <Subtitulo>
        O site não pede cadastro, não usa cookies e não acompanha o que você
        faz. O resto está aqui, em poucas linhas.
      </Subtitulo>
      <Revisao>
        Atualizada em 12 de dezembro de 2026. Vale para o site e para o app
        instalado a partir dele.
      </Revisao>
    </Topo>

    <Secao aria-labelledby="privacidade-o-que-sei">
      <TituloSecao id="privacidade-o-que-sei">
        O que eu sei sobre você
      </TituloSecao>
      <Texto>
        Nada que diga quem você é. O Apenas um Católico não tem cadastro,
        formulário, anúncio, cookie nem ferramenta que meça os acessos. Eu não
        fico sabendo quem abriu o site nem o que cada pessoa rezou.
      </Texto>
    </Secao>

    <Secao aria-labelledby="privacidade-aparelho">
      <TituloSecao id="privacidade-aparelho">
        O que fica guardado no seu aparelho
      </TituloSecao>
      <Texto>
        Para o site lembrar de você sem precisar de conta, algumas coisas ficam
        salvas no navegador do seu aparelho:
      </Texto>
      <Lista>
        <li>o tema claro ou escuro e o tamanho da letra;</li>
        <li>o ponto em que você parou no terço e nas novenas;</li>
        <li>
          na Bíblia, os versículos marcados, o plano de leitura e o último
          capítulo aberto;
        </li>
        <li>a intenção que você escreve ao acender a vela;</li>
        <li>
          a liturgia dos últimos dias e os arquivos do site, para tudo abrir sem
          internet.
        </li>
      </Lista>
      <Texto>
        Nada disso sai do aparelho: não é enviado para mim nem para ninguém.
        Para apagar, limpe os dados do site nas configurações do navegador ou
        desinstale o app.
      </Texto>
      <Texto>
        Os botões de copiar e de compartilhar usam o próprio aparelho. O site
        não fica sabendo o que foi compartilhado nem com quem.
      </Texto>
    </Secao>

    <Secao aria-labelledby="privacidade-servicos">
      <TituloSecao id="privacidade-servicos">Serviços de fora</TituloSecao>
      <Texto>
        O site depende de alguns serviços de terceiros. Cada um recebe só o
        necessário para funcionar e, como qualquer servidor na internet, enxerga
        o endereço IP de quem faz o pedido.
      </Texto>
      <Lista>
        <li>
          <strong>GitHub Pages</strong> hospeda o site e registra os acessos por
          segurança, conforme a{' '}
          <a
            href="https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement"
            {...fora}
          >
            política de privacidade do GitHub
          </a>
          .
        </li>
        <li>
          <strong>Liturgia do dia:</strong> as leituras vêm da{' '}
          <a href="https://github.com/Dancrf/liturgia-diaria" {...fora}>
            API liturgia-diaria
          </a>
          , que recebe apenas a data pedida.
        </li>
        <li>
          <strong>YouTube:</strong> os vídeos e algumas músicas das páginas dos
          santos usam o player do YouTube no modo de privacidade reforçada, que
          não grava cookies antes do play. Depois do play valem as{' '}
          <a href="https://policies.google.com/privacy?hl=pt-BR" {...fora}>
            regras do Google
          </a>
          .
        </li>
        <li>
          <strong>Wikimedia Commons:</strong> de lá vêm algumas gravações de
          música clássica, carregadas só quando você toca no botão de música.
        </li>
      </Lista>
      <Texto>
        Os links para outros sites (Vaticano, CNBB, Google Maps, Instagram, a
        loja Santus) só levam você até lá. A partir daí valem as regras de cada
        um.
      </Texto>
    </Secao>

    <Secao aria-labelledby="privacidade-direitos">
      <TituloSecao id="privacidade-direitos">Seus direitos</TituloSecao>
      <Texto>
        A Lei Geral de Proteção de Dados (LGPD) garante a você saber, corrigir e
        apagar os dados que alguém guarda a seu respeito. Como este site não
        coleta dados pessoais, do meu lado não há o que consultar. O que existe
        está no seu aparelho, e você apaga quando quiser.
      </Texto>
    </Secao>

    <Secao aria-labelledby="privacidade-mudancas">
      <TituloSecao id="privacidade-mudancas">Se isso mudar</TituloSecao>
      <Texto>
        Se um dia o site passar a guardar alguma coisa fora do seu aparelho (uma
        conta para sincronizar as marcações, por exemplo), esta página muda
        antes, e a data lá em cima também.
      </Texto>
    </Secao>

    <Secao aria-labelledby="privacidade-contato">
      <TituloSecao id="privacidade-contato">Fale comigo</TituloSecao>
      <Texto>
        Ficou com alguma dúvida? Escreva para{' '}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a> ou me chame no{' '}
        <a href={INSTAGRAM} {...fora}>
          Instagram
        </a>
        . As regras de uso do site estão nos{' '}
        <Link to="/termos">Termos de uso</Link>.
      </Texto>
    </Secao>
  </Pagina>
);

export default Privacidade;
