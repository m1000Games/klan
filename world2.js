// ===== Chapter 2: Salzbrise & Kristallmine =====
function fogOverlay(c, ox, oy) {
  if (flag('shard2')) return;
  c.fillStyle = 'rgba(220,226,236,.28)'; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(240,244,250,.22)';
  for (let i = 0; i < 9; i++) { const x = ((i * 57 + T * 8) % 420) - 60 - (ox * .3 % 40), y = (i * 31) % 240; c.fillRect(x, y, 70, 14); c.fillRect(x + 10, y - 6, 40, 6); }
}
const NPCL = {
  sailor: { hair: '#2a2a2a', shirt: '#e8e8f0', pants: '#2a3a6a', hat: '#2a3a6a', beard: '#3a3a3a' },
  rokko: { hair: '#8a3a1a', shirt: '#3a4a7a', pants: '#2a2a3a', hat: '#1a1a2a', beard: '#8a3a1a', belt: '#c8a040' },
};

M.salzbrise = {
  name: 'Hafenstadt Salzbrise', theme: 'town', music: 'town', overlay: fogOverlay,
  build() {
    const g = grid(40, 30, '.');
    rect(g, 0, 0, 40, 1, 't'); rect(g, 0, 0, 1, 30, 't');
    scatter(g, 'f', 30, 71); scatter(g, 't', 10, 72);
    rect(g, 30, 14, 10, 16, '~'); rect(g, 0, 25, 40, 5, '~'); rect(g, 0, 23, 30, 2, 's'); rect(g, 28, 13, 2, 10, 's');
    rect(g, 0, 10, 36, 2, ':'); rect(g, 14, 1, 2, 22, ':'); rect(g, 2, 19, 26, 1, ':'); rect(g, 35, 7, 1, 3, ':');
    house(g, 3, 3, 7, '2'); rect(g, 6, 7, 1, 3, ':');
    house(g, 18, 3, 6, '3'); rect(g, 21, 7, 1, 3, ':');
    house(g, 3, 14, 6, '4'); rect(g, 6, 18, 1, 1, ':');
    house(g, 18, 14, 5, '5'); rect(g, 20, 18, 1, 1, ':');
    rect(g, 34, 2, 3, 5, '#'); put(g, 35, 6, '6');
    rect(g, 16, 25, 2, 4, 'b'); rect(g, 30, 18, 5, 1, 'b');
    rect(g, 9, 12, 4, 1, 'x'); rect(g, 24, 12, 4, 1, 'x');
    put(g, 0, 10, '1'); put(g, 0, 11, '1');
    put(g, 17, 27, 'A'); put(g, 18, 28, 'B'); put(g, 33, 18, 'C'); put(g, 12, 13, 'S'); put(g, 11, 13, 'H');
    put(g, 25, 9, 'E'); put(g, 10, 21, 'F'); put(g, 33, 9, 'G'); put(g, 5, 24, 'M'); put(g, 38, 12, 'N'); put(g, 26, 21, 'O'); put(g, 27, 7, 'P');
    return out(g);
  },
  links: {
    1: { to: 'kueste', id: '2', look: ':' }, 2: { to: 'gasthaus', id: '1', look: 'd' }, 3: { to: 'laden_salz', id: '1', look: 'd' },
    4: { to: 'schmiede_salz', id: '1', look: 'd' }, 5: { to: 'albin_haus', id: '1', look: 'd' }, 6: { to: 'leuchtturm', id: '1', look: 'd' },
  },
  look: { '~': 'Das Meer liegt glatt und grau da. Keine Welle rauscht.', '#': 'Der Leuchtturm von Salzbrise.' },
  ents: {
    A: { t: 'npc', name: 'Kapitän Rokko', under: 'b', look: NPCL.rokko, dir: 'r', talk: async () => {
      if (!flag('shard2')) {
        if (!flag('rokko1')) {
          await say('Kapitän Rokko', 'Ahoi, Landratten. Wenn ihr ein Schiff sucht – vergesst es.|Seit der Nebel kam, läuft keiner aus. Ohne Leuchtfeuer findest du nicht mal deine eigene Hand.');
          await say('{P}', 'Wir müssen in die Wüste Sandharfe. Tamos Karte zeigt dort einen Tempel.');
          await say('Kapitän Rokko', 'Sandharfe? Drei Tage auf See. Bei dem Wetter? Nie im Leben.|Der Leuchtturm wird von den Kristallen der alten Mine darunter gespeist. Seit dem Glockenriss sind die alle dunkel. Und aus der Tiefe brüllt irgendwas.|Bringt das Leuchtfeuer zurück, und ich segle euch bis ans Ende der Welt. Ada, die Wärterin, kann euch in die Mine lassen.');
          setf('rokko1'); obj('Sprich mit Leuchtturmwärterin Ada (Nordosten).');
          return;
        }
        return say('Kapitän Rokko', 'Der Leuchtturm steht im Nordosten. Ada lässt euch in die Mine.');
      }
      if (flag('shard3') && !flag('shard4')) {
        await say('Kapitän Rokko', 'Wohin soll\'s gehen, Mannschaft?', true);
        const c = await ask(['Nach Sandharfe', 'Hierbleiben']); if (c === 0) await sail('hafen_sand'); return;
      }
      await say('Kapitän Rokko', 'Das Leuchtfeuer brennt, der Nebel ist weg! Ich steh zu meinem Wort. Bereit zum Ablegen nach Sandharfe?', true);
      const c = await ask(['Leinen los!', 'Noch nicht']);
      if (c === 0) await sail('hafen_sand');
    } },
    B: { t: 'item', spr: 'boat', under: '~' },
    C: { t: 'npc', name: 'Fischer Jolle', under: 'b', look: { hair: '#c8a060', shirt: '#4a8a8a', pants: '#3a3a3a', hat: '#e8d88a' }, dir: 'r', talk: async () => {
      if (flag('q_muschel_done')) return say('Fischer Jolle', 'Die Muschelkette ist fertig! Meine Frau hat geweint vor Freude. Und gelacht. Hören konnte man beides wieder!');
      if (!flag('q_muschel')) { await say('Fischer Jolle', 'Seit dem Nebel beißt kein Fisch. Aber Glanzmuscheln, die find ich noch …|Ich will meiner Frau eine Kette machen. Drei bräuchte ich noch. Eine an der Küste, eine hier am Strand, eine soll in der Mine liegen.|Bringst du mir welche? Ich zahl gut!'); setf('q_muschel'); toast('Nebenaufgabe: Glanzmuscheln'); return; }
      if ((S.inv.muschel || 0) >= 3) { take('muschel', 3); setf('q_muschel_done'); await say('Fischer Jolle', 'Drei Glanzmuscheln! Wie die glänzen! Hier, nimm das – ehrlich verdient.'); await give('gtrank', 3); await give('gold', 300); return; }
      return say('Fischer Jolle', `Du hast ${S.inv.muschel || 0} von 3 Muscheln. Schau an der Küste, am Strand hier und in der Mine!`);
    } },
    S: { t: 'save' },
    H: { t: 'sign', text: 'Salzbrise – Tor zum Meer.|Gasthaus »Zur Möwe« · Hafenmarkt · Schmiede · Haus des Komponisten Albin · Leuchtturm (NO)' },
    E: { t: 'npc', name: 'Matrose Kurt', wander: 1, look: NPCL.sailor, talk: async () => flag('shard2') ? say('Matrose Kurt', 'Endlich wieder Meeresrauschen! Ich hab vergessen, wie laut die Möwen sind. Herrlich nervig!') : say('Matrose Kurt', 'Der Nebel frisst sogar die Möwenschreie. Gruselig, sag ich dir.') },
    F: { t: 'npc', name: 'Kind Tilda', wander: 1, look: { hair: '#2a1a0a', shirt: '#f0a040', pants: '#4a3a6a', style: 'long' }, talk: async () => {
      if (inParty('brix')) return say('Kind Tilda', 'Ist das ein echter Golem?! Darf ich mal an seinem Zahnrad drehen?|Brix: »Nein.«|Oooch.');
      return say('Kind Tilda', 'Opa erzählt, in der Mine wohnt ein Eisenmann, der seit hundert Jahren schläft.');
    } },
    G: { t: 'npc', name: 'Wache Morten', look: { hair: '#4a3a2a', shirt: '#7a8aa0', pants: '#3a3a4a', hat: '#5a6a80' }, talk: async () => flag('shard2') ? say('Wache Morten', 'Seht euch das Leuchtfeuer an! Man sieht es bis zum Horizont!') : say('Wache Morten', 'Ada ist oben im Leuchtturm. Sie lässt nicht jeden in den Keller. Aber ihr seht nach Ärger aus. Von der guten Sorte.') },
    M: { t: 'item', spr: 'shell', cond: () => !flag('m2'), use: async () => { setf('m2'); AU.sfx('chest'); addItem('muschel'); await say(null, 'Du findest eine Glanzmuschel im Sand!'); } },
    N: NB(3),
    O: { t: 'npc', name: 'Altes Mütterchen Wena', look: { hair: '#e0e0e0', shirt: '#5a7a5a', pants: '#3a4a3a', style: 'long' }, talk: 'Hast du schon Albin besucht? Der arme Komponist hat seine Partitur verloren. Der Wind hat die Blätter über das ganze Land verstreut.|Acht Blätter. Wer die findet, dem wird er etwas Besonderes schenken, sagt er.' },
    P: { t: 'npc', name: 'Händler Bo', wander: 1, look: { hair: '#1a1a1a', shirt: '#8a3a8a', pants: '#3a2a3a', hat: '#c8a040' }, talk: 'Psst! Ein Tipp vom Profi: Großer Trank heilt 200 KP. Im Hafenmarkt, gleich nebenan. Die Phönixfeder holt Erschöpfte zurück!' },
  },
};
const SAILPOS = { hafen_sand: { x: 11, y: 12, dir: 'u' }, salzbrise: { x: 17, y: 26, dir: 'u' } };
async function sail(to) {
  await say('Kapitän Rokko', 'Alle Mann an Bord! Und haltet eure Mägen fest!');
  music(null); await fade(1, 600); AU.sfx('wind'); await sleep(900); AU.sfx('wind'); await sleep(900);
  await warp(to, SAILPOS[to], true); await fade(0, 600);
  if (to === 'hafen_sand' && !flag('sand_arr')) {
    setf('sand_arr');
    await say('Kapitän Rokko', 'Land in Sicht! Willkommen in Sandharfe. Hier singen die Dünen, sagt man – wenn der Wind richtig weht.|Ich warte am Steg. Sprecht mich an, wenn ihr zurück wollt.');
    obj('Durchquere die Wüste und finde die Oase.');
  }
}

