# Apenas um Católico

Site católico para rezar todos os dias: a liturgia de hoje, a vida dos santos, orações e o calendário litúrgico. Pensado primeiro para o celular, com cara de missal: papel marfim, azul-marinho, dourado velho e tipografia serifada.

**No ar:** https://joaocarlosteco.github.io/Apenas-um-Catolico/

![Início, calendário, Santa Teresinha, leitor de orações e Padre Pio no celular](docs/capturas/celular.png)

| Início | Calendário |
| --- | --- |
| ![Tela inicial no computador, com a folhinha do dia e a Palavra de hoje](docs/capturas/inicio.png) | ![Calendário do mês com as cores litúrgicas e o dia aberto ao lado](docs/capturas/calendario.png) |
| **São Francisco** | **Liturgia Diária (tema escuro)** |
| ![Página de São Francisco em estilo de manuscrito](docs/capturas/sao-francisco.png) | ![Liturgia Diária no tema escuro](docs/capturas/liturgia-escuro.png) |

## O que tem

- **Início que acompanha o dia.** A folhinha do dia com a celebração e a cor litúrgica, a primeira frase do Evangelho, uma oração para a hora em que o site é aberto (Laudes de manhã, Angelus ao meio-dia, terço à tarde, ato de contrição à noite), a semana em quadradinhos coloridos e a próxima festa de um dos santos do site.
- **Liturgia Diária.** Primeira leitura, salmo, segunda leitura, Evangelho e orações da Missa de qualquer data, com as leituras alternativas quando o dia tem mais de uma, versículos numerados, tamanho de letra ajustável e link de cada dia para compartilhar.
- **Calendário em folhinha.** O mês em grade, cada dia com o fundo na cor litúrgica e marcas para solenidade, festa e memória. Tocar num dia mostra o que se celebra, a cor, o ano das leituras, a novena em andamento e o caminho para a liturgia daquele dia.
- **Ano litúrgico calculado no navegador, com as regras do Brasil.** Páscoa pelo cômputo gregoriano, festas móveis, tempo e semana de qualquer dia, ciclos A, B, C e I, II, e a celebração de cada dia pela tabela de precedência. Epifania e Ascensão no domingo; Pedro e Paulo, Assunção e Todos os Santos passam para o domingo; memórias próprias do Brasil (Anchieta, Santa Paulina, Frei Galvão, Irmã Dulce, mártires de Cunhaú e Uruaçu). O resultado foi comparado dia a dia com a liturgia oficial e é coberto por testes.
- **Uma página diferente para cada santo.** Cada santo tem o seu próprio desenho de página, não um molde com cores trocadas, e uma medalha desenhada em SVG:
  - São Francisco: manuscrito iluminado, o Cântico das Criaturas e os Fioretti;
  - Santa Teresinha: caderno e santinho, a pequena via e a chuva de rosas;
  - Padre Pio: capela à luz de vela, as chagas e os milagres reconhecidos;
  - Nossa Senhora: manto e ladainha, as aparições e um terço interativo com os mistérios do dia.
- **Aprofundamento em cada santo.** Como reconhecer nas imagens, escritos com a fonte, frases famosas que não são do santo, lugares para visitar, o que ler e uma novena de nove dias que guarda o progresso no aparelho.
- **Música de cada santo.** Cantos do Missionário Shalom e da Comunidade Católica Shalom pelos vídeos oficiais no YouTube: "Nada ter pra tudo dar / Doce é sentir" para Francisco, "O Elevador" para Teresinha, "Fica, Senhor, comigo" para Pio e "Todo Teu, ó Mãe" para Nossa Senhora. O player abre pequeno no lugar do botão, só depois de um clique, e repete a música. Cada santo também tem uma gravação livre do Wikimedia Commons cadastrada como alternativa (`src/data/musicas.js`).
- **Orações.** Lista compacta por momento do dia e por categoria, busca sem acento e um leitor que abre a oração inteira, com link próprio (`/oracao?oracao=angelus`).
- **Bíblia.** A tradução católica do Pe. Antônio Pereira de Figueiredo, em domínio público, com a grafia atualizada. Leitura por capítulo com os versículos numerados, Salmos com a numeração hebraica ao lado (Sl 22(23)), busca por passagem (`Jo 3,16`, `1Cor 13`) ou por palavras, com o trecho exato no topo, marcação em quatro cores, copiar e enviar com a referência, "continuar de onde parou" e quatro planos de leitura com o progresso de cada dia. Marcações, planos e a última leitura ficam só no aparelho. Por enquanto são 50 dos 73 livros, com o Novo Testamento inteiro; os outros aparecem como "em transcrição".
- **Laudes e Blog.** As Laudes são um roteiro local, porque não existe API pública do Ofício em português.
- **Efeitos que contam alguma coisa.** Tudo em CSS, decorativo e parado para quem pede menos movimento no sistema:
  - a cruz da logo se desenha ao abrir o site e as seções surgem ao rolar;
  - a folhinha da home se arranca para ver os próximos dias;
  - a home se enfeita com o tempo litúrgico: a coroa do Advento acende uma vela por semana, a estrela de Belém no Natal, o pano roxo na Quaresma, o círio na Páscoa, as chamas em Pentecostes e um ramo verde no Tempo Comum;
  - no dia da festa de um dos santos, uma faixa de festa com o efeito dele (no dia de Santa Teresinha, chuva de rosas); `?dia=AAAA-MM-DD` mostra a home como ela fica em outro dia;
  - o sino do Angelus balança ao meio-dia e às seis, e cada hora tem o seu ícone;
  - pássaros cruzando a pintura de São Francisco, pétalas caindo e a escada da pequena via que se acende para Teresinha, fumaça nas velas do Padre Pio, nuvens e as doze estrelas brilhando em onda para Nossa Senhora;
  - o terço acende as contas e vibra no celular, e a novena comemora cada dia rezado;
  - uma vela por intenção, acesa por 24 horas, com a intenção guardada só no aparelho;
  - no calendário, o mês desliza ao trocar e o dia de hoje pulsa; na liturgia, deslizar o dedo troca de dia.
