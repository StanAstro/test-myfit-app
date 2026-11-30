#!/usr/bin/env node
/* Build : assemble un index.html autonome (CSS + données + JS inline)
   à partir des sources modulaires. Ouvrable en local, déployable tel quel. */
const fs = require('fs');
const path = require('path');
const root = __dirname;

function read(p) { return fs.readFileSync(path.join(root, p), 'utf8'); }

// Ordre de chargement important (dépendances)
const jsFiles = [
  'data/exercise-db.js',
  'data/programs.js',
  'js/core.js',
  'js/timers.js',
  'js/animations.js',
  'js/ui.js',
  'js/ui2.js',
  'js/ui3.js'
];

// retire tout bloc `if (typeof module ...) module.exports = ...;`
// (mono- ou multi-ligne) pour ne pas casser le navigateur.
function stripExports(src) {
  // Cherche le début du bloc, puis consomme jusqu'au ';' de fin en équilibrant {}.
  const re = /if\s*\(\s*typeof module[^\n{]*?module\.exports\s*=\s*/g;
  let out = src, m;
  while ((m = re.exec(out)) !== null) {
    const start = m.index;
    let i = m.index + m[0].length;
    // si objet exporté : équilibre les accolades
    if (out[i] === '{') {
      let depth = 0;
      for (; i < out.length; i++) {
        if (out[i] === '{') depth++;
        else if (out[i] === '}') { depth--; if (depth === 0) { i++; break; } }
      }
    } else {
      // export simple : va jusqu'au prochain ';'
      while (i < out.length && out[i] !== ';') i++;
    }
    // avale le ';' final
    while (i < out.length && out[i] !== ';') i++;
    i++;
    out = out.slice(0, start) + out.slice(i);
    re.lastIndex = 0;
  }
  return out;
}

function build() {
  const css = read('src/app.css');
  const js = jsFiles.map(f => `\n/* ===== ${f} ===== */\n` + stripExports(read(f))).join('\n');
  let shell = read('src/shell.html');
  shell = shell.replace('/*__CSS__*/', css).replace('/*__JS__*/', js);
  fs.writeFileSync(path.join(root, 'index.html'), shell);
  console.log('✓ index.html généré (' + (shell.length / 1024).toFixed(0) + ' Ko)');
}

module.exports = { stripExports, build };

// Exécute le build seulement si lancé directement (pas au require depuis les tests)
if (require.main === module) build();
