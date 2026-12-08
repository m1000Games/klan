// ===== Turn-based battles =====
let B = null;
const BG = {
  village: ['#5a8ad0', '#a8d0f0', '#5a9e48', '#3f7f3a'], forest: ['#1e3a2a', '#3a6a4a', '#2f6a3a', '#1f4a2a'], town: ['#6a9ae0', '#c0e0f8', '#c9b48a', '#a8946a'],
  cave: ['#120e20', '#2a2440', '#3a3550', '#24203a'], desert: ['#e09050', '#f8d890', '#e0c07a', '#c09a5a'], temple: ['#3a2818', '#6a4a2a', '#a88a52', '#7a6038'],
  tower: ['#6a8ae0', '#d8e8fc', '#c8d8ee', '#a0b4d4'], cathedral: ['#0a0818', '#2a2040', '#3a3450', '#1e1a2c'], interior: ['#3a2a1a', '#6a4a2a', '#98744a', '#6a4a2a'],
};
function hname(m) { return m.id === 'lio' ? S.pname : HEROES[m.id].name; }
function bmsg(t, ms = 900) {
  const e = $('#bmsg'); e.textContent = sub(t); e.classList.remove('hidden');
  return new Promise(res => { let done = false; const fin = () => { if (done) return; done = true; pop(); res(); }; const pop = pushUI(k => { if (k === 'ok') fin(); }); setTimeout(fin, ms); });
}
function renderParty(active) {
  $('#bparty').innerHTML = S.party.map((m, i) => `<div class="bp ${m.hp <= 0 ? 'ko' : ''} ${i === active ? 'act' : ''}" id="bp${i}">
    <div class="cn">${esc(hname(m))}${m.buff && Object.keys(m.buff).length ? ' <small>▲</small>' : ''}</div>
    <div class="cr">KP ${m.hp}</div>${hpbar(m.hp, stat(m, 'hp'))}<div class="cr">MP ${m.mp}</div>${hpbar(m.mp, stat(m, 'mp'), 'mp')}</div>`).join('');
}
function pop(x, y, text, col) { B.pops.push({ x, y, text: String(text), col, t: 0 }); }
function partyPop(i, text, col) {
  const el = $('#bp' + i); if (!el) return; const p = document.createElement('div'); p.className = 'dmg'; p.style.color = col; p.textContent = text; el.appendChild(p);
  el.classList.remove('hurt'); void el.offsetWidth; if (col === '#ff6a6a') el.classList.add('hurt'); setTimeout(() => p.remove(), 900);
}
function calc(atk, def, pow) { return Math.max(1, Math.round((atk * pow - def * .55) * (.88 + Math.random() * .24))); }
function aliveE() { return B.en.filter(e => e.hp > 0); }
function aliveP() { return S.party.filter(m => m.hp > 0); }

