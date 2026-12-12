// O GitHub Pages só conhece arquivos. Sem isto, abrir /santos direto dava 404
// e dependia do redirecionamento do 404.html (que o Google não indexa).
// Depois do build, cada rota ganha a sua cópia do index.html e responde 200.
//
// Cada cópia sai com o título, a descrição e as tags de compartilhamento da sua página
// (scripts/paginas.js), para a prévia de um link no WhatsApp mostrar a página certa.
// No fim, escreve o sitemap.xml com todas as rotas e os livros da Bíblia.

const fs = require('fs');
const path = require('path');
const { todasAsPaginas } = require('./paginas');

const { homepage } = require('../package.json');
const ENDERECO = `${homepage.replace(/\/$/, '')}/`; // "https://.../Apenas-um-Catolico/"

const build = path.join(__dirname, '..', 'build');
const index = path.join(build, 'index.html');

if (!fs.existsSync(index)) {
  console.error('build/index.html não encontrado. Rode "npm run build" primeiro.');
  process.exit(1);
}

const escapar = texto =>
  String(texto)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

// Troca o content de uma tag <meta> que já existe no index.html. Se a tag sumir de lá,
// o build para aqui, em vez de publicar páginas com a prévia errada sem ninguém notar.
function trocarMeta(html, atributo, nome, conteudo) {
  const regra = new RegExp(`(<meta\\s+${atributo}="${nome}"\\s+content=")[^"]*(")`);
  if (!regra.test(html)) throw new Error(`public/index.html está sem a tag ${atributo}="${nome}"`);
  return html.replace(regra, (_, antes, depois) => `${antes}${escapar(conteudo)}${depois}`);
}

function comCabecalho(html, rota, pagina) {
  let saida = html.replace(/<title>[^<]*<\/title>/, `<title>${escapar(pagina.titulo)}</title>`);
  saida = trocarMeta(saida, 'name', 'description', pagina.descricao);
  saida = trocarMeta(saida, 'property', 'og:title', pagina.titulo);
  saida = trocarMeta(saida, 'property', 'og:description', pagina.descricao);
  saida = trocarMeta(saida, 'property', 'og:type', pagina.tipo || 'website');
  saida = trocarMeta(saida, 'name', 'twitter:title', pagina.titulo);
  saida = trocarMeta(saida, 'name', 'twitter:description', pagina.descricao);
  saida = pagina.variavel
    ? saida.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, '')
    : trocarMeta(saida, 'property', 'og:url', ENDERECO + (rota ? `${rota}/` : ''));
  if (!saida.includes(`<title>${escapar(pagina.titulo)}</title>`)) {
    throw new Error('public/index.html está sem a tag <title>');
  }
  return saida;
}

const original = fs.readFileSync(index, 'utf8');
const paginas = todasAsPaginas();

for (const [rota, pagina] of Object.entries(paginas)) {
  const pasta = path.join(build, rota);
  fs.mkdirSync(pasta, { recursive: true });
  fs.writeFileSync(path.join(pasta, 'index.html'), comCabecalho(original, rota, pagina));
}

/* ---------- sitemap.xml ---------- */

// Os livros da Bíblia que já têm texto entram também: cada um é uma página de verdade para o Google
const { livros } = require('../src/data/bibliaTexto.json');
const enderecos = [
  ...Object.keys(paginas).map(rota => ENDERECO + (rota ? `${rota}/` : '')),
  ...Object.keys(livros).map(livro => `${ENDERECO}biblia/?livro=${livro}`),
];

fs.writeFileSync(
  path.join(build, 'sitemap.xml'),
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...enderecos.map(endereco => `  <url><loc>${escapar(endereco)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')
);

console.log(
  `Rotas estáticas criadas: ${Object.keys(paginas).length - 1}, cada uma com o seu título. Sitemap com ${enderecos.length} endereços.`
);
