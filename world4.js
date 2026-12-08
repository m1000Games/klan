// ===== Chapter 4: Wolkenturm =====
const VAEL = { hair: '#1a1a2a', shirt: '#2a2a3a', pants: '#1a1a2a', style: 'long', cape: '#100c1c', eyes: '#c0a0ff' };
const TAMO = { hair: '#e8e8e8', shirt: '#6a5a3a', pants: '#4a3a2a', style: 'bald', beard: '#f0f0f0', hat: '#4a6a3a' };
M.turm1 = {
  name: 'Wolkenturm – Windbrücken', theme: 'tower', music: 'tower', enc: { area: 'turm', all: 1, gap: 24 },
  grid: [
    '#########22#########',
    '#cccccccccccccccccc#',
    '#cccccccccccccccccc#',
    '#cccccccccccccccccc#',
    '#   ^    v         #',
    '#   ^    v   cccc  #',
    '#   ^    v    ^ v  #',
    '#   ^    v    ^ v  #',
    '#   ^    v    ^ v  #',
    '#   ^    v    ^ v  #',
    '#cccccccccccccccccc#',
    '#cccccccccccccccccc#',
    '#cccccccccccccccccc#',
    '#cccccccccccccccccc#',
    '#cccccccccccccccccc#',
    '#########11#########'],
  links: { 1: { to: 'wueste', id: '4', look: 'c' }, 2: { to: 'turm2', id: '1', look: 'c' } },
  look: { ' ': 'Unter dir: nichts als Himmel und Wolken. Besser nicht runterschauen.' },
  onEnter: async () => {
    if (flag('turm_in')) return; setf('turm_in');
    await say(null, 'Der Windaufzug trägt euch in Sekunden hinauf, durch die Wolkendecke, bis zu einem Turm, der im Himmel schwebt.');
    await say('Brix', 'Höhe: zu hoch. Meine Zahnräder vibrieren.');
    await say('Mara', 'Die Pfeile auf dem Boden – das sind Windströme! Wer drauftritt, wird mitgerissen. Wir müssen den richtigen Weg finden.');
    obj('Erklimme den Wolkenturm.');
  },
  ents: { C: { t: 'chest', id: 'tu1', item: 'gaether', n: 1 }, S: { t: 'save' } },
  build() { const r = this.grid.slice(); r[5] = '#   ^    v   Cccc  #'; r[12] = '#ccccccccccccccccSc#'; return r; },
};
M.turm2 = {
  name: 'Wolkenturm – Sturmhalle', theme: 'tower', music: 'tower', enc: { area: 'turm', all: 1, gap: 24 },
  grid: [
    '##########22##########',
    '#cccccccccccccccccccc#',
    '#cccccccccccccccccccc#',
    '#  cNc        ^      #',
    '#  ccc        ^      #',
    '#  ^ v        ^      #',
    '#  ^ v       ccccc   #',
    '#  ^ v       ccccc   #',
    '# ccccc>>>>>>ccccc   #',
    '# ccccc         v    #',
    '#  ^            v    #',
    '#  ^            v    #',
    '#  ^            v    #',
    '#  ^            v    #',
    '#cccccccccccccccccccc#',
    '#ccccCccccccccccccScc#',
    '#cccccccccccccccccccc#',
    '##########11##########'],
  links: { 1: { to: 'turm1', id: '2', look: 'c' }, 2: { to: 'turm3', id: '1', look: 'c' } },
  look: { ' ': 'Der Wind heult durch die Leere.' },
  ents: { N: NB(7), C: { t: 'chest', id: 'tu2', item: 'mtrank', n: 1 }, S: { t: 'save' } },
};
M.turm3 = {
  name: 'Wolkenlager', theme: 'tower', music: 'village',
  grid: [
    '#########22#########',
    '#cccccccccccccccccc#',
    '#ccqqqcccccccccuucc#',
    '#cccAcccccccccccccc#',
    '#cccccccccccccccBcc#',
    '#ccccccnnnnnnccccyc#',
    '#ccccccnnnnnnccccyc#',
    '#ccccccnnnnnnccccTc#',
    '#cccccccccccccccccc#',
    '#cSccccccccccccccDc#',
    '#cccccccccccccccccc#',
    '#########11#########'],
  links: { 1: { to: 'turm2', id: '2', look: 'c' }, 2: { to: 'turm4', id: '1', look: 'c', lock: () => flag('tagebuch') ? null : 'Irgendetwas sagt dir, dass du dich hier erst umsehen solltest.' } },
  ents: {
    A: { t: 'npc', name: 'Himmelshändler Zephyr', look: { hair: '#a0c0f0', shirt: '#f0f0ff', pants: '#6a80c0', hat: '#4a6ab0' }, talk: async () => {
      await say('Himmelshändler Zephyr', 'Willkommen im höchsten Laden der Welt! Ich verkaufe Tränke – und mein Bruder unten bei den Wolken schmiedet. Na ja, ich mach beides.', true);
      const c = await ask(['Einkaufen', 'Ausrüstung verbessern', 'Nichts']);
      if (c === 0) await shop(['gtrank', 'mtrank', 'aether', 'gaether', 'feder', 'gbombe'], 'Zephyr');
      if (c === 1) await smith(5);
    } },
    B: { t: 'npc', name: 'Brieftaube Pip', look: { hair: '#f0f0f0', shirt: '#d0d0d8', pants: '#a0a0a8', skin: '#f0f0f0', style: 'bald' }, talk: 'Gurr. (Die Taube scheint dich nicht zu beachten. Wie ist sie hier raufgekommen?)' },
    T: { t: 'item', spr: 'page', cond: () => !flag('tagebuch'), use: async () => {
      setf('tagebuch'); addItem('tagebuch'); AU.sfx('chest');
      await say(null, 'Auf dem Bett liegt ein ledergebundenes Buch. Auf dem Einband: »T.«');
      await say('{P}', 'Das ist Opas Handschrift! Tamos Tagebuch!');
      music('sad');
      await say(null, '»… Vael ist mein bester Schüler. Er schreibt Musik, wie ich nie welche gehört habe. Für seine kleine Schwester Nell hat er ein Schlaflied komponiert. Sie summt es den ganzen Tag.«');
      await say(null, '»… Das Glockenfest. Nell ist fort. Der Fluss. Ich bin hineingesprungen, immer wieder. Nichts.|Vael gibt der Glocke die Schuld. Der Musik. Sich selbst. Er hat sein Instrument zerbrochen und ist gegangen.«');
      await say(null, '»… Zwölf Jahre später. Eine Gauklertruppe aus dem Süden erzählt von einem Mädchen, das sie damals flussabwärts aus dem Wasser zogen. Ohne Erinnerung. Nur ein Lied im Kopf.|Ich muss Vael finden. Ich muss es ihm sagen. Aber was, wenn ich mich irre? Was, wenn ich ihm Hoffnung gebe – und sie ihm wieder nehme?«');
      await say('Mara', '…');
      await say('Mara', 'Ein Mädchen … flussabwärts … ohne Erinnerung. Nur ein Lied im Kopf.|{P}. Das bin ich. Ich bin bei Gauklern aufgewachsen. Ich bin … Nell?');
      await say('Brix', 'Wahrscheinlichkeit hoch. Mara … Nell … wie du auch heißt. Wir sind bei dir.');
      await say('{P}', 'Vael kämpft gegen die ganze Welt, weil er glaubt, dass er dich verloren hat. Wir müssen es ihm sagen!');
      await say('Mara', 'Ja. Aber erst … muss er mir zuhören. Gehen wir hoch.');
      obj('Erreiche die Turmspitze.'); music('village');
    } },
    S: { t: 'save' },
    D: { t: 'chest', id: 'tu3', item: 'elixier', n: 1 },
  },
};
M.turm4 = {
  name: 'Turmspitze', theme: 'tower', music: 'tower',
  grid: [
    '%%%%%%%%%%%%%%%%%%',
    '%cccccccccccccccc%',
    '%cccccccccccccccc%',
    '%cccccccRcccccccc%',
    '%cccccccccccccccc%',
    '%cccccccVcccccccc%',
    '%cccccccccccccccc%',
    '%QQQQQQQQQQQQQQQQ%',
    '%cccccccccccccccc%',
    '%cccccccccccccScc%',
    '%%%%%%%%11%%%%%%%%'],
  links: { 1: { to: 'turm3', id: '2', look: 'c' } },
  ents: {
    R: { t: 'mon', spr: 'note', pal: 'shadow', big: 1, cond: () => !flag('shard4') },
    V: { t: 'npc', name: 'Vael', look: VAEL, cond: () => flag('v4') && !flag('v4done') },
    S: { t: 'save' },
    Q: { t: 'trig', cond: () => !flag('shard4'), run: async () => {
      music(null);
      await say(null, 'Auf der Turmspitze schwebt eine riesige Note aus Schatten. Sie singt – doch es ist ein Ton, der alle anderen auslöscht.');
      await say('Echo des Dirigenten', 'Ihr … wollt … Musik? Ich bin … die letzte … Note. Danach … nichts.');
      await say('Mara', 'Das ist Vaels Schmerz. Er hat ihn hier oben zurückgelassen, damit er ihn nicht mehr fühlen muss.');
      await battle(['echoboss'], { music: 'boss' });
      await getShard(4, 'Hochklang');
      setf('v4'); music('silence');
      await say('Vael', 'Vier Splitter. Bemerkenswert.');
      await say('Mara', 'Vael. Bitte hör mir zu. Ich habe Tamos Tagebuch gelesen. Das Mädchen im Fluss – sie hat überlebt. Gaukler haben sie gefunden. Sie …');
      await say('Vael', 'GENUG!|Glaubst du, ich hätte das nicht schon tausendmal geträumt? Jede Nacht seit achtzehn Jahren?|Ich höre ihre Stimme in jedem Ton. In jeder Glocke, jedem Vogel, jedem Lied. Ich ertrage es nicht mehr.');
      await say('Vael', 'Seht nach unten. Dort, wo eure Glocke hing.');
      shake(1); AU.sfx('boom');
      await say(null, 'Tief unter den Wolken, über Moosbach, wächst eine Kathedrale aus Schatten in den Himmel. Ihre Türme sind lautlos. Ihre Fenster sind schwarz.');
      await say('Vael', 'Die Stille Kathedrale. Wenn ihre Glocke schlägt, schweigt die Welt für immer. Auch der fünfte Klang – der Herzklang – wird verstummen.|Und Tamo wird zusehen. Er hat es verdient.');
      AU.sfx('wind'); flash('#000', .6); setf('v4done'); await sleep(500);
      await say('{P}', 'Moosbach! Wir müssen sofort zurück!');
      await say('Brix', 'Der Windstrom hier oben führt nach Westen. Wenn wir springen, trägt er uns … vermutlich.');
      await say('Mara', '»Vermutlich«?!');
      await say('Brix', 'Neunundsechzig Komma vier Prozent.');
      await say('{P}', 'Reicht mir. SPRINGT!');
      await fade(1, 500); AU.sfx('wind'); await sleep(700); AU.sfx('wind'); await sleep(700);
      setf('ch5'); setf('kath_open');
      await warp('moosbach', { x: 16, y: 12, dir: 'u' }, true); music('silence'); await fade(0, 800);
      await say(null, 'Moosbach. Alles ist grau. Und alles ist still. Die Menschen stehen erstarrt, mitten in der Bewegung.');
      await say('Mara', 'Sie sind … eingefroren. In der Stille.');
      await say(null, 'Wo der Glockenturm stand, ragt die Kathedrale in den Himmel. Die Turmtür steht jetzt offen.');
      await say('{P}', 'Opa ist da drin. Und Vael. Gehen wir es zu Ende bringen.|(Der Kristall auf dem Dorfplatz funktioniert noch. Bereitet euch gut vor!)');
      obj('Betritt die Stille Kathedrale durch den Glockenturm.');
    } },
  },
};

