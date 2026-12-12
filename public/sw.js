// Service worker do Apenas um Católico.
// O site fica em /Apenas-um-Catolico/ no GitHub Pages, então todo caminho
// é montado a partir do escopo do próprio service worker.
//
// Na instalação ele guarda o site inteiro (páginas, JS, fontes e imagens), e por isso qualquer
// tela abre sem internet, mesmo as que a pessoa nunca visitou. A liturgia do dia não passa por
// aqui: quem guarda é o próprio site (src/services/liturgia.js).
//
// As duas linhas abaixo são trocadas depois do build por scripts/preparar-sw.js, com a versão
// daquele build e a lista de arquivos que ele gerou. Sem o script (npm start) a lista fica vazia.
const VERSAO = 'dev'; /* @versao */
const ARQUIVOS = { essenciais: [], outros: [] }; /* @arquivos */

const BASE = new URL(self.registration.scope).pathname; // "/Apenas-um-Catolico/"
const CACHE_APP = `app-${VERSAO}`; // tudo o que é deste build
const CACHE_BIBLIA = 'biblia'; // os livros da Bíblia ficam de um build para o outro
const ESPERA_DA_REDE_MS = 4000;

const doBuild = caminho => new URL(caminho, self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE_APP)
      .then(async cache => {
        // A página e o JS precisam estar completos. A página pede "reload" para não vir uma
        // cópia velha do navegador; o JS tem hash no nome e pode vir de onde estiver.
        await cache.addAll([
          new Request(BASE, { cache: 'reload' }),
          ...ARQUIVOS.essenciais.map(doBuild),
        ]);
        // imagens e ícones: o que não vier agora entra no cache quando for pedido
        await Promise.allSettled(
          ARQUIVOS.outros.map(caminho => cache.add(doBuild(caminho)))
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(nomes => {
        // Fica o build de agora e o anterior: uma aba que já estava aberta ainda pede os
        // arquivos do build antigo. caches.keys() devolve na ordem em que foram criados.
        const antigos = nomes.filter(
          nome => nome.startsWith('app-') && nome !== CACHE_APP
        );
        const manter = new Set([CACHE_APP, CACHE_BIBLIA, antigos.pop()]);
        return Promise.all(
          nomes
            .filter(nome => !manter.has(nome))
            .map(nome => caches.delete(nome))
        );
      })
      .then(() => self.clients.claim())
  );
});

// Primeiro o build de agora; depois qualquer cache (o build anterior)
async function guardado(request) {
  const cache = await caches.open(CACHE_APP);
  return (await cache.match(request)) || caches.match(request);
}

const paginaGuardada = () =>
  caches.open(CACHE_APP).then(cache => cache.match(BASE));

// Páginas: tenta a rede e, sem internet ou com a rede arrastando, abre a que está guardada.
// Não regrava a página a cada visita: a guardada é a do build cujos arquivos estão no cache.
function responderPagina(request) {
  const daRede = fetch(request);
  const demorou = new Promise(resolve =>
    setTimeout(resolve, ESPERA_DA_REDE_MS)
  ).then(paginaGuardada);
  return Promise.race([
    daRede.catch(() => paginaGuardada()),
    demorou.then(pagina => pagina || daRede),
  ]).then(resposta => resposta || daRede);
}

// Livros da Bíblia: /biblia/<livro>.json?v=<versão>. Cada livro fica guardado numa versão só.
async function responderBiblia(request) {
  const cache = await caches.open(CACHE_BIBLIA);
  const salvo = await cache.match(request);
  if (salvo) return salvo;
  const resposta = await fetch(request);
  if (resposta.status === 200) {
    const velhos = await cache.keys(request, { ignoreSearch: true });
    await Promise.all(velhos.map(velho => cache.delete(velho)));
    await cache.put(request, resposta.clone());
  }
  return resposta;
}

// JS, fontes e imagens: o build dá nomes com hash, então o cache pode vir primeiro
async function responderArquivo(request) {
  const salvo = await guardado(request);
  if (salvo) return salvo;
  const resposta = await fetch(request);
  if (resposta.status === 200) {
    const copia = resposta.clone();
    caches.open(CACHE_APP).then(cache => cache.put(request, copia));
  }
  return resposta;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // O que é de fora (a API da liturgia) vai direto para a rede
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(BASE)) return;

  if (request.mode === 'navigate') {
    event.respondWith(responderPagina(request));
    return;
  }

  const caminho = url.pathname.slice(BASE.length);
  // Áudio toca aos pedaços (Range) e é grande: fica só na rede
  if (caminho.startsWith('audio/') || request.headers.has('range')) return;
  // O próprio service worker nunca vem do cache
  if (caminho === 'sw.js') return;

  if (caminho.startsWith('biblia/') && caminho.endsWith('.json')) {
    event.respondWith(responderBiblia(request));
    return;
  }

  event.respondWith(responderArquivo(request));
});