async function battle(group, o = {}) {
  const prevMusic = AU.songName; const prevMode = mode;
  const ens = group.map((id, i) => { const t = EN[id]; return Object.assign({}, t, { max: t.hp, hp: t.hp, fl: 0, a: 1, i }); });
  const n = ens.length; ens.forEach((e, i) => { e.cx = W / 2 + 34 + (i - (n - 1) / 2) * (e.big ? 110 : 80); e.cy = e.big ? 100 : 108; });
  B = { en: ens, pops: [], bg: o.bg || (MAP && MAP.d.theme) || 'village', boss: ens.some(e => e.boss), t: 0, noFlee: o.noFlee || ens.some(e => e.boss), shake: 0 };
  // transition
  AU.sfx('run'); for (let i = 0; i < 3; i++) { flash('#fff', .15); await sleep(110); }
  music(o.music || (B.boss ? 'boss' : 'battle'));
  mode = 'battle'; $('#battle').classList.remove('hidden'); renderParty(-1);
  for (const m of S.party) m.buff = {};
  const names = [...new Set(ens.map(e => e.name))].join(' & ');
  await bmsg(o.intro || (B.boss ? `${names} stellt sich euch entgegen!` : `${names} ${ens.length > 1 ? 'tauchen' : 'taucht'} auf!`), 1100);
  let result = null;
  while (!result) {
    const acts = [];
    const party = S.party;
    for (let i = 0; i < party.length; i++) {
      const m = party[i]; if (m.hp <= 0) continue;
      renderParty(i); m.guard = false;
      const a = await command(m, i);
      if (a.flee) {
        if (B.noFlee) { await bmsg('Hier gibt es kein Entkommen!', 900); i--; continue; }
        const ok = Math.random() < .55 + (stat(S.party[0], 'spd') - Math.max(...aliveE().map(e => e.spd))) * .03;
        AU.sfx('run');
        if (ok) { await bmsg('Ihr seid entkommen!', 700); result = 'flee'; break; }
        await bmsg('Die Flucht misslingt!', 700); break;
      }
      acts.push(a);
    }
    if (result) break;
    renderParty(-1);
    for (const e of aliveE()) acts.push({ enemy: e, move: e.moves[Math.floor(Math.random() * e.moves.length)] });
    for (const a of acts) a.sp = (a.enemy ? a.enemy.spd : stat(a.m, 'spd')) * (.8 + Math.random() * .4) + (a.guard ? 999 : 0);
    acts.sort((a, b) => b.sp - a.sp);
    for (const a of acts) {
      if (a.enemy ? a.enemy.hp <= 0 : a.m.hp <= 0) continue;
      if (!aliveE().length || !aliveP().length) break;
      await execAct(a); renderParty(-1);
      if (!aliveE().length) { result = 'win'; break; }
      if (!aliveP().length) { result = 'lose'; break; }
    }
    for (const m of S.party) { for (const k in m.buff) { m.buff[k]--; if (m.buff[k] <= 0) delete m.buff[k]; } }
  }
  $('#bmsg').classList.add('hidden');
  if (result === 'win') {
    music('victory');
    const xp = ens.reduce((s, e) => s + e.xp, 0), gold = ens.reduce((s, e) => s + e.gold, 0);
    S.gold += gold;
    await bmsg(`Sieg! ${xp} EP und ${gold} Gold erhalten.`, 1600);
    for (const m of S.party) {
      if (m.hp <= 0) continue; m.xp += xp;
      while (m.xp >= need(m.lv) && m.lv < 40) {
        m.xp -= need(m.lv); const oh = stat(m, 'hp'), om = stat(m, 'mp'); m.lv++;
        m.hp += stat(m, 'hp') - oh; m.mp += stat(m, 'mp') - om; AU.sfx('lvl'); renderParty(-1);
        await bmsg(`${hname(m)} erreicht Level ${m.lv}!`, 1300);
        for (const s of SKILLS[m.id]) if (s.lv === m.lv) await bmsg(`${hname(m)} lernt ${s.name}!`, 1300);
      }
    }
  }
  for (const m of S.party) { m.buff = {}; m.guard = false; }
  $('#battle').classList.add('hidden'); $('#bmsg').classList.add('hidden');
  if (result === 'lose') {
    if (o.canLose) { for (const m of S.party) if (m.hp <= 0) m.hp = 1; mode = prevMode; music(prevMusic); B = null; return false; }
    B = null; busy = 0; await gameOver(); return new Promise(() => { });
  }
  for (const m of S.party) if (m.hp <= 0 && result === 'win') m.hp = 1;
  mode = 'field'; B = null; music(o.after || (MAP && MAP.d.music) || prevMusic);
  await fade(1, 120); fade(0, 250);
  return true;
}

