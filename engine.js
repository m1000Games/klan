// ===== Core engine: state, input, UI, field, save =====
const W = 320, H = 240;
const cv = document.getElementById('cv'), cx = cv.getContext('2d');
const $ = s => document.querySelector(s);
const M = {};               // map definitions (filled by world files)
let S = null;               // save state
let MAP = null;             // current map runtime
let mode = 'title', busy = 0, T = 0, snapshot = null;
const P = { x: 0, y: 0, fx: 0, fy: 0, prog: 1, dir: 'd', frame: 0, walkT: 0 };
let trail = [];
const OPT = { text: 28, music: .55, sfx: .7 };
try { Object.assign(OPT, JSON.parse(localStorage.getItem('klangsplitter_opt') || '{}')); } catch (e) { }
AU.vol.music = OPT.music; AU.vol.sfx = OPT.sfx;
const DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };

// ---------- helpers ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));
const wait = sleep;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sub = t => String(t).replace(/\{P\}/g, S ? S.pname : 'Lio');
function flag(k) { return S.flags[k]; }
function setf(k, v = true) { S.flags[k] = v; }
function has(it) { return (S.inv[it] || 0) > 0; }
function take(it, n = 1) { S.inv[it] = Math.max(0, (S.inv[it] || 0) - n); if (!S.inv[it]) delete S.inv[it]; }
function addItem(it, n = 1) { S.inv[it] = Math.min(99, (S.inv[it] || 0) + n); }
async function give(it, n = 1, silent) {
  if (it === 'gold') { S.gold += n; if (!silent) { AU.sfx('chest'); await say(null, `Du erhältst ${n} Gold.`); } return; }
  addItem(it, n); if (!silent) { AU.sfx('chest'); await say(null, `Du erhältst ${ITEMS[it].name}${n > 1 ? ' ×' + n : ''}!`); }
}
function obj(t) { S.obj = t; toast('Neues Ziel: ' + t, 2600); }
function music(n) { AU.play(n); }
function sfx(n) { AU.sfx(n); }
function inParty(id) { return S.party.some(m => m.id === id); }

// ---------- stats ----------
function need(lv) { return Math.round(14 * Math.pow(lv, 1.8)); }
function stat(m, k) {
  const b = HEROES[m.id][k]; let v = Math.floor(b[0] + b[1] * (m.lv - 1));
  if (k === 'atk') v += m.wpn * 6; if (k === 'mag') v += m.wpn * 3;
  if (k === 'def') v += m.arm * 4; if (k === 'hp') v += m.arm * 12;
  if (m.buff && m.buff[k]) v = Math.round(v * 1.35);
  return v;
}
function newMember(id, lv) { const m = { id, lv, xp: 0, wpn: 0, arm: 0 }; m.hp = stat(m, 'hp'); m.mp = stat(m, 'mp'); return m; }
function healAll() { for (const m of S.party) { m.hp = stat(m, 'hp'); m.mp = stat(m, 'mp'); } }
function join(id) {
  if (inParty(id)) return;
  const lv = Math.max(1, S.party[0].lv - (id === 'brix' ? 0 : 0)); const m = newMember(id, lv);
  m.wpn = Math.min(S.party[0].wpn, 2); m.arm = Math.min(S.party[0].arm, 2); m.hp = stat(m, 'hp'); m.mp = stat(m, 'mp');
  S.party.push(m); trail = trail.length ? trail : [];
}
function skillsOf(m) { return SKILLS[m.id].filter(s => s.lv <= m.lv); }

// ---------- input ----------
const held = new Set(); const uiStack = [];
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', Space: 'ok', KeyZ: 'ok', KeyE: 'ok', Escape: 'cancel', KeyX: 'cancel', Backspace: 'cancel', KeyQ: 'cancel', KeyM: 'menu', Tab: 'menu' };
addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') { if (e.key === 'Enter') press('ok'); return; }
  const k = KEYMAP[e.code]; if (!k) return; e.preventDefault();
  if (!e.repeat) press(k); else if (k === 'up' || k === 'down') press(k, true);
  held.add(k);
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) held.delete(k); });
addEventListener('blur', () => held.clear());
let firstGesture = false;
function press(k, rep) {
  if (!firstGesture) { firstGesture = true; AU.init(); }
  if (uiStack.length) { if (!rep || ['up', 'down'].includes(k)) uiStack[uiStack.length - 1](k); return; }
  if (rep) return;
  if (mode === 'field' && !busy) {
    if (k === 'ok') interact();
    else if (k === 'menu' || k === 'cancel') run(openMenu);
  }
}
function pushUI(h) { uiStack.push(h); return () => { const i = uiStack.lastIndexOf(h); if (i >= 0) uiStack.splice(i, 1); }; }

