// AETHERFALL ARCHIVE — the full card pool, houses, rivals, relics and
// the shifting season dial. Every count in the title is asserted by the
// ?test=1 harness: 132 cards, 6 houses, 12 rivals, 16 keywords,
// 18 relics, 4 seasons, 3 terrain lanes.

export const TITLE = 'AETHERFALL ARCHIVE — 132 Cards · 6 Houses · 12 Rivals · 16 Keywords · 18 Relics · Shifting Season Dial';

export const HOUSES = [
  { id: 'solar',   name: 'Solar Court',   glyph: '☀', shape: 'sun',     color: '#ffb52e', deep: '#7a3d00', sky: '#fff3cf', bias: { atk: 1, hp: 0 }, kw: ['rally', 'pierce'],   motto: 'Dawn is a weapon.' },
  { id: 'moon',    name: 'Moonveil',      glyph: '☾', shape: 'moon',    color: '#9db8ff', deep: '#1c2a6b', sky: '#dfe8ff', bias: { atk: 0, hp: 1 }, kw: ['echo', 'ward'],      motto: 'We remember every tide.' },
  { id: 'verdant', name: 'Verdant Root',  glyph: '❧', shape: 'leaf',    color: '#4ade80', deep: '#0d4d26', sky: '#dcffe4', bias: { atk: 0, hp: 2 }, kw: ['grow', 'lifedrain'], motto: 'The archive grows back.' },
  { id: 'storm',   name: 'Stormspire',    glyph: '⚡', shape: 'bolt',    color: '#38e1ff', deep: '#074b63', sky: '#d6f7ff', bias: { atk: 1, hp: -1 }, kw: ['swift', 'surge'],    motto: 'Strike before thunder.' },
  { id: 'grave',   name: 'Gravebell',     glyph: '♰', shape: 'bell',    color: '#c084fc', deep: '#3b1163', sky: '#f0e2ff', bias: { atk: 1, hp: 0 }, kw: ['venom', 'thorn'],    motto: 'Every bell tolls twice.' },
  { id: 'crystal', name: 'Crystal Deep',  glyph: '◆', shape: 'gem',     color: '#ff7ad9', deep: '#5e1145', sky: '#ffe0f4', bias: { atk: -1, hp: 2 }, kw: ['guard', 'armor'],    motto: 'Pressure makes us bright.' },
];

export const KEYWORDS = [
  { id: 'guard',     name: 'Guard',     glyph: '⛨', text: 'Enemies in this lane must attack this card first.' },
  { id: 'swift',     name: 'Swift',     glyph: '»', text: 'Can attack the turn it is played.' },
  { id: 'venom',     name: 'Venom',     glyph: '☠', text: 'Destroys any minion it damages.' },
  { id: 'lifedrain', name: 'Lifedrain', glyph: '♥', text: 'Damage dealt heals your hero.' },
  { id: 'shield',    name: 'Aegis',     glyph: '◍', text: 'Ignores the first damage it takes.' },
  { id: 'pierce',    name: 'Pierce',    glyph: '➶', text: 'Excess damage spills onto the enemy hero.' },
  { id: 'rally',     name: 'Rally',     glyph: '⚑', text: 'When played, your other minions gain +1 attack.' },
  { id: 'echo',      name: 'Echo',      glyph: '♻', text: 'When played, draw a card.' },
  { id: 'surge',     name: 'Surge',     glyph: '✦', text: 'When played, gain 1 mana this turn.' },
  { id: 'frost',     name: 'Frost',     glyph: '❄', text: 'When played, freeze the strongest enemy minion.' },
  { id: 'thorn',     name: 'Thorns',    glyph: '✜', text: 'Attackers take 2 damage back.' },
  { id: 'grow',      name: 'Grow',      glyph: '🌱', text: 'Gains +1/+1 at the end of your turn.' },
  { id: 'ward',      name: 'Ward',      glyph: '◎', text: 'Cannot be targeted or hurt by spells.' },
  { id: 'double',    name: 'Twinstrike', glyph: '⚔', text: 'Can attack twice each turn.' },
  { id: 'scout',     name: 'Scout',     glyph: '⌖', text: 'When played, if this lane is empty opposite, draw 2.' },
  { id: 'armor',     name: 'Armor',     glyph: '▣', text: 'Takes 1 less damage from every hit.' },
];
export const KEYWORD_BY_ID = Object.fromEntries(KEYWORDS.map((k) => [k.id, k]));

