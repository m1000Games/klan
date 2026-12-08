// ===== Map builder helpers =====
function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
function rect(g, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && g[j][i] !== undefined) g[j][i] = ch; }
function frameG(g, ch, t = 1) { const h = g.length, w = g[0].length; rect(g, 0, 0, w, t, ch); rect(g, 0, h - t, w, t, ch); rect(g, 0, 0, t, h, ch); rect(g, w - t, 0, t, h, ch); }
function put(g, x, y, ch) { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
function blk(g, x, y, rows) { rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '?') put(g, x + i, y + j, c); })); }
function house(g, x, y, w, door, opt = {}) {
  rect(g, x, y, w, 2, 'r'); rect(g, x, y + 2, w, 2, 'h');
  if (w >= 5) { put(g, x + 1, y + 2, 'w'); put(g, x + w - 2, y + 2, 'w'); }
  put(g, x + Math.floor(w / 2), y + 3, door);
}
function scatter(g, ch, n, seed, on = '.') { const r = rng(seed); const h = g.length, w = g[0].length; for (let k = 0; k < n; k++) { const x = r() * w | 0, y = r() * h | 0; if (g[y][x] === on) g[y][x] = ch; } }
function out(g) { return g.map(r => r.join('')); }
const NB = (i, extra) => Object.assign({ t: 'chest', id: 'nb' + i, item: 'note', after: async () => { setf('nb_' + i); await say(null, 'Ein Notenblatt! Vielleicht weiß jemand, zu welchem Stück es gehört.'); } }, extra);
const nbCount = () => Object.keys(S.flags).filter(k => k.startsWith('nb_')).length;

// ===== Side quests =====
const QUESTS = [
  { id: 'katze', name: 'Muffin ist weg!', show: () => flag('q_katze'), done: () => flag('q_katze_done'), desc: () => flag('katze_found') ? 'Bring Muffin zurück zu Oma Berta.' : 'Finde Oma Bertas Katze im hohen Gras von Moosbach.' },
  { id: 'muschel', name: 'Glanzmuscheln', show: () => flag('q_muschel'), done: () => flag('q_muschel_done'), desc: () => `Bring Fischer Jolle 3 Glanzmuscheln (${S.inv.muschel || 0}/3). Sie liegen an der Küste und im Hafen.` },
  { id: 'brief', name: 'Ein Brief für die Oase', show: () => flag('q_brief'), done: () => flag('q_brief_done'), desc: () => 'Bring den Brief zu Händlerin Samira in der Oase.' },
  { id: 'tarek', name: 'Der verlorene Sohn', show: () => flag('q_tarek'), done: () => flag('q_tarek_done'), desc: () => flag('tarek_found') ? 'Tarek ist auf dem Heimweg. Sprich mit Mutter Hala in der Oase.' : 'Finde Tarek irgendwo in der Wüste Sandharfe.' },
  { id: 'noten', name: 'Albins Partitur', show: () => flag('q_noten'), done: () => flag('q_noten_done'), desc: () => `Sammle Notenblätter für Komponist Albin in Salzbrise (${nbCount()}/8 gefunden).` },
];

// ===== Prologue =====
async function INTRO() {
  setf('bunt'); updateSat(); music(null);
  await say(null, 'Es heißt: Solange die Glocke Ewigklang über Moosbach schwingt, kann die Stille der Welt nichts anhaben.|Fünf Klangsplitter, geschmiedet aus dem allerersten Ton, ruhen in ihrem Metall.|Jedes Jahr vor dem Glockenfest stimmt der alte Kartograf Tamo die Glocke neu.|In diesem Jahr … sollte alles anders kommen.');
  music('village'); await fade(0, 900);
  await say('{P}', 'Mmh … schon hell? Opa Tamo?|… Er ist schon weg. Typisch.');
  obj('Sieh nach, was auf dem Tisch liegt.');
}

M.lio_haus = {
  name: 'Tamos Kartenstube', theme: 'interior', music: 'village', noBanner: true,
  grid: [
    '############',
    '#uu___qq__y#',
    '#_____A____#',
    '#__________#',
    '#__________#',
    '#nnnn______#',
    '#nnnn____C_#',
    '#__________#',
    '#####1######'],
  links: { 1: { to: 'moosbach', id: '2', look: 'n', lock: () => flag('zettel') ? null : 'Ich sollte erst nachsehen, was auf dem Tisch liegt.' } },
  look: { u: 'Regale voller Karten. Manche zeigen Orte, die es gar nicht geben dürfte.', y: 'Dein Bett. Noch warm.', q: 'Opas Zeichentisch. Tintenflecken, Zirkel, ein halb gegessenes Brot.' },
  ents: {
    A: { t: 'item', spr: 'page', cond: () => !flag('zettel'), use: async () => {
      await say(null, '»Guten Morgen, Kleiner!|Bin früh zum Glockenturm – heute stimmen wir die Ewigklang fürs Fest.|Komm nach, wenn du ausgeschlafen hast. Und nimm dir was aus der Truhe mit.|– Opa Tamo«');
      setf('zettel'); obj('Geh zum Glockenturm im Dorf.');
    } },
    C: { t: 'chest', id: 'lio1', item: 'trank', n: 2 },
  },
};

