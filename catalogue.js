// Writes public/catalogue.json: every item an admin can give or take, read from the game sources themselves.
// Only pure data literals are extracted and evaluated in an isolated vm (never the game code).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const DEFAULT_ORDER = ['a2_mods', 'b0_water_tex', 'b_world', 'b3_lieux_a', 'b3_lieux_b', 'b3_lieux_c', 'b3_lieux_d', 'b3_lieux_e', 'c_models', 'c4_objets', 'c2_people', 'c3_engins', 'd_ui', 'i_audio', 'g_casino', 'j_quests', 'h_life', 'f_net', 'f_pad', 'k_stands', 't_bateau', 'l_casino_in', 'm_explore', 'ajuste', 'n_account', 'p_chat', 'r_glace', 's_chasse', 'u_habits', 'u_noir', 'v_skins', 'v_quetes', 'w_roulette', 'w_blackjack', 'w_photo', 'w_evenements', 'w_quai', 'w_monde', 'e_game'];
const GROUP_TYPES = {
  'Cannes': 'c', 'Moulinets': 'u', 'Lignes': 'u', 'Leurres et appâts': 'l',
  'Permis': 'u', 'Embarcations': 'u', 'Véhicules': 'u',
  'Équipement': 'u', 'Fournitures': 's', 'Vêtements': 'u', 'Apparences': 'a',
};

function fail(msg) { throw new Error('catalogue: ' + msg); }
function isPlainObject(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

/* ---------- small lexical scanner: brackets, strings, templates, comments, regexes ---------- */
function isWs(c) { return /\s/.test(c); }
function isIdStart(c) { return /[A-Za-z_$]/.test(c); }
function isIdPart(c) { return /[\w$]/.test(c); }

function scanStringEnd(src, i) {
  const q = src[i];
  i++;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\') { i += 2; continue; }
    if (c === q) return i + 1;
    i++;
  }
  fail('unterminated string literal');
}

function scanTemplateEnd(src, i) {
  i++;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\') { i += 2; continue; }
    if (c === '`') return i + 1;
    if (c === '$' && src[i + 1] === '{') { i = scanBalanced(src, i + 1); continue; }
    i++;
  }
  fail('unterminated template literal');
}

function scanRegexEnd(src, i) {
  i++;
  let inClass = false;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\') { i += 2; continue; }
    if (c === '\n' || c === '\r') fail('unterminated regex literal');
    if (c === '[') inClass = true;
    else if (c === ']') inClass = false;
    else if (c === '/' && !inClass) {
      i++;
      while (i < src.length && /[a-z]/i.test(src[i])) i++;
      return i;
    }
    i++;
  }
  fail('unterminated regex literal');
}

function canStartRegex(prev, lastWord) {
  if (lastWord && ['return', 'throw', 'case', 'delete', 'void', 'typeof', 'instanceof', 'in', 'of', 'new', 'yield', 'await', 'else', 'do'].includes(lastWord)) return true;
  if (!prev) return true;
  return '([{,;:?=!&|+-*%^~<>'.includes(prev);
}

function skipTrivia(src, i) {
  for (;;) {
    while (i < src.length && isWs(src[i])) i++;
    if (src[i] === '/' && src[i + 1] === '/') {
      const nl = src.indexOf('\n', i + 2);
      i = nl < 0 ? src.length : nl;
      continue;
    }
    if (src[i] === '/' && src[i + 1] === '*') {
      const e = src.indexOf('*/', i + 2);
      if (e < 0) fail('unterminated block comment');
      i = e + 2;
      continue;
    }
    return i;
  }
}