async function command(m, i) {
  while (true) {
    const c = await pick(['Angriff', 'Fähigkeit', 'Gegenstand', 'Abwehr', 'Flucht'], { cls: 'pos-bcmd', title: hname(m), cancel: false });
    if (c === 0) { const t = await pickEnemy(); if (t) return { m, kind: 'atk', target: t }; }
    if (c === 1) {
      const sk = skillsOf(m), d = panel('', 'pos-bdesc');
      const s = await pick(sk.map(s => ({ label: s.name, right: s.mp + ' MP', disabled: m.mp < s.mp })), { cls: 'pos-bsub', title: 'MP ' + m.mp + '/' + stat(m, 'mp'), onMove: j => d.textContent = sk[j].desc });
      d.remove();
      if (s >= 0) { const sk1 = sk[s]; const t = await pickTarget(sk1.t); if (t) return { m, kind: 'skill', s: sk1, target: t }; }
    }
    if (c === 2) {
      const ids = Object.keys(S.inv).filter(k => S.inv[k] > 0 && !ITEMS[k].key);
      if (!ids.length) { toast('Keine Gegenstände.'); continue; }
      const d = panel('', 'pos-bdesc');
      const s = await pick(ids.map(k => ({ label: ITEMS[k].name, right: '×' + S.inv[k] })), { cls: 'pos-bsub', title: 'Gegenstände', onMove: j => d.textContent = ITEMS[ids[j]].desc });
      d.remove();
      if (s >= 0) { const it = ITEMS[ids[s]]; const t = await pickTarget(it.t); if (t) return { m, kind: 'item', id: ids[s], target: t }; }
    }
    if (c === 3) return { m, kind: 'guard', guard: true };
    if (c === 4) return { m, flee: true };
  }
}
async function pickEnemy() {
  const al = aliveE(); if (al.length === 1) return al[0];
  const i = await pick(al.map(e => e.name), { cls: 'pos-bsub', title: 'Ziel', onMove: j => { B.en.forEach(e => e.tg = false); al[j].tg = true; } });
  B.en.forEach(e => e.tg = false); return i < 0 ? null : al[i];
}
async function pickTarget(t) {
  if (t === 'enemy') return pickEnemy();
  if (t === 'enemies' || t === 'party') return t;
  const list = t === 'dead' ? S.party.filter(m => m.hp <= 0) : aliveP();
  if (!list.length) { toast('Kein gültiges Ziel.'); return null; }
  const i = await pick(list.map(m => ({ label: hname(m), right: `KP ${m.hp}/${stat(m, 'hp')}` })), { cls: 'pos-bsub', title: 'Ziel' });
  return i < 0 ? null : list[i];
}
async function hitEnemy(e, dmg, crit) {
  e.hp = Math.max(0, e.hp - dmg); e.fl = .3; AU.sfx(crit ? 'crit' : 'hit');
  pop(e.cx, e.cy - 20, dmg, crit ? '#ffe060' : '#ffffff');
  if (e.hp <= 0) { await sleep(250); e.dying = 1; AU.sfx('boom'); await sleep(350); }
}
function hurtParty(m, dmg) {
  if (m.guard) dmg = Math.max(1, Math.round(dmg / 2));
  m.hp = Math.max(0, m.hp - dmg); const i = S.party.indexOf(m); renderParty(-1); partyPop(i, dmg, '#ff6a6a'); return dmg;
}
function healParty(m, a) { const v = Math.min(a, stat(m, 'hp') - m.hp); m.hp += v; renderParty(-1); partyPop(S.party.indexOf(m), '+' + v, '#6aff8a'); }
async function execAct(a) {
  if (a.enemy) {
    const e = a.enemy, mv = MOVES[a.move], al = aliveP();
    e.jump = .3;
    await bmsg(mv.msg.replace('{n}', e.name), 650);
    const targets = mv.t === 'all' ? al : [al[Math.floor(Math.random() * al.length)]];
    B.shake = .25; AU.sfx('hurt');
    for (const m of targets) {
      const d = mv.mag ? calc(e.mag, stat(m, 'def') * .6 + stat(m, 'mag') * .3, mv.mag) : calc(e.atk, stat(m, 'def'), mv.pow);
      const dd = hurtParty(m, d); if (mv.drain) { e.hp = Math.min(e.max, e.hp + Math.round(dd / 2)); }
    }
    await sleep(450);
    for (const m of targets) if (m.hp <= 0) await bmsg(`${hname(m)} ist erschöpft!`, 700);
    return;
  }
  const m = a.m;
  if (a.kind === 'guard') { m.guard = true; await bmsg(`${hname(m)} geht in Abwehrhaltung.`, 500); return; }
  const fixT = t => (t && t.hp !== undefined && t.hp <= 0 && t.max) ? aliveE()[0] : t;
  if (a.kind === 'atk') {
    const t = fixT(a.target); if (!t) return;
    await bmsg(`${hname(m)} greift an!`, 400);
    const crit = Math.random() < .08; await hitEnemy(t, calc(stat(m, 'atk'), t.def, crit ? 1.6 : 1), crit);
    if (crit) await bmsg('Volltreffer!', 450);
    if (t.hp <= 0) await bmsg(`${t.name} verstummt.`, 500);
    return;
  }
  if (a.kind === 'item') {
    const it = ITEMS[a.id]; if (!has(a.id)) { await bmsg('Nichts mehr übrig…', 500); return; }
    take(a.id); await bmsg(`${hname(m)} benutzt ${it.name}.`, 500);
    if (it.use === 'bomb') { AU.sfx('boom'); B.shake = .4; for (const e of aliveE()) await hitEnemy(e, Math.round(it.val * (.9 + Math.random() * .2))); return; }
    if (it.use === 'elixir') { for (const x of S.party) { x.hp = stat(x, 'hp'); x.mp = stat(x, 'mp'); } AU.sfx('heal'); renderParty(-1); return; }
    const t = a.target; if (it.t === 'ally' && t.hp <= 0) { await bmsg('Keine Wirkung…', 500); return; }
    if (it.use === 'heal') { AU.sfx('heal'); healParty(t, it.val); }
    else { applyItem(a.id, t); AU.sfx('heal'); renderParty(-1); partyPop(S.party.indexOf(t), it.use === 'mp' ? '+MP' : 'Auf!', '#6ae0ff'); }
    return;
  }
  if (a.kind === 'skill') {
    const s = a.s; if (m.mp < s.mp) { await bmsg(`${hname(m)} hat nicht genug MP!`, 600); return; }
    m.mp -= s.mp; renderParty(-1);
    await bmsg(`${hname(m)}: ${s.name}!`, 550);
    if (s.pow || s.mag) {
      AU.sfx(s.mag ? 'magic' : 'hit'); B.fx = { t: .4, col: s.mag ? '#c07af0' : '#ffd860' };
      const ts = s.t === 'enemies' ? aliveE() : [fixT(a.target)];
      for (const t of ts) { if (!t) continue; const d = s.mag ? calc(stat(m, 'mag') * 1.1, t.def * .5, s.mag) : calc(stat(m, 'atk'), t.def, s.pow); await hitEnemy(t, d); }
      for (const t of ts) if (t && t.hp <= 0 && !t.said) { t.said = 1; await bmsg(`${t.name} verstummt.`, 400); }
      return;
    }
    if (s.heal) {
      AU.sfx('heal'); const ts = s.t === 'party' ? aliveP() : [a.target];
      for (const t of ts) if (t.hp > 0) healParty(t, Math.round(stat(m, 'mag') * s.heal * (s.t === 'party' ? 2.2 : 2.6)));
      await sleep(400); return;
    }
    if (s.revive) { const t = a.target; if (t.hp > 0) { await bmsg('Keine Wirkung…', 500); return; } t.hp = Math.round(stat(t, 'hp') * s.revive); AU.sfx('heal'); renderParty(-1); await bmsg(`${hname(t)} steht wieder auf!`, 700); return; }
    if (s.buff) { for (const t of aliveP()) t.buff[s.buff] = 4; AU.sfx('magic'); renderParty(-1); await bmsg({ atk: 'Angriff', def: 'Verteidigung', spd: 'Tempo' }[s.buff] + ' des Teams steigt!', 700); return; }
  }
}

