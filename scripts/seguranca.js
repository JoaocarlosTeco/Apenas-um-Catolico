// Primeira etapa depois do build: escreve a política de segurança no HTML publicado.
//
// O GitHub Pages não deixa mandar cabeçalhos próprios, então a política vai numa tag <meta>
// no começo do index.html e do 404.html. As cópias de cada rota (scripts/rotas-estaticas.js)
// saem do index.html já protegido, por isso este script roda antes delas.
//
// Os scripts escritos dentro do próprio HTML (o que devolve o endereço certo depois do
// 404.html) entram na política pelo hash do conteúdo. Mudou uma letra neles, o hash muda
// junto, sem ninguém precisar lembrar.

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { montarPolitica } = require('./politica-de-seguranca');

const build = path.join(__dirname, '..', 'build');
const PAGINAS = ['index.html', '404.html'];

const SCRIPT_EMBUTIDO = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi;
const CHARSET = /<meta charset=["']?utf-8["']?\s*\/?>/i;

function hashesDosScripts(html) {
  const hashes = [];
  for (const [, atributos, codigo] of html.matchAll(SCRIPT_EMBUTIDO)) {
    // blocos de dados (JSON-LD) não rodam e não precisam de permissão
    if (/type=["']?application\/(ld\+)?json/i.test(atributos)) continue;
    if (!codigo.trim()) continue;
    // o navegador lê toda quebra de linha como \n antes de calcular o hash
    const lido = codigo.replace(/\r\n?/g, '\n');
    const hash = crypto
      .createHash('sha256')
      .update(lido, 'utf8')
      .digest('base64');
    hashes.push(`'sha256-${hash}'`);
  }
  return hashes;
}

let protegidas = 0;

for (const pagina of PAGINAS) {
  const caminho = path.join(build, pagina);
  if (!fs.existsSync(caminho)) {
    console.error(
      `build/${pagina} não encontrado. Rode "npm run build" primeiro.`
    );
    process.exit(1);
  }

  const html = fs.readFileSync(caminho, 'utf8');
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  if (!CHARSET.test(html)) {
    console.error(`build/${pagina} está sem a tag <meta charset>.`);
    process.exit(1);
  }

  const politica = montarPolitica(hashesDosScripts(html));
  const tags =
    `<meta http-equiv="Content-Security-Policy" content="${politica}">` +
    '<meta name="referrer" content="strict-origin-when-cross-origin">';

  // logo depois do charset: a política precisa vir antes de qualquer script
  fs.writeFileSync(
    caminho,
    html.replace(CHARSET, charset => `${charset}${tags}`)
  );
  protegidas += 1;
}

console.log(
  `Política de segurança escrita em ${protegidas} página(s) do build.`
);
