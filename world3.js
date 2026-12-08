// ===== Chapter 3: Wüste Sandharfe =====
const DESL = {
  nomad: { hair: '#1a1a1a', shirt: '#e8d8b0', pants: '#8a6a4a', hood: '#c8a870', skin: '#c89060' },
  kid: { hair: '#1a1a1a', shirt: '#4aa0b0', pants: '#6a4a3a', skin: '#c89060', style: 'spiky' },
};
M.hafen_sand = {
  name: 'Anleger von Sandharfe', theme: 'desert', music: 'desert',
  build() {
    const g = grid(24, 16, 's'); rect(g, 0, 12, 24, 4, '~'); rect(g, 10, 11, 2, 4, 'b');
    scatter(g, 'z', 8, 101, 's'); scatter(g, 'o', 6, 102, 's');
    rect(g, 11, 0, 2, 11, ':'); house(g, 2, 3, 6, '2'); put(g, 5, 6, 'd');
    put(g, 11, 0, '1'); put(g, 12, 0, '1');
    put(g, 10, 12, 'A'); put(g, 12, 13, 'B'); put(g, 16, 8, 'C'); put(g, 20, 4, 'D'); put(g, 8, 9, 'S');
    return out(g);
  },
  links: { 1: { to: 'wueste', id: '1', look: ':' } },
  look: { d: 'Die Tür ist verrammelt. Ein Schild: »Wegen Sandsturm geschlossen. Seit drei Jahren.«' },
  ents: {
    A: { t: 'npc', name: 'Kapitän Rokko', under: 'b', look: NPCL.rokko, dir: 'r', talk: async () => {
      await say('Kapitän Rokko', 'Zurück nach Salzbrise?', true);
      const c = await ask(['Ja, ablegen', 'Nein, wir bleiben']); if (c === 0) await sail('salzbrise');
    } },
    B: { t: 'item', spr: 'boat', under: '~' },
    C: { t: 'npc', name: 'Lastenträger Omar', look: DESL.nomad, talk: 'Die Oase liegt im Westen der Wüste. Folgt dem Pfad nach Norden und biegt dann links ab.|Und haltet euch von den Glutkäfern fern. Die beißen.' },
    D: { t: 'chest', id: 'hs1', item: 'gtrank', n: 2 },
    S: { t: 'save' },
  },
};
M.wueste = {
  name: 'Wüste Sandharfe', theme: 'desert', music: 'desert', enc: { area: 'wueste', all: 1, gap: 18 },
  build() {
    const g = grid(44, 34, 's');
    scatter(g, 'z', 46, 111, 's'); scatter(g, 'o', 30, 112, 's');
    rect(g, 21, 8, 2, 26, ':'); rect(g, 0, 16, 23, 2, ':'); rect(g, 23, 10, 16, 2, ':');
    rect(g, 16, 1, 12, 7, '#'); rect(g, 17, 6, 10, 1, 'i'); rect(g, 18, 7, 8, 1, 's'); put(g, 21, 7, '3'); put(g, 22, 7, '3');
    rect(g, 37, 6, 4, 4, '#'); put(g, 38, 9, '4'); put(g, 39, 9, '4'); rect(g, 38, 10, 2, 1, ':');
    rect(g, 36, 1, 7, 4, 's'); put(g, 36, 1, 'i'); put(g, 38, 1, 'i'); put(g, 42, 1, 'i'); put(g, 36, 4, 'i');
    rect(g, 2, 26, 6, 6, 's'); rect(g, 30, 22, 8, 7, 's'); rect(g, 31, 23, 2, 2, '~'); put(g, 30, 22, 't'); put(g, 33, 23, 't'); put(g, 30, 25, 't');
    put(g, 21, 33, '1'); put(g, 22, 33, '1'); put(g, 0, 16, '2'); put(g, 0, 17, '2');
    put(g, 21, 8, 'Q'); put(g, 22, 8, 'Q'); put(g, 40, 2, 'T'); put(g, 3, 30, 'N'); put(g, 35, 26, 'C'); put(g, 10, 6, 'D'); put(g, 24, 12, 'S'); put(g, 14, 25, 'E');
    put(g, 23, 15, 'F');
    return out(g);
  },
  links: {
    1: { to: 'hafen_sand', id: '1', look: ':' }, 2: { to: 'oase', id: '1', look: ':' },
    3: { to: 'tempel1', id: '1', look: 'd', lock: () => flag('tempel_auf') ? null : 'Eine gewaltige Steintür, übersät mit eingeritzten Notenlinien. Kein Griff, kein Schloss. Sie scheint auf ein Lied zu warten.' },
    4: { to: 'turm1', id: '1', look: 'd', lock: () => flag('shard3') ? null : 'Ein uralter Windaufzug. In der Mitte eine Fassung in Form einer Feder. Leer.' },
  },
  look: { '#': 'Sandstein, warm von der Sonne. Uralt.', i: 'Eine verwitterte Säule.' },
  ents: {
    Q: { t: 'trig', cond: () => flag('oase_lied') && !flag('tempel_auf'), run: async () => {
      await say('Mara', 'Das ist die Tür, von der Sufia sprach. Lasst mich das Wüstenlied spielen.');
      music(null); for (const n of [0, 2, 4, 3, 1, 0]) { AU.sfx('note' + n); await sleep(380); }
      AU.sfx('gate'); shake(1); await sleep(600);
      await say(null, 'Die Notenlinien auf der Tür glühen auf. Mit einem tiefen Grollen schiebt sich der Stein zur Seite.');
      setf('tempel_auf'); music('desert'); obj('Erforsche den Tempel des Taktes.');
    } },
    T: { t: 'npc', name: 'Tarek', look: DESL.kid, cond: () => flag('q_tarek') && !flag('tarek_found'), talk: async () => {
      await say('Tarek', 'Ihr … ihr seid echt? Keine Fata Morgana?|Ich bin den singenden Dünen gefolgt, und dann haben sie aufgehört zu singen. Und ich wusste nicht mehr, wo ich bin.');
      await say('{P}', 'Deine Mutter sucht dich. Der Weg zur Oase führt nach Südwesten.');
      await say('Tarek', 'Mama! Danke! Ich lauf sofort los! Hier, das hab ich gefunden – vielleicht könnt ihr\'s brauchen.');
      await give('gaether', 1); setf('tarek_found');
    } },
    N: NB(5),
    C: { t: 'chest', id: 'wu1', item: 'gbombe', n: 2 },
    D: { t: 'chest', id: 'wu2', item: 'gtrank', n: 2 },
    E: { t: 'chest', id: 'wu3', item: 'gold', n: 400 },
    S: { t: 'save' },
    F: { t: 'sign', text: 'Westen: Oase · Norden: Tempel des Taktes · Osten: Windaufzug · Süden: Anleger' },
  },
};
M.oase = {
  name: 'Oase Sirr', theme: 'desert', music: 'town',
  build() {
    const g = grid(30, 24, 's'); frameG(g, 't', 1);
    rect(g, 12, 9, 6, 5, '~'); rect(g, 11, 8, 8, 1, ','); scatter(g, 't', 10, 121, 's'); scatter(g, 'f', 10, 122, 's');
    rect(g, 1, 11, 29, 2, ':'); rect(g, 14, 2, 2, 7, ':'); rect(g, 14, 14, 2, 8, ':');
    house(g, 3, 3, 6, '2'); rect(g, 6, 7, 1, 4, ':');
    rect(g, 19, 5, 5, 1, 'q'); rect(g, 23, 17, 4, 1, 'q'); rect(g, 3, 17, 4, 1, 'q');
    put(g, 29, 11, '1'); put(g, 29, 12, '1');
    put(g, 21, 4, 'A'); put(g, 25, 16, 'B'); put(g, 5, 16, 'C'); put(g, 10, 18, 'D'); put(g, 17, 16, 'S'); put(g, 20, 15, 'E'); put(g, 8, 14, 'F'); put(g, 25, 8, 'G');
    put(g, 11, 18, 'T'); put(g, 26, 3, 'H');
    return out(g);
  },
  links: { 1: { to: 'wueste', id: '2', look: ':' }, 2: { to: 'sufia_haus', id: '1', look: 'd' } },
  look: { '~': 'Klares Wasser. Ein Wunder mitten im Sand.' },
  ents: {
    A: { t: 'npc', name: 'Händlerin Samira', look: { hair: '#1a1a1a', shirt: '#c84a6a', pants: '#6a2a4a', style: 'long', skin: '#c89060' }, talk: async () => {
      if (has('brief')) {
        take('brief'); setf('q_brief_done');
        await say('Händlerin Samira', 'Ein Brief? Von Marlene! Meine kleine Schwester!|… Sie schreibt, der Nebel sei weg. Und ihr hättet ihn vertrieben? Dann hab ich euch was zu verdanken.');
        await give('gaether', 2); await give('gold', 200);
      }
      await say('Händlerin Samira', 'Wasser, Tränke, Donnerkörner. Was braucht ihr?'); await shop(['trank', 'gtrank', 'aether', 'feder', 'bombe', 'gbombe'], 'Samira');
    } },
    B: { t: 'npc', name: 'Schmied Kasim', look: { hair: '#1a1a1a', shirt: '#8a5a2a', pants: '#3a2a1a', style: 'bald', beard: '#1a1a1a', skin: '#b07a4a' }, talk: async () => { await say('Schmied Kasim', 'Wüstenstahl. Härter als Stein, leichter als Wind.'); await smith(4); } },
    C: { t: 'npc', name: 'Nomadin Yusra', look: DESL.nomad, talk: async () => inn(60, 'Nomadin Yusra') },
    D: { t: 'npc', name: 'Mutter Hala', look: { hair: '#2a1a1a', shirt: '#4a6a9a', pants: '#3a3a5a', hood: '#6a4a8a', skin: '#c89060' }, talk: async () => {
      if (flag('q_tarek_done')) return say('Mutter Hala', 'Tarek hat Hausarrest bis er dreißig ist. Und trotzdem hab ich ihn noch nie so fest umarmt.');
      if (flag('tarek_found')) { await say('Mutter Hala', 'Ihr habt meinen Tarek gefunden! Er ist eben durchs Tor gerannt, voller Sand und Tränen!|Nehmt das, bitte. Es ist alles, was ich geben kann.'); setf('q_tarek_done'); await give('gbombe', 3); await give('mtrank', 1); await give('gold', 300); return; }
      if (!flag('q_tarek')) { await say('Mutter Hala', 'Bitte, Fremde! Mein Sohn Tarek ist den singenden Dünen nachgelaufen. Seit zwei Tagen ist er fort!|Er spielt immer bei den alten Säulen im Nordosten …'); setf('q_tarek'); toast('Nebenaufgabe: Der verlorene Sohn'); return; }
      return say('Mutter Hala', 'Bitte findet Tarek … vielleicht bei den alten Säulen im Nordosten der Wüste.');
    } },
    T: { t: 'npc', name: 'Tarek', look: DESL.kid, cond: () => flag('tarek_found'), talk: 'Ich lauf nie wieder den Dünen hinterher. Na gut. Vielleicht ein bisschen. Aber nur mit Mama.' },
    S: { t: 'save' },
    E: { t: 'npc', name: 'Wasserträger Dov', wander: 1, look: DESL.nomad, talk: async () => flag('shard3') ? say('Wasserträger Dov', 'Die Dünen singen wieder! Hört ihr das Brummen in der Ferne? Das ist Glück, Freunde.') : say('Wasserträger Dov', 'Früher sangen die Dünen. Jetzt schweigen sie. Selbst die Kamele sind traurig.') },
    F: { t: 'npc', name: 'Kind Lina', wander: 1, look: { hair: '#1a1a1a', shirt: '#f0c040', pants: '#6a3a2a', style: 'long', skin: '#c89060' }, talk: 'Die alte Sufia weiß alles über den Tempel! Sie wohnt im Haus mit der roten Tür.' },
    G: { t: 'npc', name: 'Sterndeuter Imran', look: { hair: '#e0e0e0', shirt: '#2a2a6a', pants: '#1a1a3a', hat: '#4a4aa0', beard: '#e0e0e0', skin: '#b07a4a' }, talk: async () => {
      if (flag('shard3')) return say('Sterndeuter Imran', 'Der Windaufzug im Osten trägt euch zum Wolkenturm. Dort, wo der Himmel Musik atmet.');
      return say('Sterndeuter Imran', 'Die Sterne sagen: Fünf Töne bilden einen Klang. Aber der letzte Ton … liegt nicht im Stein. Er schlägt in einer Brust.|Fragt mich nicht, was das heißt. Die Sterne reden gern in Rätseln.');
    } },
    H: { t: 'chest', id: 'oa1', item: 'aether', n: 2 },
  },
};
M.sufia_haus = {
  name: 'Sufias Haus', theme: 'interior', music: 'town', noBanner: true,
  grid: ['##########', '#uu__yy_u#', '#________#', '#___A____#', '#__qq____#', '#n______B#', '#n_______#', '####1#####'],
  links: { 1: { to: 'oase', id: '2', look: 'n' } },
  ents: {
    A: { t: 'npc', name: 'Älteste Sufia', look: { hair: '#f0f0f0', shirt: '#6a3a6a', pants: '#3a2a3a', hood: '#8a5a2a', skin: '#b07a4a' }, talk: async () => {
      if (flag('oase_lied')) return say('Älteste Sufia', 'Spielt das Wüstenlied vor der Tempeltür im Norden. Und hütet euch vor dem Skarabäuskönig.');
      await say('Älteste Sufia', 'Kartograf Tamos Enkel. Du hast seine Augen. Er war hier, vor vielen Jahren, und hat jede Düne vermessen.|Ihr sucht den Splitter im Tempel des Taktes? Die Tür öffnet sich nur dem Wüstenlied.');
      await say('Mara', 'Ein Lied? Das kann ich! Bringt Ihr es mir bei?');
      await say('Älteste Sufia', 'Hör zu, Kind …'); music(null);
      for (const n of [0, 2, 4, 3, 1, 0]) { AU.sfx('note' + n); await sleep(420); }
      await sleep(400);
      await say('Mara', '… Ich hab\'s. Es fühlt sich an, als hätte ich es schon immer gekannt.');
      await say('Älteste Sufia', 'Lieder finden ihre Sänger. So war es immer.|Geht. Der Tempel liegt im Norden der Wüste.');
      setf('oase_lied'); obj('Spiele das Wüstenlied vor dem Tempel im Norden der Wüste.'); music('town');
    } },
    B: { t: 'chest', id: 'suf1', item: 'feder', n: 1 },
  },
};