M.moosbach = {
  name: 'Moosbach', theme: 'village', music: 'village', enc: { area: 'moos', gap: 22 },
  build() {
    const g = grid(34, 26, '.'); frameG(g, 't', 2);
    scatter(g, 'f', 40, 5); scatter(g, 't', 14, 9);
    rect(g, 16, 0, 2, 23, ':'); rect(g, 4, 10, 26, 2, ':'); rect(g, 4, 19, 26, 1, ':');
    house(g, 4, 4, 6, '2'); rect(g, 7, 8, 1, 2, ':');
    house(g, 24, 4, 6, '3'); rect(g, 27, 8, 1, 2, ':');
    house(g, 4, 14, 6, '4'); rect(g, 7, 18, 1, 1, ':');
    house(g, 24, 14, 5, '5'); rect(g, 26, 18, 1, 1, ':');
    rect(g, 19, 2, 3, 5, '#'); put(g, 18, 3, 'i'); put(g, 22, 3, 'i'); put(g, 20, 6, '6'); rect(g, 19, 7, 3, 1, ':'); rect(g, 18, 7, 1, 3, ':');
    rect(g, 4, 21, 8, 3, ','); rect(g, 19, 21, 6, 3, ',');
    rect(g, 27, 21, 4, 3, '~'); rect(g, 26, 20, 6, 1, '.'); rect(g, 26, 21, 1, 3, '.'); rect(g, 31, 21, 1, 3, '.');
    rect(g, 10, 13, 5, 1, 'x'); rect(g, 19, 13, 5, 1, 'x');
    put(g, 16, 0, '1'); put(g, 17, 0, '1');
    put(g, 19, 9, 'A'); put(g, 13, 9, 'G'); put(g, 15, 12, 'H'); put(g, 10, 12, 'B'); put(g, 23, 12, 'C'); put(g, 14, 2, 'F');
    put(g, 21, 8, 'K'); put(g, 6, 22, 'J'); put(g, 31, 20, 'L'); put(g, 2, 23, 'N'); put(g, 13, 17, 'D'); put(g, 29, 9, 'E');
    put(g, 20, 12, 'T'); put(g, 21, 12, 'T');
    return out(g);
  },
  links: {
    1: { to: 'wald1', id: '1', look: ':', lock: () => flag('wilma_talk') ? null : (flag('riss') ? 'Ich sollte zuerst mit Ältester Wilma sprechen.' : 'Erst zum Glockenturm – Opa wartet!') },
    2: { to: 'lio_haus', id: '1', look: 'd' }, 3: { to: 'wilma_haus', id: '1', look: 'd' }, 4: { to: 'laden_moos', id: '1', look: 'd' }, 5: { to: 'berta_haus', id: '1', look: 'd' },
    6: { to: 'kath1', id: '1', look: 'd', lock: () => flag('kath_open') ? null : 'Die schwere Tür des Glockenturms ist verriegelt.' },
  },
  look: { '#': 'Der alte Glockenturm von Moosbach.', '~': 'Der Dorfteich. Früher quakten hier Frösche.' },
  ents: {
    A: { t: 'npc', name: 'Älteste Wilma', look: { hair: '#e8e8e8', shirt: '#6a4a8a', pants: '#4a3a5a', style: 'long', robe: '#4a2a6a' }, cond: () => !flag('ch5') || flag('bunt'), talk: async () => {
      if (flag('end')) return say('Älteste Wilma', 'Hörst du das? Vögel! Kinderlachen! Ich hätte nie gedacht, dass ich Lärm so vermissen würde.');
      if (flag('shard4')) return say('Älteste Wilma', '{P}… Du bist zurück! Und über uns hängt diese finstere Kathedrale.');
      if (flag('shard2')) return say('Älteste Wilma', 'Zwei Splitter schon! Die Kinder haben heute zum ersten Mal wieder gesungen. Leise – aber sie haben gesungen.');
      if (flag('shard1')) return say('Älteste Wilma', 'Ich sehe wieder Grün in den Blättern! Du schaffst das, {P}. Tamo wäre so stolz.');
      if (flag('wilma_talk')) return say('Älteste Wilma', 'Der Flüsterwald liegt im Norden. Folge Tamos Karte – und pass auf dich auf, Kind.');
      return say('Älteste Wilma', '…');
    } },
    G: { t: 'save' },
    H: { t: 'sign', text: 'Moosbach – Heimat der Glocke Ewigklang.|Norden: Flüsterwald.' },
    B: { t: 'npc', name: 'Bauer Henk', wander: 1, look: { hair: '#6a4a2a', shirt: '#7a8a3a', pants: '#4a3a2a', hat: '#c8a85a', beard: '#6a4a2a' }, talk: async () => {
      if (flag('ch5') && !flag('bunt')) return say(null, 'Henk steht reglos da. Grau wie Stein. Kein Atemzug ist zu hören.');
      if (flag('end')) return say('Bauer Henk', 'Meine Kühe muhen wieder! Ich hab vor Freude mitgemuht. Erzähl das bloß keinem.');
      if (!flag('riss')) return say('Bauer Henk', 'Morgen, {P}! Dein Opa ist schon zum Turm. Der Mann schläft nie, ich schwör\'s.');
      if (flag('shard1')) return say('Bauer Henk', 'Die Hähne krähen wieder. Ganz schief, aber sie krähen!');
      return say('Bauer Henk', 'Seit die Glocke gesprungen ist, hör ich meine eigenen Schritte nicht mehr richtig. Als wär die Welt in Watte gepackt.');
    } },
    C: { t: 'npc', name: 'Pia', wander: 1, look: { hair: '#f0c040', shirt: '#e06a6a', pants: '#5a3a5a', style: 'long' }, talk: async () => {
      if (flag('ch5') && !flag('bunt')) return say(null, 'Pia ist mitten im Hüpfen erstarrt. Ihr Schatten bewegt sich nicht.');
      if (flag('end')) return say('Pia', 'Ich hab ein Lied erfunden! Es heißt »{P} haut die Stille weg«. Willst du\'s hören? Lalalaaa!');
      if (!flag('riss')) return say('Pia', 'Morgen ist Glockenfest! Ich darf die kleine Trommel spielen!');
      return say('Pia', 'Ich kann meine Trommel nicht mehr hören … Bringst du die Töne zurück, {P}?');
    } },
    F: { t: 'npc', name: 'Wache Rolf', look: { hair: '#3a2a1a', shirt: '#8a8a9a', pants: '#3a3a4a', hat: '#5a5a6a' }, talk: async () => {
      if (flag('ch5') && !flag('bunt')) return say(null, 'Rolf hält seinen Speer. Erstarrt, mit offenem Mund.');
      if (!flag('wilma_talk')) return say('Wache Rolf', 'Der Weg nach Norden führt in den Flüsterwald. Im Moment lass ich keinen durch.');
      return say('Wache Rolf', 'Pass auf im Wald. Graue Viecher überall. Und nimm Heiltränke mit – Greta verkauft welche.');
    } },
    K: { t: 'item', spr: 'bell', cond: () => flag('riss') && !flag('end'), use: async () => say(null, 'Die Ewigklang. Ein tiefer Riss zieht sich durch das Metall. Fünf leere Fassungen, wo einst die Klangsplitter saßen.') },
    J: { t: 'item', spr: 'cat', cond: () => flag('q_katze') && !flag('katze_found'), use: async () => { AU.sfx('ok'); await say(null, 'Eine rote Katze döst im hohen Gras.|… Miau?|Du nimmst Muffin vorsichtig auf den Arm.'); setf('katze_found'); obj(S.obj); } },
    L: { t: 'chest', id: 'moos1', item: 'bombe', n: 2 },
    N: NB(1),
    D: { t: 'npc', name: 'Junge Fynn', wander: 1, look: { hair: '#2a1a1a', shirt: '#4aa06a', pants: '#3a3a5a', style: 'spiky' }, talk: async () => {
      if (flag('ch5') && !flag('bunt')) return say(null, 'Fynn ist erstarrt, eine Steinschleuder in der Hand.');
      if (flag('end')) return say('Junge Fynn', 'Ich werd später auch Kartograf! Oder Glockengießer. Oder beides!');
      return say('Junge Fynn', 'Wusstest du, dass man mit der Ausrüstung von Ole stärker wird? Er schmiedet hinten im Laden. Und im Kampf: Abwehr halbiert den Schaden!');
    } },
    E: { t: 'npc', name: 'Musikant Edo', look: { hair: '#8a5a3a', shirt: '#3a5aa0', pants: '#2a2a3a', hat: '#a03a3a' }, talk: async () => {
      if (flag('ch5') && !flag('bunt')) return say(null, 'Edo hält seine Fidel, den Bogen mitten im Strich erstarrt.');
      if (flag('end')) return say('Musikant Edo', 'Heute Abend spiel ich bis die Saiten glühen!');
      if (!flag('riss')) return say('Musikant Edo', 'Ich übe fürs Fest! Hör mal … *fiedel fiedel*');
      return say('Musikant Edo', 'Hörst du die Musik? Nur noch eine einzige, dünne Melodie. Als hätte jemand alle anderen Stimmen gestohlen.|Wenn du die Klangsplitter findest … vielleicht kommen sie zurück.');
    } },
    T: { t: 'npc', name: 'Stummling', look: null, cond: () => false },
  },
  onEnter: async () => {
    if (flag('zettel') && !flag('riss')) {
      await sleep(400);
      await say('Musikant Edo', 'Gleich ist es so weit! Tamo schlägt die Ewigklang zum Stimmen an!');
      AU.sfx('bell'); await sleep(1600);
      await say(null, 'DONNNG …');
      AU.sfx('boom'); shake(1); flash('#fff', .8); music(null);
      await sleep(900);
      await say(null, 'KRRRRACK!');
      AU.sfx('boom'); shake(1.2); flash('#555', 1.5);
      delete S.flags.bunt; setf('riss'); updateSat(); await sleep(1500);
      music('silence');
      await say('{P}', 'Was … was war das? Alles ist so … grau.');
      await say(null, 'Die Farben verblassen. Selbst das Vogelzwitschern bricht ab, wie abgeschnitten.');
      const w = ent('A'); await moveEnt(w, 'l'); w.dir = 'l';
      await say('Älteste Wilma', '{P}! Die Glocke … sie ist gesprungen und vom Turm gestürzt!|Und dein Großvater war dort oben!');
      await say('{P}', 'Opa?! Ist er verletzt?');
      await say('Älteste Wilma', 'Er ist … fort. Ich bin hinaufgestiegen. Da war nur noch das hier.');
      AU.sfx('chest'); addItem('karte');
      await say(null, 'Du erhältst Tamos Karte!');
      await say('Älteste Wilma', 'Ich hab ihn gesehen, {P}. Einen Mann im schwarzen Mantel, auf der Turmspitze. Er hob einen Taktstock – und die Glocke schrie auf.|Dann waren beide verschwunden. Der Mann … und Tamo.');
      await say('Älteste Wilma', 'Siehst du die fünf leeren Fassungen in der Glocke? Die Klangsplitter wurden herausgerissen und in alle Winde verstreut.|Ohne sie verstummt die Welt. Erst die Farben, dann die Musik … dann die Herzen.');
      shake(.4); AU.sfx('hurt');
      await say(null, 'Aus dem Riss der Glocke kriechen graue, zitternde Wesen!');
      await battle(['stumm', 'stumm'], { intro: 'Stummlinge kriechen aus dem Riss der Glocke!', noFlee: true });
      await say('Älteste Wilma', 'Stummlinge … Kreaturen der Stille. Gut gekämpft, Kind.|Sieh dir die Karte an: Tamo hat fünf Orte markiert. Der erste liegt im Flüsterwald, gleich im Norden.|Ich glaube, er hat geahnt, dass so etwas passieren könnte.');
      await say('{P}', 'Dann gehe ich. Ich finde die Splitter – und Opa.');
      await say('Älteste Wilma', 'Nimm das. Und kauf dir bei Greta Proviant. Der Kristall dort drüben heilt dich und bewahrt deinen Fortschritt.');
      await give('gold', 100);
      setf('wilma_talk'); setf('q_katze_hint');
      obj('Reise nach Norden in den Flüsterwald.');
      music('village');
    }
  },
};

