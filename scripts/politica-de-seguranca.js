// De onde o site publicado pode carregar cada tipo de coisa. O navegador bloqueia todo o
// resto, e é isso que impede um código de fora de rodar dentro do site.
//
// Entrou um serviço de fora novo (uma API, um player, uma gravação)? Acrescente o endereço
// aqui. Sem isso ele funciona no "npm start" e é bloqueado no site publicado.
// O teste src/__tests__/seguranca.test.js confere os endereços que o código já usa.

const DE_FORA = {
  conexoes: ['https://liturgia.up.railway.app'], // a API da liturgia do dia
  midia: ['https://upload.wikimedia.org'], // gravações do Wikimedia Commons
  quadros: ['https://www.youtube-nocookie.com'], // vídeos e músicas do YouTube
};

/**
 * A política de segurança de conteúdo (CSP), pronta para a tag <meta>.
 * @param {string[]} scriptsEmbutidos os hashes ('sha256-...') dos scripts escritos no próprio HTML
 */
function montarPolitica(scriptsEmbutidos = []) {
  return [
    ['default-src', "'self'"],
    ['script-src', "'self'", ...scriptsEmbutidos],
    // o styled-components escreve os estilos em tags <style>: 'unsafe-inline' vale só para estilo
    ['style-src', "'self'", "'unsafe-inline'"],
    ['img-src', "'self'", 'data:', 'blob:'],
    ['font-src', "'self'", 'data:'],
    ['connect-src', "'self'", ...DE_FORA.conexoes],
    ['media-src', "'self'", ...DE_FORA.midia],
    ['frame-src', ...DE_FORA.quadros],
    ['worker-src', "'self'"],
    ['manifest-src', "'self'"],
    ['object-src', "'none'"],
    ['base-uri', "'self'"],
    ['form-action', "'self'"],
  ]
    .map(regra => regra.join(' '))
    .join('; ');
}

module.exports = { DE_FORA, montarPolitica };