export const SEASONS = [
  { id: 'dawn',  name: 'Dawn Bloom',  glyph: '☀', house: 'solar',   text: 'Solar Court cards cost 1 less. Verdant minions heal 1 each turn.' },
  { id: 'storm', name: 'Storm Season', glyph: '⚡', house: 'storm',  text: 'Stormspire minions have Swift. Spells deal +1 damage.' },
  { id: 'frost', name: 'Frostveil',   glyph: '❄', house: 'moon',    text: 'Moonveil minions gain Ward. Frozen minions stay frozen a turn longer.' },
  { id: 'star',  name: 'Starfall',    glyph: '✦', house: 'crystal', text: 'Crystal Deep minions gain Armor. Drawing a card heals 1.' },
];

export const LANES = [
  { id: 'sky',   name: 'Sky Lane',   glyph: '☁', terrain: 'High Winds', text: 'Minions here gain +1 attack.' },
  { id: 'root',  name: 'Root Lane',  glyph: '❧', terrain: 'Old Roots',  text: 'Minions here heal 1 at turn end.' },
  { id: 'deep',  name: 'Deep Lane',  glyph: '◆', terrain: 'Crystal Bed', text: 'Minions here gain Armor.' },
];

// 22 named cards per house: 14 creatures, 4 spells, 4 elites.
const NAMES = {
  solar: ['Dawn Herald', 'Sunpetal Knight', 'Gilded Squire', 'Flare Archer', 'Amber Paladin', 'Noon Lancer', 'Cinder Monk', 'Solar Griffin', 'Bright Banneret', 'Dawnforge Smith', 'Sunspire Warden', 'Radiant Duelist', 'Helios Chaplain', 'Aurora Captain', 'First Light', 'Solar Flare', 'Banner of Noon', 'Dawn Blessing', 'Seraph of the Archive', 'King of First Dawn', 'The Gilded Colossus', 'Aurelia, Sun Archivist'],
  moon: ['Moonlit Scribe', 'Tide Reader', 'Veil Dancer', 'Lunar Owl', 'Dream Cartographer', 'Night Librarian', 'Silver Eel', 'Moonpool Oracle', 'Starless Rogue', 'Tidal Knight', 'Veil Warden', 'Dreamweaver', 'Lunar Leviathan', 'Archivist of Tides', 'Moonlit Insight', 'Tidal Recall', 'Veil of Sleep', 'Star Chart', 'Selene, Moon Archivist', 'The Drowned Library', 'Nocturne Colossus', 'Mother of Eclipses'],
  verdant: ['Root Sprite', 'Moss Golem', 'Thorn Archer', 'Sapling Knight', 'Bloom Druid', 'Barkback Bear', 'Pollen Pixie', 'Grove Warden', 'Vine Serpent', 'Acorn Alchemist', 'Elder Treant', 'Raincaller', 'Worldroot Titan', 'Archivist of Seeds', 'Wild Growth', 'Thorn Volley', 'Bloom Renewal', 'Root Snare', 'Sylva, Root Archivist', 'The Walking Grove', 'Heartwood Colossus', 'Grandmother Willow'],
  storm: ['Spark Runner', 'Gale Duelist', 'Storm Herald', 'Volt Hound', 'Sky Pirate', 'Thunder Monk', 'Cyclone Dancer', 'Lightning Roc', 'Static Imp', 'Tempest Knight', 'Cloudbreaker', 'Ion Revenant', 'Storm Leviathan', 'Archivist of Gales', 'Chain Lightning', 'Gale Step', 'Thunderclap', 'Storm Surge', 'Zephyr, Storm Archivist', 'The Howling Spire', 'Tempest Colossus', 'Father of Hurricanes'],
  grave: ['Bell Ringer', 'Grave Scribe', 'Bone Archer', 'Crypt Warden', 'Pale Duelist', 'Widow Spider', 'Tomb Knight', 'Soul Lantern', 'Dirge Singer', 'Ash Revenant', 'Bell Tower Gargoyle', 'Pale Archivist', 'Deathbell Titan', 'Keeper of Names', 'Toll the Bell', 'Soul Harvest', 'Grave Chill', 'Last Rites', 'Morgana, Bell Archivist', 'The Ninth Bell', 'Sepulcher Colossus', 'Queen of Quiet Hours'],
  crystal: ['Shard Sprite', 'Geode Golem', 'Prism Archer', 'Crystal Knight', 'Facet Dancer', 'Quartz Warden', 'Gemcut Alchemist', 'Prism Serpent', 'Diamond Squire', 'Refraction Mage', 'Crystal Leviathan', 'Deep Archivist', 'Mountain Heart', 'Keeper of Facets', 'Prism Blast', 'Crystal Shield', 'Facet Insight', 'Geode Bloom', 'Iris, Crystal Archivist', 'The Singing Mountain', 'Prism Colossus', 'Empress of the Deep'],
};

