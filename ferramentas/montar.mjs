// Data de Atualização: 22-12-2026_Versão 1.01
// Gera o index.html único a partir de src/ e do Three.js em vendor/three/.
// Uso, a partir da pasta do projeto: node ferramentas/montar.mjs
//
// Por que existe: desde a r161 o Three.js só é distribuído como módulos ES, e um módulo
// externo não carrega por file:// (o navegador bloqueia por CORS). Este script embute os
// módulos dentro do próprio HTML, cada um isolado numa função para que os nomes internos de
// um arquivo não colidam com os do outro, e publica o resultado em window.THREE.
// Não usa nenhum pacote: só o Node.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const ler = (...p) => readFileSync(join(raiz, ...p), 'utf8');

// Converte "export { a, b as c };" em "return { a, c: b };".
function exportParaRetorno(codigo, arquivo) {
  const re = /^export\s*\{([^}]*)\}\s*;?\s*$/m;
  const m = codigo.match(re);
  if (!m) throw new Error(`export não encontrado em ${arquivo}`);
  const itens = m[1].split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const [local, , publico] = s.split(/\s+/);
    return publico ? `${publico}: ${local}` : local;
  });
  return codigo.replace(re, '') + `\nreturn { ${itens.join(', ')} };`;
}

// Troca "import { a, b } from '...';" (uma ou várias linhas) por uma desestruturação do
// objeto já montado, que é o equivalente sem módulos.
function importParaDestruct(codigo, origem) {
  return codigo.replace(/^import\s*\{([^}]*)\}\s*from\s*['"][^'"]+['"]\s*;?/m,
    (_, nomes) => `const { ${nomes.split(',').map((s) => s.trim()).filter(Boolean).join(', ')} } = ${origem};`);
}

// Tira só os blocos de documentação (/** ... */ em linhas próprias): são quase metade do Three.js e
// pesam no download e na análise do celular. O código fica igual; os avisos de licença ficam.
const semDocumentacao = (codigo) => codigo.replace(/^[ \t]*\/\*\*[\s\S]*?\*\/[ \t]*\r?\n/gm, (b) => (/@license|copyright/i.test(b) ? b : ''));

function montarThree() {
  const core = semDocumentacao(ler('vendor', 'three', 'three.core.js'));
  let modulo = semDocumentacao(ler('vendor', 'three', 'three.module.js'));
  const orbit = semDocumentacao(ler('vendor', 'three', 'OrbitControls.js'));
  // three.module.js reexporta tudo do core numa segunda linha "export {...} from"; esses nomes
  // já vêm do objeto do core, então a linha sai.
  modulo = modulo.replace(/^export\s*\{[^}]*\}\s*from\s*['"]\.\/three\.core\.js['"]\s*;?\s*$/m, '');
  // Um <script> por arquivo: num bloco só, o navegador analisava 2 MB em uma tarefa única, de até
  // 285 ms no celular simulado. Módulos rodam na ordem da página, então cada um acha o anterior.
  const partes = [
    `window.__core = (() => {\n${exportParaRetorno(core, 'three.core.js')}\n})();
</script>
<script type="module">`,
    `const __modulo = (() => {\n${exportParaRetorno(importParaDestruct(modulo, 'window.__core'), 'three.module.js')}\n})();`,
    'const __three = Object.assign({}, window.__core, __modulo);\ndelete window.__core;',
    `const __orbit = (() => {\n${exportParaRetorno(importParaDestruct(orbit, '__three'), 'OrbitControls.js')}\n})();`,
    'window.THREE = Object.freeze(Object.assign(__three, __orbit));'
  ];
  const licenca = ler('vendor', 'three', 'LICENSE').trim();
  return `/*!\n * three.js r188 e OrbitControls, embutidos sem alteração de código (só sem os comentários de documentação).\n * ${licenca.split('\n').join('\n * ')}\n */\n${partes.join('\n')}`;
}

let html = ler('src', 'pagina.html');
const trocas = {
  '/*__THREE__*/': montarThree(),
  '/*__EFEMERIDES__*/': ler('src', 'efemerides.js'),
  '/*__DADOS__*/': ler('src', 'dados.js'),
  '__CONTINENTES__': ler('src', 'continentes.txt').trim()
};
for (const [marca, conteudo] of Object.entries(trocas)) {
  if (!html.includes(marca)) throw new Error(`marca ${marca} não encontrada em src/pagina.html`);
  // Função no replace: evita que "$&" e afins dentro do Three sejam interpretados.
  html = html.replace(marca, () => conteudo);
}
// Um "</script>" dentro do código embutido fecharia a tag antes da hora.
const corpoScripts = html.slice(html.indexOf('<script'));
if ((corpoScripts.match(/<\/script/gi) || []).length !== 3) throw new Error('"</script>" inesperado no conteúdo embutido');
const destino = join(raiz, 'index.html');
writeFileSync(destino, html.normalize('NFC'), 'utf8');
console.log(`index.html gerado: ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