M.wilma_haus = {
  name: 'Wilmas Haus', theme: 'interior', music: 'village', noBanner: true,
  grid: ['############', '#uu__yy__uu#', '#__________#', '#____qq____#', '#____A_____#', '#n________B#', '#n_________#', '#__________#', '#####1######'],
  links: { 1: { to: 'moosbach', id: '3', look: 'n' } },
  look: { u: 'Chroniken von Moosbach. Ein Kapitel heißt »Das Unglück am Glockenfest«. Die Seiten sind herausgerissen.' },
  ents: {
    A: { t: 'npc', name: 'Großvater Jost', look: { hair: '#c8c8c8', shirt: '#5a6a8a', pants: '#3a3a4a', style: 'bald', beard: '#e8e8e8' }, talk: async () => {
      if (flag('ch5') && !flag('bunt')) return say(null, 'Jost sitzt erstarrt am Tisch. Selbst sein Tee dampft nicht mehr.');
      if (flag('shard3')) return say('Großvater Jost', 'Ein Unglück am Glockenfest? Ja … vor achtzehn Jahren. Ein kleines Mädchen fiel in den Fluss, mitten im Festtrubel.|Keiner hat ihre Rufe gehört. Die Musik war zu laut. Man hat sie nie gefunden.|Ihr Bruder war ein Schüler von Tamo. Ein begabter Junge. Danach … hat er nie wieder gespielt.');
      return say('Großvater Jost', 'Tamo und ich, wir waren mal jung und dumm. Er wollte jede Ecke der Welt kartieren. Ich wollte nur meinen Tee.|Hm. Ich hab meinen Tee bekommen.');
    } },
    B: { t: 'chest', id: 'wil1', item: 'aether', n: 1 },
  },
};
M.laden_moos = {
  name: 'Gretas Krämerei', theme: 'interior', music: 'village', noBanner: true,
  grid: ['############', '#uuu____uuu#', '#_A_____B__#', '#qqq____qqq#', '#__________#', '#__________#', '#____C_____#', '#__________#', '#####1######'],
  links: { 1: { to: 'moosbach', id: '4', look: 'n' } },
  ents: {
    A: { t: 'npc', name: 'Greta', look: { hair: '#a04a2a', shirt: '#c8a040', pants: '#5a3a2a', style: 'long' }, talk: async () => {
      if (flag('ch5') && !flag('bunt')) return say(null, 'Greta ist hinter der Theke erstarrt, ein Glas in der Hand.');
      await say('Greta', 'Willkommen! Für Abenteurer hab ich immer was da.'); await shop(['trank', 'aether', 'bombe', 'feder'], 'Greta');
    } },
    B: { t: 'npc', name: 'Schmied Ole', look: { hair: '#3a2a1a', shirt: '#6a6a6a', pants: '#3a2a1a', style: 'bald', beard: '#3a2a1a' }, talk: async () => {
      if (flag('ch5') && !flag('bunt')) return say(null, 'Ole steht erstarrt am Amboss.');
      await say('Schmied Ole', 'Hmpf. Willst stärker werden? Ich kann Eisenklingen und Lederwesten. Für mehr fehlt mir hier das Erz.'); await smith(1);
    } },
    C: { t: 'npc', name: 'Kundin Lene', wander: 1, look: { hair: '#5a3a5a', shirt: '#6aa0c0', pants: '#3a4a5a', style: 'long' }, talk: 'Knallnüsse explodieren im Kampf und treffen alle Gegner. Praktisch, wenn man umzingelt ist!' },
  },
};
M.berta_haus = {
  name: 'Bertas Stube', theme: 'interior', music: 'village', noBanner: true,
  grid: ['##########', '#uu___yy_#', '#________#', '#__q_A___#', '#________#', '#nn____B_#', '#nn______#', '####1#####'],
  links: { 1: { to: 'moosbach', id: '5', look: 'n' } },
  ents: {
    A: { t: 'npc', name: 'Oma Berta', look: { hair: '#d8d8d8', shirt: '#a85a7a', pants: '#5a3a4a', style: 'long' }, talk: async () => {
      if (flag('ch5') && !flag('bunt')) return say(null, 'Berta sitzt erstarrt im Sessel. Auf ihrem Schoß liegt Muffin – ebenso grau.');
      if (flag('q_katze_done')) return say('Oma Berta', 'Muffin schnurrt wieder. Also … ich glaube, sie schnurrt. Hören kann man\'s ja kaum.|Danke dir, Kind.');
      if (flag('katze_found')) {
        await say('Oma Berta', 'MUFFIN! Mein Schatz! Wo warst du denn?!|Danke, {P}! Hier, das hat mein seliger Mann immer für Notfälle aufgehoben.');
        setf('q_katze_done'); await give('feder', 1); await give('gold', 80); return;
      }
      if (!flag('riss')) return say('Oma Berta', 'Ach, {P}. Hast du meine Muffin gesehen? Ach, die kommt schon wieder.');
      if (!flag('q_katze')) { await say('Oma Berta', 'Seit dem Knall ist meine Katze Muffin verschwunden! Sie versteckt sich bestimmt im hohen Gras im Süden des Dorfes.|Aber da lauern jetzt diese grauen Biester … Kannst du nach ihr sehen?'); setf('q_katze'); toast('Nebenaufgabe: Muffin ist weg!'); return; }
      return say('Oma Berta', 'Muffin ist bestimmt im hohen Gras im Süden. Sie liebt es da.');
    } },
    B: { t: 'chest', id: 'ber1', item: 'trank', n: 1 },
  },
};