// ===== Chapter 5: Die Stille Kathedrale =====
M.moosbach.overlay = (c) => {
  if (flag('ch5') && !flag('bunt')) { c.fillStyle = 'rgba(30,10,50,.35)'; c.fillRect(0, 0, W, H); }
  if (flag('end')) { c.fillStyle = 'rgba(255,200,120,.10)'; c.fillRect(0, 0, W, H); }
};
M.moosbach.build = (orig => function () { const r = orig.call(this).map(x => x.split('')); r[9][15] = 'P'; r[9][20] = 'Q'; r[12][13] = 'R'; return r.map(x => x.join('')); })(M.moosbach.build);
Object.assign(M.moosbach.ents, {
  P: { t: 'npc', name: 'Opa Tamo', look: TAMO, cond: () => flag('end'), talk: 'Schau sie dir an, {P}. Bunt. Laut. Lebendig.|Ich hab die ganze Welt kartiert. Aber das hier … das ist die schönste Stelle drauf.' },
  Q: { t: 'npc', name: 'Vael', look: VAEL, cond: () => flag('end'), talk: 'Ich spiele heute Abend. Zum ersten Mal seit achtzehn Jahren.|Nell hat gesagt, wenn ich falsch spiele, singt sie lauter. Ich glaube, sie meint es ernst.' },
  R: { t: 'npc', name: 'Komponist Albin', look: { hair: '#e8e8e8', shirt: '#2a2a4a', pants: '#1a1a2a', style: 'long', beard: '#e8e8e8' }, cond: () => flag('end') && flag('q_noten_done'), talk: 'Wie versprochen: mein Requiem. Aber ich hab es umgeschrieben. Es ist jetzt … ein Wiegenlied.' },
});

