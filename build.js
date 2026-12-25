// Concatenates the game sources into public/index.html for the self-hosted version.
// Order matters: every file shares one script block opened in index.head.html and closed in e_game.js.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const catalogue = require('./catalogue.js');

function fail(msg) { throw new Error('build: ' + msg); }

const ORDER = ['a2_mods', 'b0_water_tex', 'b_world', 'b3_lieux_a', 'b3_lieux_b', 'b3_lieux_c', 'b3_lieux_d', 'b3_lieux_e', 'c_models', 'c4_objets', 'c2_people', 'c3_engins', 'd_ui', 'i_audio', 'g_casino', 'j_quests', 'h_life', 'f_net', 'f_pad', 'k_stands', 't_bateau', 'l_casino_in', 'm_explore', 'ajuste', 'n_account', 'p_chat', 'r_glace', 's_chasse', 'u_habits', 'u_noir', 'v_skins', 'v_quetes', 'w_roulette', 'w_blackjack', 'w_photo', 'w_evenements', 'w_quai', 'w_monde', 'e_game'];
const src = f => {
  try {
    return fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
  } catch (e) {
    fail(`cannot read src/${f}: ${e.message}`);
  }
};
const CDN = '<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>';
const html = src('index.head.html') + ORDER.map(f => src(f + '.js')).join('');
if (!html.includes(CDN)) fail('three.js script tag not found');
const out = path.join(__dirname, 'public');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html.replace(CDN, '<script src="three.min.js"></script>\n<script src="reseau.js"></script>'));
for (const f of ['people_data.js', 'reseau.js', 'connexion.html', 'connexion.js', 'admin.html', 'admin.js', 'ajuste.js']) {
  try {
    fs.copyFileSync(path.join(__dirname, 'src', f), path.join(out, f));
  } catch (e) {
    fail(`cannot copy src/${f}: ${e.message}`);
  }
}
fs.copyFileSync(path.join(__dirname, 'node_modules/three/build/three.min.js'), path.join(out, 'three.min.js'));

// Validate the generated HTML: required data literals must still be readable and reseau.js linked.
const builtHtml = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
for (const name of ['FISH', 'PLACES', 'EXG']) {
  try {
    const lit = catalogue.extractDeclarationLiteral(builtHtml, name, 'public/index.html');
    catalogue.evalLiteralValue(lit.text, `public/index.html: ${name}`);
  } catch (e) {
    fail(`public/index.html validation failed for ${name}: ${e.message}`);
  }
}
if (!builtHtml.includes('<script src="reseau.js"></script>')) fail('public/index.html is missing the reseau.js script tag');
if (!fs.existsSync(path.join(out, 'reseau.js'))) fail('public/reseau.js was not copied');

try {
  execFileSync(process.execPath, [path.join(__dirname, 'catalogue.js'), JSON.stringify(ORDER)], { stdio: 'inherit' });
} catch (e) {
  fail(`catalogue generation failed${e.status !== undefined ? ` (exit ${e.status})` : ''}`);
}

const catPath = path.join(out, 'catalogue.json');
let cat;
try {
  cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));
} catch (e) {
  fail(`cannot read public/catalogue.json: ${e.message}`);
}
try {
  catalogue.validateCatalog(cat);
} catch (e) {
  fail(`public/catalogue.json validation failed: ${e.message}`);
}
for (const prefix of ['gl_', 'hb_', 'nr_', 'ht_', 'vq']) {
  if (!cat.some(i => typeof i.id === 'string' && i.id.startsWith(prefix))) fail(`public/catalogue.json is missing ${prefix}* items`);
}
if (!cat.some(i => i.id === 'bousso')) fail('public/catalogue.json is missing bousso');
if (!cat.some(i => i.g === 'Apparences')) fail('public/catalogue.json is missing Apparences items');

console.log('public/ ready');
