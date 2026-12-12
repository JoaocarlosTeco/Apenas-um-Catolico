// A política de segurança do site publicado (scripts/politica-de-seguranca.js) precisa liberar
// cada serviço de fora que o código usa. Sem este teste, um endereço novo funcionaria no
// "npm start" e seria bloqueado só depois de publicado.

const fs = require('fs');
const path = require('path');
const {
  DE_FORA,
  montarPolitica,
} = require('../../scripts/politica-de-seguranca');

const SRC = path.join(__dirname, '..');
const ler = arquivo => fs.readFileSync(path.join(SRC, arquivo), 'utf8');
const origem = endereco => new URL(endereco).origin;

function arquivosDeCodigo(pasta = SRC) {
  return fs.readdirSync(pasta, { withFileTypes: true }).flatMap(item => {
    const caminho = path.join(pasta, item.name);
    if (item.isDirectory()) {
      return item.name === '__tests__' ? [] : arquivosDeCodigo(caminho);
    }
    return /\.(js|tsx?)$/.test(item.name) ? [caminho] : [];
  });
}

describe('política de segurança do site publicado', () => {
  test('libera a API da liturgia', () => {
    const [, api] = ler('services/liturgia.js').match(/const API = '([^']+)'/);
    expect(DE_FORA.conexoes).toContain(origem(api));
  });

  test('libera as gravações do Wikimedia Commons', () => {
    const [, commons] = ler('data/musicas.js').match(
      /const COMMONS = '([^']+)'/
    );
    expect(DE_FORA.midia).toContain(origem(commons));
  });

  test('libera todo player embutido nas páginas', () => {
    const players = new Set();
    for (const arquivo of arquivosDeCodigo()) {
      const codigo = fs.readFileSync(arquivo, 'utf8');
      if (!codigo.includes('<iframe')) continue;
      for (const [, endereco] of codigo.matchAll(
        /src=\{?[`'"](https:\/\/[^/`'"]+)/g
      )) {
        players.add(endereco);
      }
    }
    expect(players.size).toBeGreaterThan(0);
    for (const player of players) expect(DE_FORA.quadros).toContain(player);
  });

  test('só roda script do próprio site', () => {
    const politica = montarPolitica(["'sha256-abc'"]);
    expect(politica).toContain("script-src 'self' 'sha256-abc';");
    expect(politica).toContain("object-src 'none'");
    expect(politica).not.toMatch(/script-src[^;]*unsafe/);
  });
});