// ---------- UI: dialog / pick / toast ----------
const dlg = $('#dlg'), dname = $('#dname'), dtext = $('#dtext');
let dlgKeep = false;
function say(name, text, keep) {
  return new Promise(res => {
    const pages = sub(text).split('|'); let pi = 0, typing = false, timer = null, full = '';
    dlg.classList.remove('hidden');
    const show = () => {
      full = pages[pi].trim(); dname.textContent = name ? sub(name) : ''; dname.style.display = name ? '' : 'none';
      dlg.classList.toggle('narr', !name);
      let i = 0; typing = true; dtext.textContent = ''; clearInterval(timer);
      const spd = OPT.text;
      timer = setInterval(() => {
        i += spd > 60 ? 4 : 1; dtext.textContent = full.slice(0, i); if (i % 3 === 0) AU.sfx('blip');
        if (i >= full.length) { clearInterval(timer); typing = false; dlg.classList.add('done'); }
      }, 1000 / Math.max(spd, 10));
      dlg.classList.remove('done');
    };
    const adv = k => {
      if (k !== 'ok' && k !== 'cancel') return;
      if (typing) { clearInterval(timer); dtext.textContent = full; typing = false; dlg.classList.add('done'); return; }
      pi++; if (pi < pages.length) { show(); return; }
      pop(); dlg.onclick = null;
      if (!keep) dlg.classList.add('hidden');
      res();
    };
    const pop = pushUI(adv); dlg.onclick = () => adv('ok');
    show();
  });
}
function hideDlg() { dlg.classList.add('hidden'); }
function pick(items, o = {}) {
  return new Promise(res => {
    const box = document.createElement('div'); box.className = 'box list ' + (o.cls || 'pos-choice');
    if (o.title) { const h = document.createElement('div'); h.className = 'ltitle'; h.textContent = o.title; box.appendChild(h); }
    const rows = items.map((it, i) => {
      const r = document.createElement('div'); const lab = typeof it === 'string' ? it : it.label;
      r.className = 'row' + (it.disabled ? ' dis' : '');
      r.innerHTML = `<span>${esc(lab)}</span>${it.right != null ? `<span class="rt">${esc(it.right)}</span>` : ''}`;
      r.onclick = e => { e.stopPropagation(); sel = i; upd(); handle('ok'); };
      r.onmouseenter = () => { sel = i; upd(); };
      box.appendChild(r); return r;
    });
    $('#lists').appendChild(box);
    let sel = clamp(o.index || 0, 0, items.length - 1);
    const upd = () => { rows.forEach((r, i) => r.classList.toggle('sel', i === sel)); rows[sel] && rows[sel].scrollIntoView({ block: 'nearest' }); o.onMove && o.onMove(sel); };
    const done = v => { pop(); box.remove(); res(v); };
    const handle = k => {
      if (k === 'up') { sel = (sel - 1 + items.length) % items.length; AU.sfx('move'); upd(); }
      else if (k === 'down') { sel = (sel + 1) % items.length; AU.sfx('move'); upd(); }
      else if (k === 'ok') { if (items[sel] && items[sel].disabled) { AU.sfx('back'); return; } AU.sfx('ok'); if (o.keep) { o.keep(sel); return; } done(sel); }
      else if ((k === 'cancel' || k === 'menu') && o.cancel !== false) { AU.sfx('back'); done(-1); }
    };
    const pop = pushUI(handle); upd();
    if (o.cancel !== false) box.oncontextmenu = e => { e.preventDefault(); handle('cancel'); };
  });
}
async function ask(options, cancel = false) { const i = await pick(options, { cancel }); hideDlg(); return i; }
function panel(html, cls = 'pos-full') { const b = document.createElement('div'); b.className = 'box panel ' + cls; b.innerHTML = html; $('#lists').appendChild(b); return b; }
function waitKey() { return new Promise(res => { const pop = pushUI(k => { if (k === 'ok' || k === 'cancel' || k === 'menu') { pop(); AU.sfx('back'); res(); } }); }); }
let toastT = null;
function toast(t, ms = 1800) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }
function banner(t) { const e = $('#banner'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function fade(v, ms = 350) { const f = $('#fade'); f.style.transitionDuration = ms + 'ms'; f.style.opacity = v; return sleep(ms + 20); }
let shakeT = 0, flashC = null, flashT = 0;
function shake(t = .4) { shakeT = t; }
function flash(c = '#fff', t = .3) { flashC = c; flashT = t; }

// ---------- maps ----------
function parseMap(id) {
  const d = M[id]; if (d._p) return d._p;
  const rows = d.build ? d.build() : d.grid, h = rows.length, w = Math.max(...rows.map(r => r.length));
  const g = (THEMES[d.theme] || THEMES.village).ground, under = d.under || g;
  const tiles = [], links = {}, ents = [];
  for (let y = 0; y < h; y++) {
    tiles.push([]);
    for (let x = 0; x < w; x++) {
      let c = rows[y][x] || ' ';
      if (/[0-9]/.test(c) && d.links && d.links[c]) { links[x + ',' + y] = Object.assign({ key: c }, d.links[c]); c = d.links[c].look || under; }
      else if (/[A-Z]/.test(c) && d.ents && d.ents[c]) { ents.push({ key: c, x, y }); c = d.ents[c].under || under; }
      else if (c === '@') { c = under; }
      tiles[y].push(c);
    }
  }
  return d._p = { w, h, tiles, links, ents };
}
function loadMap(id, arrive) {
  const d = M[id]; if (!d) { console.error('no map', id); return; }
  const p = parseMap(id);
  MAP = { id, d, w: p.w, h: p.h, tiles: p.tiles, links: p.links, ents: [] };
  for (const e of p.ents) {
    const def = d.ents[e.key];
    MAP.ents.push({ key: e.key, def, x: e.x, y: e.y, hx: e.x, hy: e.y, fx: e.x, fy: e.y, prog: 1, dir: def.dir || 'd', frame: 0, wt: 1 + Math.random() * 3, on: false });
  }
  S.map = id;
  if (arrive && arrive.id) {
    const k = Object.keys(p.links).find(k => p.links[k].key === arrive.id);
    if (k) {
      let [x, y] = k.split(',').map(Number); const L = p.links[k];
      const order = [L.step, 'd', 'u', 'r', 'l'].filter(Boolean);
      for (const dr of order) { const [dx, dy] = DIRS[dr]; if (walkable(x + dx, y + dy) && !MAP.links[(x + dx) + ',' + (y + dy)]) { x += dx; y += dy; P.dir = dr; break; } }
      S.x = x; S.y = y;
    }
  } else if (arrive) { S.x = arrive.x; S.y = arrive.y; if (arrive.dir) P.dir = arrive.dir; }
  P.x = P.fx = S.x; P.y = P.fy = S.y; P.prog = 1;
  trail = Array.from({ length: 4 }, () => ({ x: S.x, y: S.y, dir: P.dir }));
  if (d.music) music(d.music);
  S.encSteps = S.encSteps || 15;
  updateSat();
}
function updateSat() { const s = S && S.flags.bunt ? 1 : S && S.flags.ch5 && MAP && MAP.id === 'moosbach' ? .05 : S ? .12 + S.shards * .17 : 1; cv.style.filter = mode === 'title' ? '' : `saturate(${Math.min(1, s)})`; AU.layers = S ? (S.flags.bunt ? 5 : 1 + S.shards) : 5; }
function tileAt(x, y) { return (MAP.tiles[y] || [])[x]; }
function entAt(x, y, all) { return MAP.ents.find(e => e.x === x && e.y === y && visible(e) && (all || e.def.t !== 'trig')); }
function visible(e) { return !e.def.cond || e.def.cond(); }
function walkable(x, y, ignoreEnts) {
  if (x < 0 || y < 0 || x >= MAP.w || y >= MAP.h) return false;
  if (MAP.links[x + ',' + y]) return true;
  const t = tileAt(x, y); if (SOLID.has(t)) return false;
  if (!ignoreEnts) { const e = entAt(x, y); if (e && !e.def.pass) return false; }
  return true;
}
async function warp(to, arrive, noFade) {
  busy++;
  if (!noFade) await fade(1, 250);
  loadMap(to, arrive);
  snapshot = JSON.stringify(S);
  await sleep(60);
  if (!noFade) fade(0, 250);
  busy--;
  if (M[to].name && !M[to].noBanner) banner(M[to].name);
  if (M[to].onEnter) await run(M[to].onEnter);
}
async function run(fn) { busy++; try { await fn(); } catch (e) { console.error(e); } finally { busy--; } }

// ---------- field update ----------
const STEP_T = .16;
function tryMove(dir) {
  P.dir = dir; const [dx, dy] = DIRS[dir], nx = S.x + dx, ny = S.y + dy;
  const L = MAP.links[nx + ',' + ny];
  if (L && L.lock) { const m = L.lock(); if (m) { run(() => say(null, m)); return false; } }
  const e = entAt(nx, ny);
  if (e && e.def.t === 'block') {
    const bx = nx + dx, by = ny + dy;
    if (walkable(bx, by) && !MAP.links[bx + ',' + by] && !(bx === S.x && by === S.y)) {
      e.fx = e.x; e.fy = e.y; e.x = bx; e.y = by; e.prog = 0; AU.sfx('push');
      setTimeout(() => checkPlates(), 200);
    }
    return false;
  }
  if (!walkable(nx, ny)) return false;
  trail.unshift({ x: S.x, y: S.y, dir }); trail.length = 4;
  P.fx = S.x; P.fy = S.y; S.x = nx; S.y = ny; P.prog = 0; return true;
}
function checkPlates() {
  if (!MAP.d.onPlates) return;
  const plates = []; MAP.tiles.forEach((r, y) => r.forEach((c, x) => { if (c === 'p') plates.push([x, y]); }));
  const all = plates.length && plates.every(([x, y]) => MAP.ents.some(e => e.def.t === 'block' && e.x === x && e.y === y));
  if (all) run(MAP.d.onPlates);
}
async function onStep() {
  const k = S.x + ',' + S.y;
  if (MAP.links[k]) { const L = MAP.links[k]; AU.sfx('door'); await warp(L.to, { id: L.id || L.key }); return; }
  const tr = MAP.ents.find(e => e.def.t === 'trig' && e.x === S.x && e.y === S.y && visible(e));
  if (tr) { await run(() => tr.def.run(tr)); return; }
  const t = tileAt(S.x, S.y);
  if ('^v<>'.includes(t) && t) {
    const d = { '^': 'u', 'v': 'd', '<': 'l', '>': 'r' }[t];
    AU.sfx('wind'); const sd = P.dir; if (tryMove(d)) { P.dir = sd; P.forced = true; return; }
  }
  P.forced = false;
  const en = MAP.d.enc;
  if (en && !S.flags.noenc && (en.all || t === ',')) {
    S.encSteps -= 1;
    if (S.encSteps <= 0) { S.encSteps = 10 + Math.floor(Math.random() * (en.gap || 18)); const gs = ENC[en.area]; await run(() => battle(gs[Math.floor(Math.random() * gs.length)])); }
  }
}
function interact() {
  const [dx, dy] = DIRS[P.dir]; let tx = S.x + dx, ty = S.y + dy;
  let e = entAt(tx, ty);
  if (!e && tileAt(tx, ty) === 'q') e = entAt(tx + dx, ty + dy);
  if (!e) { const t = tileAt(tx, ty); if (MAP.d.look && MAP.d.look[t]) run(() => say(null, MAP.d.look[t])); return; }
  const d = e.def;
  if (d.t === 'npc' || d.t === 'mon') { if (!d.noFace) e.dir = { u: 'd', d: 'u', l: 'r', r: 'l' }[P.dir]; }
  run(async () => {
    if (d.t === 'chest') {
      if (flag('c_' + d.id)) { await say(null, 'Die Truhe ist leer.'); return; }
      setf('c_' + d.id); await give(d.item, d.n || 1); if (d.after) await d.after(); return;
    }
    if (d.t === 'save') { await saveCrystal(); return; }
    if (d.t === 'sign') { await say(null, d.text); return; }
    if (d.talk) { if (typeof d.talk === 'string') await say(d.name, d.talk); else await d.talk(e); }
    else if (d.use) await d.use(e);
  });
}
function update(dt) {
  T += dt;
  if (S && (mode === 'field' || mode === 'battle')) S.time += dt;
  if (shakeT > 0) shakeT -= dt; if (flashT > 0) flashT -= dt;
  if (mode !== 'field' || !MAP) return;
  // player
  if (P.prog < 1) {
    P.prog = Math.min(1, P.prog + dt / (P.forced ? STEP_T * .6 : STEP_T)); P.walkT += dt;
    if (P.prog >= 1) { P.x = S.x; P.y = S.y; run(onStep); }
  }
  if (P.prog >= 1 && !busy && !uiStack.length) {
    const d = held.has('up') ? 'u' : held.has('down') ? 'd' : held.has('left') ? 'l' : held.has('right') ? 'r' : null;
    if (d) { if (!tryMove(d)) P.walkT = 0; } else P.walkT = 0;
  }
  P.frame = P.prog < 1 ? Math.floor(P.walkT * 8) % 4 : 0;
  // ents
  for (const e of MAP.ents) {
    if (e.prog < 1) { e.prog = Math.min(1, e.prog + dt / (e.spd || STEP_T * 1.6)); e.frame = Math.floor(e.prog * 4) % 4; if (e.prog >= 1) e.frame = 0; continue; }
    if (e.def.wander && !busy && visible(e)) {
      e.wt -= dt;
      if (e.wt <= 0) {
        e.wt = 1.5 + Math.random() * 3; const ds = 'udlr'[Math.floor(Math.random() * 4)], [dx, dy] = DIRS[ds];
        const nx = e.x + dx, ny = e.y + dy; e.dir = ds;
        if (Math.abs(nx - e.hx) <= 2 && Math.abs(ny - e.hy) <= 2 && walkable(nx, ny) && !MAP.links[nx + ',' + ny] && !(nx === S.x && ny === S.y) && !(nx === P.fx && ny === P.fy)) { e.fx = e.x; e.fy = e.y; e.x = nx; e.y = ny; e.prog = 0; }
      }
    }
  }
}
function moveEnt(e, path, spd) {
  return new Promise(async res => {
    for (const ch of path) {
      if (ch === '.') { await sleep(200); continue; }
      const [dx, dy] = DIRS[ch]; e.dir = ch; e.fx = e.x; e.fy = e.y; e.x += dx; e.y += dy; e.prog = 0; e.spd = spd || STEP_T * 1.6;
      while (e.prog < 1) await sleep(16);
    }
    res();
  });
}
function ent(key) { return MAP.ents.find(e => e.key === key); }
async function walkTo(key, path, spd) { await moveEnt(ent(key), path, spd); }
async function walkP(path) {
  for (const ch of path) {
    const [dx, dy] = DIRS[ch]; P.dir = ch; trail.unshift({ x: S.x, y: S.y, dir: ch }); trail.length = 4;
    P.fx = S.x; P.fy = S.y; S.x += dx; S.y += dy; P.prog = 0;
    while (P.prog < 1) await sleep(16);
  }
}
function faceP(d) { P.dir = d; }
function hideEnt(key) { const e = ent(key); if (e) { e.x = -99; e.y = -99; } }

// ---------- draw ----------
function camera() {
  const px = (P.fx + (S.x - P.fx) * P.prog) * TS, py = (P.fy + (S.y - P.fy) * P.prog) * TS;
  const mw = MAP.w * TS, mh = MAP.h * TS;
  let cxp = mw <= W ? (mw - W) / 2 : clamp(px + 8 - W / 2, 0, mw - W);
  let cyp = mh <= H ? (mh - H) / 2 : clamp(py + 8 - H / 2, 0, mh - H);
  return [Math.round(cxp), Math.round(cyp), px, py];
}
function drawField() {
  const [cx0, cy0, px, py] = camera(); let ox = cx0, oy = cy0;
  if (shakeT > 0) { ox += Math.round((Math.random() - .5) * 6); oy += Math.round((Math.random() - .5) * 6); }
  cx.fillStyle = '#0a0814'; cx.fillRect(0, 0, W, H);
  const th = MAP.d.theme || 'village';
  const x0 = Math.floor(ox / TS), y0 = Math.floor(oy / TS);
  for (let y = y0; y <= y0 + H / TS + 1; y++) for (let x = x0; x <= x0 + W / TS + 1; x++) {
    if (x < 0 || y < 0 || x >= MAP.w || y >= MAP.h) continue;
    cx.drawImage(tileImg(MAP.tiles[y][x], th, x, y, T), x * TS - ox, y * TS - oy);
  }
  // sprites list
  const list = [];
  for (const e of MAP.ents) {
    if (!visible(e) || e.def.t === 'trig' || e.def.hidden) continue;
    const ex = (e.fx + (e.x - e.fx) * e.prog) * TS, ey = (e.fy + (e.y - e.fy) * e.prog) * TS;
    list.push({ y: ey, f: () => drawEnt(e, ex - ox, ey - oy) });
  }
  // followers
  for (let i = S.party.length - 1; i >= 1; i--) {
    const a = trail[i], b = trail[i - 1]; if (!a || !b) continue;
    const fx = (a.x + (b.x - a.x) * P.prog) * TS, fy = (a.y + (b.y - a.y) * P.prog) * TS;
    if (Math.abs(fx - px) < 1 && Math.abs(fy - py) < 1) continue;
    const m = S.party[i], dir = b.dir || 'd';
    list.push({ y: fy - .1, f: () => { shadow(fx - ox, fy - oy); cx.drawImage(personSprite(HEROES[m.id].look, dir, P.prog < 1 ? P.frame : 0), fx - ox, fy - oy - 4); } });
  }
  list.push({ y: py, f: () => { shadow(px - ox, py - oy); cx.drawImage(personSprite(HEROES.lio.look, P.dir, P.frame), Math.round(px - ox), Math.round(py - oy) - 4); } });
  list.sort((a, b) => a.y - b.y).forEach(s => s.f());
  if (MAP.d.overlay) MAP.d.overlay(cx, ox, oy);
  if (flashT > 0) { cx.globalAlpha = Math.min(1, flashT * 3); cx.fillStyle = flashC; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
}
function shadow(x, y) { cx.fillStyle = 'rgba(0,0,0,.25)'; cx.fillRect(x + 3, y + 13, 10, 3); }
const objCache = {};
function drawEnt(e, x, y) {
  const d = e.def; x = Math.round(x); y = Math.round(y);
  let img;
  if (d.t === 'npc') { shadow(x, y); img = personSprite(d.look, e.dir, e.frame); cx.drawImage(img, x, y - 4); return; }
  if (d.t === 'mon') {
    const m = monSprite(d.spr, d.pal); const bob = Math.round(Math.sin(T * 3 + e.x) * 1);
    if (d.big) { cx.drawImage(m, x - 10, y - 22 + bob, 36, 36); } else cx.drawImage(m, x - 1, y - 3 + bob); return;
  }
  let k = d.t;
  if (d.t === 'chest') k = flag('c_' + d.id) ? 'chestopen' : 'chest';
  if (d.t === 'lever') k = (d.state ? d.state() : false) ? 'lever1' : 'lever0';
  if (d.t === 'stone') k = 'stone' + d.note + (e.lit > T ? 'x' : '');
  if (d.t === 'item') k = d.spr;
  if (d.t === 'save') { const ph = Math.floor(T * 8) % 16; k = 'save' + ph; img = objCache[k] || (objCache[k] = objSprite('save', ph / 8 * Math.PI / 3 * 2)); }
  img = img || objCache[k] || (objCache[k] = objSprite(k.replace('x', ''), k.endsWith('x')));
  cx.drawImage(img, x, y);
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  try {
    update(dt);
    if (mode === 'field' && MAP) drawField();
    else if (mode === 'battle') drawBattle(dt);
    else if (mode === 'title' || mode === 'credits') drawTitleBg(dt);
  } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}

// ---------- title background ----------
const stars = Array.from({ length: 70 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H * .7, s: Math.random() }));
const notes = Array.from({ length: 14 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 8 + Math.random() * 14, c: ['#f4e04a', '#f06a8a', '#6aa0f0', '#60d080', '#c07af0'][Math.floor(Math.random() * 5)] }));
function drawTitleBg(dt) {
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120c2a'); g.addColorStop(.6, '#3a2456'); g.addColorStop(1, '#b0506a');
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  for (const s of stars) { cx.fillStyle = `rgba(255,255,255,${.4 + .6 * Math.abs(Math.sin(T * (1 + s.s * 2) + s.x))})`; cx.fillRect(s.x | 0, s.y | 0, 1, 1); }
  // hills + bell tower silhouette
  cx.fillStyle = '#2a1838'; for (let x = 0; x < W; x += 2) { const h = 40 + Math.sin(x / 30) * 10 + Math.sin(x / 11) * 4; cx.fillRect(x, H - h, 2, h); }
  cx.fillStyle = '#180e24'; cx.fillRect(140, 120, 40, 90); cx.fillRect(134, 112, 52, 10); cx.beginPath(); cx.moveTo(130, 112); cx.lineTo(160, 80); cx.lineTo(190, 112); cx.fill();
  cx.fillStyle = '#f0c040'; cx.fillRect(152, 128, 16, 14); cx.fillRect(149, 140, 22, 4); cx.fillStyle = '#180e24'; cx.fillRect(158, 130, 1, 10);
  cx.fillStyle = '#120a1c'; for (let x = 0; x < W; x += 2) { const h = 22 + Math.sin(x / 17 + 1) * 6; cx.fillRect(x, H - h, 2, h); }
  for (const n of notes) {
    n.y -= n.v * dt; n.x += Math.sin(T + n.v) * .2; if (n.y < -10) { n.y = H + 10; n.x = Math.random() * W; }
    cx.fillStyle = n.c; cx.fillRect(n.x | 0, n.y | 0, 3, 3); cx.fillRect((n.x | 0) + 2, (n.y | 0) - 6, 1, 6); cx.fillRect((n.x | 0) + 2, (n.y | 0) - 6, 3, 1);
  }
}

// ---------- menus ----------
function hpbar(v, m, cls = '') { return `<div class="bar ${cls}"><i style="width:${clamp(v / m * 100, 0, 100)}%"></i></div>`; }
function memberCard(m) {
  const h = HEROES[m.id];
  return `<div class="card"><div class="cn">${esc(m.id === 'lio' ? S.pname : h.name)} <small>Lv ${m.lv}</small></div>
  <div class="cr">KP ${m.hp}/${stat(m, 'hp')}</div>${hpbar(m.hp, stat(m, 'hp'))}
  <div class="cr">MP ${m.mp}/${stat(m, 'mp')}</div>${hpbar(m.mp, stat(m, 'mp'), 'mp')}
  <div class="cs">ANG ${stat(m, 'atk')} · VER ${stat(m, 'def')} · MAG ${stat(m, 'mag')} · TEM ${stat(m, 'spd')}</div>
  <div class="cs">EP bis Lv ${m.lv + 1}: ${Math.max(0, need(m.lv) - m.xp)}</div>
  <div class="cs">${GEAR.wpn[m.wpn]} · ${GEAR.arm[m.arm]}</div></div>`;
}
function fmtTime(s) { s = Math.floor(s); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`; }
async function openMenu() {
  AU.sfx('ok');
  let idx = 0;
  while (true) {
    const info = panel(`<div class="mi"><b>${esc(MAP.d.name || '')}</b><span>Gold: ${S.gold}</span><span>Spielzeit: ${fmtTime(S.time)}</span><span>Klangsplitter: ${S.shards}/5</span></div><div class="mo">Ziel: ${esc(S.obj || '')}</div>`, 'pos-minfo');
    const i = await pick(['Team', 'Gegenstände', 'Fähigkeiten', 'Aufgaben', 'Speichern', 'Optionen', 'Zum Titel'], { cls: 'pos-menu', index: idx });
    info.remove();
    if (i < 0) break; idx = i;
    if (i === 0) { const p = panel(`<div class="cards">${S.party.map(memberCard).join('')}</div><div class="hint">Ausrüstung verbessert die Schmiede.</div>`); await waitKey(); p.remove(); }
    if (i === 1) await itemMenu();
    if (i === 2) await skillMenu();
    if (i === 3) await questMenu();
    if (i === 4) await saveMenu();
    if (i === 5) await optionsMenu();
    if (i === 6) { const c = await pick(['Abbrechen', 'Zum Titel (ungespeichert geht verloren)'], { cls: 'pos-choice' }); if (c === 1) { toTitle(); return; } }
  }
}
function targetList(t) {
  if (t === 'dead') return S.party.filter(m => m.hp <= 0);
  return S.party.filter(m => m.hp > 0);
}
async function pickMember(list, title) {
  if (!list.length) { toast('Kein gültiges Ziel.'); return null; }
  const i = await pick(list.map(m => ({ label: (m.id === 'lio' ? S.pname : HEROES[m.id].name), right: `KP ${m.hp}/${stat(m, 'hp')} MP ${m.mp}` })), { cls: 'pos-sub', title });
  return i < 0 ? null : list[i];
}
function applyItem(id, m) {
  const it = ITEMS[id];
  if (it.use === 'heal') { const a = Math.min(it.val, stat(m, 'hp') - m.hp); m.hp += a; return a; }
  if (it.use === 'mp') { const a = Math.min(it.val, stat(m, 'mp') - m.mp); m.mp += a; return a; }
  if (it.use === 'revive') { m.hp = Math.max(1, Math.round(stat(m, 'hp') * it.val)); return m.hp; }
  return 0;
}
async function itemMenu() {
  let idx = 0;
  while (true) {
    const ids = Object.keys(S.inv).filter(k => S.inv[k] > 0).sort((a, b) => (ITEMS[a].key || 0) - (ITEMS[b].key || 0));
    if (!ids.length) { toast('Keine Gegenstände.'); return; }
    const d = panel('', 'pos-desc');
    const i = await pick(ids.map(k => ({ label: ITEMS[k].name, right: ITEMS[k].key ? '★' : '×' + S.inv[k] })), { cls: 'pos-sub tall', title: 'Gegenstände', index: idx, onMove: j => d.textContent = ITEMS[ids[j]].desc });
    d.remove(); if (i < 0) return; idx = i;
    const id = ids[i], it = ITEMS[id];
    if (it.key || it.use === 'bomb') { toast(it.key ? 'Ein wichtiger Gegenstand.' : 'Nur im Kampf.'); continue; }
    if (it.use === 'elixir') { for (const m of S.party) { m.hp = stat(m, 'hp'); m.mp = stat(m, 'mp'); } take(id); AU.sfx('heal'); toast('Alle vollständig geheilt!'); continue; }
    const m = await pickMember(it.t === 'dead' ? targetList('dead') : S.party.filter(x => x.hp > 0), it.name);
    if (!m) continue; const a = applyItem(id, m); take(id); AU.sfx('heal'); toast(`${it.name}: +${a}`);
  }
}
async function skillMenu() {
  const m = S.party.length > 1 ? await pickMember(S.party, 'Wessen Fähigkeiten?') : S.party[0]; if (!m) return;
  while (true) {
    const sk = skillsOf(m), d = panel('', 'pos-desc');
    const i = await pick(sk.map(s => ({ label: s.name, right: s.mp + ' MP', disabled: !(s.heal || s.revive) || m.mp < s.mp || m.hp <= 0 })), { cls: 'pos-sub tall', title: (m.id === 'lio' ? S.pname : HEROES[m.id].name) + ' · MP ' + m.mp, onMove: j => d.textContent = sk[j].desc });
    d.remove(); if (i < 0) return;
    const s = sk[i];
    if (s.t === 'party') { for (const x of S.party) if (x.hp > 0) x.hp = Math.min(stat(x, 'hp'), x.hp + Math.round(stat(m, 'mag') * s.heal * 2.2)); }
    else { const tg = await pickMember(s.revive ? targetList('dead') : targetList(), s.name); if (!tg) continue; if (s.revive) tg.hp = Math.round(stat(tg, 'hp') * s.revive); else tg.hp = Math.min(stat(tg, 'hp'), tg.hp + Math.round(stat(m, 'mag') * s.heal * 2.6)); }
    m.mp -= s.mp; AU.sfx('heal');
  }
}
async function questMenu() {
  const qs = QUESTS.filter(q => q.show()).map(q => `<li class="${q.done() ? 'dn' : ''}"><b>${esc(q.name)}</b> – ${esc(q.done() ? 'Erledigt!' : q.desc())}</li>`).join('') || '<li>Noch keine Nebenaufgaben.</li>';
  const notes = Object.keys(S.flags).filter(k => k.startsWith('nb_')).length;
  const p = panel(`<div class="ltitle">Hauptziel</div><p>${esc(S.obj || '')}</p><div class="ltitle">Nebenaufgaben</div><ul class="ql">${qs}</ul><div class="hint">Notenblätter gefunden: ${notes}/8</div>`);
  await waitKey(); p.remove();
}
function slotKey(i) { return 'klangsplitter_slot_' + i; }
function readSlot(i) { try { return JSON.parse(localStorage.getItem(slotKey(i))); } catch (e) { return null; } }
function slotLabel(i) {
  const s = readSlot(i);
  if (!s) return { label: `Platz ${i}: – leer –` };
  return { label: `Platz ${i}: ${s.pname} Lv${s.party[0].lv} · ${(M[s.map] && M[s.map].name) || ''}`, right: fmtTime(s.time) };
}
async function saveMenu() {
  const i = await pick([1, 2, 3].map(slotLabel), { cls: 'pos-sub wide', title: 'Speichern auf…' });
  if (i < 0) return false;
  try { S.saved = Date.now(); localStorage.setItem(slotKey(i + 1), JSON.stringify(S)); localStorage.setItem('klangsplitter_last', String(i + 1)); AU.sfx('save'); toast('Gespeichert auf Platz ' + (i + 1) + '!'); return true; }
  catch (e) { toast('Speichern nicht möglich (Browser-Speicher blockiert).', 3000); return false; }
}
async function loadMenu() {
  const i = await pick([1, 2, 3].map(slotLabel), { cls: 'pos-sub wide', title: 'Spielstand laden' });
  if (i < 0) return false; const s = readSlot(i + 1); if (!s) { toast('Dieser Platz ist leer.'); return false; }
  await startFromSave(s); return true;
}
async function optionsMenu() {
  let idx = 0;
  while (true) {
    const lv = v => '■'.repeat(Math.round(v * 10)) + '□'.repeat(10 - Math.round(v * 10));
    const i = await pick([{ label: 'Musik', right: lv(OPT.music) }, { label: 'Effekte', right: lv(OPT.sfx) }, { label: 'Textgeschwindigkeit', right: OPT.text > 60 ? 'Sofort' : OPT.text > 30 ? 'Schnell' : 'Normal' }, 'Fertig'], { cls: 'pos-sub wide', title: 'Optionen (OK = ändern)', index: idx });
    if (i < 0 || i === 3) break; idx = i;
    if (i === 0) { OPT.music = (Math.round(OPT.music * 10) + 1) % 11 / 10; AU.setVol('music', OPT.music); }
    if (i === 1) { OPT.sfx = (Math.round(OPT.sfx * 10) + 1) % 11 / 10; AU.setVol('sfx', OPT.sfx); AU.sfx('ok'); }
    if (i === 2) OPT.text = OPT.text > 60 ? 28 : OPT.text > 30 ? 200 : 50;
    try { localStorage.setItem('klangsplitter_opt', JSON.stringify(OPT)); } catch (e) { }
  }
}
async function saveCrystal() {
  AU.sfx('heal'); healAll(); flash('#fff4c0', .3);
  await say(null, 'Der Klangkristall summt warm. Dein Team ist vollständig geheilt.', true);
  const c = await ask(['Spiel speichern', 'Weiter']);
  if (c === 0) await saveMenu();
}
async function shop(list, who = 'Händler') {
  let idx = 0;
  while (true) {
    const d = panel(`Gold: ${S.gold}`, 'pos-desc');
    const i = await pick(list.map(k => ({ label: ITEMS[k].name, right: ITEMS[k].price + 'G' + (S.inv[k] ? ` (${S.inv[k]})` : '') })), { cls: 'pos-sub tall', title: who + ' – Kaufen', index: idx, onMove: j => d.textContent = `Gold: ${S.gold} · ${ITEMS[list[j]].desc}` });
    d.remove(); if (i < 0) return; idx = i;
    const it = ITEMS[list[i]];
    if (S.gold < it.price) { AU.sfx('back'); toast('Nicht genug Gold.'); continue; }
    S.gold -= it.price; addItem(list[i]); AU.sfx('chest'); toast(`${it.name} gekauft!`);
  }
}
async function smith(maxT) {
  while (true) {
    const opts = []; const acts = [];
    for (const m of S.party) for (const k of ['wpn', 'arm']) {
      const t = m[k] + 1; const nm = (m.id === 'lio' ? S.pname : HEROES[m.id].name);
      if (t > 5) continue;
      opts.push({ label: `${nm}: ${GEAR[k][t]}`, right: t > maxT ? 'hier nicht' : GEARCOST[t] + 'G', disabled: t > maxT }); acts.push([m, k, t]);
    }
    if (!opts.length) { toast('Alles bestens ausgerüstet!'); return; }
    const d = panel(`Gold: ${S.gold}`, 'pos-desc');
    const i = await pick(opts, { cls: 'pos-sub tall wide', title: 'Schmiede – Verbessern', onMove: () => { } });
    d.remove(); if (i < 0) return;
    const [m, k, t] = acts[i];
    if (S.gold < GEARCOST[t]) { AU.sfx('back'); toast('Nicht genug Gold.'); continue; }
    S.gold -= GEARCOST[t]; m[k] = t; if (k === 'arm') m.hp = Math.min(stat(m, 'hp'), m.hp + 12); AU.sfx('lvl'); toast(`${GEAR[k][t]} geschmiedet!`);
  }
}
async function inn(cost, who) {
  await say(who, `Eine Nacht kostet ${cost} Gold. Möchtet ihr euch ausruhen?`, true);
  const c = await ask(['Ja, gern', 'Nein danke']);
  if (c !== 0) return;
  if (S.gold < cost) { await say(who, 'Oh je, da fehlt wohl etwas Gold.'); return; }
  S.gold -= cost; await fade(1, 500); healAll(); AU.sfx('save'); await sleep(800); await fade(0, 500);
  await say(who, 'Guten Morgen! Ihr seht erholt aus.');
}

// ---------- shards ----------
async function getShard(n, name) {
  music(null); AU.sfx('shard'); flash('#ffffff', 1.2); shake(.5);
  S.shards = n; setf('shard' + n);
  await sleep(1300); updateSat();
  await say(null, `Du hast den ${name} gefunden! (${n}/5)|Farbe strömt zurück in die Welt – und eine neue Stimme kehrt in die Musik zurück.`);
  if (MAP.d.music) music(MAP.d.music);
}

// ---------- game flow ----------
async function startFromSave(s) {
  S = s; S.flags = S.flags || {};
  for (const m of S.party) { delete m.buff; }
  hideTitle(); mode = 'field'; busy = 0; uiStack.length = 0; $('#lists').innerHTML = ''; hideDlg(); $('#battle').classList.add('hidden'); await fade(1, 200);
  loadMap(S.map, { x: S.x, y: S.y }); snapshot = JSON.stringify(S);
  fade(0, 400); banner(M[S.map].name || '');
}
async function newGame() {
  const nm = await nameEntry(); if (nm == null) return;
  S = { pname: nm, map: 'lio_haus', x: 4, y: 3, party: [newMember('lio', 1)], inv: { trank: 3 }, gold: 60, flags: {}, shards: 0, time: 0, obj: 'Finde Opa Tamo.', encSteps: 14 };
  hideTitle(); mode = 'field'; await fade(1, 10);
  loadMap('lio_haus', { x: 2, y: 3, dir: 'd' }); snapshot = JSON.stringify(S);
  await run(INTRO);
}
function nameEntry() {
  return new Promise(res => {
    const p = panel(`<div class="ltitle">Wie heißt du?</div><input id="nm" maxlength="10" value="Lio" autocomplete="off"><div class="hint">Enter = Start · Esc = Zurück</div><div class="btns"><button id="nmok">Los geht's</button></div>`, 'pos-name');
    const inp = p.querySelector('#nm'); inp.focus(); inp.select();
    const fin = v => { pop(); p.remove(); res(v); };
    const go = () => fin((inp.value.trim() || 'Lio').slice(0, 10));
    const pop = pushUI(k => { if (k === 'ok') go(); if (k === 'cancel') fin(null); });
    p.querySelector('#nmok').onclick = go;
    inp.addEventListener('keydown', e => { if (e.key === 'Escape') fin(null); });
  });
}
async function gameOver() {
  music('sad'); mode = 'over';
  cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  const p = panel(`<div class="big">Die Stille hat gesiegt…</div><p>Aber ein Echo verklingt nie ganz.</p>`, 'pos-over');
  const i = await pick(['Nochmal versuchen', 'Spielstand laden', 'Zum Titel'], { cls: 'pos-overmenu', cancel: false });
  p.remove();
  if (i === 0 && snapshot) { await startFromSave(JSON.parse(snapshot)); healAll(); return; }
  if (i === 1) { if (await loadMenu()) return; }
  toTitle();
}
function hideTitle() { $('#title').classList.add('hidden'); }
function toTitle() {
  uiStack.length = 0; $('#lists').innerHTML = ''; hideDlg(); busy = 0;
  mode = 'title'; S = null; updateSat(); music('title'); $('#title').classList.remove('hidden'); fade(0, 300); titleMenu();
}
let titleBusy = false;
async function titleMenu() {
  if (titleBusy) return; titleBusy = true;
  while (mode === 'title') {
    const any = [1, 2, 3].some(i => readSlot(i));
    const opts = [{ label: 'Fortsetzen', disabled: !any }, 'Neues Spiel', 'Laden', 'Optionen', 'Credits'];
    const i = await pick(opts, { cls: 'pos-title', cancel: false, index: any ? 0 : 1 });
    if (i === 0) { let l = +(localStorage.getItem('klangsplitter_last') || 0); const s = readSlot(l) || readSlot(1) || readSlot(2) || readSlot(3); if (s) { await startFromSave(s); break; } }
    if (i === 1) { await newGame(); if (mode !== 'title') break; }
    if (i === 2) { if (await loadMenu()) break; }
    if (i === 3) await optionsMenu();
    if (i === 4) await credits(false);
  }
  titleBusy = false;
}
async function credits(ending) {
  const prev = mode; mode = 'credits'; music('credits');
  const roll = document.createElement('div'); roll.id = 'roll';
  roll.innerHTML = `<div class="rin">
  ${ending ? '<div class="big">Ende</div><p>Die Glocke von Moosbach klingt wieder.</p>' : ''}
  <div class="logo sm">KLANGSPLITTER</div>
  <p class="cr-h">Ein Spiel von</p><div class="studio">M1000 Games</div>
  <p class="cr-h">Story, Welt & Figuren</p><p>M1000 Games</p>
  <p class="cr-h">Pixelgrafik</p><p>M1000 Games</p>
  <p class="cr-h">Musik & Klang</p><p>M1000 Games</p>
  <p class="cr-h">Programmierung</p><p>M1000 Games</p>
  <p class="cr-h">Mit</p><p>${esc(S ? S.pname : 'Lio')} · Mara · Brix<br>Opa Tamo · Vael · Nell</p>
  <p class="cr-h">Für einen guten Kollegen</p><p>Danke fürs Spielen!</p>
  ${ending && S ? `<p class="cr-h">Deine Reise</p><p>Spielzeit ${fmtTime(S.time)} · Notenblätter ${Object.keys(S.flags).filter(k => k.startsWith('nb_')).length}/8</p>` : ''}
  <div class="studio" style="margin-top:2em">M1000 Games</div><p>© 2026</p></div>`;
  $('#ui').appendChild(roll);
  await new Promise(res => { const pop = pushUI(k => { if (k === 'ok' || k === 'cancel') { pop(); res(); } }); roll.onclick = () => { pop(); res(); }; setTimeout(() => { if (roll.isConnected) { pop(); res(); } }, ending ? 60000 : 45000); });
  roll.remove();
  if (ending) { toTitle(); } else { mode = prev; music('title'); }
}