- **Tema claro e escuro**, que segue o sistema e guarda a escolha.
- **PWA.** Pode ser instalado no celular e abre sem internet: o site inteiro fica guardado na primeira visita, a liturgia de hoje e dos próximos seis dias é guardada a cada dia, e a Bíblia tem um botão para ficar no aparelho.
- **Navegação de aplicativo no celular**, com barra inferior: Início, Liturgia, Santos, Orações e Mais.

## Tecnologias

- React 18 (Create React App), JavaScript e TypeScript
- styled-components, com o tema claro e o escuro definidos por tokens
- React Router 6, com cada página baixada só quando é aberta (`React.lazy`) e uma cópia do `index.html` por rota, para links diretos responderem 200 no GitHub Pages
- Animações em CSS, sem biblioteca de animação
- react-icons, react-helmet, Service Worker para o modo offline
- API pública [liturgia-diaria](https://github.com/Dancrf/liturgia-diaria) (rota v2, com `?dia=&mes=&ano=` e `?periodo=7`)

## Como rodar

```bash
npm install
npm start
```

Abre em `http://localhost:3000/Apenas-um-Catolico`.

Para ver o build do jeito que o GitHub Pages serve:

```bash
npm run build
npm run preview
```

Abre em `http://localhost:3003/Apenas-um-Catolico/`.

Testes (ano litúrgico e calendário):

```bash
npm test
```

## Publicação

Cada push no `main` publica o site sozinho: o workflow `.github/workflows/deploy.yml` instala as dependências, gera o build e publica pela implantação oficial do GitHub Pages (a fonte do Pages no repositório é "GitHub Actions"). Dá para rodar de novo à mão pela aba Actions, em "Publicar no GitHub Pages".

O `postbuild` faz duas coisas. O `scripts/rotas-estaticas.js` cria uma página para cada rota, inclusive as dos santos, que são lidas de `src/data/santos.js`, para links diretos responderem 200. Cada página sai com o título e a descrição dela (a tabela está em `scripts/paginas.js`), que é o que o WhatsApp mostra na prévia de um link, e no fim o script escreve o `sitemap.xml`. O `scripts/preparar-sw.js` escreve no `build/sw.js` a versão do build e a lista de arquivos que o service worker guarda na instalação.

Para testar o modo sem internet: `npm run build`, `npm run preview` (porta 3003), abrir o site uma vez, parar o servidor e navegar.

## Atualizar a Bíblia

O texto sai do acervo do [Bíblia Traduzida](https://github.com/gmoraiz/bibliatraduzida). Quando o projeto publicar livros novos, clone o repositório dele e rode:

```bash
node scripts/gerar-biblia.js caminho/do/bibliatraduzida
```

O script tira as notas de rodapé, atualiza a grafia de 1950 (êle → ele, sôbre → sobre) e grava um arquivo por livro em `public/biblia/` e a lista do que já está pronto em `src/data/bibliaTexto.json`.

## Estrutura

```
src/
  pages/          páginas (Home, LiturgiaDiaria, Calendario, Oracao, Santos, Sobre, ...)
  pages/santos/   uma página por santo (PaginaFrancisco, PaginaTeresinha, PaginaPio, PaginaMaria) e o que elas compartilham
  components/     Header, Footer, Logo, Emblemas (SVG), Folhinha, RodaLiturgica, Terco, Novena, BotaoMusica
  data/           santos, santosExtras, oracoes, calendario (celebrações fixas) e musicas
  pages/biblia/   telas da Bíblia (índice, livro, leitor, plano, marcações e busca)
  services/       liturgia.js (API e cache), biblia.js (texto, referências, busca e planos), anoLiturgico.js (Páscoa, tempos e ciclos),
                  calendarioLiturgico.js (celebração de cada dia, com as regras do Brasil)
  styles/         tema claro e escuro
scripts/          rotas estáticas do build e servidor de prévia
docs/capturas/    imagens deste README
```

## Créditos

Textos da liturgia: API [liturgia-diaria](https://github.com/Dancrf/liturgia-diaria). Bíblia: tradução do Pe. Antônio Pereira de Figueiredo (domínio público), edição de 1950 transcrita pelo projeto [Bíblia Traduzida](https://bibliatraduzida.com). Músicas: vídeos oficiais do Missionário Shalom e da Comunidade Católica Shalom no YouTube e gravações livres do Wikimedia Commons. Imagens dos santos: acervo do projeto.