// Temple 1: levers
const LEV_ORDER = ['mond', 'stern', 'sonne'];
async function lever(e) {
  if (flag('t1_ok')) return say(null, 'Der Hebel rührt sich nicht mehr.');
  S.lev = S.lev || []; const id = e.def.id;
  if (S.lev.includes(id)) return say(null, 'Dieser Hebel ist bereits umgelegt.');
  S.lev.push(id); AU.sfx('push');
  const k = S.lev.length - 1;
  if (S.lev[k] !== LEV_ORDER[k]) {
    await sleep(300); S.lev = []; AU.sfx('hurt'); shake(.5);
    await say(null, 'KLACK! Alle Hebel schnappen zurück. Aus einer Wandnische löst sich ein Wächter!');
    await battle(['mumie', 'sgeist']); return;
  }
  if (S.lev.length === 3) { setf('t1_ok'); AU.sfx('gate'); shake(.6); await say(null, 'Ein tiefes Rumpeln. Das Tor im Norden öffnet sich!'); }
}
M.tempel1 = {
  name: 'Tempel des Taktes', theme: 'temple', music: 'temple', enc: { area: 'tempel', all: 1, gap: 22 },
  build() {
    const g = grid(22, 18, '#');
    rect(g, 2, 2, 18, 14, 'm'); rect(g, 10, 15, 2, 3, 'm'); rect(g, 10, 0, 2, 2, 'm');
    for (const x of [5, 16]) for (const y of [6, 10]) put(g, x, y, 'i');
    rect(g, 8, 8, 6, 1, 'n'); rect(g, 8, 12, 6, 1, 'n');
    put(g, 10, 17, '1'); put(g, 11, 17, '1'); put(g, 10, 0, '2'); put(g, 11, 0, '2'); put(g, 10, 1, 'X'); put(g, 11, 1, 'X');
    put(g, 3, 3, 'A'); put(g, 4, 3, 'a'); put(g, 18, 3, 'C'); put(g, 17, 3, 'c'); put(g, 7, 3, 'B'); put(g, 8, 3, 'b');
    put(g, 10, 10, 'I'); put(g, 3, 14, 'D'); put(g, 18, 14, 'S');
    return out(g);
  },
  links: { 1: { to: 'wueste', id: '3', look: 'm' }, 2: { to: 'tempel2', id: '1', look: 'm' } },
  ents: {
    A: { t: 'lever', id: 'sonne', state: () => flag('t1_ok') || (S.lev || []).includes('sonne'), use: lever },
    a: null,
    B: { t: 'lever', id: 'mond', state: () => flag('t1_ok') || (S.lev || []).includes('mond'), use: lever },
    C: { t: 'lever', id: 'stern', state: () => flag('t1_ok') || (S.lev || []).includes('stern'), use: lever },
    I: { t: 'sign', text: 'Eine Inschrift im Boden:|»Wenn der Mond erwacht, folgt ihm der Stern. Die Sonne aber erhebt sich zuletzt.«' },
    X: { t: 'gate', cond: () => !flag('t1_ok') },
    D: { t: 'chest', id: 't1a', item: 'mtrank', n: 1 },
    S: { t: 'save' },
  },
  look: { a: 'Ein Relief: eine strahlende Sonne.', b: 'Ein Relief: eine schmale Mondsichel.', c: 'Ein Relief: ein funkelnder Stern.' },
};
// fix: reliefs as solid altar tiles
M.tempel1.build = (orig => function () { return orig.call(this).map(r => r.replace(/[abc]/g, 'a')); })(M.tempel1.build);
M.tempel1.look = { a: 'Ein Relief neben dem Hebel. Sonne, Mond oder Stern – je nach Hebel.', i: 'Eine Säule mit eingemeißelten Taktstrichen.' };
M.tempel1.ents.A.name = 'Sonnenhebel';
const leverInfo = { sonne: 'Über dem Hebel prangt eine Sonne.', mond: 'Über dem Hebel prangt eine Mondsichel.', stern: 'Über dem Hebel prangt ein Stern.' };
for (const k of ['A', 'B', 'C']) { const d = M.tempel1.ents[k]; d.use = async e => { await say(null, leverInfo[d.id], true); const c = await ask(['Hebel umlegen', 'Lassen']); if (c === 0) await lever(e); }; }
delete M.tempel1.ents.a;

