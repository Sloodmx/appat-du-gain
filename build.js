// Concatenates the game sources into public/index.html for the self-hosted version.
// Order matters: every file shares one script block opened in index.head.html and closed in e_game.js.
const fs = require('fs'), path = require('path');
const ORDER = ['a2_mods', 'b0_water_tex', 'b_world', 'b3_lieux_a', 'b3_lieux_b', 'b3_lieux_c', 'b3_lieux_d', 'b3_lieux_e', 'c_models', 'c4_objets', 'c2_people', 'c3_engins', 'd_ui', 'i_audio', 'g_casino', 'j_quests', 'h_life', 'f_net', 'f_pad', 'k_stands', 't_bateau', 'l_casino_in', 'm_explore', 'ajuste', 'n_account', 'p_chat', 'r_glace', 's_chasse', 'u_habits', 'u_noir', 'v_skins', 'v_quetes', 'w_roulette', 'w_blackjack', 'w_photo', 'w_evenements', 'w_quai', 'w_monde', 'e_game'];
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const CDN = '<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>';
const html = src('index.head.html') + ORDER.map(f => src(f + '.js')).join('');
if (!html.includes(CDN)) throw new Error('three.js script tag not found');
const out = path.join(__dirname, 'public');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html.replace(CDN, '<script src="three.min.js"></script>\n<script src="reseau.js"></script>'));
for (const f of ['people_data.js', 'reseau.js', 'connexion.html', 'connexion.js', 'admin.html', 'admin.js', 'ajuste.js']) fs.copyFileSync(path.join(__dirname, 'src', f), path.join(out, f));
fs.copyFileSync(path.join(__dirname, 'node_modules/three/build/three.min.js'), path.join(out, 'three.min.js'));
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'catalogue.js'), JSON.stringify(ORDER)], { stdio: 'inherit' });
console.log('public/ ready');
