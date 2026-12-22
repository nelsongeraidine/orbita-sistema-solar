// Data de Atualização: 22-12-2026_Versão 1.03
// Ficha dos astros. Todos os números vêm da NASA, consultados em 22-12-2026:
// - Planetas: NASA NSSDCA, Planetary Fact Sheet (métrico), atualizada em 13-11-2026,
//   https://nssdc.gsfc.nasa.gov/planetary/factsheet/
// - Atmosferas: fichas individuais de cada planeta no mesmo site (ex.: earthfact.html).
// - Luas conhecidas: JPL, Planetary Satellite Discovery Circumstances (460 no total, com Plutão);
//   a ficha da NASA está atrás do JPL em Júpiter, Saturno e Urano.
// - Sol: NASA NSSDCA, Sun Fact Sheet, atualizada em 09-05-2024,
//   https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html
// - Anéis de Saturno: NASA NSSDCA, Saturnian Rings Fact Sheet, atualizada em 19-04-2022,
//   https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html
// O tempo da luz do Sol e as comparações com a Terra são calculados a partir destes números,
// não digitados, para não haver duas fontes para o mesmo valor.
// As descrições são textos nossos.
const FONTES = {
  consulta: '22-12-2026',
  planetas: { nome: 'NASA, Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
  sol: { nome: 'NASA, Sun Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html' },
  luas: { nome: 'JPL, Planetary Satellite Discovery Circumstances', url: 'https://ssd.jpl.nasa.gov/sats/discovery.html' },
  aneis: { nome: 'NASA, Saturnian Rings Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/satringfact.html' },
  orbitas: { nome: 'JPL, Approximate Positions of the Planets', url: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html' },
  continentes: { nome: 'Natural Earth, 1:50 m, domínio público', url: 'https://www.naturalearthdata.com/' }
};

// Unidades: massa em 10^24 kg, diâmetro em km, densidade em kg/m³, gravidade em m/s²,
// rotação em horas (negativa = retrógrada), distância média do Sol em 10^6 km, ano em dias
// terrestres, velocidade orbital em km/s, inclinação do eixo em graus em relação à órbita,
// temperatura média em °C.
// polo: ascensão reta e declinação do polo norte (convenção da IAU), em graus, equador J2000,
// das fichas individuais da NASA (ex.: saturnfact.html), consulta em 22-12-2026. Valores de
// J2000: a variação secular fica abaixo de 0,7° por século e não aparece na tela. Em Netuno,
// já com o termo periódico da ficha em J2000.
const ASTROS = [
  {
    id: 'sol', polo: [286.13, 63.87], nome: 'Sol', tipo: 'Estrela anã amarela, tipo espectral G2 V',
    descricao: 'A estrela que segura tudo isto em órbita. Cabem cerca de 109 Terras, lado a lado, no seu diâmetro.',
    massa: 1988400, diametro: 1391400, densidade: 1408, gravidade: 274.0,
    rotacaoH: 609.12, rotacaoNota: 'a 16° de latitude; varia com a latitude',
    inclinacaoEixo: 7.25, inclinacaoNota: 'em relação à eclíptica',
    temperaturaK: 5772, temperaturaNota: 'efetiva, na superfície visível',
    composicao: 'Fotosfera: 90,965% hidrogênio e 8,889% hélio',
    fonte: 'sol'
  },
  {
    id: 'mercurio', polo: [281.01, 61.414], nome: 'Mercúrio', tipo: 'Planeta rochoso',
    descricao: 'O menor planeta e o mais próximo do Sol. Sem atmosfera para reter calor, tem um dia solar mais longo que o próprio ano.',
    massa: 0.330, diametro: 4879, densidade: 5429, gravidade: 3.7, rotacaoH: 1407.6,
    distanciaSol: 57.9, ano: 88.0, velocidadeOrbital: 47.4, inclinacaoEixo: 0.034,
    temperatura: 167, luas: 0,
    atmosfera: 'Exosfera quase vácuo: sódio, magnésio, oxigênio, hidrogênio e potássio',
    fonte: 'planetas'
  },
  {
    id: 'venus', polo: [272.76, 67.16], nome: 'Vênus', tipo: 'Planeta rochoso',
    descricao: 'Quase do tamanho da Terra, mas com uma atmosfera tão densa que a pressão no solo chega a 92 vezes a nossa. É o planeta mais quente.',
    massa: 4.87, diametro: 12104, densidade: 5243, gravidade: 8.9, rotacaoH: -5832.5,
    distanciaSol: 108.2, ano: 224.7, velocidadeOrbital: 35.0, inclinacaoEixo: 177.4,
    temperatura: 464, luas: 0,
    atmosfera: '96,5% dióxido de carbono e 3,5% nitrogênio',
    fonte: 'planetas'
  },
  {
    id: 'terra', polo: [0, 90], nome: 'Terra', tipo: 'Planeta rochoso',
    descricao: 'O único lugar onde se conhece vida. É daqui que partem os sinais de rádio para as sondas espalhadas pelo Sistema Solar.',
    massa: 5.97, diametro: 12756, densidade: 5514, gravidade: 9.8, rotacaoH: 23.9,
    distanciaSol: 149.6, ano: 365.2, velocidadeOrbital: 29.8, inclinacaoEixo: 23.4,
    temperatura: 15, luas: 1,
    atmosfera: '78,08% nitrogênio e 20,95% oxigênio',
    fonte: 'planetas'
  },
  {
    id: 'marte', polo: [317.681, 52.887], nome: 'Marte', tipo: 'Planeta rochoso',
    descricao: 'Frio, seco e avermelhado pela poeira de óxido de ferro. O atraso de sinal até lá varia de poucos minutos a mais de vinte, conforme a posição dos dois planetas.',
    massa: 0.642, diametro: 6792, densidade: 3934, gravidade: 3.7, rotacaoH: 24.6,
    distanciaSol: 228.0, ano: 687.0, velocidadeOrbital: 24.1, inclinacaoEixo: 25.2,
    temperatura: -65, luas: 2,
    atmosfera: '95,1% dióxido de carbono, 2,59% nitrogênio e 1,94% argônio',
    fonte: 'planetas'
  },
  {
    id: 'jupiter', polo: [268.057, 64.495], nome: 'Júpiter', tipo: 'Gigante gasoso',
    descricao: 'O maior planeta, com mais que o dobro da massa de todos os outros juntos. A Grande Mancha Vermelha é uma tempestade maior que a Terra.',
    massa: 1898, diametro: 142984, densidade: 1326, gravidade: 23.1, rotacaoH: 9.9,
    distanciaSol: 778.5, ano: 4331, velocidadeOrbital: 13.1, inclinacaoEixo: 3.1,
    temperatura: -110, luas: 115,
    atmosfera: '89,8% hidrogênio e 10,2% hélio',
    fonte: 'planetas'
  },
  {
    id: 'saturno', polo: [40.589, 83.537], nome: 'Saturno', tipo: 'Gigante gasoso',
    descricao: 'Menos denso que a água. Os anéis, de gelo e rocha, se estendem por mais de 70 mil km além das nuvens, com espessura de 5 a 30 metros.',
    massa: 568, diametro: 120536, densidade: 687, gravidade: 9.0, rotacaoH: 10.7,
    distanciaSol: 1432.0, ano: 10747, velocidadeOrbital: 9.7, inclinacaoEixo: 26.7,
    temperatura: -140, luas: 293,
    atmosfera: '96,3% hidrogênio e 3,25% hélio',
    fonte: 'planetas'
  },
  {
    id: 'urano', polo: [257.311, -15.175], nome: 'Urano', tipo: 'Gigante gelado',
    descricao: 'Gira quase deitado, com o eixo inclinado 97,8°. O metano da atmosfera absorve o vermelho e deixa o planeta azul-esverdeado.',
    massa: 86.8, diametro: 51118, densidade: 1270, gravidade: 8.7, rotacaoH: -17.2,
    distanciaSol: 2867.0, ano: 30589, velocidadeOrbital: 6.8, inclinacaoEixo: 97.8,
    temperatura: -195, luas: 29,
    atmosfera: '82,5% hidrogênio, 15,2% hélio e 2,3% metano',
    fonte: 'planetas'
  },
  {
    id: 'netuno', polo: [299.33, 42.95], nome: 'Netuno', tipo: 'Gigante gelado',
    descricao: 'O planeta mais distante, onde a luz do Sol chega depois de mais de quatro horas. Foi o primeiro planeta encontrado por cálculo antes de ser visto.',
    massa: 102, diametro: 49528, densidade: 1638, gravidade: 11.0, rotacaoH: 16.1,
    distanciaSol: 4515.0, ano: 59800, velocidadeOrbital: 5.4, inclinacaoEixo: 28.3,
    temperatura: -200, luas: 16,
    atmosfera: '80,0% hidrogênio, 19,0% hélio e 1,5% metano',
    fonte: 'planetas'
  }
];

// Raios dos anéis de Saturno, em km a partir do centro (Saturnian Rings Fact Sheet).
// Profundidade óptica como na ficha; onde a ficha dá uma faixa, usamos o meio dela.
const ANEIS_SATURNO = {
  raioEquatorial: 60268,
  faixas: [
    { nome: 'C', de: 74658, ate: 91975, tau: 0.2 },
    { nome: 'B', de: 91975, ate: 117507, tau: 1.45 },
    { nome: 'Divisão de Cassini', de: 117507, ate: 122340, tau: 0.05 },
    { nome: 'A', de: 122340, ate: 136780, tau: 0.7 }
  ],
  lacunas: [
    { nome: 'Encke', raio: 133410, largura: 325 },
    { nome: 'Keeler', raio: 136487, largura: 42 }
  ],
  aneisF: { raio: 139826, tau: 0.1 }
};

// Anéis de Urano: NASA NSSDCA, Uranus Rings Fact Sheet, atualizada em 14-10-2015, consulta em
// 22-12-2026, https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranringfact.html
// Raio e largura em km; tau é a profundidade óptica. Onde a ficha dá um intervalo, usamos o
// ponto médio. Os dois anéis externos (tau muito menor que 0,01) ficam de fora: são invisíveis.
const ANEIS_URANO = {
  raioEquatorial: 25559,
  aneis: [
    { nome: '6', raio: 41837, largura: 1.5, tau: 0.3 },
    { nome: '5', raio: 42234, largura: 2, tau: 0.5 },
    { nome: '4', raio: 42571, largura: 2, tau: 0.3 },
    { nome: 'Alfa', raio: 44718, largura: 7, tau: 0.4 },
    { nome: 'Beta', raio: 45661, largura: 8, tau: 0.3 },
    { nome: 'Eta', raio: 47176, largura: 1.6, tau: 0.4 },
    { nome: 'Gama', raio: 47627, largura: 2.5, tau: 0.3 },
    { nome: 'Delta', raio: 48300, largura: 5, tau: 0.5 },
    { nome: 'Lambda', raio: 50024, largura: 2, tau: 0.1 },
    { nome: 'Épsilon', raio: 51149, largura: 58, tau: 1.4 }
  ]
};

// Luas principais. Fontes, todas da NASA NSSDCA, consulta em 22-12-2026: moonfact.html (Lua),
// marsfact.html (Fobos e Deimos), joviansatfact.html, saturniansatfact.html,
// uraniansatfact.html e neptuniansatfact.html, em https://nssdc.gsfc.nasa.gov/planetary/factsheet/
// raio: semieixos em km (um valor quando a ficha dá só um); a: semieixo maior da órbita em
// 10^3 km; periodo em dias; inclinacao da órbita em graus em relação ao equador do planeta
// (na Lua, à eclíptica). Acima de 90° a órbita é retrógrada (Tritão).
const LUAS = {
  terra: [
    { id: 'lua', nome: 'Lua', raio: [1737.4], a: 384.4, periodo: 27.3217, inclinacao: 5.145 }
  ],
  marte: [
    { id: 'fobos', nome: 'Fobos', raio: [13.0, 11.4, 9.1], a: 9.378, periodo: 0.31891, inclinacao: 1.08 },
    { id: 'deimos', nome: 'Deimos', raio: [7.8, 6.0, 5.1], a: 23.459, periodo: 1.26244, inclinacao: 1.79 }
  ],
  jupiter: [
    { id: 'io', nome: 'Io', raio: [1821.5], a: 421.8, periodo: 1.769138, inclinacao: 0.04 },
    { id: 'europa', nome: 'Europa', raio: [1560.8], a: 671.1, periodo: 3.551181, inclinacao: 0.47 },
    { id: 'ganimedes', nome: 'Ganimedes', raio: [2631.2], a: 1070.4, periodo: 7.154553, inclinacao: 0.18 },
    { id: 'calisto', nome: 'Calisto', raio: [2410.3], a: 1882.7, periodo: 16.689017, inclinacao: 0.19 }
  ],
  saturno: [
    { id: 'mimas', nome: 'Mimas', raio: [208, 197, 191], a: 185.52, periodo: 0.9424218, inclinacao: 1.53 },
    { id: 'encelado', nome: 'Encélado', raio: [257, 251, 248], a: 238.02, periodo: 1.370218, inclinacao: 0.00 },
    { id: 'tetis', nome: 'Tétis', raio: [538, 528, 526], a: 294.66, periodo: 1.887802, inclinacao: 1.86 },
    { id: 'dione', nome: 'Dione', raio: [563, 561, 560], a: 377.40, periodo: 2.736915, inclinacao: 0.02 },
    { id: 'reia', nome: 'Reia', raio: [765, 763, 762], a: 527.04, periodo: 4.517500, inclinacao: 0.35 },
    { id: 'tita', nome: 'Titã', raio: [2575], a: 1221.87, periodo: 15.945421, inclinacao: 0.33 },
    { id: 'japeto', nome: 'Jápeto', raio: [746, 746, 712], a: 3560.85, periodo: 79.330183, inclinacao: 14.72 }
  ],
  urano: [
    { id: 'miranda', nome: 'Miranda', raio: [240, 234.2, 232.9], a: 129.90, periodo: 1.413479, inclinacao: 4.34 },
    { id: 'ariel', nome: 'Ariel', raio: [581.1, 577.9, 577.7], a: 190.90, periodo: 2.520379, inclinacao: 0.04 },
    { id: 'umbriel', nome: 'Umbriel', raio: [584.7], a: 266.00, periodo: 4.144176, inclinacao: 0.13 },
    { id: 'titania', nome: 'Titânia', raio: [788.9], a: 436.30, periodo: 8.705867, inclinacao: 0.08 },
    { id: 'oberon', nome: 'Oberon', raio: [761.4], a: 583.50, periodo: 13.463234, inclinacao: 0.07 }
  ],
  netuno: [
    { id: 'tritao', nome: 'Tritão', raio: [1353.4], a: 354.76, periodo: 5.876854, inclinacao: 157.345 }
  ]
};
