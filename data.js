// ===== Game data: heroes, skills, items, enemies =====
const HEROES = {
  lio: { name: 'Lio', look: { hair: '#c8582a', shirt: '#3a7ac0', pants: '#4a3a2a', style: 'spiky', belt: '#8a5a30' }, hp: [42, 9], mp: [8, 2.5], atk: [11, 2.2], def: [6, 1.4], mag: [5, 1.2], spd: [8, 1.1] },
  mara: { name: 'Mara', look: { hair: '#e8d070', shirt: '#b84a7a', pants: '#5a2a4a', style: 'long', robe: '#8a2a5a' }, hp: [34, 7], mp: [20, 4], atk: [8, 1.5], def: [5, 1.1], mag: [11, 2.3], spd: [10, 1.3] },
  brix: { name: 'Brix', look: { hair: '#7a7a8a', shirt: '#b08a3a', pants: '#5a5a6a', style: 'bald', skin: '#9aa0b0', eyes: '#40e0f0' }, hp: [70, 12], mp: [6, 1.5], atk: [14, 2.6], def: [10, 1.9], mag: [3, .8], spd: [5, .8] },
};
// skill learn levels
const SKILLS = {
  lio: [
    { lv: 1, id: 'kompass', name: 'Kompassstoß', mp: 3, t: 'enemy', pow: 1.7, desc: 'Kräftiger Stoß gegen einen Gegner.' },
    { lv: 5, id: 'echo', name: 'Echo-Welle', mp: 6, t: 'enemies', pow: 1.1, desc: 'Klangwelle trifft alle Gegner.' },
    { lv: 10, id: 'mut', name: 'Mutruf', mp: 8, t: 'party', buff: 'atk', desc: 'Angriff des Teams steigt.' },
    { lv: 16, id: 'sturm', name: 'Kartensturm', mp: 12, t: 'enemies', pow: 1.8, desc: 'Wirbel aus Kartenblättern.' },
    { lv: 22, id: 'herz', name: 'Herzschlag', mp: 18, t: 'enemy', pow: 3.6, desc: 'Der Rhythmus deines Herzens.' },
  ],
  mara: [
    { lv: 1, id: 'linde', name: 'Lied der Linde', mp: 4, t: 'ally', heal: 1.6, desc: 'Heilt einen Verbündeten.' },
    { lv: 1, id: 'dis', name: 'Dissonanz', mp: 4, t: 'enemy', mag: 1.5, desc: 'Schräger Ton – Magieschaden.' },
    { lv: 7, id: 'ballade', name: 'Ballade', mp: 9, t: 'party', heal: 1.1, desc: 'Heilt das ganze Team.' },
    { lv: 11, id: 'kanon', name: 'Kanon', mp: 10, t: 'enemies', mag: 1.3, desc: 'Magieschaden an allen Gegnern.' },
    { lv: 14, id: 'weck', name: 'Weckruf', mp: 14, t: 'dead', revive: .5, desc: 'Belebt einen K.O.-Verbündeten.' },
    { lv: 19, id: 'tempo', name: 'Allegro', mp: 10, t: 'party', buff: 'spd', desc: 'Das Team handelt schneller.' },
    { lv: 24, id: 'sinfonie', name: 'Sinfonie', mp: 22, t: 'enemies', mag: 2.4, desc: 'Ein Orchester aus Licht.' },
  ],
  brix: [
    { lv: 1, id: 'hammer', name: 'Zahnradhammer', mp: 3, t: 'enemy', pow: 1.9, desc: 'Schwerer Schlag.' },
    { lv: 1, id: 'schild', name: 'Eisenwall', mp: 4, t: 'party', buff: 'def', desc: 'Verteidigung des Teams steigt.' },
    { lv: 13, id: 'beben', name: 'Erdbeben', mp: 8, t: 'enemies', pow: 1.4, desc: 'Erschüttert alle Gegner.' },
    { lv: 20, id: 'ueber', name: 'Überdruck', mp: 12, t: 'enemy', pow: 3.2, desc: 'Dampf mit voller Kraft.' },
  ],
};
const ITEMS = {
  trank: { name: 'Heiltrank', price: 20, use: 'heal', val: 60, t: 'ally', desc: 'Heilt 60 KP.' },
  gtrank: { name: 'Großer Trank', price: 90, use: 'heal', val: 200, t: 'ally', desc: 'Heilt 200 KP.' },
  mtrank: { name: 'Meistertrank', price: 260, use: 'heal', val: 9999, t: 'ally', desc: 'Heilt alle KP.' },
  aether: { name: 'Äther', price: 60, use: 'mp', val: 25, t: 'ally', desc: 'Stellt 25 MP her.' },
  gaether: { name: 'Großer Äther', price: 200, use: 'mp', val: 999, t: 'ally', desc: 'Stellt alle MP her.' },
  feder: { name: 'Phönixfeder', price: 160, use: 'revive', val: .5, t: 'dead', desc: 'Belebt mit 50% KP.' },
  bombe: { name: 'Knallnuss', price: 45, use: 'bomb', val: 40, t: 'enemies', desc: 'Explodiert: Schaden an allen Gegnern.' },
  gbombe: { name: 'Donnerkorn', price: 150, use: 'bomb', val: 140, t: 'enemies', desc: 'Großer Schaden an allen Gegnern.' },
  elixier: { name: 'Elixier', price: 0, use: 'elixir', t: 'party', desc: 'Heilt das ganze Team komplett.' },
  // key items
  karte: { key: 1, name: 'Tamos Karte', desc: 'Eine alte Karte mit fünf markierten Orten.' },
  brief: { key: 1, name: 'Brief an Oase', desc: 'Ein versiegelter Brief für Händlerin Samira in der Oase.' },
  muschel: { key: 1, name: 'Glanzmuschel', desc: 'Schimmernde Muschel. Fischer Jolle sucht sie.' },
  note: { key: 1, name: 'Notenblatt', desc: 'Ein Blatt aus der verlorenen Partitur des Komponisten Albin.' },
  schluessel: { key: 1, name: 'Rostschlüssel', desc: 'Ein alter Schlüssel aus den Kristallminen.' },
  windfeder: { key: 1, name: 'Windfeder', desc: 'Öffnet den Aufzug zum Wolkenturm.' },
  tagebuch: { key: 1, name: 'Tamos Tagebuch', desc: 'Seiten über das Glockenfest vor 18 Jahren.' },
};
const GEAR = { wpn: ['Holzstab', 'Eisenklinge', 'Stahlklinge', 'Kristallklinge', 'Sonnenstahl', 'Klangklinge'], arm: ['Stoffhemd', 'Lederweste', 'Kettenhemd', 'Kristallharnisch', 'Wüstenpanzer', 'Wolkenmantel'] };
const GEARCOST = [0, 80, 260, 600, 1200, 2200];

