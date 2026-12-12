// A Via-Sacra guiada: as catorze estações tradicionais.
//
// As considerações e as orações são as do "Exercício da Via-Sacra" de Santo Afonso Maria
// de Ligório (século XVIII, domínio público), traduzidas do italiano para o site. A única
// mudança é na 5ª estação: o original diz "os judeus" como quem obriga o Cireneu; aqui a
// frase ficou sem sujeito, como a Igreja prefere falar da Paixão desde o Concílio.
//
// As citações vêm da Bíblia do próprio site (tradução do Pe. Figueiredo). As estações que
// não estão nos evangelhos (as quedas, o encontro com Maria, Verônica) levam um versículo
// que a tradição lê na Paixão: o Servo sofredor de Isaías, a espada de Simeão.

export const ADORAMOS = {
  versiculo: 'Nós vos adoramos, Senhor Jesus Cristo, e vos bendizemos.',
  resposta: 'Porque pela vossa santa cruz remistes o mundo.',
};

export const ATO_INICIAL = `Senhor meu Jesus Cristo,
com tanto amor fizestes este caminho para morrer por mim,
e eu tantas vezes vos virei as costas.
Mas agora vos amo com toda a minha alma e, porque vos amo,
arrependo-me de todo o coração de vos ter ofendido.
Perdoai-me e deixai que eu vos acompanhe neste caminho.
Vós ides morrer por amor de mim;
eu também quero ir convosco, para morrer por amor de vós,
meu amado Redentor.
Meu Jesus, sempre unido a vós quero viver e morrer.`;

export const DEPOIS_DA_ORACAO =
  'Depois, reze um Pai-Nosso, uma Ave-Maria e um Glória.';