M.kath1 = {
  name: 'Die Stille Kathedrale', theme: 'cathedral', music: 'cathedral', enc: { area: 'kath', all: 1, gap: 22 },
  grid: [
    '##########22##########',
    '##########XX##########',
    '#mmmmmmmmmmmmmmmmmmmm#',
    '#mpmmmmmmmmmmmmmmmmpm#',
    '#mmmmmmmmmmmmmmmmmmmm#',
    '#mmmm#mmmmmmmmmm#mmmm#',
    '#mmmmmBmmmmmmmmBmmmmm#',
    '#mmmmmmmmmmmmmmmmmmmm#',
    '#mmiimmmmmmmmmmmmiimm#',
    '#mmmmmmmmmmmmmmmmmmmm#',
    '#mmmmmmmmnnnnmmmmmmmm#',
    '#mmmmmmmmnnnnmmmmmmmm#',
    '#mmiimmmmnnnnmmmmiimm#',
    '#mmmmmmmmnnnnmmmmmmSm#',
    '#mCmmmmmmnnnnmmmmmmNm#',
    '##########11##########'],
  links: { 1: { to: 'moosbach', id: '6', look: 'm' }, 2: { to: 'kath2', id: '1', look: 'm' } },
  onEnter: async () => { if (!flag('k1_in')) { setf('k1_in'); await say('Brix', 'Druckplatten. Wieder. Diese Bauweise ist uralt – Vael hat sie aus der Mine kopiert. Ich bin beleidigt.'); } },
  onPlates: async () => { if (flag('k1_gate')) return; setf('k1_gate'); AU.sfx('gate'); shake(.5); await say(null, 'Das Schattengitter im Norden löst sich in Rauch auf.'); },
  ents: { B: { t: 'block' }, X: { t: 'gate', cond: () => !flag('k1_gate') }, S: { t: 'save' }, C: NB(8), N: { t: 'chest', id: 'ka1', item: 'mtrank', n: 2 } },
};
M.kath2 = {
  name: 'Kathedrale – Chor der Stummen', theme: 'cathedral', music: 'cathedral', enc: { area: 'kath', all: 1, gap: 24 },
  build() {
    const g = grid(24, 18, '#'); rect(g, 2, 2, 20, 14, 'm'); rect(g, 11, 16, 2, 2, 'm'); rect(g, 11, 0, 2, 2, 'm');
    for (const x of [5, 18]) for (const y of [4, 8, 12]) put(g, x, y, 'i');
    rect(g, 9, 3, 6, 5, 'n');
    put(g, 11, 17, '1'); put(g, 12, 17, '1'); put(g, 11, 0, '2'); put(g, 12, 0, '2');
    put(g, 11, 4, 'T'); put(g, 10, 4, 'K'); put(g, 12, 4, 'K'); put(g, 11, 5, 'K'); put(g, 10, 5, 'K'); put(g, 12, 5, 'K'); put(g, 10, 3, 'K'); put(g, 11, 3, 'K'); put(g, 12, 3, 'K');
    put(g, 3, 14, 'C'); put(g, 20, 3, 'D'); put(g, 20, 14, 'S');
    return out(g);
  },
  links: { 1: { to: 'kath1', id: '2', look: 'm' }, 2: { to: 'kath3', id: '1', look: 'm', lock: () => flag('tamo') ? null : 'Eine Wand aus Stille. Du kommst nicht hindurch. Hinter dir, im Käfig … war da nicht jemand?' } },
  ents: {
    T: { t: 'npc', name: 'Opa Tamo', look: TAMO, cond: () => !flag('tamo') },
    K: { t: 'gate', cond: () => !flag('tamo'), use: async () => {
      await say('{P}', 'OPA!');
      await say('Opa Tamo', '{P}? Bist du das? Ich … ich höre dich kaum. Dieser Käfig frisst jeden Ton.');
      await say('Mara', 'Ein Käfig aus Stille … dann zerbrechen wir ihn mit Klang! Alle zusammen!');
      music('lullaby'); await sleep(800); AU.sfx('shard'); flash('#fff', .8); shake(.6); await sleep(900);
      setf('tamo');
      await say('Opa Tamo', 'Hah! Das nenn ich ein Ständchen. Lass dich ansehen, Kleiner. Du bist gewachsen. Oder ich bin geschrumpft.');
      await say('{P}', 'Opa, wir wissen alles. Das Tagebuch. Vael. Nell.');
      await say('Opa Tamo', 'Dann weißt du, was für ein Feigling dein Großvater ist. Ich hab es nie gewagt, Vael zu sagen, was ich vermutete.|Und als er dieses Jahr zum Glockenfest auftauchte, wollte ich es ihm endlich sagen. Er ließ mich nicht zu Wort kommen.');
      await say('Opa Tamo', 'Und du … du musst Mara sein. Summ mir dein Lied vor, Kind.');
      await say(null, 'Mara summt leise. Tamo schließt die Augen.');
      await say('Opa Tamo', '… Ich habe Vael die ersten Akkorde dazu gezeigt. Vor über zwanzig Jahren. Es gibt nur einen Menschen auf der Welt, der dieses Lied kennen kann.|Willkommen zu Hause, Nell.');
      await say('Mara', '…|Ich … ich glaube, ich muss mich kurz hinsetzen.');
      await say('Brix', 'Ich halte dich.');
      await say('Opa Tamo', 'Hört zu. Der fünfte Klangsplitter, der Herzklang – er war nie in der Glocke. Die fünfte Fassung war immer leer.|Er ist in uns. In jedem Herzschlag. Vael will die Glocke der Kathedrale schlagen, um auch ihn zum Schweigen zu bringen.');
      await say('Opa Tamo', 'Ich bin zu schwach zum Kämpfen. Ich halte euch den Rückweg offen. Geht. Und {P}?|Bring ihn zurück. Nicht nur sie. Auch ihn.');
      obj('Stelle dich Vael auf der Spitze der Kathedrale.'); music('cathedral');
    } },
    C: { t: 'chest', id: 'ka2', item: 'gaether', n: 2 },
    D: { t: 'chest', id: 'ka3', item: 'gbombe', n: 3 },
    S: { t: 'save' },
  },
};
M.kath3 = {
  name: 'Glockenstuhl der Stille', theme: 'cathedral', music: 'cathedral',
  grid: [
    '####################',
    '#mmmmmmmmmmmmmmmmmm#',
    '#mmmmmmmaaaammmmmmm#',
    '#mmmmmmmmVmmmmmmmmm#',
    '#mmimmmmmmmmmmmmimm#',
    '#mmmmmmmnnnnmmmmmmm#',
    '#mmmmmmmnnnnmmmmmmm#',
    '#mmimmmmnQQnmmmmimm#',
    '#mmmmmmmnnnnmmmmmmm#',
    '#QSQQQQQQQQQQQQQQQQ#',
    '#mmmmmmmnnnnmmmmmmm#',
    '#########11#########'],
  links: { 1: { to: 'kath2', id: '2', look: 'm' } },
  ents: {
    V: { t: 'npc', name: 'Vael', look: VAEL, cond: () => !flag('final') },
    S: { t: 'save' },
    Q: { t: 'trig', cond: () => !flag('final'), run: FINALE },
  },
};
async function FINALE() {
  music(null);
  await say('Vael', 'Ihr seid gekommen. Natürlich seid ihr das.|Hört ihr es? Nichts. Keine Schritte, keine Stimmen, kein Wind. Ist es nicht wunderschön?');
  await say('{P}', 'Nein. Es ist leer.');
  await say('Vael', 'Leer ist besser als das, was ich höre. Ihr habt die vier Splitter. Gebt sie mir – oder ich nehme sie euch.');
  await say('Mara', 'Vael … bitte. Ich muss dir etwas sagen.');
  await say('Vael', 'Ich habe genug Lügen gehört!');
  await battle(['vael1'], { music: 'final' });
  music(null); shake(.8);
  await say('Vael', 'Nein … nein! Ihr könnt nicht … die Stille ist stärker als …');
  await say(null, 'Vael sinkt auf die Knie. Und Mara tritt vor. Sie holt tief Luft.|Und sie singt.');
  music('lullaby'); await sleep(2500);
  await say('Mara', '♪ Schlaf, kleine Nell, der Fluss singt dir zu …|♪ Die Glocke hält Wacht, und ich wache wie du … ♪');
  await say('Vael', '…|Woher … kennst du die zweite Strophe? Die habe ich nie aufgeschrieben. Die habe ich nur …|… nur ihr vorgesungen.');
  await say('Mara', 'Jeden Abend. Ich habe es nie vergessen. Nur dich … hab ich vergessen. Es tut mir so leid, großer Bruder.');
  await say('Vael', 'Nell …? NELL!');
  await say(null, 'Vael bricht in Tränen aus. Zum ersten Mal seit achtzehn Jahren – und man kann ihn hören.');
  AU.sfx('boom'); shake(1.5); music(null);
  await say(null, 'Doch die Kathedrale bebt. Aus Vaels Brust reißt sich ein Schatten los – die Stille, die er achtzehn Jahre lang genährt hat. Sie will nicht mehr gehen.');
  await say('Vael', 'Sie … gehorcht mir nicht mehr! Ich habe sie zu groß werden lassen!|Kämpft! Ich gebe euch alles, was ich noch an Musik in mir habe!');
  AU.sfx('heal'); healAll(); flash('#c0a0ff', .6);
  await say(null, 'Vaels Melodie umhüllt euch. Euer Team ist vollständig geheilt!');
  await battle(['vael2'], { music: 'final', intro: 'Die Große Stille erhebt sich!' });
  setf('final');
  await say(null, 'Die Große Stille zerfasert. Doch ein letzter Rest klammert sich an die Glocke der Kathedrale. Sie holt aus – für den letzten, tonlosen Schlag.');
  await say('Opa Tamo', '{P}! Der Herzklang! Er ist in dir! In euch allen!');
  await say('{P}', 'In uns … Natürlich.|Mara. Brix. Vael. Hört ihr es? Unsere Herzen schlagen. Das ist auch Musik. Die erste Musik überhaupt!');
  await say('Brix', 'Ich habe kein Herz. Ich habe eine Spieluhr. … Sie tickt im Takt mit euch.');
  await say('Mara', 'Dann singen wir dazu!');
  await getShard(5, 'Herzklang');
  setf('bunt'); updateSat(); AU.sfx('bell'); flash('#fff', 2); shake(1);
  await sleep(1500);
  await say(null, 'Die fünf Klangsplitter steigen auf, kreisen umeinander – und fliegen hinab nach Moosbach, wo die alte Ewigklang liegt.|Ihr Riss schließt sich. Und die Glocke schlägt.');
  AU.sfx('bell'); await sleep(2500);
  await fade(1, 1500);
  setf('end'); setf('noenc');
  await warp('moosbach', { x: 17, y: 12, dir: 'u' }, true);
  music('village'); await fade(0, 1500);
  await EPILOG();
}
async function EPILOG() {
  await say(null, 'Eine Woche später. Moosbach feiert das Glockenfest – das lauteste, bunteste, schönste seit Menschengedenken.');
  await say('Älteste Wilma', '{P}! Da bist du ja! Das ganze Dorf will dir danken. Und dein Großvater erzählt jedem, der nicht schnell genug wegläuft, die ganze Geschichte.');
  await say('Opa Tamo', 'Dreimal! Ich hab sie erst dreimal erzählt!');
  await say('Mara', 'Vael … ich meine, mein Bruder … er spielt heute. Zum ersten Mal seit Jahren. Und ich singe.|Weißt du, ich hab überlegt, ob ich jetzt Nell heißen soll. Aber ich glaube … ich bin beides. Nell, die er verloren hat. Und Mara, die mit dir gereist ist.');
  await say('Brix', 'Ich habe mich entschieden, in Moosbach zu bleiben. Ich läute ab jetzt die Glocke. Pünktlich. Auf die Millisekunde.');
  await say('Vael', '{P}. Ich habe dir … euch allen … Schreckliches angetan. Ich weiß nicht, wie ich das je gutmachen kann.');
  await say('{P}', 'Spiel heute Abend einfach richtig gut. Das ist ein Anfang.');
  await say('Vael', '… Das kann ich versuchen.');
  AU.sfx('bell'); music('lullaby');
  await say(null, 'Und als die Sonne über Moosbach untergeht, schlägt die Ewigklang. Und die ganze Welt antwortet: mit Vogelstimmen, mit Lachen, mit dem Rauschen des Meeres und dem Singen der Dünen.|Und irgendwo, ganz leise, mit einem Wiegenlied.');
  await say(null, 'Du kannst noch durch Moosbach spazieren und mit allen reden. Sprich mit Musikant Edo, wenn du bereit für den Abspann bist.');
  obj('Genieße das Glockenfest! (Sprich mit Edo für den Abspann.)');
  music('village');
  const e = M.moosbach.ents.E, old = e.talk;
  e.talk = async () => { await say('Musikant Edo', 'Bereit für das große Finale? Dann spielen wir!', true); const c = await ask(['Ja – Abspann!', 'Noch ein bisschen bummeln']); if (c === 0) { await saveFinal(); await credits(true); } };
}
async function saveFinal() {
  await say(null, 'Möchtest du deinen Abschluss-Spielstand speichern?', true);
  const c = await ask(['Speichern', 'Nicht speichern']); if (c === 0) await saveMenu();
}
// restore Edo's ending hook after loading a finished game
const _origStart = startFromSave;
startFromSave = async function (s) { await _origStart(s); if (S.flags.end) { const e = M.moosbach.ents.E; e.talk = async () => { await say('Musikant Edo', 'Bereit für das große Finale?', true); const c = await ask(['Ja – Abspann!', 'Noch nicht']); if (c === 0) await credits(true); }; } };