// ===== Chapter 1: Flüsterwald =====
M.wald1 = {
  name: 'Flüsterwald', theme: 'forest', music: 'forest', enc: { area: 'wald', gap: 16 },
  build() {
    const g = grid(32, 30, '.'); frameG(g, 't', 2);
    scatter(g, 't', 160, 21); scatter(g, ',', 60, 4); scatter(g, '"', 20, 8);
    rect(g, 15, 20, 2, 10, ':'); rect(g, 8, 20, 9, 2, ':'); rect(g, 8, 8, 2, 14, ':'); rect(g, 8, 8, 17, 2, ':'); rect(g, 23, 0, 2, 10, ':');
    rect(g, 9, 14, 23, 2, ':');
    rect(g, 3, 22, 5, 5, ','); rect(g, 18, 22, 7, 4, ','); rect(g, 11, 3, 7, 4, ','); rect(g, 25, 17, 5, 5, ',');
    rect(g, 10, 16, 5, 4, '.'); rect(g, 25, 4, 5, 1, ','); rect(g, 26, 10, 3, 3, '.');
    put(g, 15, 29, '1'); put(g, 16, 29, '1'); put(g, 23, 0, '2'); put(g, 24, 0, '2'); put(g, 31, 14, '3'); put(g, 31, 15, '3');
    put(g, 12, 20, 'M'); put(g, 12, 21, 'M'); put(g, 12, 17, 'N'); put(g, 11, 16, 'O'); put(g, 13, 16, 'Q');
    put(g, 10, 12, 'C'); put(g, 29, 4, 'D'); put(g, 21, 6, 'S'); put(g, 27, 11, 'E'); put(g, 20, 7, '.'); put(g, 21, 7, '.');
    put(g, 6, 24, 'F'); put(g, 17, 12, 'H'); put(g, 30, 13, 't'); put(g, 30, 16, 't');
    return out(g);
  },
  links: {
    1: { to: 'moosbach', id: '1', look: ':' }, 2: { to: 'wald2', id: '1', look: ':' },
    3: { to: 'kueste', id: '1', look: ':', lock: () => flag('shard1') ? null : 'Dicke, graue Dornenranken versperren den Pfad nach Osten. Sie pulsieren … als würden sie atmen.' },
  },
  ents: {
    M: { t: 'trig', cond: () => !flag('mara'), run: async () => {
      music(null);
      await say(null, 'Zwischen den Bäumen erklingt eine Laute – die erste echte Musik seit dem Glockenriss!');
      music('lullaby');
      await say('???', 'Weg da, ihr grauen Kleckse! Ihr kriegt meine Laute nicht!');
      await say('{P}', 'Da wird jemand angegriffen!');
      await battle(['gstumm', 'stumm'], { intro: 'Du springst dazwischen!', noFlee: true, after: 'forest' });
      setf('mara'); join('mara');
      await say('???', 'Puh! Das war knapp. Danke dir!|Ich bin Mara. Fahrende Bardin, Liedersammlerin, gelegentlich in Schwierigkeiten.');
      await say('{P}', 'Ich bin {P} aus Moosbach. Die Glocke ist gesprungen und mein Großvater ist verschwunden.');
      await say('Mara', 'Die Glocke? Deshalb klingt die Welt so falsch!|Weißt du … ich hab kein Gedächtnis an meine Kindheit. Nur eine einzige Melodie, die ich immer im Kopf habe.|Seit dem Riss summt sie lauter in mir als je zuvor. Als würde sie mich irgendwohin rufen.');
      await say('Mara', 'Ich komm mit dir! Ich kann heilen – mit Liedern. Und wer weiß, vielleicht find ich unterwegs heraus, woher mein Lied stammt.');
      AU.sfx('lvl'); await say(null, 'Mara schließt sich dem Team an!|(Mara kann mit »Fähigkeit« heilen – auch außerhalb des Kampfes über das Menü.)');
      obj('Folge dem Pfad tiefer in den Flüsterwald (Norden).');
      music('forest');
    } },
    N: { t: 'npc', name: 'Mara', look: HEROES.mara.look, cond: () => !flag('mara'), dir: 'u' },
    O: { t: 'mon', spr: 'slime', pal: 'green', cond: () => !flag('mara') },
    Q: { t: 'mon', spr: 'slime', pal: 'gray', cond: () => !flag('mara') },
    C: { t: 'chest', id: 'w1a', item: 'trank', n: 2 },
    D: NB(2),
    E: { t: 'chest', id: 'w1b', item: 'aether', n: 1 },
    F: { t: 'chest', id: 'w1c', item: 'gold', n: 120 },
    S: { t: 'save' },
    H: { t: 'npc', name: 'Pilzsammler Ruben', look: { hair: '#5a4a2a', shirt: '#8a5a3a', pants: '#4a3a2a', hat: '#c84a3a' }, talk: async () => {
      if (flag('shard1')) return say('Pilzsammler Ruben', 'Die Dornen im Osten sind verschwunden! Dahinter liegt der Küstenpfad nach Salzbrise.');
      return say('Pilzsammler Ruben', 'Psst. Im Hain der Steine weiter nördlich steht die Uralte Linde. Sie flüstert Melodien.|Mein Opa sagte immer: Wer ihr Lied nachspielt, dem öffnet der Wald seine Wurzeln.');
    } },
  },
};