export const ESTACOES = [
  {
    nome: 'Jesus é condenado à morte',
    consideracao:
      'Considera como Jesus Cristo, depois de açoitado e coroado de espinhos, foi injustamente condenado por Pilatos a morrer crucificado.',
    oracao: `Meu adorado Jesus, não foi Pilatos, não:
foram os meus pecados que vos condenaram à morte.
Pelo merecimento deste doloroso caminho,
peço que me assistais no caminho
que a minha alma vai fazendo para a eternidade.
Eu vos amo, Jesus, meu amor, mais do que a mim mesmo,
e arrependo-me de todo o coração de vos ter ofendido.
Não permitais que eu me separe outra vez de vós.
Fazei que eu sempre vos ame,
e depois disponde de mim como quiserdes.
Aceito tudo o que vos agradar.`,
    citacao:
      'E depois de fazer açoitar a Jesus, entregou-lho para ser crucificado.',
    versiculo: 'Mt 27,26',
  },
  {
    nome: 'Jesus carrega a cruz',
    consideracao:
      'Considera como Jesus Cristo, andando neste caminho com a cruz aos ombros, pensava em ti e por ti oferecia a Deus a morte que ia sofrer.',
    oracao: `Amabilíssimo Jesus,
eu abraço todas as tribulações que me destinastes até a morte.
Pelo merecimento da pena que sofrestes ao levar a vossa cruz,
peço que me ajudeis a levar a minha
com perfeita paciência e resignação.
Eu vos amo, Jesus, meu amor.
Arrependo-me de vos ter ofendido.
Não permitais que eu me separe outra vez de vós.
Fazei que eu sempre vos ame,
e depois fazei de mim o que vos agradar.`,
    citacao:
      'E levando a sua cruz às costas, saiu para aquele lugar que se chama do Calvário.',
    versiculo: 'Jo 19,17',
  },
  {
    nome: 'Jesus cai pela primeira vez',
    consideracao:
      'Considera esta primeira queda de Jesus Cristo debaixo da cruz. Tinha a carne toda rasgada pelos açoites, a cabeça coroada de espinhos, e havia derramado muito sangue; estava tão fraco que mal podia andar. Levava ainda aquele grande peso aos ombros, os soldados o empurravam, e assim caiu várias vezes neste caminho.',
    oracao: `Meu amado Jesus,
não é o peso da cruz,
é o dos meus pecados que vos faz sofrer tanto.
Pelo merecimento desta primeira queda,
livrai-me de cair em pecado mortal.
Eu vos amo, meu Jesus, de todo o coração.
Arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu sempre vos ame,
e depois fazei de mim o que vos agradar.`,
    citacao:
      'Verdadeiramente ele foi o que tomou sobre si as nossas fraquezas, e ele mesmo carregou com as nossas dores.',
    versiculo: 'Is 53,4',
  },
  {
    nome: 'Jesus encontra sua Mãe',
    consideracao:
      'Considera o encontro que tiveram neste caminho o Filho e sua Mãe. Jesus e Maria se olharam, e seus olhares foram como setas que feriram aqueles corações que tanto se amavam.',
    oracao: `Meu amantíssimo Jesus,
pela dor que sentistes neste encontro,
concedei-me a graça de ser verdadeiro devoto
de vossa Mãe santíssima.
E vós, minha Rainha das dores,
alcançai-me por vossa intercessão
uma lembrança contínua e amorosa da Paixão de vosso Filho.
Eu vos amo, Jesus, meu amor;
arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu vos ame,
e depois fazei de mim o que vos agradar.`,
    citacao: 'E será esta uma espada que traspassará a tua mesma alma.',
    versiculo: 'Lc 2,35',
  },
  {
    nome: 'Simão Cireneu ajuda Jesus a levar a cruz',
    consideracao:
      'Considera como, vendo que Jesus, de tão fraco, a cada passo parecia expirar, e temendo que morresse no caminho, quando o queriam ver morto na morte infame da cruz, obrigaram Simão Cireneu a levar a cruz atrás do Senhor.',
    oracao: `Meu dulcíssimo Jesus,
não quero recusar a cruz como o Cireneu:
eu a abraço e aceito.
Aceito especialmente a morte que me está destinada,
com todas as penas que a acompanharem;
uno-a à vossa morte e vo-la ofereço.
Vós morrestes por amor de mim;
eu quero morrer por amor de vós e para vos dar gosto.
Socorrei-me com a vossa graça.
Eu vos amo, Jesus, meu amor.
Arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu vos ame,
e depois fazei de mim o que vos agradar.`,
    citacao:
      'Pegaram num certo homem de Cirene, chamado Simão, que vinha de uma granja, e puseram a Cruz sobre ele, para que a levasse após de Jesus.',
    versiculo: 'Lc 23,26',
  },
  {
    nome: 'Verônica enxuga o rosto de Jesus',
    consideracao:
      'Considera como a santa mulher Verônica, vendo Jesus tão abatido, com o rosto banhado de suor e de sangue, lhe ofereceu um pano; e nosso Senhor, enxugando-se com ele, deixou ali impressa a sua sagrada imagem.',
    oracao: `Meu amado Jesus,
o vosso rosto antes era belo,
mas neste caminho já não aparece belo:
está todo desfigurado pelas feridas e pelo sangue.
Ai de mim, que também a minha alma foi bela
quando recebeu a vossa graça no Batismo,
e depois eu a desfigurei com os meus pecados.
Só vós, meu Redentor, podeis devolver-lhe a antiga beleza:
fazei-o pela vossa Paixão.`,
    citacao:
      'Um varão de dores, e experimentado nos trabalhos; e o seu rosto se achava como encoberto.',
    versiculo: 'Is 53,3',
  },
  {
    nome: 'Jesus cai pela segunda vez',
    consideracao:
      'Considera a segunda queda de Jesus debaixo da cruz, que renova no Senhor aflito a dor de todas as feridas de sua venerável cabeça e de todos os seus sagrados membros.',
    oracao: `Meu mansíssimo Jesus,
quantas vezes me perdoastes,
e eu tornei a cair e a vos ofender!
Pelo merecimento desta nova queda,
ajudai-me a perseverar na vossa graça até a morte;
fazei que, em todas as tentações que me assaltarem,
eu sempre me recomende a vós.
Eu vos amo, Jesus, meu amor, de todo o coração.
Arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu sempre vos ame,
e depois disponde de mim como vos agradar.`,
    citacao:
      'Mas ele foi ferido pelas nossas iniquidades, foi quebrantado pelos nossos crimes.',
    versiculo: 'Is 53,5',
  },
  {
    nome: 'Jesus consola as mulheres de Jerusalém',
    consideracao:
      'Considera como as mulheres, vendo Jesus Cristo tão abatido e deixando sangue pelo caminho, choravam de compaixão. Mas Jesus lhes disse: Não choreis por mim, mas por vossos filhos.',
    oracao: `Meu Jesus cheio de dores,
eu choro as ofensas que vos fiz,
pelas penas que mereci,
mas mais ainda pelo desgosto que dei a vós,
que tanto me amastes.
Não é tanto o inferno,
é o vosso amor que me faz chorar os meus pecados.
Meu Jesus, eu vos amo mais do que a mim mesmo.
Arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu sempre vos ame,
e depois disponde de mim como vos agradar.`,
    citacao:
      'Filhas de Jerusalém, não choreis sobre mim, mas chorai sobre vós mesmas, e sobre vossos filhos.',
    versiculo: 'Lc 23,28',
  },
  {
    nome: 'Jesus cai pela terceira vez',
    consideracao:
      'Considera a terceira queda de Jesus Cristo. Era grande demais a sua fraqueza, e grande demais a crueldade dos algozes, que queriam que ele apressasse o passo quando mal tinha força para andar.',
    oracao: `Meu Jesus tão maltratado,
pelo merecimento da fraqueza que quisestes sofrer
no caminho do Calvário,
dai-me a fortaleza necessária
para vencer todo respeito humano
e todos os meus maus apetites,
que no passado me levaram a desprezar a vossa amizade.
Eu vos amo, Jesus, meu amor, de todo o meu coração.
Arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu sempre vos ame,
e depois disponde de mim como vos agradar.`,
    citacao:
      'Humilhou-se a si mesmo, feito obediente até à morte, e morte de cruz.',
    versiculo: 'Fl 2,8',
  },
  {
    nome: 'Jesus é despojado de suas vestes',
    consideracao:
      'Considera como Jesus foi despido com violência pelos carrascos. A túnica de dentro estava colada à carne rasgada pelos açoites e, ao ser arrancada, arrancou-lhe também a pele. Tem compaixão do teu Senhor.',
    oracao: `Meu inocente Jesus,
pelo merecimento da dor que então sentistes,
ajudai-me a despojar-me de todo apego às coisas desta terra,
para que eu ponha todo o meu amor em vós,
que sois tão digno de ser amado.
Eu vos amo de todo o meu coração.
Arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu vos ame,
e depois disponde de mim como vos agradar.`,
    citacao:
      'Repartiram meus vestidos entre si, e lançaram sorte sobre a minha vestidura.',
    versiculo: 'Jo 19,24',
  },
  {
    nome: 'Jesus é pregado na cruz',
    consideracao:
      'Considera como Jesus, lançado sobre a cruz, estende as mãos e oferece ao Pai eterno o sacrifício da sua vida pela nossa salvação. Os algozes o pregam e depois, levantando a cruz, deixam-no morrer de dor naquele patíbulo infame.',
    oracao: `Meu Jesus desprezado,
pregai vós este meu coração aos vossos pés,
para que fique ali para sempre a vos amar
e não vos deixe mais.
Eu vos amo mais do que a mim mesmo;
arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu sempre vos ame,
e depois disponde de mim como vos agradar.`,
    citacao: 'Pai, perdoa-lhes, porque não sabem o que fazem.',
    versiculo: 'Lc 23,34',
  },
  {
    nome: 'Jesus morre na cruz',
    consideracao:
      'Considera como o teu Jesus, depois de três horas de agonia na cruz, consumido enfim pelas dores, abandona-se ao peso do corpo, inclina a cabeça e morre.',
    oracao: `Ó meu Jesus morto,
beijo comovido esta cruz em que morrestes por mim.
Pelos meus pecados mereci uma má morte,
mas a vossa morte é a minha esperança.
Pelos merecimentos da vossa morte,
dai-me a graça de morrer abraçado aos vossos pés
e ardendo de amor por vós.
Em vossas mãos entrego a minha alma.
Eu vos amo de todo o coração.
Arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu sempre vos ame,
e depois disponde de mim como vos agradar.`,
    citacao: 'Tudo está cumprido. E abaixando a cabeça, rendeu o espírito.',
    versiculo: 'Jo 19,30',
  },
  {
    nome: 'Jesus é descido da cruz',
    consideracao:
      'Considera como, tendo já expirado o Senhor, dois de seus discípulos, José e Nicodemos, o desceram da cruz e o puseram nos braços da Mãe aflita, que com ternura o recebeu e o estreitou ao peito.',
    oracao: `Ó Mãe dolorosa,
por amor deste Filho aceitai-me por vosso servo
e rogai a ele por mim.
E vós, meu Redentor, já que morrestes por mim,
aceitai que eu vos ame,
pois só a vós eu quero, e nada mais.
Eu vos amo, meu Jesus,
e arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu sempre vos ame,
e depois disponde de mim como vos agradar.`,
    citacao: 'Veio pois, e tirou o corpo de Jesus.',
    versiculo: 'Jo 19,38',
  },
  {
    nome: 'Jesus é sepultado',
    consideracao:
      'Considera como os discípulos levaram Jesus, já morto, para ser sepultado, acompanhado ainda de sua santa Mãe, que com as próprias mãos o compôs no sepulcro. Depois fecharam o sepulcro, e todos se retiraram dali.',
    oracao: `Ó meu Jesus sepultado,
beijo esta pedra que vos encerrou.
Mas dali, passados três dias, ressuscitastes.
Pela vossa Ressurreição,
peço que me façais ressuscitar glorioso convosco no último dia,
para estar sempre unido a vós no céu,
louvando-vos e amando-vos para sempre.
Eu vos amo, e arrependo-me de vos ter ofendido.
Não permitais que eu torne a vos ofender.
Fazei que eu vos ame,
e depois disponde de mim como vos agradar.`,
    citacao:
      'E depositou-o no seu sepulcro, que ainda não tinha servido, o qual ele tinha aberto numa rocha.',
    versiculo: 'Mt 27,60',
  },
];
