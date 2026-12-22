// Data de Atualização: 22-12-2026_Versão 1.01
// Efemérides aproximadas dos planetas e atraso de sinal Terra-planeta.
// Fonte: JPL Solar System Dynamics, "Approximate Positions of the Planets", Tabela 1
// (elementos keplerianos e taxas, eclíptica e equinócio médios de J2000, válida de 1800 a 2050).
// https://ssd.jpl.nasa.gov/planets/approx_pos.html, consultada em 22-12-2026.
// Arquivo sem dependências: o montador o embute na página e o script de comparação com o
// Horizons o avalia no Node, assim a página e o teste usam exatamente o mesmo código.
const Efemerides = (() => {
  // Velocidade da luz no vácuo (definição do SI) e unidade astronômica (IAU 2012), em km.
  const C_KM_S = 299792.458;
  const UA_KM = 149597870.7;

  // Por planeta: [a (UA), e, I (graus), L (graus), longitude do periélio, longitude do nodo]
  // e, na segunda linha, as taxas por século juliano. A Terra usa o baricentro Terra-Lua,
  // como na tabela; o deslocamento até o centro da Terra (cerca de 4.700 km) fica abaixo
  // do erro nominal da própria tabela.
  const ELEMENTOS = {
    mercurio: [[0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593],
      [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]],
    venus: [[0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255],
      [0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418]],
    terra: [[1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0],
      [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0]],
    marte: [[1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
      [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]],
    jupiter: [[5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
      [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]],
    saturno: [[9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
      [-0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]],
    urano: [[19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503],
      [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589]],
    netuno: [[30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574],
      [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]]
  };

  // Intervalo de validade da Tabela 1. Fora dele a tabela não vale, então o seletor de data
  // deve ficar preso aqui (PRD, diferencial 2).
  const JD_MIN = 2378496.5; // 01-01-1800 00:00 UTC
  const JD_MAX = 2469807.5; // 01-01-2050 00:00 UTC

  const RAD = Math.PI / 180;

  // O tempo da tabela é TDB; usamos UTC. A diferença (cerca de 69 s em 2026) desloca os
  // planetas bem menos que o erro nominal da tabela, então não vale a complexidade.
  function jdDeData(data) {
    return data.getTime() / 86400000 + 2440587.5;
  }

  function dataDeJd(jd) {
    return new Date((jd - 2440587.5) * 86400000);
  }

  function elementosEm(id, jd) {
    const [e0, taxa] = ELEMENTOS[id];
    const T = (jd - 2451545.0) / 36525;
    const v = e0.map((x, i) => x + taxa[i] * T);
    return { a: v[0], e: v[1], I: v[2], L: v[3], varpi: v[4], Omega: v[5] };
  }

  // Equação de Kepler por Newton, com o chute inicial sugerido pelo JPL; converge em poucas
  // iterações para as excentricidades dos planetas (a maior é a de Mercúrio, 0,21).
  function anomaliaExcentrica(Mgraus, e) {
    let M = ((Mgraus + 180) % 360 + 360) % 360 - 180;
    const eGraus = e / RAD;
    let E = M + eGraus * Math.sin(M * RAD);
    for (let i = 0; i < 30; i++) {
      const dM = M - (E - eGraus * Math.sin(E * RAD));
      const dE = dM / (1 - e * Math.cos(E * RAD));
      E += dE;
      if (Math.abs(dE) <= 1e-6) break;
    }
    return E;
  }

  // Converte um ponto do plano da órbita (x' para o periélio) para a eclíptica J2000.
  function paraEcliptica(el, xp, yp) {
    const w = (el.varpi - el.Omega) * RAD;
    const O = el.Omega * RAD;
    const I = el.I * RAD;
    const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O);
    const cI = Math.cos(I), sI = Math.sin(I);
    return {
      x: (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
      y: (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
      z: (sw * sI) * xp + (cw * sI) * yp
    };
  }

  // Posição heliocêntrica, em UA, na eclíptica J2000 (x para o equinócio, z para o norte).
  function posicaoHelio(id, jd) {
    const el = elementosEm(id, jd);
    const M = el.L - el.varpi;
    const E = anomaliaExcentrica(M, el.e) * RAD;
    const xp = el.a * (Math.cos(E) - el.e);
    const yp = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);
    return paraEcliptica(el, xp, yp);
  }

  // Pontos da elipse na data, para desenhar a órbita com a forma e a inclinação reais.
  function pontosOrbita(id, jd, n) {
    const el = elementosEm(id, jd);
    const b = el.a * Math.sqrt(1 - el.e * el.e);
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const E = (i / n) * Math.PI * 2;
      pts.push(paraEcliptica(el, el.a * (Math.cos(E) - el.e), b * Math.sin(E)));
    }
    return pts;
  }

  // Direção geocêntrica da Lua na eclíptica J2000 (vetor unitário). Série truncada nos termos
  // principais (equação do centro, evecção, variação, equação anual); basta para a fase
  // aparecer certa. O erro medido contra o Horizons está no TODO.md.
  function direcaoLua(jd) {
    const T = (jd - 2451545.0) / 36525;
    const L = 218.3164477 + 481267.88123421 * T; // longitude média, equinócio da data
    const D = (297.8501921 + 445267.1114034 * T) * RAD;
    const Ms = (357.5291092 + 35999.0502909 * T) * RAD;
    const M = (134.9633964 + 477198.8675055 * T) * RAD;
    const F = (93.2720950 + 483202.0175233 * T) * RAD;
    let lon = L + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + 0.658 * Math.sin(2 * D)
      + 0.214 * Math.sin(2 * M) - 0.186 * Math.sin(Ms) - 0.114 * Math.sin(2 * F);
    const lat = (5.128 * Math.sin(F) + 0.281 * Math.sin(M + F) + 0.278 * Math.sin(M - F)) * RAD;
    lon = (lon - 1.396971 * T) * RAD; // precessão: do equinócio da data para o de J2000
    return { x: Math.cos(lat) * Math.cos(lon), y: Math.cos(lat) * Math.sin(lon), z: Math.sin(lat) };
  }

  function distanciaKm(idA, idB, jd) {
    const a = posicaoHelio(idA, jd);
    const b = posicaoHelio(idB, jd);
    return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) * UA_KM;
  }

  // Atraso de sinal: distância geométrica na data dividida por c. Ignora o movimento do
  // planeta durante o trânsito e o atraso de Shapiro perto do Sol; ambos ficam bem abaixo
  // de 1% e o PRD pede exatamente esta definição.
  function atrasoSinal(id, jd) {
    const km = distanciaKm('terra', id, jd);
    const ida = km / C_KM_S;
    return { distanciaKm: km, idaS: ida, idaVoltaS: 2 * ida };
  }

  return {
    C_KM_S, UA_KM, JD_MIN, JD_MAX, IDS: Object.keys(ELEMENTOS),
    jdDeData, dataDeJd, elementosEm, posicaoHelio, pontosOrbita, direcaoLua, distanciaKm, atrasoSinal
  };
})();