M.gasthaus = {
  name: 'Gasthaus »Zur Möwe«', theme: 'interior', music: 'town', noBanner: true,
  grid: ['##############', '#uu_yy__yy_uu#', '#____________#', '#_qq____qq___#', '#____________#', '#qqqqq_______#', '#_A_____C____#', '#____________#', '#______B_____#', '######1#######'],
  links: { 1: { to: 'salzbrise', id: '2', look: 'n' } },
  ents: {
    A: { t: 'npc', name: 'Wirtin Marlene', look: { hair: '#c84a2a', shirt: '#e8e0d0', pants: '#6a3a2a', style: 'long' }, dir: 'u', talk: async () => {
      await inn(30, 'Wirtin Marlene');
      if (!flag('q_brief') && flag('shard2')) {
        await say('Wirtin Marlene', 'Ach, ihr segelt nach Sandharfe? Könntet ihr meiner Schwester Samira in der Oase einen Brief bringen? Seit dem Nebel kam keine Post mehr durch.');
        addItem('brief'); setf('q_brief'); AU.sfx('chest'); await say(null, 'Du erhältst den Brief an Oase!'); toast('Nebenaufgabe: Ein Brief für die Oase');
      }
    } },
    C: { t: 'npc', name: 'Reisende Juna', wander: 1, look: { hair: '#3a2a4a', shirt: '#4a6a4a', pants: '#3a3a3a', hood: '#5a4a3a' }, talk: async () => {
      if (inParty('mara')) return say('Reisende Juna', 'Deine Freundin, die Bardin … ihre Melodie. Die hab ich schon mal gehört. Vor vielen Jahren, in Moosbach, beim Glockenfest.|Ein Junge spielte sie auf einer Flöte, für ein kleines Mädchen. Seltsam, dass mir das jetzt einfällt.');
      return say('Reisende Juna', 'Ich reise seit Jahren. Und so still wie jetzt war die Welt noch nie.');
    } },
    B: { t: 'chest', id: 'gh1', item: 'aether', n: 2 },
  },
};
M.laden_salz = {
  name: 'Hafenmarkt', theme: 'interior', music: 'town', noBanner: true,
  grid: ['############', '#uuu____uuu#', '#_A________#', '#qqq_______#', '#__________#', '#______C___#', '#__________#', '#####1######'],
  links: { 1: { to: 'salzbrise', id: '3', look: 'n' } },
  ents: {
    A: { t: 'npc', name: 'Händlerin Pina', look: { hair: '#f0d070', shirt: '#3a8ab0', pants: '#2a3a5a', style: 'long' }, talk: async () => { await say('Händlerin Pina', 'Frische Ware vom Hafen! Na ja … frisch wie vor dem Nebel.'); await shop(['trank', 'gtrank', 'aether', 'feder', 'bombe'], 'Pina'); } },
    C: { t: 'npc', name: 'Seemann Hal', wander: 1, look: NPCL.sailor, talk: 'Knallnüsse sind gut gegen Gruppen. In der Mine laufen Kristallkrabben gern im Rudel herum.' },
  },
};
M.schmiede_salz = {
  name: 'Schmiede »Ambossklang«', theme: 'interior', music: 'town', noBanner: true,
  grid: ['############', '#qq______uu#', '#_A________#', '#__________#', '#__________#', '#__________#', '#__________#', '#####1######'],
  links: { 1: { to: 'salzbrise', id: '4', look: 'n' } },
  ents: {
    A: { t: 'npc', name: 'Schmiedin Hedda', look: { hair: '#2a2a2a', shirt: '#8a3a2a', pants: '#3a2a1a', style: 'short', belt: '#5a3a1a' }, talk: async () => {
      await say('Schmiedin Hedda', 'Mein Hammer klingt nicht mehr. Aber er trifft noch. Was soll\'s sein?'); await smith(flag('shard2') ? 3 : 2);
    } },
  },
};
M.albin_haus = {
  name: 'Haus des Komponisten', theme: 'interior', music: 'town', noBanner: true,
  grid: ['##########', '#uu___uuu#', '#___A____#', '#__qq____#', '#________#', '#n______B#', '#n_______#', '####1#####'],
  links: { 1: { to: 'salzbrise', id: '5', look: 'n' } },
  ents: {
    A: { t: 'npc', name: 'Komponist Albin', look: { hair: '#e8e8e8', shirt: '#2a2a4a', pants: '#1a1a2a', style: 'long', beard: '#e8e8e8' }, talk: async () => {
      const n = nbCount();
      if (!flag('q_noten')) { await say('Komponist Albin', 'Ach … Besuch. Verzeiht die Unordnung.|Ich schrieb mein Lebenswerk, ein Requiem für die Glocke von Moosbach. Dann kam der Riss – und ein Windstoß riss mir die acht Blätter aus der Hand.|Sie sind über das ganze Land verstreut. Bringt ihr mir, was ihr findet?'); setf('q_noten'); toast('Nebenaufgabe: Albins Partitur'); }
      if (n >= 8 && !flag('q_noten_done')) {
        await say('Komponist Albin', 'Alle acht! Mein Requiem … es ist vollständig!|Hört zu …'); music('lullaby'); await sleep(2500);
        await say('Komponist Albin', 'Diese Klinge hat mein Großvater aus dem Metall einer alten Glocke geschmiedet. Ihr verdient sie.');
        S.party[0].wpn = 5; setf('q_noten_done'); AU.sfx('lvl'); await say(null, `${S.pname} erhält die Klangklinge!`);
        await give('elixier', 2); music('town'); return;
      }
      if (n >= 4 && !flag('nb4r')) { setf('nb4r'); await say('Komponist Albin', 'Vier Blätter! Die Hälfte! Mein Herz tanzt. Hier, als Dank.'); await give('mtrank', 2); await give('gold', 500); return; }
      if (flag('q_noten_done')) return say('Komponist Albin', 'Wenn die Glocke wieder klingt, spiele ich mein Requiem in Moosbach. Versprochen.');
      return say('Komponist Albin', `Ihr habt ${n} von 8 Blättern gefunden. ${n < 4 ? 'Bei vier habe ich ein Geschenk für euch.' : 'Bei acht wartet mein größter Schatz.'}`);
    } },
    B: { t: 'chest', id: 'alb1', item: 'trank', n: 3 },
  },
};
M.leuchtturm = {
  name: 'Leuchtturm', theme: 'interior', music: 'town', noBanner: true,
  grid: ['##########', '#j______j#', '#________#', '#___A____#', '#________#', '#________#', '#________#', '####1#####'],
  links: { 1: { to: 'salzbrise', id: '6', look: 'n' }, 2: { to: 'mine1', id: '1', look: 'j', lock: () => flag('ada') ? null : 'Eine schwere Falltür. Sie ist verriegelt.' } },
  build() { const r = this.grid.slice(); r[1] = '#2______j#'; return r; },
  look: { j: 'Die Treppe nach oben zur Laterne. Das Leuchtfeuer ist erloschen.' },
  ents: {
    A: { t: 'npc', name: 'Wärterin Ada', look: { hair: '#7a7a7a', shirt: '#3a5a7a', pants: '#2a2a3a', style: 'long', hat: '#2a3a5a' }, talk: async () => {
      if (flag('shard2')) return say('Wärterin Ada', 'Das Leuchtfeuer brennt heller als je zuvor. Danke, ihr drei.');
      if (!flag('ada')) {
        await say('Wärterin Ada', 'Ihr wollt in die Mine? Da unten haust etwas. Es frisst die Kristalle – ihren Klang, ihr Licht.|Ohne Kristalle kein Leuchtfeuer. Ohne Leuchtfeuer kein Schiff.|… Ihr meint es ernst, was? Gut. Die Falltür links führt hinab. Seid vorsichtig.');
        setf('ada'); obj('Steig durch die Falltür in die Kristallmine hinab.'); return;
      }
      return say('Wärterin Ada', 'Die Falltür links in der Ecke führt in die Mine. Viel Glück.');
    } },
  },
};