const RIDDLES = [
  { q: 'Je mehr du von mir wegnimmst, desto größer werde ich. Was bin ich?', o: ['Ein Schatten', 'Ein Loch', 'Die Stille'], a: 1 },
  { q: 'Ich spreche ohne Mund. Ich antworte, ohne gefragt zu sein. In den Bergen wiederhole ich jedes deiner Worte. Was bin ich?', o: ['Ein Echo', 'Ein Geist', 'Eine Glocke'], a: 0 },
  { q: 'Ich wohne zwischen jedem Ton und vor jedem Lied. Ohne mich gäbe es keinen Rhythmus. Was bin ich?', o: ['Der Takt', 'Die Stimme', 'Die Pause'], a: 2 },
];
M.tempel2 = {
  name: 'Halle der Sphinx', theme: 'temple', music: 'temple', enc: { area: 'tempel', all: 1, gap: 24 },
  build() {
    const g = grid(20, 16, '#'); rect(g, 2, 2, 16, 12, 'm'); rect(g, 9, 13, 2, 3, 'm'); rect(g, 9, 0, 2, 2, 'm');
    rect(g, 1, 7, 1, 3, 'm'); put(g, 0, 8, 'm');
    for (const x of [4, 15]) for (const y of [4, 8, 11]) put(g, x, y, 'i');
    rect(g, 9, 3, 2, 9, 'n');
    put(g, 9, 15, '1'); put(g, 10, 15, '1'); put(g, 9, 0, '2'); put(g, 10, 0, '2'); put(g, 9, 1, 'X'); put(g, 10, 1, 'X');
    put(g, 9, 4, 'R'); put(g, 0, 8, 'N'); put(g, 16, 12, 'C');
    return out(g);
  },
  links: { 1: { to: 'tempel1', id: '2', look: 'm' }, 2: { to: 'tempel3', id: '1', look: 'm' } },
  ents: {
    X: { t: 'gate', cond: () => !flag('t2_ok') },
    N: NB(6),
    C: { t: 'chest', id: 't2a', item: 'gaether', n: 1 },
    R: { t: 'mon', spr: 'golem', pal: 'gold', big: 1, cond: () => true, talk: async () => {
      if (flag('t2_ok')) return say('Sphinx', 'Die Stille ist nicht dein Feind, Kind. Nur dann, wenn sie alles ist.');
      await say('Sphinx', 'WER … STÖRT … MEINEN … SCHLAF?|Ah. Klangsucher. Drei Rätsel. Antwortet richtig, und ich öffne das Tor. Antwortet falsch … und meine Diener werden euch prüfen.');
      for (let i = 0; i < RIDDLES.length; i++) {
        const r = RIDDLES[i];
        await say('Sphinx', `Rätsel ${i + 1}: ${r.q}`, true);
        const c = await ask(r.o);
        if (c !== r.a) {
          await say('Sphinx', 'FALSCH.'); shake(.5);
          await battle(['mumie', 'mumie']);
          await say('Sphinx', 'Ihr lebt noch. Gut. Versucht es erneut, wenn ihr bereit seid.'); return;
        }
        AU.sfx('ok'); await say('Sphinx', 'Richtig.');
      }
      setf('t2_ok'); AU.sfx('gate'); shake(.6);
      await say('Sphinx', 'Die Pause. Ja. Selbst die Stille gehört zur Musik – als Atem zwischen den Tönen.|Doch wer nur noch Stille will, hat vergessen, wofür man atmet. Geht. Der König der Skarabäen erwartet euch.');
    } },
  },
};
M.tempel3 = {
  name: 'Thronsaal des Skarabäus', theme: 'temple', music: 'temple',
  build() {
    const g = grid(18, 14, '#'); rect(g, 2, 2, 14, 9, 'm'); rect(g, 8, 10, 2, 4, 'm');
    for (const y of [3, 6, 9]) { put(g, 3, y, 'i'); put(g, 14, y, 'i'); }
    rect(g, 6, 2, 6, 1, 'a');
    put(g, 8, 13, '1'); put(g, 9, 13, '1'); put(g, 8, 4, 'R'); put(g, 8, 11, 'Q'); put(g, 9, 11, 'Q'); put(g, 9, 5, 'V');
    return out(g);
  },
  links: { 1: { to: 'tempel2', id: '2', look: 'm' } },
  ents: {
    R: { t: 'mon', spr: 'beetle', pal: 'gold', big: 1, cond: () => !flag('shard3') },
    V: { t: 'npc', name: 'Vael', look: M.wald3.ents.V.look, cond: () => flag('v3') && !flag('v3done') },
    Q: { t: 'trig', cond: () => !flag('shard3'), run: async () => {
      music(null); shake(.6); AU.sfx('boom');
      await say(null, 'Auf dem Thron regt sich ein riesiger goldener Käfer. In seinem Panzer pulsiert ein Licht – im Takt eines Herzschlags.');
      await say('Skarabäuskönig', 'KLICK. KLACK. KLICK. Der Takt gehört MIR. Ich zähle die Sekunden, bis alles still ist.');
      await say('Brix', 'Ein Taktgeber. Seine Panzerung ist stark. Ich empfehle Magie und Knallnüsse.');
      await battle(['skara'], { music: 'boss' });
      await getShard(3, 'Taktklang');
      AU.sfx('chest'); addItem('windfeder'); await say(null, 'Unter dem Thron liegt eine silberne Feder, die im Windhauch summt. Du erhältst die Windfeder!');
      await say('Mara', '… Hört ihr das? Trommeln! Und …|… nein … was ist das …');
      music('sad'); flash('#88aaff', .8);
      await say(null, 'Mara greift sich an den Kopf. Bilder blitzen auf: Ein Fluss. Laternen. Lachen und Musik von allen Seiten. Kaltes Wasser.|Und eine Stimme, ganz fern, die einen Namen ruft: »NELL! NEEELL!«');
      await say('Mara', 'Ich … ich bin ins Wasser gefallen. Ich war klein. Ich hab gerufen. Niemand hat mich gehört …|Und dann … die Melodie. Jemand hat mir diese Melodie vorgesungen. Jeden Abend.');
      setf('v3'); await sleep(400);
      await say('Vael', 'Woher kennst du diese Geschichte?');
      await say('{P}', 'Vael!');
      await say('Vael', 'Antworte, Bardin! Wer hat dir das erzählt? Tamo?!|Vor achtzehn Jahren, beim Glockenfest, fiel meine kleine Schwester in den Fluss. Ich stand auf der Bühne. Ich spielte – und hörte sie nicht.|Niemand hörte sie. Die Glocke war zu laut. Die Musik war zu laut. DIE WELT WAR ZU LAUT.');
      await say('Mara', 'Ich … ich weiß es nicht. Ich erinnere mich nur an das Wasser … und an das Lied.');
      await say('Vael', '… Lügen. Grausame Lügen. Tamo spielt mit mir, selbst jetzt noch.|Kommt zum Wolkenturm, wenn ihr müsst. Dort oben werdet ihr lernen, wie schön Stille sein kann.');
      AU.sfx('wind'); flash('#000', .6); setf('v3done'); await sleep(500);
      await say('Brix', 'Mara. Deine Werte sind instabil. Brauchst du eine Pause?');
      await say('Mara', 'Nein. Ich muss wissen, wer ich bin. Und ich glaube … die Antwort ist da oben.|Lasst uns zum Windaufzug im Osten der Wüste gehen.');
      obj('Nutze die Windfeder am Windaufzug im Osten der Wüste.');
      music('temple');
    } },
  },
};
