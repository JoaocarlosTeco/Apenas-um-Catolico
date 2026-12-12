// Depois do build, escreve no build/sw.js a versão daquele build e a lista de arquivos que o
// service worker guarda na instalação. É isso que faz o site inteiro abrir sem internet e,
// a cada publicação, avisa o navegador de que há um service worker novo.
//
// Entram: o JS e as fontes que o webpack gerou (asset-manifest.json), as imagens, os ícones e o
// manifest. Ficam de fora o áudio (grande) e a Bíblia (a pessoa baixa pela página dela).

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const build = path.join(__dirname, '..', 'build');
const destino = path.join(build, 'sw.js');
const manifesto = path.join(build, 'asset-manifest.json');

if (!fs.existsSync(destino) || !fs.existsSync(manifesto)) {
  console.error('build/sw.js ou build/asset-manifest.json não encontrado. Rode "npm run build" primeiro.');
  process.exit(1);
}

const { homepage } = require('../package.json');
const raiz = homepage ? new URL(homepage).pathname.replace(/\/$/, '') : '';

// "/Apenas-um-Catolico/static/js/main.abc.js" -> "static/js/main.abc.js"
const relativo = caminho => caminho.replace(raiz, '').replace(/^\//, '');

const gerados = Object.values(JSON.parse(fs.readFileSync(manifesto, 'utf8')).files)
  .map(relativo)
  .filter(arquivo => arquivo.startsWith('static/') && !/\.(map|txt)$/.test(arquivo));

function listar(pasta) {
  const inteira = path.join(build, pasta);
  if (!fs.existsSync(inteira)) return [];
  return fs.readdirSync(inteira, { withFileTypes: true }).flatMap(item => {
    const caminho = `${pasta}/${item.name}`;
    return item.isDirectory() ? listar(caminho) : [caminho];
  });
}

const arquivos = {
  // sem o JS e o CSS a página não abre: a instalação só vale com todos eles
  essenciais: gerados.filter(arquivo => /\.(js|css)$/.test(arquivo)).sort(),
  outros: [
    ...gerados.filter(arquivo => !/\.(js|css)$/.test(arquivo)),
    ...listar('images'),
    ...listar('icons'),
    'manifest.json',
  ].sort(),
};

// A versão muda quando muda qualquer arquivo da lista ou a própria página
const marca = crypto.createHash('sha1');
marca.update(fs.readFileSync(path.join(build, 'index.html')));
for (const arquivo of [...arquivos.essenciais, ...arquivos.outros]) {
  marca.update(arquivo);
  marca.update(fs.readFileSync(path.join(build, arquivo)));
}
const versao = marca.digest('hex').slice(0, 10);

const original = fs.readFileSync(destino, 'utf8');
const pronto = original
  .replace(/^const VERSAO = .*\/\* @versao \*\/$/m, `const VERSAO = '${versao}';`)
  .replace(/^const ARQUIVOS = .*\/\* @arquivos \*\/$/m, `const ARQUIVOS = ${JSON.stringify(arquivos)};`);

if (!pronto.includes(`'${versao}'`) || !pronto.includes('"essenciais":["static/')) {
  console.error('Não achei as linhas @versao e @arquivos em build/sw.js.');
  process.exit(1);
}

fs.writeFileSync(destino, pronto);

const peso = [...arquivos.essenciais, ...arquivos.outros].reduce(
  (soma, arquivo) => soma + fs.statSync(path.join(build, arquivo)).size,
  0
);
console.log(
  `Service worker ${versao}: ${arquivos.essenciais.length + arquivos.outros.length} arquivos para guardar (${Math.round(peso / 1024)} KB)`
);