// enemy templates: [name, sprite, palette, tier(level), hpM, atkM, defM, spdM, moves]
const EN = {};
function enemy(id, name, spr, pal, L, hpM = 1, atkM = 1, defM = 1, spdM = 1, moves = ['atk'], extra = {}) {
  EN[id] = Object.assign({ id, name, spr, pal, L, hp: Math.round((14 + L * 8) * hpM), atk: Math.round((5 + L * 1.9) * atkM), def: Math.round((2 + L * 1.25) * defM), mag: Math.round((4 + L * 1.6) * atkM), spd: Math.round((4 + L * 1.05) * spdM), xp: Math.round((6 + L * L) * hpM), gold: Math.round((4 + L * 2.2) * hpM), moves }, extra);
}
// Moosbach / route
enemy('stumm', 'Stummling', 'slime', 'gray', 1, .8, 1, 1, 1, ['atk']);
enemy('flatter', 'Klangfresser', 'bat', 'gray', 2, .7, 1, .8, 1.5, ['atk', 'atk', 'drain']);
// Flüsterwald
enemy('pilz', 'Schlafpilz', 'shroom', 'red', 3, 1, .9, 1, .8, ['atk', 'spore']);
enemy('mooswolf', 'Mooswolf', 'wolf', 'moss', 4, 1, 1.15, .9, 1.4, ['atk', 'atk', 'bite']);
enemy('gstumm', 'Grünstummling', 'slime', 'green', 4, 1, 1, 1.1, 1, ['atk']);
enemy('moosriese', 'Moosriese', 'tree', 'moss', 7, 5, 1.35, 1.2, .9, ['atk', 'atk', 'stomp', 'spore'], { boss: 1, big: 1 });
// Salzbrise / Kristallmine
enemy('krabbe', 'Kristallkrabbe', 'crab', 'cyan', 8, 1, 1, 1.5, .9, ['atk', 'pinch']);
enemy('steinling', 'Steinling', 'golem', 'gray', 9, 1.3, 1.1, 1.3, .7, ['atk', 'stomp']);
enemy('hoehlenfl', 'Echofledermaus', 'bat', 'purple', 8, .8, 1, .8, 1.6, ['atk', 'drain', 'shriek']);
enemy('kschleim', 'Kristallschleim', 'slime', 'cyan', 10, 1.1, 1, 1.4, 1, ['atk', 'atk', 'zap']);
enemy('kwurm', 'Kristallwurm', 'worm', 'cyan', 13, 6.5, 1.35, 1.3, 1, ['atk', 'crush', 'zap', 'shriek'], { boss: 1, big: 1 });
// Wüste
enemy('skorp', 'Sandskorpion', 'scorp', 'sand', 13, 1, 1.15, 1.2, 1.1, ['atk', 'poison']);
enemy('sgeist', 'Sandgeist', 'ghost', 'sand', 14, .9, 1, .8, 1.3, ['atk', 'zap', 'drain']);
enemy('kaefer', 'Glutkäfer', 'beetle', 'red', 15, 1.1, 1.1, 1.5, 1, ['atk', 'fire']);
enemy('mumie', 'Tempelwächter', 'armor', 'gold', 16, 1.4, 1.2, 1.4, .8, ['atk', 'crush']);
enemy('skara', 'Skarabäuskönig', 'beetle', 'gold', 19, 7, 1.4, 1.35, 1.1, ['atk', 'crush', 'fire', 'sandsturm'], { boss: 1, big: 1 });
// Wolkenturm
enemy('harpyie', 'Sturmharpyie', 'harpy', 'sky', 19, 1, 1.15, 1, 1.5, ['atk', 'wind']);
enemy('wolkenschl', 'Wolkenschleim', 'slime', 'white', 20, 1.2, 1, 1.2, 1, ['atk', 'zap']);
enemy('ruestung', 'Leere Rüstung', 'armor', 'steel', 21, 1.4, 1.25, 1.6, .8, ['atk', 'crush']);
enemy('auge', 'Lauschendes Auge', 'eye', 'sky', 20, .9, 1, 1, 1.2, ['zap', 'shriek', 'drain']);
enemy('echoboss', 'Echo des Dirigenten', 'note', 'shadow', 24, 8, 1.4, 1.3, 1.2, ['atk', 'zap', 'shriek', 'fermate'], { boss: 1, big: 1 });
// Kathedrale
enemy('schattennote', 'Schattennote', 'note', 'shadow', 24, 1, 1.15, 1.1, 1.3, ['atk', 'zap']);
enemy('stillritter', 'Stiller Ritter', 'armor', 'shadow', 25, 1.4, 1.3, 1.5, .9, ['atk', 'crush']);
enemy('nachtauge', 'Nachtauge', 'eye', 'shadow', 25, 1, 1.1, 1.1, 1.3, ['zap', 'drain', 'shriek']);
enemy('grauriese', 'Grauer Koloss', 'golem', 'shadow', 26, 1.8, 1.3, 1.4, .7, ['atk', 'stomp']);
enemy('vael1', 'Vael, der Dirigent', 'note', 'white', 28, 9, 1.4, 1.3, 1.2, ['atk', 'zap', 'fermate', 'shriek', 'crush'], { boss: 1, big: 1 });
enemy('vael2', 'Vael – Große Stille', 'eye', 'shadow', 30, 10, 1.5, 1.35, 1.2, ['zap', 'fermate', 'shriek', 'crush', 'sandsturm'], { boss: 1, big: 1 });