M.mine1 = {
  name: 'Kristallmine', theme: 'cave', music: 'cave', enc: { area: 'mine', all: 1, gap: 20 },
  build() {
    const g = grid(24, 20, '#');
    rect(g, 10, 13, 2, 7, 'g'); rect(g, 3, 8, 17, 6, 'g'); rect(g, 2, 2, 5, 7, 'g'); rect(g, 15, 1, 2, 8, 'g'); rect(g, 19, 4, 3, 5, 'g'); rect(g, 17, 5, 3, 1, 'g');
    scatter(g, 'k', 12, 81, 'g'); rect(g, 10, 13, 2, 7, 'g'); rect(g, 3, 10, 17, 2, 'g'); rect(g, 15, 1, 2, 8, 'g');
    put(g, 10, 19, '1'); put(g, 11, 19, '1'); put(g, 15, 0, '2'); put(g, 16, 0, '2');
    put(g, 8, 9, 'R'); put(g, 3, 3, 'C'); put(g, 20, 5, 'D'); put(g, 18, 12, 'M'); put(g, 5, 12, 'S'); put(g, 15, 3, 'X'); put(g, 16, 3, 'X');
    return out(g);
  },
  links: { 1: { to: 'leuchtturm', id: '2', look: 'j' }, 2: { to: 'mine2', id: '1', look: 'g' } },
  ents: {
    R: { t: 'npc', name: 'Brix', look: HEROES.brix.look, cond: () => !flag('brix'), talk: async () => {
      await say(null, 'Ein großer Golem aus Messing und Eisen sitzt reglos an der Wand. In seiner Brust steckt eine Spieluhr – stumm.');
      await say('Mara', 'Warte … da ist eine Walze mit Noten drauf. Er läuft mit Musik! Lass mich was probieren.');
      music('lullaby'); await say(null, 'Mara spielt ihre Melodie. Die Walze in der Brust des Golems beginnt sich zu drehen …'); await sleep(1200);
      AU.sfx('lvl'); flash('#40e0f0', .4);
      await say('???', 'KLACK. … SYSTEME … ERWACHEN. Melodie … erkannt.|Ich bin Brix. Hüter der Kristallmine. Dienstjahr: einhundertunddrei.');
      await say('{P}', 'Ein sprechender Golem! Brix, was ist mit der Mine passiert?');
      await say('Brix', 'Der Kristallwurm. Einst ein harmloser Kristallfresser. Dann fiel ein leuchtender Splitter in sein Nest.|Er fraß die Stille mit. Seitdem frisst er alles Licht. Ich versuchte ihn aufzuhalten. Meine Spieluhr lief ab.');
      await say('Brix', 'Ihr sucht den Splitter? Dann gehe ich mit euch. Ich habe einen Auftrag zu Ende zu bringen.|Außerdem: Der Weg nach Norden ist verschüttet. Ich räume ihn.');
      join('brix'); setf('brix'); AU.sfx('boom'); shake(.6);
      await say(null, 'Brix schließt sich dem Team an!|Mit einem Hieb sprengt er die Felsen im nördlichen Gang beiseite.');
      obj('Finde den Kristallwurm in der Tiefe der Mine.'); music('cave');
    } },
    X: { t: 'item', spr: 'block', cond: () => !flag('brix'), use: async () => say(null, 'Schwere Felsbrocken versperren den Gang. Allein bekommst du die niemals weg.') },
    C: NB(4),
    D: { t: 'chest', id: 'm1a', item: 'gtrank', n: 2 },
    M: { t: 'item', spr: 'shell', cond: () => !flag('m3'), use: async () => { setf('m3'); AU.sfx('chest'); addItem('muschel'); await say(null, 'Zwischen den Kristallen glänzt eine Glanzmuschel! Wie kommt die denn hierher?'); } },
    S: { t: 'save' },
  },
};
M.mine2 = {
  name: 'Kristallmine – Druckkammer', theme: 'cave', music: 'cave', enc: { area: 'mine', all: 1, gap: 26 },
  grid: [
    '########22########',
    '########XX########',
    '#gggggggggggggggg#',
    '#gpggggg##gggggpg#',
    '#gggggggggggggggg#',
    '#ggg#gggggggg#ggg#',
    '#ggggBggggggBgggg#',
    '#gggggg#gg#gggggg#',
    '#gggggggBgggggggg#',
    '#gggggggggggggggg#',
    '#ggggg######ggggg#',
    '#gggggggpgggggggg#',
    '#gggkggggggggggSg#',
    '########11########'],
  links: { 1: { to: 'mine1', id: '2', look: 'g' }, 2: { to: 'mine3', id: '1', look: 'g' } },
  onEnter: async () => { if (!flag('mine_tip')) { setf('mine_tip'); await say('Brix', 'Druckplatten. Die alten Minenarbeiter haben das Tor damit gesichert. Schiebt die Steinblöcke auf alle drei Platten.|Wenn ein Block feststeckt: Raum verlassen und wieder betreten. Dann stehen sie wieder an ihrem Platz.'); } },
  onPlates: async () => { if (flag('mine_gate')) return; setf('mine_gate'); AU.sfx('gate'); shake(.5); await say(null, 'Ein Rumpeln! Das Tor im Norden hebt sich.'); },
  ents: { B: { t: 'block', cond: () => !flag('mine_gate') || true }, X: { t: 'gate', cond: () => !flag('mine_gate') }, S: { t: 'save' } },
};
M.mine3 = {
  name: 'Nest des Kristallwurms', theme: 'cave', music: 'cave',
  build() {
    const g = grid(20, 16, '#'); rect(g, 3, 2, 14, 9, 'g'); rect(g, 9, 10, 2, 6, 'g'); scatter(g, 'k', 16, 91, 'g'); rect(g, 6, 4, 8, 6, 'g'); rect(g, 9, 10, 2, 6, 'g');
    put(g, 9, 15, '1'); put(g, 10, 15, '1'); put(g, 9, 4, 'R'); put(g, 9, 11, 'Q'); put(g, 10, 11, 'Q'); put(g, 4, 9, 'C');
    return out(g);
  },
  links: { 1: { to: 'mine2', id: '2', look: 'g' } },
  ents: {
    R: { t: 'mon', spr: 'worm', pal: 'cyan', big: 1, cond: () => !flag('shard2') },
    C: { t: 'chest', id: 'm3a', item: 'feder', n: 1 },
    Q: { t: 'trig', cond: () => !flag('shard2'), run: async () => {
      music(null); shake(.8); AU.sfx('boom');
      await say(null, 'Der Boden bebt. Ein gewaltiger Wurm aus Kristall windet sich aus dem Gestein. Sein Inneres glüht in einem tiefen, kalten Blau.');
      await say('Brix', 'Der Kristallwurm. Ziel erfasst. Ich decke euch mit dem Eisenwall.');
      await say('Mara', 'Ich spiel so laut ich kann!');
      await battle(['kwurm'], { music: 'boss' });
      await say(null, 'Der Wurm zerfällt in tausend glitzernde Splitter. Nur einer glüht weiter – tief, warm und summend.');
      await getShard(2, 'Tiefklang');
      await say('Brix', 'Die Kristalle … sie leuchten wieder. Auftrag erfüllt. Einhundertdrei Jahre.|… Ich glaube, ich bleibe trotzdem noch bei euch. Ihr seid sehr zerbrechlich.');
      await say('Mara', '{P}, hörst du den Bass? Und das Leuchten – das Leuchtfeuer muss wieder brennen!');
      await fade(1, 600);
      await warp('salzbrise', { x: 35, y: 8, dir: 'd' }, true); await fade(0, 600);
      AU.sfx('bell');
      await say(null, 'Hoch über Salzbrise flammt das Leuchtfeuer auf. Der Nebel weicht zurück, Stück für Stück, bis das Meer in der Sonne glitzert.');
      await say('Wache Morten', 'Ihr habt es geschafft! Kapitän Rokko wartet am Südsteg!');
      obj('Sprich mit Kapitän Rokko am Südsteg.');
    } },
  },
};