const SPELL_EFFECTS = [
  { effect: 'damage', amount: 3, text: 'Deal 3 damage to the strongest enemy minion (or hero).' },
  { effect: 'draw', amount: 2, text: 'Draw 2 cards. Gain 1 mana.' },
  { effect: 'buff', amount: 2, text: 'Your minions gain +2/+2.' },
  { effect: 'heal', amount: 6, text: 'Heal your hero for 6 and freeze the strongest enemy.' },
];

const ROLES = ['Sprite', 'Knight', 'Archer', 'Warden', 'Duelist', 'Titan', 'Archivist', 'Colossus', 'Dancer', 'Herald'];

function rarityFor(i) {
  if (i >= 21) return 'legendary';
  if (i >= 18) return 'epic';
  if (i >= 12) return 'rare';
  return 'common';
}

function buildPool() {
  const pool = [];
  for (const house of HOUSES) {
    NAMES[house.id].forEach((name, i) => {
      const isSpell = i >= 14 && i <= 17;
      const elite = i >= 18;
      const cost = isSpell ? 2 + (i - 14) : Math.min(9, 1 + Math.floor(i * 0.62) + (elite ? 2 : 0));
      const base = cost * 1.15;
      const atk = isSpell ? 0 : Math.max(1, Math.round(base + house.bias.atk + ((i * 7) % 3) - 1));
      const hp = isSpell ? 0 : Math.max(1, Math.round(base + 1 + house.bias.hp + ((i * 5) % 3) - 1));
      const kws = [];
      if (!isSpell) {
        kws.push(house.kw[i % 2]);
        if (i % 3 === 2) kws.push(KEYWORDS[(i * 3 + house.id.length) % KEYWORDS.length].id);
        if (elite) kws.push(KEYWORDS[(i + 5) % KEYWORDS.length].id);
        if (i === 21) kws.push('double');
        // Scout is in no house pair and the strides above never land on
        // it, so pin it deterministically to each house's i=3 scout-role
        // card (archers, Lunar Owl, Volt Hound): 6 Scout cards total.
        if (i === 3) kws.push('scout');
      }
      const spell = isSpell ? SPELL_EFFECTS[i - 14] : null;
      pool.push({
        id: `${house.id}-${i}`,
        name,
        house: house.id,
        kind: isSpell ? 'spell' : 'minion',
        role: isSpell ? 'Spell' : ROLES[i % ROLES.length],
        cost,
        atk,
        hp,
        keywords: [...new Set(kws)],
        rarity: rarityFor(i),
        effect: spell ? spell.effect : null,
        amount: spell ? spell.amount : 0,
        text: isSpell ? spell.text : [...new Set(kws)].map((k) => `${KEYWORD_BY_ID[k].name}: ${KEYWORD_BY_ID[k].text}`).join(' '),
        seed: (house.id.charCodeAt(0) * 131 + i * 977) % 100000,
      });
    });
  }
  return pool;
}

export const CARDS = buildPool();
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const HOUSE_BY_ID = Object.fromEntries(HOUSES.map((h) => [h.id, h]));