const MOVES = {
  atk: { msg: '{n} greift an!', pow: 1, t: 'one' },
  bite: { msg: '{n} beißt zu!', pow: 1.4, t: 'one' },
  pinch: { msg: '{n} kneift mit der Schere!', pow: 1.35, t: 'one' },
  stomp: { msg: '{n} stampft auf!', pow: .8, t: 'all' },
  crush: { msg: '{n} schlägt mit voller Wucht zu!', pow: 1.7, t: 'one' },
  spore: { msg: '{n} verstreut Sporen!', mag: .6, t: 'all' },
  zap: { msg: '{n} schleudert einen Klangblitz!', mag: 1.2, t: 'one' },
  fire: { msg: '{n} speit Glut!', mag: .8, t: 'all' },
  poison: { msg: '{n} sticht mit giftigem Stachel!', pow: 1.25, t: 'one' },
  drain: { msg: '{n} saugt Klang aus!', mag: 1, t: 'one', drain: 1 },
  shriek: { msg: '{n} kreischt durchdringend!', mag: .7, t: 'all' },
  wind: { msg: '{n} entfesselt einen Windstoß!', mag: .75, t: 'all' },
  sandsturm: { msg: '{n} beschwört einen Sturm!', mag: 1.05, t: 'all' },
  fermate: { msg: '{n} hält die Zeit an – eine Fermate der Stille!', mag: 1.5, t: 'all' },
};
// encounter groups by area
const ENC = {
  moos: [['stumm'], ['stumm', 'stumm'], ['flatter'], ['stumm', 'flatter']],
  wald: [['pilz', 'gstumm'], ['mooswolf'], ['pilz', 'pilz'], ['mooswolf', 'gstumm'], ['flatter', 'flatter', 'pilz'], ['gstumm', 'gstumm', 'gstumm']],
  kueste: [['krabbe'], ['krabbe', 'hoehlenfl'], ['mooswolf', 'mooswolf']],
  mine: [['krabbe', 'krabbe'], ['steinling'], ['hoehlenfl', 'hoehlenfl', 'kschleim'], ['steinling', 'krabbe'], ['kschleim', 'kschleim']],
  wueste: [['skorp', 'skorp'], ['sgeist'], ['skorp', 'sgeist'], ['kaefer', 'skorp'], ['sgeist', 'sgeist', 'skorp']],
  tempel: [['mumie'], ['kaefer', 'kaefer'], ['mumie', 'sgeist'], ['sgeist', 'kaefer', 'sgeist']],
  turm: [['harpyie', 'harpyie'], ['wolkenschl', 'auge'], ['ruestung'], ['harpyie', 'wolkenschl', 'auge'], ['ruestung', 'harpyie']],
  kath: [['schattennote', 'schattennote'], ['stillritter'], ['nachtauge', 'schattennote'], ['grauriese'], ['stillritter', 'nachtauge'], ['schattennote', 'nachtauge', 'schattennote']],
};
