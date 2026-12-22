// Data de Atualização: 22-12-2026_Versão 1.01
// Compara a distância Terra-planeta (e o atraso de sinal) calculada por src/efemerides.js
// com o JPL Horizons, nos 7 planetas fora a Terra e em várias datas (PRD, seção 7).
// Uso, a partir da pasta do projeto: node ferramentas/comparar-horizons.mjs
// Precisa de internet: consulta a API pública https://ssd.jpl.nasa.gov/api/horizons.api
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
// Avalia o mesmo arquivo que a página embute, para testar o código que vai ao ar.
const codigo = readFileSync(join(raiz, 'src', 'efemerides.js'), 'utf8');
const Efemerides = new Function(`${codigo}\nreturn Efemerides;`)();

const PLANETAS = {
  mercurio: '199', venus: '299', marte: '499', jupiter: '599',
  saturno: '699', urano: '799', netuno: '899'
};

// Datas espalhadas no intervalo de validade da Tabela 1 (1800 a 2050), incluindo hoje.
const DATAS = ['1850-06-01', '1969-07-20', '2000-01-01', '2026-12-22', '2049-06-01'];

const ALVO_ERRO = 0.01; // 1% na distância, alvo proposto no PRD

async function horizons(comando, jd) {
  const p = new URLSearchParams({
    format: 'json', COMMAND: `'${comando}'`, OBJ_DATA: "'NO'", MAKE_EPHEM: "'YES'",
    EPHEM_TYPE: "'VECTORS'", CENTER: "'500@399'", TLIST: `'${jd}'`, TLIST_TYPE: "'JD'",
    TIME_TYPE: "'UT'", VEC_TABLE: "'3'", VEC_CORR: "'NONE'", OUT_UNITS: "'KM-S'",
    CSV_FORMAT: "'YES'"
  });
  const resp = await fetch(`https://ssd.jpl.nasa.gov/api/horizons.api?${p}`);
  if (!resp.ok) throw new Error(`Horizons respondeu ${resp.status}`);
  const { result } = await resp.json();
  const ini = result.indexOf('$$SOE');
  const fim = result.indexOf('$$EOE');
  if (ini < 0) throw new Error(`resposta inesperada do Horizons:\n${result.slice(0, 800)}`);
  // Colunas da tabela 3 em CSV: JDTDB, data, X, Y, Z, VX, VY, VZ, LT, RG, RR
  const campos = result.slice(ini + 5, fim).trim().split(',').map((s) => s.trim());
  return { rgKm: Number(campos[9]), ltS: Number(campos[8]), xyz: campos.slice(2, 5).map(Number) };
}

const fmt = (n, d = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

let piorErro = 0;
let falhas = 0;
const linhas = [];
for (const data of DATAS) {
  const jd = Efemerides.jdDeData(new Date(`${data}T00:00:00Z`));
  for (const [id, cmd] of Object.entries(PLANETAS)) {
    const ref = await horizons(cmd, jd);
    const nosso = Efemerides.atrasoSinal(id, jd);
    const erro = Math.abs(nosso.distanciaKm - ref.rgKm) / ref.rgKm;
    piorErro = Math.max(piorErro, erro);
    if (erro > ALVO_ERRO) falhas++;
    linhas.push([data, id, fmt(ref.rgKm), fmt(nosso.distanciaKm), `${fmt(erro * 100, 3)}%`,
      `${fmt(ref.rgKm / Efemerides.C_KM_S, 1)} s`, `${fmt(nosso.idaS, 1)} s`]);
  }
}

console.log(['data', 'planeta', 'Horizons (km)', 'Órbita (km)', 'erro', 'ida Horizons', 'ida Órbita'].join(' | '));
for (const l of linhas) console.log(l.join(' | '));
console.log(`\nPior erro de distância: ${fmt(piorErro * 100, 3)}% (alvo: até ${fmt(ALVO_ERRO * 100, 0)}%).`);

// Lua: só a direção importa na página (a distância é ajustada para a tela).
let piorLua = 0;
for (const data of DATAS) {
  const jd = Efemerides.jdDeData(new Date(`${data}T00:00:00Z`));
  const ref = await horizons('301', jd);
  const d = Efemerides.direcaoLua(jd);
  const cos = (d.x * ref.xyz[0] + d.y * ref.xyz[1] + d.z * ref.xyz[2]) / Math.hypot(...ref.xyz);
  piorLua = Math.max(piorLua, (Math.acos(Math.min(cos, 1)) * 180) / Math.PI);
}
console.log(`Lua: pior erro de direção de ${fmt(piorLua, 2)} graus (alvo: até 1 grau).`);
if (piorLua > 1) falhas++;
console.log(falhas ? `${falhas} comparação(ões) acima do alvo.` : 'Todas as comparações dentro do alvo.');
process.exitCode = falhas ? 1 : 0;
