import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Pagina, Topo, Titulo, Subtitulo } from '../styles/pagina';
import { Revisao, Secao, TituloSecao, Texto, Lista } from '../styles/documento';
import { EMAIL, INSTAGRAM, CODIGO } from '../data/contato';

// As regras de uso do site, escritas para qualquer pessoa entender.
// Entrou uma fonte nova de conteúdo (um texto, uma música)? O crédito dela entra aqui.

const fora = { target: '_blank', rel: 'noopener noreferrer' };

const Termos = () => (
  <Pagina $largura="leitura">
    <Helmet>
      <title>Termos de uso - Apenas um Católico</title>
      <meta
        name="description"
        content="As regras de uso do Apenas um Católico: o que é o site, de onde vem cada conteúdo, o que pode ser compartilhado e o que ele não promete."
      />
    </Helmet>

    <Topo $filete>
      <Titulo>Termos de uso</Titulo>
      <Subtitulo>
        São poucas regras, escritas para qualquer pessoa entender. Usar o site é
        concordar com elas.
      </Subtitulo>
      <Revisao>Atualizados em 12 de dezembro de 2026.</Revisao>
    </Topo>

    <Secao aria-labelledby="termos-o-que-e">
      <TituloSecao id="termos-o-que-e">O que é este site</TituloSecao>
      <Texto>
        O Apenas um Católico é um projeto pessoal, gratuito e sem anúncio, feito
        por um católico comum nas horas vagas. Não é canal oficial da Igreja, de
        nenhuma diocese ou paróquia, e não fala em nome delas.
      </Texto>
    </Secao>

    <Secao aria-labelledby="termos-conteudo">
      <TituloSecao id="termos-conteudo">Sobre o conteúdo</TituloSecao>
      <Texto>
        As orações, as leituras e as datas são conferidas com cuidado, mas podem
        ter erro. Na dúvida, vale o livro litúrgico oficial e a palavra do seu
        pároco.
      </Texto>
      <Texto>
        O site ajuda a rezar. Não substitui a Missa, os sacramentos nem a
        direção espiritual.
      </Texto>
    </Secao>

    <Secao aria-labelledby="termos-de-quem">
      <TituloSecao id="termos-de-quem">De quem é cada coisa</TituloSecao>
      <Lista>
        <li>
          As <strong>orações tradicionais</strong> pertencem à Igreja inteira e
          estão em domínio público.
        </li>
        <li>
          A <strong>Bíblia</strong> é a tradução do Pe. Antônio Pereira de
          Figueiredo, em domínio público, a partir da transcrição do projeto{' '}
          <a href="https://bibliatraduzida.com" {...fora}>
            Bíblia Traduzida
          </a>
          .
        </li>
        <li>
          As <strong>leituras da liturgia</strong> chegam por uma API pública e
          pertencem a quem detém as traduções litúrgicas, que no Brasil é a
          CNBB.
        </li>
        <li>
          As <strong>músicas e os vídeos</strong> são dos seus autores e tocam
          pelo player oficial do YouTube. As gravações de música clássica vêm do
          Wikimedia Commons, em domínio público.
        </li>
        <li>
          Os <strong>desenhos, o visual e os textos próprios</strong> são meus.
          O código é público no{' '}
          <a href={CODIGO} {...fora}>
            GitHub
          </a>
          .
        </li>
      </Lista>
      <Texto>
        Pode compartilhar páginas e orações à vontade: em casa, na paróquia, na
        catequese, no grupo de oração. Só peço que não copie o site inteiro como
        se fosse seu.
      </Texto>
      <Texto>
        Se alguma imagem ou texto seu aparecer aqui sem o crédito devido, me
        escreva que eu corrijo ou retiro.
      </Texto>
    </Secao>

    <Secao aria-labelledby="termos-sem-promessa">
      <TituloSecao id="termos-sem-promessa">
        O que não posso prometer
      </TituloSecao>
      <Texto>
        O site é oferecido como está. Pode ficar fora do ar, mudar ou acabar, e
        a liturgia do dia depende de um serviço de terceiros que às vezes falha.
        Não respondo por prejuízo causado pelo uso do site ou pela falta dele.
      </Texto>
    </Secao>

    <Secao aria-labelledby="termos-links">
      <TituloSecao id="termos-links">Links e a loja</TituloSecao>
      <Texto>
        Os links levam a sites que não são meus, e cada um tem as próprias
        regras. A Santus é a minha loja: comprar lá é uma relação à parte, com
        os termos da própria loja.
      </Texto>
    </Secao>

    <Secao aria-labelledby="termos-dados">
      <TituloSecao id="termos-dados">Seus dados</TituloSecao>
      <Texto>
        O site não pede cadastro e não acompanha o que você faz. Os detalhes
        estão na página de <Link to="/privacidade">Privacidade</Link>.
      </Texto>
    </Secao>

    <Secao aria-labelledby="termos-mudancas">
      <TituloSecao id="termos-mudancas">Mudanças</TituloSecao>
      <Texto>
        Estes termos podem mudar quando o site mudar, e a data lá em cima mostra
        a última revisão. Eles seguem a lei brasileira.
      </Texto>
    </Secao>

    <Secao aria-labelledby="termos-contato">
      <TituloSecao id="termos-contato">Fale comigo</TituloSecao>
      <Texto>
        Achou um erro, tem uma dúvida ou quer pedir a retirada de algum
        conteúdo? Escreva para <a href={`mailto:${EMAIL}`}>{EMAIL}</a> ou me
        chame no{' '}
        <a href={INSTAGRAM} {...fora}>
          Instagram
        </a>
        .
      </Texto>
    </Secao>
  </Pagina>
);

export default Termos;