function scanBalanced(src, start) {
  const open = src[start];
  const close = { '(': ')', '[': ']', '{': '}' }[open];
  if (!close) fail('expected an opening bracket at offset ' + start);
  const stack = [close];
  const st = { prev: open, lastWord: '' };
  let i = start + 1;
  while (i < src.length) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') {
      const nl = src.indexOf('\n', i + 2);
      i = nl < 0 ? src.length : nl;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const e = src.indexOf('*/', i + 2);
      if (e < 0) fail('unterminated block comment');
      i = e + 2;
      continue;
    }
    if (c === '"' || c === "'") { i = scanStringEnd(src, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (c === '`') { i = scanTemplateEnd(src, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (c === '/' && canStartRegex(st.prev, st.lastWord)) { i = scanRegexEnd(src, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (isWs(c)) { i++; continue; }
    if (c === '(' || c === '[' || c === '{') {
      stack.push({ '(': ')', '[': ']', '{': '}' }[c]);
      st.prev = c; st.lastWord = '';
      i++;
      continue;
    }
    if (c === ')' || c === ']' || c === '}') {
      const expected = stack.pop();
      if (expected !== c) fail(`mismatched '${c}'`);
      st.prev = c; st.lastWord = '';
      i++;
      if (!stack.length) return i;
      continue;
    }
    if (isIdStart(c)) {
      let j = i;
      while (j < src.length && isIdPart(src[j])) j++;
      st.lastWord = src.slice(i, j);
      st.prev = src[j - 1];
      i = j;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9a-fA-FxXoO_.]/.test(src[j])) j++;
      st.prev = src[j - 1]; st.lastWord = '';
      i = j;
      continue;
    }
    st.prev = c; st.lastWord = '';
    i++;
  }
  fail('unterminated bracket expression');
}

function splitTopLevel(text, sep = ',') {
  const parts = [];
  const st = { prev: '', lastWord: '' };
  let start = 0, i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '/' && text[i + 1] === '/') {
      const nl = text.indexOf('\n', i + 2);
      i = nl < 0 ? text.length : nl;
      continue;
    }
    if (c === '/' && text[i + 1] === '*') {
      const e = text.indexOf('*/', i + 2);
      if (e < 0) fail('unterminated block comment');
      i = e + 2;
      continue;
    }
    if (c === '"' || c === "'") { i = scanStringEnd(text, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (c === '`') { i = scanTemplateEnd(text, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (c === '/' && canStartRegex(st.prev, st.lastWord)) { i = scanRegexEnd(text, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (c === '(' || c === '[' || c === '{') { i = scanBalanced(text, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (c === sep) {
      parts.push(text.slice(start, i).trim());
      i++;
      start = i;
      st.prev = sep; st.lastWord = '';
      continue;
    }
    if (isWs(c)) { i++; continue; }
    if (isIdStart(c)) {
      let j = i;
      while (j < text.length && isIdPart(text[j])) j++;
      st.lastWord = text.slice(i, j);
      st.prev = text[j - 1];
      i = j;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < text.length && /[0-9a-fA-FxXoO_.]/.test(text[j])) j++;
      st.prev = text[j - 1]; st.lastWord = '';
      i = j;
      continue;
    }
    st.prev = c; st.lastWord = '';
    i++;
  }
  parts.push(text.slice(start).trim());
  return parts.filter(p => p.length > 0);
}

function findTopLevelChar(text, target) {
  const st = { prev: '', lastWord: '' };
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '/' && text[i + 1] === '/') {
      const nl = text.indexOf('\n', i + 2);
      i = nl < 0 ? text.length : nl;
      continue;
    }
    if (c === '/' && text[i + 1] === '*') {
      const e = text.indexOf('*/', i + 2);
      if (e < 0) fail('unterminated block comment');
      i = e + 2;
      continue;
    }
    if (c === '"' || c === "'") { i = scanStringEnd(text, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (c === '`') { i = scanTemplateEnd(text, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (c === '/' && canStartRegex(st.prev, st.lastWord)) { i = scanRegexEnd(text, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (c === '(' || c === '[' || c === '{') { i = scanBalanced(text, i); st.prev = 'x'; st.lastWord = ''; continue; }
    if (c === target) return i;
    if (isWs(c)) { i++; continue; }
    if (isIdStart(c)) {
      let j = i;
      while (j < text.length && isIdPart(text[j])) j++;
      st.lastWord = text.slice(i, j);
      st.prev = text[j - 1];
      i = j;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < text.length && /[0-9a-fA-FxXoO_.]/.test(text[j])) j++;
      st.prev = text[j - 1]; st.lastWord = '';
      i = j;
      continue;
    }
    st.prev = c; st.lastWord = '';
    i++;
  }
  return -1;
}

/* ---------- strict data-literal guard + isolated evaluation ---------- */
const BANNED_WORDS = new Set([
  'function', 'class', 'new', 'return', 'throw', 'async', 'await', 'import', 'export',
  'delete', 'void', 'typeof', 'instanceof', 'in', 'of', 'let', 'const', 'var', 'if',
  'for', 'while', 'switch', 'try', 'catch', 'finally', 'else', 'do', 'this', 'super',
  'yield', 'constructor', 'process', 'require', 'globalThis', 'eval',
]);

function assertPureLiteral(text, label) {
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (isWs(c)) { i++; continue; }
    if (c === '/' && text[i + 1] === '/') {
      const nl = text.indexOf('\n', i + 2);
      i = nl < 0 ? text.length : nl;
      continue;
    }
    if (c === '/' && text[i + 1] === '*') {
      const e = text.indexOf('*/', i + 2);
      if (e < 0) fail(`${label}: unterminated block comment`);
      i = e + 2;
      continue;
    }
    if (c === '"' || c === "'") { i = scanStringEnd(text, i); continue; }
    if (c === '`') fail(`${label}: template literals are not allowed in data literals`);
    if (isIdStart(c)) {
      let j = i;
      while (j < text.length && isIdPart(text[j])) j++;
      const w = text.slice(i, j);
      if (BANNED_WORDS.has(w)) fail(`${label}: disallowed token '${w}' in data literal`);
      i = j;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < text.length && /[0-9a-fA-FxXoO_.]/.test(text[j])) j++;
      i = j;
      continue;
    }
    if ('[]{},:.-+'.includes(c)) { i++; continue; }
    fail(`${label}: disallowed character '${c}' in data literal`);
  }
}

function evalLiteralValue(text, label) {
  assertPureLiteral(text, label);
  try {
    return vm.runInNewContext('(' + text + ')', Object.create(null), { timeout: 2000, filename: label });
  } catch (e) {
    fail(`${label}: cannot evaluate data literal: ${e.message}`);
  }
}

function extractDeclarationLiteral(src, name, file) {
  const re = new RegExp(`(?:^|[^\\w$])const\\s+${escapeRegex(name)}\\s*=`, 'm');
  const m = re.exec(src);
  if (!m) fail(`${file}: required declaration '${name}' not found`);
  const i = skipTrivia(src, m.index + m[0].length);
  if (src[i] === '{' || src[i] === '[') {
    const end = scanBalanced(src, i);
    return { text: src.slice(i, end), start: i, end };
  }
  if (src[i] === '"' || src[i] === "'") {
    const end = scanStringEnd(src, i);
    return { text: src.slice(i, end), start: i, end };
  }
  fail(`${file}: declaration '${name}' is not a data literal`);
}

function extractDeclarationValue(src, name, file) {
  const lit = extractDeclarationLiteral(src, name, file);
  return evalLiteralValue(lit.text, `${file}: ${name}`);
}

function extractForOfArray(src, varName, file) {
  const re = new RegExp(`for\\s*\\(\\s*const\\s+${escapeRegex(varName)}\\s+of\\s*\\[`);
  const m = re.exec(src);
  if (!m) fail(`${file}: required 'for (const ${varName} of [...])' block not found`);
  const open = m.index + m[0].lastIndexOf('[');
  const end = scanBalanced(src, open);
  return evalLiteralValue(src.slice(open, end), `${file}: array for ${varName}`);
}

function findCallAfter(src, calleePattern, file, startIndex = 0) {
  const re = new RegExp(calleePattern + '\\s*\\(', 'g');
  re.lastIndex = startIndex;
  const m = re.exec(src);
  if (!m) fail(`${file}: required call '${calleePattern}' not found`);
  const open = m.index + m[0].length - 1;
  const end = scanBalanced(src, open);
  return { open, end, args: splitTopLevel(src.slice(open + 1, end - 1), ',') };
}

function parseTopLevelProperties(objectText, label) {
  if (objectText[0] !== '{') fail(`${label}: expected an object literal`);
  const end = scanBalanced(objectText, 0);
  if (end !== objectText.length) fail(`${label}: unexpected text after object literal`);
  const props = [];
  for (const part of splitTopLevel(objectText.slice(1, -1), ',')) {
    const start = skipTrivia(part, 0);
    const p = part.slice(start).trim();
    if (!p) continue;
    const colon = findTopLevelChar(p, ':');
    if (colon < 0) fail(`${label}: expected ':' in property`);
    const keyRaw = p.slice(0, colon).trim();
    let key;
    if (keyRaw[0] === '"' || keyRaw[0] === "'") {
      if (scanStringEnd(keyRaw, 0) !== keyRaw.length) fail(`${label}: invalid quoted key`);
      key = evalLiteralValue(keyRaw, `${label}: key`);
    } else if (/^[A-Za-z_$][\w$]*$/.test(keyRaw)) {
      key = keyRaw;
    } else {
      fail(`${label}: unsupported property key '${keyRaw}'`);
    }
    const vstart = skipTrivia(p, colon + 1);
    const valueText = p.slice(vstart).trim();
    props.push({ key, valueText });
  }
  return props;
}

function parseObjectWithSpreads(objectText, env, label) {
  if (objectText[0] !== '{') fail(`${label}: expected an object literal`);
  const end = scanBalanced(objectText, 0);
  if (end !== objectText.length) fail(`${label}: unexpected text after object literal`);
  const out = {};
  for (const part of splitTopLevel(objectText.slice(1, -1), ',')) {
    const start = skipTrivia(part, 0);
    const p = part.slice(start).trim();
    if (!p) continue;
    if (p.startsWith('...')) {
      const spread = p.slice(3).trim();
      const m = /^([A-Za-z_$][\w$]*)(?:\.([A-Za-z_$][\w$]*))?$/.exec(spread);
      if (!m) fail(`${label}: unsupported spread '${spread}'`);
      let value = env[m[1]];
      if (value === undefined) fail(`${label}: unknown spread source '${m[1]}'`);
      if (m[2] !== undefined) {
        if (!isPlainObject(value) || value[m[2]] === undefined) fail(`${label}: unknown spread property '${spread}'`);
        value = value[m[2]];
      }
      if (!isPlainObject(value)) fail(`${label}: spread '${spread}' is not an object`);
      Object.assign(out, value);
      continue;
    }
    const colon = findTopLevelChar(p, ':');
    if (colon < 0) fail(`${label}: expected ':' in object property`);
    const keyRaw = p.slice(0, colon).trim();
    let key;
    if (keyRaw[0] === '"' || keyRaw[0] === "'") {
      if (scanStringEnd(keyRaw, 0) !== keyRaw.length) fail(`${label}: invalid quoted key`);
      key = evalLiteralValue(keyRaw, `${label}: key`);
    } else if (/^[A-Za-z_$][\w$]*$/.test(keyRaw)) {
      key = keyRaw;
    } else {
      fail(`${label}: unsupported object key '${keyRaw}'`);
    }
    const vstart = skipTrivia(p, colon + 1);
    out[key] = evalLiteralValue(p.slice(vstart).trim(), `${label}.${key}`);
  }
  return out;
}

function extractSkins(src) {
  const lit = extractDeclarationLiteral(src, 'SKINS', 'v_skins.js');
  const entries = [];
  for (const { key, valueText } of parseTopLevelProperties(lit.text, 'v_skins.js: SKINS')) {
    const fields = parseTopLevelProperties(valueText, `v_skins.js: SKINS.${key}`);
    const nf = fields.find(f => f.key === 'n');
    if (!nf) fail(`v_skins.js: SKINS.${key} is missing its name (n)`);
    const n = evalLiteralValue(nf.valueText, `v_skins.js: SKINS.${key}.n`);
    if (typeof n !== 'string' || !n) fail(`v_skins.js: SKINS.${key}.n must be a non-empty string`);
    entries.push({ id: key, n });
  }
  if (!entries.length) fail('v_skins.js: SKINS is empty');
  return entries;
}

function extractChasseExtras(src, HT_W, HT_AM) {
  const call = findCallAfter(src, '\\bEXTRAS\\.push', 's_chasse.js');
  const env = { HT_W, HT_AM };
  const items = [];
  for (const arg of call.args) {
    let s = arg.trim();
    if (!s.startsWith('...')) fail('s_chasse.js: EXTRAS.push argument is not a spread array');
    s = s.slice(3).trim();
    if (s[0] !== '[') fail('s_chasse.js: EXTRAS.push spread is not an array literal');
    const end = scanBalanced(s, 0);
    const rest = s.slice(end).trim();
    if (!rest.startsWith('.map')) fail('s_chasse.js: EXTRAS.push array is not mapped');
    const arrayText = s.slice(0, end);
    for (const rawEl of splitTopLevel(arrayText.slice(1, -1), ',')) {
      const el = rawEl.trim();
      if (!el) continue;
      if (el.startsWith('...')) {
        const spread = el.slice(3).trim();
        if (spread[0] !== '[') fail('s_chasse.js: unsupported spread element in EXTRAS.push');
        const keysEnd = scanBalanced(spread, 0);
        const keys = evalLiteralValue(spread.slice(0, keysEnd), 's_chasse.js: EXTRAS.push key list');
        if (!Array.isArray(keys)) fail('s_chasse.js: EXTRAS.push key list is not an array');
        const usesAmmo = /\bHT_AM\b/.test(spread.slice(keysEnd));
        for (const k of keys) {
          if (usesAmmo) {
            const a = HT_AM[k];
            if (!isPlainObject(a)) fail(`s_chasse.js: HT_AM.${k} not found`);
            items.push({ id: k, n: a.n, price: a.price, lv: a.lv, q: a.q, g: 'chasse' });
          } else {
            const w = HT_W[k];
            if (!isPlainObject(w)) fail(`s_chasse.js: HT_W.${k} not found`);
            items.push({ id: k, n: w.n, price: w.price, lv: w.lv, g: 'chasse' });
          }
        }
      } else if (el[0] === '{') {
        const o = parseObjectWithSpreads(el, env, 's_chasse.js: EXTRAS.push item');
        const item = { id: o.id, n: o.n, price: o.price, lv: o.lv, g: 'chasse' };
        if (o.q !== undefined) item.q = o.q;
        if (o.st !== undefined) item.st = o.st;
        if (o.d !== undefined) item.d = o.d;
        items.push(item);
      } else if (el[0] === '[') {
        const t = evalLiteralValue(el, 's_chasse.js: EXTRAS.push tuple');
        if (!Array.isArray(t) || t.length < 4) fail('s_chasse.js: invalid EXTRAS.push tuple');
        const item = { id: t[0], n: t[1], price: t[2], lv: t[3], g: 'chasse' };
        if (t[5] !== undefined) item.q = t[5];
        items.push(item);
      } else {
        fail('s_chasse.js: unsupported element in EXTRAS.push');
      }
    }
  }
  if (!items.length) fail('s_chasse.js: EXTRAS.push produced no items');
  return items;
}

function hbPx(lv, m) {
  const v = .6 * (14 + 4.2 * lv ** 1.9) * m;
  const k = v < 500 ? 5 : v < 5000 ? 25 : 100;
  return Math.round(v / k) * k;
}

function makeReader(opts) {
  const srcDir = opts.srcDir || path.join(__dirname, 'src');
  const overrides = opts.sources || {};
  return file => {
    if (Object.prototype.hasOwnProperty.call(overrides, file)) return overrides[file];
    if (Object.prototype.hasOwnProperty.call(overrides, 'src/' + file)) return overrides['src/' + file];
    try {
      return fs.readFileSync(path.join(srcDir, file), 'utf8');
    } catch (e) {
      fail(`cannot read src/${file}: ${e.message}`);
    }
  };
}

function extractGameData(opts = {}) {
  const read = makeReader(opts);

  const head = read('index.head.html');
  const pickArr = (src, name, file) => {
    const v = extractDeclarationValue(src, name, file);
    if (!Array.isArray(v)) fail(`${file}: ${name} must be an array literal`);
    return v;
  };
  const pickObj = (src, name, file) => {
    const v = extractDeclarationValue(src, name, file);
    if (!isPlainObject(v)) fail(`${file}: ${name} must be an object literal`);
    return v;
  };

  const FISH = pickArr(head, 'FISH', 'index.head.html');
  const LURES = pickArr(head, 'LURES', 'index.head.html');
  const RODS = pickArr(head, 'RODS', 'index.head.html');
  const REELS = pickArr(head, 'REELS', 'index.head.html');
  const LINES = pickArr(head, 'LINES', 'index.head.html');
  const BOATS = pickArr(head, 'BOATS', 'index.head.html');
  const VEHICLES = pickArr(head, 'VEHICLES', 'index.head.html');
  const EXTRAS = pickArr(head, 'EXTRAS', 'index.head.html');
  const PLACES = pickObj(head, 'PLACES', 'index.head.html');
  const PERMITS = pickArr(head, 'PERMITS', 'index.head.html');

  // c4_objets.js: OBN arrays are appended to the base arrays.
  const c4 = read('c4_objets.js');
  const OBN = pickObj(c4, 'OBN', 'c4_objets.js');
  const obnTargets = { LURES, RODS, REELS, LINES, BOATS, EXTRAS };
  for (const key of Object.keys(obnTargets)) {
    if (!Array.isArray(OBN[key]) || !OBN[key].length) fail(`c4_objets.js: OBN.${key} is missing or empty`);
    obnTargets[key].push(...OBN[key]);
  }
  {
    const first = LURES.shift();
    LURES.sort((a, b) => a.lv - b.lv || a.price - b.price);
    LURES.unshift(first);
    for (const arr of [RODS, REELS, LINES]) arr.sort((a, b) => a.price - b.price);
  }

  // r_glace.js: ice fishing extras, rods, permits and snowmobile.
  const glace = read('r_glace.js');
  const addPos = glace.indexOf('const add=');
  if (addPos < 0) fail("r_glace.js: required 'const add=' block not found");
  const addCall = findCallAfter(glace, '\\badd', 'r_glace.js', addPos);
  let added = 0;
  for (const arg of addCall.args) {
    const o = evalLiteralValue(arg, 'r_glace.js: add(...) item');
    if (!isPlainObject(o)) fail('r_glace.js: add(...) item is not an object');
    EXTRAS.push({ ...o, g: 'glace' });
    added++;
  }
  if (!added) fail('r_glace.js: add(...) contains no items');
  const glRods = extractForOfArray(glace, 'o', 'r_glace.js');
  if (!Array.isArray(glRods) || !glRods.length) fail('r_glace.js: rods array is empty');
  for (const o of glRods) {
    if (!isPlainObject(o)) fail('r_glace.js: rod entry is not an object');
    const i = RODS.findIndex(r => r.price > o.price);
    RODS.splice(i < 0 ? RODS.length : i, 0, o);
  }
  const glPermits = extractForOfArray(glace, 'p', 'r_glace.js');
  if (!Array.isArray(glPermits) || !glPermits.length) fail('r_glace.js: permits array is empty');
  PERMITS.push(...glPermits);
  const vehCall = findCallAfter(glace, '\\bVEHICLES\\.push', 'r_glace.js');
  for (const arg of vehCall.args) {
    const o = evalLiteralValue(arg, 'r_glace.js: VEHICLES.push item');
    if (!isPlainObject(o)) fail('r_glace.js: VEHICLES.push item is not an object');
    VEHICLES.push(o);
  }

  // s_chasse.js: hunting gear, permits and supplies.
  const chasse = read('s_chasse.js');
  const HT_W = pickObj(chasse, 'HT_W', 's_chasse.js');
  const HT_AM = pickObj(chasse, 'HT_AM', 's_chasse.js');
  EXTRAS.push(...extractChasseExtras(chasse, HT_W, HT_AM));

  // u_habits.js: clothing rows, with the same price formula as the game.
  const habits = read('u_habits.js');
  const HB_R = pickArr(habits, 'HB_R', 'u_habits.js');
  for (const row of HB_R) {
    if (!Array.isArray(row) || row.length < 5) fail('u_habits.js: invalid HB_R row');
    const [id, n, slot, q, lv] = row;
    if (typeof id !== 'string' || !id || typeof n !== 'string' || !n) fail('u_habits.js: HB_R row missing id or name');
    if (typeof q !== 'number' || !Number.isInteger(q) || q < 1 || q > 5) fail(`u_habits.js: invalid quality for habit ${id}`);
    if (typeof lv !== 'number' || !Number.isFinite(lv)) fail(`u_habits.js: invalid level for habit ${id}`);
    const src = row[9];
    const price = (src && src.t !== 'noir') || q === 5
      ? 0
      : hbPx(lv, [0, 12, 24, 36, 48][q] * ({ haut: 1.35, bas: 1.15, acc: 1.1, mains: .75 }[slot] || .9));
    EXTRAS.push({ id: 'hb_' + id, n, price, lv, g: 'habit' });
  }

  // u_noir.js: black market items.
  const noir = read('u_noir.js');
  const NR_IT = pickArr(noir, 'NR_IT', 'u_noir.js');
  for (const entry of NR_IT) {
    if (!Array.isArray(entry) || entry.length < 2 || !isPlainObject(entry[1])) fail('u_noir.js: invalid NR_IT entry');
    EXTRAS.push({ ...entry[1], g: 'special', by: 'noir' });
  }

  // v_quetes.js: quest extras, secret rods and secret lures.
  const vq = read('v_quetes.js');
  const vqExtras = findCallAfter(vq, '\\bEXTRAS\\.push', 'v_quetes.js');
  for (const arg of vqExtras.args) {
    const o = evalLiteralValue(arg, 'v_quetes.js: EXTRAS.push item');
    if (!isPlainObject(o)) fail('v_quetes.js: EXTRAS.push item is not an object');
    EXTRAS.push(o);
  }
  const vqRods = findCallAfter(vq, '\\bRODS\\.push', 'v_quetes.js');
  for (const arg of vqRods.args) {
    const o = evalLiteralValue(arg, 'v_quetes.js: RODS.push item');
    if (!isPlainObject(o)) fail('v_quetes.js: RODS.push item is not an object');
    RODS.push(o);
  }
  const vqLures = extractForOfArray(vq, 'l', 'v_quetes.js');
  if (!Array.isArray(vqLures) || !vqLures.length) fail('v_quetes.js: secret lures array is empty');
  LURES.push(...vqLures);

  // v_skins.js: only keys and display names are needed; code/functions are not executed.
  const skins = extractSkins(read('v_skins.js'));

  // w_monde.js: pocket compass.
  const monde = read('w_monde.js');
  const wmExtras = findCallAfter(monde, '\\bEXTRAS\\.push', 'w_monde.js');
  for (const arg of wmExtras.args) {
    const o = evalLiteralValue(arg, 'w_monde.js: EXTRAS.push item');
    if (!isPlainObject(o)) fail('w_monde.js: EXTRAS.push item is not an object');
    EXTRAS.push(o);
  }

  // m_explore.js: legendary fish per place; required and validated.
  const explore = read('m_explore.js');
  const EXG = pickObj(explore, 'EXG', 'm_explore.js');

  return { FISH, LURES, RODS, REELS, LINES, BOATS, VEHICLES, EXTRAS, PLACES, PERMITS, EXG, HT_W, HT_AM, HB_R, NR_IT, SKINS: skins };
}

function checkItemArray(name, arr, opts = {}) {
  if (!Array.isArray(arr) || !arr.length) fail(`${name} is missing or empty`);
  for (const item of arr) {
    if (!isPlainObject(item)) fail(`${name} contains a non-object item`);
    if (typeof item.id !== 'string' || !item.id) fail(`${name} has an item without a valid id`);
    if (typeof item.n !== 'string' || !item.n) fail(`${name} item '${item.id}' has no valid name`);
    if (item.price !== undefined) {
      if (typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price < 0) {
        fail(`${name} item '${item.id}' has an invalid price`);
      }
    }
    if (opts.requireLevel && (item.lv === undefined || typeof item.lv !== 'number' || !Number.isFinite(item.lv))) {
      fail(`${name} item '${item.id}' has an invalid level`);
    }
  }
}

function checkGameData(data) {
  if (!isPlainObject(data)) fail('game data is missing');

  // Validate EXG first: it is required legendary fish data and must never silently vanish.
  if (!isPlainObject(data.EXG)) fail('EXG is missing; expected const EXG={...} in src/m_explore.js');
  const exgKeys = Object.keys(data.EXG);
  if (!exgKeys.length) fail('EXG is empty; expected at least one legendary fish entry in src/m_explore.js');
  for (const place of exgKeys) {
    const e = data.EXG[place];
    if (!isPlainObject(e)) fail(`EXG["${place}"] must be an object`);
    if (typeof e.sp !== 'string' || !e.sp) fail(`EXG["${place}"].sp is missing`);
    if (typeof e.w !== 'number' || !Number.isFinite(e.w) || e.w <= 0) fail(`EXG["${place}"].w is missing or invalid`);
    if (typeof e.n !== 'string' || !e.n) fail(`EXG["${place}"].n is missing`);
    if (e.q !== undefined && typeof e.q !== 'string') fail(`EXG["${place}"].q must be a string`);
  }

  for (const name of ['FISH', 'LURES', 'RODS', 'REELS', 'LINES', 'BOATS', 'VEHICLES', 'EXTRAS', 'PERMITS']) {
    checkItemArray(name, data[name]);
  }

  if (!isPlainObject(data.PLACES) || !Object.keys(data.PLACES).length) fail('PLACES is missing or empty');
  for (const [key, place] of Object.entries(data.PLACES)) {
    if (!isPlainObject(place)) fail(`PLACES["${key}"] must be an object`);
    if (typeof place.n !== 'string' || !place.n) fail(`PLACES["${key}"].n is missing`);
  }

  for (const name of ['HT_W', 'HT_AM']) {
    if (!isPlainObject(data[name]) || !Object.keys(data[name]).length) fail(`${name} is missing or empty`);
    for (const [key, item] of Object.entries(data[name])) {
      if (!isPlainObject(item)) fail(`${name}.${key} must be an object`);
      if (typeof item.n !== 'string' || !item.n) fail(`${name}.${key}.n is missing`);
      if (typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price < 0) fail(`${name}.${key}.price is invalid`);
      if (typeof item.lv !== 'number' || !Number.isFinite(item.lv)) fail(`${name}.${key}.lv is invalid`);
    }
  }

  if (!Array.isArray(data.HB_R) || !data.HB_R.length) fail('HB_R is missing or empty');
  for (const row of data.HB_R) {
    if (!Array.isArray(row) || row.length < 5) fail('HB_R contains an invalid row');
    if (typeof row[0] !== 'string' || !row[0] || typeof row[1] !== 'string' || !row[1]) fail('HB_R row is missing id or name');
  }

  if (!Array.isArray(data.NR_IT) || !data.NR_IT.length) fail('NR_IT is missing or empty');
  for (const entry of data.NR_IT) {
    if (!Array.isArray(entry) || entry.length < 2 || !isPlainObject(entry[1])) fail('NR_IT contains an invalid entry');
    const o = entry[1];
    if (typeof o.id !== 'string' || !o.id || typeof o.n !== 'string' || !o.n) fail('NR_IT entry is missing id or name');
  }

  if (!Array.isArray(data.SKINS) || !data.SKINS.length) fail('SKINS is missing or empty');
  for (const s of data.SKINS) {
    if (!isPlainObject(s) || typeof s.id !== 'string' || !s.id || typeof s.n !== 'string' || !s.n) fail('SKINS contains an invalid entry');
  }
  return true;
}

function validateCatalog(catalog, opts = {}) {
  const minItems = opts.minItems === undefined ? 400 : opts.minItems;
  if (!Array.isArray(catalog)) fail('catalogue must be an array');
  if (catalog.length < minItems) fail(`catalogue is incomplete (${catalog.length} items, expected at least ${minItems})`);
  const seen = new Set();
  for (const item of catalog) {
    if (!isPlainObject(item)) fail('catalogue contains a non-object item');
    if (typeof item.id !== 'string' || !item.id) fail('catalogue item has an empty or invalid id');
    if (typeof item.n !== 'string' || !item.n) fail(`catalogue item '${item.id}' has an empty or invalid name`);
    if (typeof item.g !== 'string' || !Object.prototype.hasOwnProperty.call(GROUP_TYPES, item.g)) fail(`catalogue item '${item.id}' has an invalid group '${item.g}'`);
    if (item.t !== GROUP_TYPES[item.g]) fail(`catalogue item '${item.id}' has an invalid type '${item.t}' for group '${item.g}'`);
    if (typeof item.prix !== 'number' || !Number.isFinite(item.prix) || item.prix < 0) {
      fail(`catalogue item '${item.id}' has an invalid price: ${item.prix}`);
    }
    if (seen.has(item.id)) fail(`duplicate item id '${item.id}'`);
    seen.add(item.id);
  }
  return true;
}

function buildCatalog(opts = {}) {
  const data = extractGameData(opts);
  checkGameData(data);
  const catalog = [
    ...[['Cannes', 'c', data.RODS], ['Moulinets', 'u', data.REELS], ['Lignes', 'u', data.LINES], ['Leurres et appâts', 'l', data.LURES], ['Permis', 'u', data.PERMITS], ['Embarcations', 'u', data.BOATS], ['Véhicules', 'u', data.VEHICLES]]
      .flatMap(([g, t, arr]) => arr.map(o => ({ id: o.id, n: o.n, g, t, prix: o.price || 0 }))),
    ...data.EXTRAS.map(o => ({ id: o.id, n: o.n, g: o.q ? 'Fournitures' : o.g === 'habit' ? 'Vêtements' : 'Équipement', t: o.q ? 's' : 'u', prix: o.price || 0 })),
    ...data.SKINS.map(s => ({ id: s.id, n: s.n, g: 'Apparences', t: 'a', prix: 0 })),
  ];
  validateCatalog(catalog);
  return catalog;
}

function parseCliArgs(argv) {
  let check = false;
  const positional = [];
  for (const a of argv) {
    if (a === '--check') check = true;
    else if (a.startsWith('--')) fail(`unknown option '${a}'`);
    else positional.push(a);
  }
  if (positional.length === 0) fail("missing ORDER argument; usage: node catalogue.js '<ORDER JSON>' [--check]");
  if (positional.length > 1) fail('expected exactly one ORDER JSON argument');
  let order;
  try {
    order = JSON.parse(positional[0]);
  } catch (e) {
    fail(`ORDER argument is not valid JSON: ${e.message}`);
  }
  if (!Array.isArray(order) || !order.length || !order.every(x => typeof x === 'string' && x)) {
    fail('ORDER argument must be a non-empty JSON array of source names');
  }
  return { order, check };
}

function main(argv = process.argv.slice(2), opts = {}) {
  const { order, check } = parseCliArgs(argv);
  const catalog = buildCatalog({ ...opts, order });
  if (check) {
    console.log('catalogue: OK', catalog.length, 'items');
    return catalog;
  }
  const outDir = opts.outDir || path.join(__dirname, 'public');
  const outFile = opts.outFile || path.join(outDir, 'catalogue.json');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(catalog));
  console.log('catalogue.json:', catalog.length, 'items');
  return catalog;
}

if (require.main === module) {
  try {
    main();
    process.exit(0);
  } catch (e) {
    console.error(e && e.message ? e.message : String(e));
    process.exit(1);
  }
}

module.exports = {
  DEFAULT_ORDER,
  GROUP_TYPES,
  buildCatalog,
  extractGameData,
  extractSkins,
  extractDeclarationLiteral,
  evalLiteralValue,
  parseLiteral: evalLiteralValue,
  checkGameData,
  validateGameData: checkGameData,
  validateCatalog,
  parseCliArgs,
  main,
};