function drawBattle(dt) {
  if (!B) return; B.t += dt;
  const c = BG[B.bg] || BG.village;
  let ox = 0, oy = 0; if (B.shake > 0) { B.shake -= dt; ox = (Math.random() - .5) * 8; oy = (Math.random() - .5) * 6; }
  const g = cx.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  // backdrop details
  cx.fillStyle = c[3];
  if (B.bg === 'forest' || B.bg === 'village') for (let i = 0; i < 12; i++) { const x = i * 30 - 10; cx.beginPath(); cx.arc(x + ox * .3, 120, 22 + (i % 3) * 6, Math.PI, 0); cx.fill(); }
  if (B.bg === 'cave' || B.bg === 'cathedral') for (let i = 0; i < 9; i++) { const x = i * 40; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + 14, 30 + (i % 3) * 14); cx.lineTo(x + 28, 0); cx.fill(); }
  if (B.bg === 'desert') { cx.fillStyle = '#fff0b0'; cx.beginPath(); cx.arc(250, 40, 16, 0, 7); cx.fill(); cx.fillStyle = c[3]; for (let x = 0; x < W; x += 2) cx.fillRect(x, 118 + Math.sin(x / 40) * 8, 2, 40); }
  if (B.bg === 'tower') { cx.fillStyle = '#ffffffaa'; for (let i = 0; i < 6; i++) { const x = (i * 70 + B.t * 10) % 380 - 40; cx.fillRect(x, 30 + (i % 3) * 25, 40, 8); cx.fillRect(x + 8, 26 + (i % 3) * 25, 22, 4); } }
  if (B.bg === 'temple' || B.bg === 'cathedral') { cx.fillStyle = c[3]; for (let i = 0; i < 5; i++) cx.fillRect(20 + i * 70, 20, 16, 110); }
  cx.fillStyle = c[2]; cx.fillRect(0, 128, W, H - 128); cx.fillStyle = c[3];
  for (let i = 0; i < 14; i++) cx.fillRect((i * 37) % W, 136 + (i * 13) % 30, 10, 2);
  cx.fillStyle = 'rgba(0,0,0,.2)'; cx.beginPath(); cx.ellipse(W / 2, 140, 140, 14, 0, 0, 7); cx.fill();
  if (B.fx && B.fx.t > 0) { B.fx.t -= dt; cx.globalAlpha = B.fx.t; cx.fillStyle = B.fx.col; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
  for (const e of B.en) {
    if (e.hp <= 0 && !e.dying) continue;
    if (e.dying) { e.dying += dt * 2; if (e.dying > 2) { e.dying = 0; continue; } }
    const img = monSprite(e.spr, e.pal), sc = e.big ? 6 : 3, sz = 18 * sc;
    let x = e.cx - sz / 2 + ox, y = e.cy - sz / 2 + oy + Math.sin(B.t * 2.5 + e.i) * 2;
    if (e.jump > 0) { e.jump -= dt; y -= Math.sin(e.jump / .3 * Math.PI) * 8; }
    cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(e.cx + ox, e.cy + sz / 2 - 6, sz / 3, 5, 0, 0, 7); cx.fill();
    cx.globalAlpha = e.dying ? Math.max(0, 1 - (e.dying - 1)) : 1;
    if (e.fl > 0) { e.fl -= dt; if (Math.floor(e.fl * 30) % 2) { cx.globalAlpha *= .3; } }
    cx.drawImage(img, Math.round(x), Math.round(y), sz, sz);
    cx.globalAlpha = 1;
    if (!e.dying) {
      const bw = e.big ? 80 : 40; cx.fillStyle = '#1a1420'; cx.fillRect(e.cx - bw / 2 - 1, e.cy + sz / 2 - 1, bw + 2, 4);
      cx.fillStyle = e.hp / e.max > .3 ? '#6adf6a' : '#f06a4a'; cx.fillRect(e.cx - bw / 2, e.cy + sz / 2, bw * e.hp / e.max, 2);
      if (e.tg) { cx.fillStyle = '#ffe060'; const ay = e.cy - sz / 2 - 8 + Math.sin(B.t * 8) * 2; cx.beginPath(); cx.moveTo(e.cx - 5, ay); cx.lineTo(e.cx + 5, ay); cx.lineTo(e.cx, ay + 6); cx.fill(); }
    }
  }
  cx.font = 'bold 12px monospace'; cx.textAlign = 'center';
  B.pops = B.pops.filter(p => (p.t += dt) < .9);
  for (const p of B.pops) { const y = p.y - p.t * 24; cx.lineWidth = 3; cx.strokeStyle = '#1a1420'; cx.strokeText(p.text, p.x, y); cx.fillStyle = p.col; cx.fillText(p.text, p.x, y); }
  if (flashT > 0) { cx.globalAlpha = Math.min(1, flashT * 3); cx.fillStyle = flashC; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
}