M.wald2 = {
  name: 'Hain der Steine', theme: 'forest', music: 'forest', enc: { area: 'wald', gap: 20 },
  build() {
    const g = grid(24, 22, '.'); frameG(g, 't', 2);
    scatter(g, 't', 70, 33); scatter(g, 'f', 30, 2);
    rect(g, 5, 6, 14, 12, '.'); scatter(g, 'f', 12, 6);
    rect(g, 11, 0, 2, 7, ':'); rect(g, 11, 17, 2, 5, ':');
    rect(g, 2, 18, 5, 2, ','); rect(g, 17, 18, 5, 2, ',');
    put(g, 11, 21, '1'); put(g, 12, 21, '1'); put(g, 11, 0, '2'); put(g, 12, 0, '2');
    put(g, 15, 7, 'L'); put(g, 7, 10, 'R'); put(g, 16, 10, 'Y'); put(g, 7, 14, 'G'); put(g, 16, 14, 'U');
    put(g, 11, 3, 'X'); put(g, 12, 3, 'X'); put(g, 4, 16, 'C'); put(g, 19, 7, 'D');
    return out(g);
  },
  links: { 1: { to: 'wald1', id: '2', look: ':' }, 2: { to: 'wald3', id: '1', look: ':' } },
  ents: {
    L: { t: 'mon', spr: 'tree', pal: 'green', big: 1, talk: async () => {
      if (flag('stones_ok')) return say('Uralte Linde', 'Geh nur, Kind des Kartografen. Das Herz des Waldes wartet. Es ist krank … sei sanft zu ihm.');
      if (!flag('linde1')) { await say('Uralte Linde', 'Hhhmmm … Lange hat niemand mehr mit mir gesprochen.|Die Stille hat dem Wald die Stimme geraubt. Der Hüter in seinem Herzen ist wahnsinnig geworden.|Willst du zu ihm, musst du die Steine wecken. Hör gut zu … und spiel mein Lied nach.'); setf('linde1'); }
      else await say('Uralte Linde', 'Hör noch einmal zu …');
      await hum();
      await say('Uralte Linde', 'Fünf Töne. Berühre die Steine in dieser Reihenfolge.');
      S.seq = [];
    } },
    R: { t: 'stone', note: 0, use: e => stone(e) }, Y: { t: 'stone', note: 1, use: e => stone(e) },
    G: { t: 'stone', note: 2, use: e => stone(e) }, U: { t: 'stone', note: 3, use: e => stone(e) },
    X: { t: 'gate', cond: () => !flag('stones_ok') },
    C: { t: 'chest', id: 'w2a', item: 'aether', n: 2 },
    D: { t: 'chest', id: 'w2b', item: 'bombe', n: 3 },
  },
  look: { 't': 'Die Bäume hier flüstern. Fast verstehst du Worte.' },
};
const LINDE_SEQ = [0, 2, 1, 3, 2];
async function hum() {
  const keys = ['R', 'Y', 'G', 'U'];
  for (const n of LINDE_SEQ) { const e = ent(keys[n]); e.lit = T + .45; AU.sfx('note' + n); await sleep(650); }
  await sleep(300);
}
async function stone(e) {
  if (flag('stones_ok')) { AU.sfx('note' + e.def.note); e.lit = T + .4; return; }
  S.seq = S.seq || []; S.seq.push(e.def.note); AU.sfx('note' + e.def.note); e.lit = T + .45;
  const k = S.seq.length - 1;
  if (S.seq[k] !== LINDE_SEQ[k]) { await sleep(300); AU.sfx('hurt'); S.seq = []; await say(null, 'Ein schiefer Ton! Die Steine verstummen. (Sprich mit der Linde, um das Lied nochmal zu hören.)'); return; }
  if (S.seq.length === LINDE_SEQ.length) {
    await sleep(500); setf('stones_ok'); S.seq = [];
    for (let i = 0; i < 4; i++) { AU.sfx('note' + i); await sleep(120); }
    AU.sfx('gate'); shake(.6);
    await say(null, 'Die Steine leuchten auf! Im Norden ziehen sich knarrend die Wurzeln zurück.');
    obj('Dring ins Herz des Waldes vor.');
  }
}