export const RELICS = [
  { id: 'dawn-lens', name: 'Dawn Lens', glyph: '☀', hook: 'heroLife', amount: 4, text: '+4 hero life every duel.' },
  { id: 'moon-ink', name: 'Moon Ink', glyph: '☾', hook: 'firstDraw', amount: 1, text: 'Draw 1 extra card at duel start.' },
  { id: 'root-heart', name: 'Root Heart', glyph: '❧', hook: 'healPerTurn', amount: 1, text: 'Heal 1 at the start of your turn.' },
  { id: 'storm-coil', name: 'Storm Coil', glyph: '⚡', hook: 'spellDamage', amount: 1, text: 'Your spells deal +1 damage.' },
  { id: 'grave-bell', name: 'Little Gravebell', glyph: '♰', hook: 'heroThorns', amount: 1, text: 'Attackers of your hero take 1 damage.' },
  { id: 'crystal-core', name: 'Crystal Core', glyph: '◆', hook: 'creatureHealth', amount: 1, text: 'Your minions enter with +1 health.' },
  { id: 'sky-chart', name: 'Sky Chart', glyph: '☁', hook: 'laneAttack', amount: 1, text: 'Your Sky Lane minions gain +1 more attack.' },
  { id: 'aether-vial', name: 'Aether Vial', glyph: '✦', hook: 'startMana', amount: 1, text: 'Start each duel with 1 extra mana crystal.' },
  { id: 'archivist-key', name: 'Archivist Key', glyph: '⚷', hook: 'draftChoice', amount: 1, text: 'Draft rewards offer a relic more often.' },
  { id: 'season-compass', name: 'Season Compass', glyph: '◎', hook: 'seasonHeal', amount: 2, text: 'When the season shifts, heal 2.' },
  { id: 'iron-bookmark', name: 'Iron Bookmark', glyph: '▣', hook: 'heroArmor', amount: 1, text: 'Your hero takes 1 less damage per hit.' },
  { id: 'echo-quill', name: 'Echo Quill', glyph: '♻', hook: 'echoDraw', amount: 1, text: 'Echo also heals 1.' },
  { id: 'thorn-crown', name: 'Thorn Crown', glyph: '✜', hook: 'minionThorns', amount: 1, text: 'Your minions deal 1 thorn damage back.' },
  { id: 'gilded-page', name: 'Gilded Page', glyph: '⚑', hook: 'rallyBonus', amount: 1, text: 'Rally grants +1 extra attack.' },
  { id: 'frost-seal', name: 'Frost Seal', glyph: '❄', hook: 'frostBonus', amount: 1, text: 'Your Frost freezes for an extra turn.' },
  { id: 'venom-vial', name: 'Venom Vial', glyph: '☠', hook: 'spellDamage', amount: 1, text: 'Your spells deal +1 damage.' },
  { id: 'twin-seal', name: 'Twin Seal', glyph: '⚔', hook: 'heroLife', amount: 3, text: '+3 hero life every duel.' },
  { id: 'deep-prism', name: 'Deep Prism', glyph: '◆', hook: 'creatureHealth', amount: 1, text: 'Your minions enter with +1 health.' },
];

export const RIVALS = [
  { id: 'r1', name: 'Pippa Larkspur', title: 'Apprentice of Dawn', house: 'solar', life: 24, skill: 1, taunt: 'I shelved your defeat under D!' },
  { id: 'r2', name: 'Old Man Fenwick', title: 'Root Warden', house: 'verdant', life: 26, skill: 1, taunt: 'Slow down. The roots decide.' },
  { id: 'r3', name: 'Captain Vex', title: 'Sky Pirate', house: 'storm', life: 26, skill: 2, taunt: 'Your archive? My treasure map now.' },
  { id: 'r4', name: 'Sister Nocturne', title: 'Veil Confessor', house: 'moon', life: 28, skill: 2, taunt: 'Confess your weakest lane.' },
  { id: 'r5', name: 'Baron Gloam', title: 'Bell Collector', house: 'grave', life: 28, skill: 2, taunt: 'I collect bells. And heroes.' },
  { id: 'r6', name: 'Princess Facet', title: 'Heir of the Deep', house: 'crystal', life: 30, skill: 3, taunt: 'Shine, or shatter.' },
  { id: 'r7', name: 'General Aurelian', title: 'Noon Commander', house: 'solar', life: 30, skill: 3, taunt: 'The sun does not negotiate.' },
  { id: 'r8', name: 'The Drowned Oracle', title: 'Voice of Tides', house: 'moon', life: 32, skill: 3, taunt: 'I have seen your last page.' },
  { id: 'r9', name: 'Mother Bramble', title: 'Thorn Matriarch', house: 'verdant', life: 32, skill: 3, taunt: 'Every path here has thorns.' },
  { id: 'r10', name: 'Admiral Tempest', title: 'Storm Sovereign', house: 'storm', life: 34, skill: 4, taunt: 'Brace for the archive storm.' },
  { id: 'r11', name: 'Queen Morgana', title: 'Bell Archivist', house: 'grave', life: 36, skill: 4, taunt: 'Your name is already written.' },
  { id: 'r12', name: 'The First Archivist', title: 'Keeper of Aetherfall', house: 'crystal', life: 40, skill: 5, taunt: 'Close the book, little archivist.' },
];

// Branching campaign: 4 tiers, pick a node per tier, final rival last.
export const CAMPAIGN_TIERS = [
  ['r1', 'r2'],
  ['r3', 'r4', 'r5'],
  ['r6', 'r7', 'r8'],
  ['r9', 'r10'],
  ['r11'],
  ['r12'],
];