M.wald3 = {
  name: 'Herz des Waldes', theme: 'forest', music: 'forest',
  build() {
    const g = grid(20, 18, '.'); frameG(g, 't', 2);
    scatter(g, 't', 20, 44); scatter(g, ',', 10, 3);
    rect(g, 4, 3, 12, 9, '.'); rect(g, 9, 10, 2, 8, ':');
    put(g, 9, 17, '1'); put(g, 10, 17, '1');
    put(g, 9, 5, 'R'); put(g, 9, 9, 'Q'); put(g, 10, 9, 'Q'); put(g, 14, 13, 'S'); put(g, 10, 6, 'V');
    put(g, 5, 4, 'C');
    rect(g, 13, 12, 3, 3, '.'); put(g, 14, 13, 'S');
    return out(g);
  },
  links: { 1: { to: 'wald2', id: '2', look: ':' } },
  ents: {
    R: { t: 'mon', spr: 'tree', pal: 'moss', big: 1, cond: () => !flag('shard1') },
    Q: { t: 'trig', cond: () => !flag('shard1'), run: async () => {
      music(null);
      await say(null, 'Ein riesiges Wesen aus Moos und Wurzeln hebt sich vom Waldboden. In seiner Brust glimmt ein grünes Licht.');
      await say('Mara', 'Das ist der Hüter des Waldes … aber er ist ganz grau. Die Stille hat ihn verschlungen!');
      await say('Moosriese', 'STILL … ALLES … STILL …|KEIN … TON … MEHR …');
      await say('{P}', 'Er hat den Splitter! Mara, bereit?');
      await say('Mara', 'Bereit! Ich halte dich am Leben – du haust zu!');
      await battle(['moosriese'], { music: 'boss' });
      shake(.6);
      await say('Moosriese', '… Ah … ein Ton … ich höre … wieder …|Danke … kleine Stimmen …');
      setf('w_boss');
      await getShard(1, 'Grünklang');
      await say('Mara', '{P}, sieh nur! Die Blätter sind grün! Und hörst du? Ein Bass! Die Musik bekommt ihre Stimmen zurück!');
      setf('v1');
      await sleep(400); music('silence');
      await say('???', 'Wie rührend.');
      const v = ent('V'); v.dir = 'd';
      await say('Vael', 'Ein Kind und eine Bänkelsängerin. Das ist also alles, was Tamo mir entgegenstellt.');
      await say('{P}', 'Wer bist du? Wo ist mein Großvater?!');
      await say('Vael', 'Man nennt mich den Dirigenten. Mein Name ist Vael.|Tamo ist in Sicherheit – sicherer als jemals irgendwo. In der Stille.|Begreift ihr nicht? Jeder Ton ist ein Schrei, den niemand hört. Ich bringe der Welt endlich Ruhe.');
      await say('Mara', '… Diese Stimme. Warum kommt sie mir bekannt vor?');
      await say('Vael', 'Behalte deinen Splitter, Junge. Vier weitere warten. Und mit jedem, den du findest, kommst du mir nur näher.');
      AU.sfx('wind'); flash('#000', .6); setf('v1done'); await sleep(500);
      await say('Mara', 'Er ist weg … Dieser Mann macht mir Angst. Aber irgendwas an ihm … ist so traurig.');
      await say('{P}', 'Opa lebt. Das ist das Wichtigste. Laut der Karte liegt der nächste Splitter unter der Hafenstadt Salzbrise.|Die Dornen am Ostpfad des Waldes sollten jetzt weg sein.');
      obj('Nimm den Ostpfad im Flüsterwald nach Salzbrise.');
      music('forest');
    } },
    V: { t: 'npc', name: 'Vael', look: { hair: '#1a1a2a', shirt: '#2a2a3a', pants: '#1a1a2a', style: 'long', cape: '#100c1c', eyes: '#c0a0ff' }, cond: () => flag('v1') && !flag('v1done') },
    S: { t: 'save' },
    C: { t: 'chest', id: 'w3a', item: 'trank', n: 3 },
  },
};

M.kueste = {
  name: 'Küstenpfad', theme: 'village', music: 'town', enc: { area: 'kueste', gap: 18 },
  build() {
    const g = grid(42, 16, '.'); rect(g, 0, 0, 42, 2, 't'); rect(g, 0, 12, 42, 4, '~'); rect(g, 0, 10, 42, 2, 's');
    scatter(g, 't', 18, 61); scatter(g, ',', 50, 62); scatter(g, 'o', 10, 63, 's');
    rect(g, 0, 6, 42, 2, ':'); rect(g, 8, 2, 6, 3, ','); rect(g, 26, 8, 8, 2, ',');
    put(g, 0, 6, '1'); put(g, 0, 7, '1'); put(g, 41, 6, '2'); put(g, 41, 7, '2');
    put(g, 18, 5, 'A'); put(g, 33, 11, 'B'); put(g, 4, 3, 'C'); put(g, 22, 3, 'D');
    return out(g);
  },
  links: { 1: { to: 'wald1', id: '3', look: ':' }, 2: { to: 'salzbrise', id: '1', look: ':' } },
  ents: {
    A: { t: 'npc', name: 'Wanderin Ilka', look: { hair: '#3a5a8a', shirt: '#a07a4a', pants: '#4a4a3a', hat: '#5a7a3a', style: 'long' }, talk: 'Salzbrise liegt gleich im Osten. Seit dem Riss hängt dort ein Nebel, so dick, dass kein Schiff mehr ausläuft.|Der Leuchtturm ist erloschen, sagen sie.' },
    B: { t: 'item', spr: 'shell', cond: () => !flag('m1'), use: async () => { setf('m1'); AU.sfx('chest'); addItem('muschel'); await say(null, 'Du findest eine Glanzmuschel im Sand!'); } },
    C: { t: 'chest', id: 'k1', item: 'trank', n: 2 },
    D: { t: 'chest', id: 'k2', item: 'gold', n: 150 },
  },
};
