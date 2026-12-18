// AETHERFALL ARCHIVE — boot, campaign state, input (mouse + keyboard),
// screenshot staging (?shot=cover|title|win|loss) and the ?test=1
// harness that asserts the title counts and simulates full duels.
import { CAMPAIGN_TIERS, CARDS, CARD_BY_ID, HOUSES, KEYWORDS, RELICS, RIVALS, SEASONS, TITLE } from './cards.js';
import { aiTakeTurn, attackWith, createDuel, effectiveCost, endTurn, instantiate, makeRng, playCard, shuffle, simulateDuel } from './engine.js';
import { battleScreen, codexScreen, draftScreen, endScreen, helpOverlay, mapScreen, titleScreen } from './ui.js';
import { isMuted, setMuted, sfx } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);

const state = {
  screen: 'title', house: 'solar', tier: 0, beaten: [], drafted: [], relics: [],
  duel: null, currentRival: null, selectedHand: null, codexFilter: 'all',
  draftOptions: [], lastResult: null, help: false, muted: false, banner: '',
  returnTo: 'title', quickDuel: false,
};

function render() {
  const screens = {
    title: titleScreen, map: mapScreen, battle: battleScreen,
    draft: draftScreen, codex: codexScreen, end: endScreen,
  };
  app.innerHTML = (screens[state.screen] || titleScreen)(state) + (state.help ? helpOverlay() : '');
}

function showBanner(text) {
  state.banner = text;
  render();
  setTimeout(() => { if (state.banner === text) { state.banner = ''; render(); } }, 1650);
}

function startDuel(rival) {
  state.currentRival = rival;
  state.duel = createDuel({
    playerHouse: state.house, rival, draftedIds: state.drafted,
    relicIds: state.relics, seed: (Date.now() % 100000) + rival.life,
  });
  state.selectedHand = null;
  state.screen = 'battle';
  state.banner = `⚔ ${rival.name} — ${rival.title}`;
  sfx.season();
  render();
  setTimeout(() => { state.banner = ''; render(); }, 1650);
}

function finishDuelIfOver() {
  const duel = state.duel;
  if (!duel || !duel.winner) return false;
  const won = duel.winner === 'player';
  state.lastResult = won ? 'win' : 'loss';
  if (won) {
    sfx.win();
    if (!state.beaten.includes(duel.rival.id)) state.beaten.push(duel.rival.id);
    const tierIndex = CAMPAIGN_TIERS.findIndex((t) => t.includes(duel.rival.id));
    if (!state.quickDuel && tierIndex === state.tier) state.tier = Math.min(state.tier + 1, CAMPAIGN_TIERS.length);
    prepareDraft();
  } else {
    sfx.lose();
  }
  setTimeout(() => { state.screen = 'end'; state.banner = ''; render(); }, 900);
  return true;
}

function prepareDraft() {
  const rng = makeRng(Date.now() % 100000 + state.beaten.length * 77);
  const pool = shuffle(CARDS.filter((c) => c.rarity !== 'common' || rng() > 0.4), rng);
  const options = [{ type: 'card', id: pool[0].id }, { type: 'card', id: pool[1].id }];
  const unowned = RELICS.filter((r) => !state.relics.includes(r.id));
  if (unowned.length && (rng() > 0.35 || state.relics.includes('archivist-key'))) {
    options.push({ type: 'relic', id: shuffle(unowned, rng)[0].id });
  } else {
    options.push({ type: 'card', id: pool[2].id });
  }
  state.draftOptions = shuffle(options, rng);
}

function pickDraft(index) {
  const opt = state.draftOptions[index];
  if (!opt) return;
  if (opt.type === 'relic') state.relics.push(opt.id);
  else state.drafted.push(opt.id);
  sfx.spell();
  state.screen = state.beaten.length >= 12 ? 'end' : 'map';
  render();
}

function tryPlayHand(index) {
  const duel = state.duel;
  if (!duel || duel.active !== 'player' || duel.winner) return;
  const cardId = duel.player.hand[index];
  if (!cardId) return;
  const card = CARD_BY_ID[cardId];
  if (effectiveCost(duel, duel.player, card) > duel.player.mana) {
    showBanner(`Need ${effectiveCost(duel, duel.player, card)} ◆ mana for ${card.name}`);
    return;
  }
  if (card.kind === 'spell') {
    const res = playCard(duel, duel.player, index, 0);
    if (res.ok) { sfx.spell(); state.selectedHand = null; showBanner(duel.banner); finishDuelIfOver(); }
    return;
  }
  state.selectedHand = state.selectedHand === index ? null : index;
  sfx.click();
  render();
}

function tryPlayLane(lane) {
  const duel = state.duel;
  if (!duel || state.selectedHand === null) return;
  const res = playCard(duel, duel.player, state.selectedHand, lane);
  if (res.ok) {
    sfx.play();
    state.selectedHand = null;
    showBanner(duel.banner);
    finishDuelIfOver();
  } else {
    showBanner(res.why === 'lane full' ? 'That lane is full (3 max)' : `Cannot play: ${res.why}`);
  }
}

function tryAttack(lane, uid) {
  const duel = state.duel;
  if (!duel || duel.active !== 'player') return;
  const res = attackWith(duel, duel.player, lane, uid);
  if (res.ok) {
    sfx.attack();
    showBanner(duel.banner);
    finishDuelIfOver();
  }
}

function playerEndTurn() {
  const duel = state.duel;
  if (!duel || duel.active !== 'player' || duel.winner) return;
  state.selectedHand = null;
  endTurn(duel);
  render();
  setTimeout(() => {
    if (!state.duel || state.duel.winner) { finishDuelIfOver(); return; }
    aiTakeTurn(state.duel);
    sfx.hurt();
    if (finishDuelIfOver()) { render(); return; }
    endTurn(state.duel);
    if (state.duel.banner && state.duel.banner.startsWith('Season')) sfx.season();
    showBanner(state.duel.banner || `Turn ${state.duel.turn} — your move`);
    finishDuelIfOver();
  }, 750);
}

const actions = {
  'start-campaign': () => { state.quickDuel = false; state.screen = 'map'; sfx.click(); render(); },
  'quick-duel': () => {
    state.quickDuel = true;
    const rival = RIVALS[Math.floor(Math.random() * 6)];
    startDuel(rival);
  },
  codex: () => { state.returnTo = state.screen; state.screen = 'codex'; render(); },
  back: () => { state.screen = state.returnTo === 'codex' ? 'title' : state.returnTo; render(); },
  help: () => { state.help = true; render(); },
  'close-help': () => { state.help = false; render(); },
  title: () => { state.screen = 'title'; state.help = false; render(); },
  map: () => { state.screen = 'map'; render(); },
  'end-turn': playerEndTurn,
  flee: () => { state.screen = state.quickDuel ? 'title' : 'map'; render(); },
  mute: () => { state.muted = !state.muted; setMuted(state.muted); render(); },
  'to-draft': () => { state.screen = 'draft'; render(); },
  retry: () => startDuel(state.currentRival || RIVALS[0]),
};

app.addEventListener('click', (event) => {
  const houseBtn = event.target.closest('[data-house]');
  if (houseBtn) { state.house = houseBtn.dataset.house; sfx.click(); render(); return; }
  const rivalBtn = event.target.closest('[data-rival]');
  if (rivalBtn) {
    const rival = RIVALS.find((r) => r.id === rivalBtn.dataset.rival);
    state.quickDuel = false;
    if (rival) startDuel(rival);
    return;
  }
  const draftBtn = event.target.closest('[data-draft]');
  if (draftBtn) { pickDraft(Number(draftBtn.dataset.draft)); return; }
  const filterBtn = event.target.closest('[data-filter]');
  if (filterBtn) { state.codexFilter = filterBtn.dataset.filter; render(); return; }
  const handCard = event.target.closest('[data-hand]');
  if (handCard) { tryPlayHand(Number(handCard.dataset.hand)); return; }
  const attacker = event.target.closest('[data-attack]');
  if (attacker && state.selectedHand === null) {
    const [lane, uid] = attacker.dataset.attack.split(':').map(Number);
    tryAttack(lane, uid);
    return;
  }
  const laneEl = event.target.closest('[data-lane]');
  if (laneEl && state.selectedHand !== null) { tryPlayLane(Number(laneEl.dataset.lane)); return; }
  const actionBtn = event.target.closest('[data-action]');
  if (actionBtn && actions[actionBtn.dataset.action]) actions[actionBtn.dataset.action]();
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { state.help = !state.help; render(); return; }
  if (key === 'm') { actions.mute(); return; }
  if (key === 'escape') { state.selectedHand = null; state.help = false; render(); return; }
  if (state.screen === 'draft' && ['1', '2', '3'].includes(key)) { pickDraft(Number(key) - 1); return; }
  if (state.screen !== 'battle') return;
  if (/^[1-8]$/.test(key)) tryPlayHand(Number(key) - 1);
  else if (key === 'q') tryPlayLane(0);
  else if (key === 'w') tryPlayLane(1);
  else if (key === 'e') tryPlayLane(2);
  else if (key === ' ' || key === 'enter') { event.preventDefault(); playerEndTurn(); }
});

// ---------- screenshot staging: real game states, densely populated ----------
function stageCover() {
  state.house = 'solar';
  state.relics = ['dawn-lens', 'storm-coil', 'root-heart'];
  state.drafted = ['storm-18', 'moon-19'];
  const rival = RIVALS[10]; // Queen Morgana
  const duel = createDuel({ playerHouse: 'solar', rival, draftedIds: state.drafted, relicIds: state.relics, seed: 777 });
  duel.turn = 7;
  duel.seasonIndex = 1; // Storm Season
  duel.player.life = 24; duel.enemy.life = 19;
  duel.player.mana = 6; duel.player.maxMana = 8;
  duel.enemy.mana = 3; duel.enemy.maxMana = 8;
  const place = (who, cardId, lane, ready = true) => {
    const m = instantiate(cardId, who.side);
    m.ready = ready; m.justPlayed = false;
    m.attacksLeft = ready ? (m.keywords.includes('double') ? 2 : 1) : 0;
    who.board[lane].push(m);
    return m;
  };
  place(duel.enemy, 'grave-18', 0); place(duel.enemy, 'grave-9', 0);
  place(duel.enemy, 'grave-12', 1); place(duel.enemy, 'moon-11', 1);
  place(duel.enemy, 'crystal-10', 2); place(duel.enemy, 'grave-6', 2);
  place(duel.player, 'solar-12', 0); place(duel.player, 'storm-9', 0);
  place(duel.player, 'verdant-12', 1); place(duel.player, 'solar-9', 1);
  place(duel.player, 'crystal-18', 2); place(duel.player, 'solar-21', 2);
  duel.player.hand = ['solar-18', 'storm-14', 'moon-10', 'verdant-8', 'solar-5', 'crystal-15'];
  duel.enemy.hand = ['grave-5', 'grave-14', 'moon-7', 'grave-11', 'crystal-4'];
  duel.intent = 'Queen Morgana intends to play 2 cards and attack with 4 minions.';
  duel.log = [
    'Aurelia, Sun Archivist enters Deep Lane!',
    'The Season Dial turns to Storm Season. Spells deal +1.',
    'Deathbell Titan hits Elder Treant for 6.',
    'Rally! Your minions gain +1 attack.',
    'Queen Morgana plays Bell Tower Gargoyle to Sky Lane.',
  ];
  state.duel = duel;
  state.currentRival = rival;
  state.screen = 'battle';
  state.banner = '';
}

function stageEnd(won) {
  const rival = RIVALS[11];
  state.house = 'solar';
  state.beaten = won ? RIVALS.slice(0, 11).map((r) => r.id) : RIVALS.slice(0, 5).map((r) => r.id);
  state.drafted = ['storm-18', 'moon-19', 'verdant-20', 'grave-17'];
  state.relics = ['dawn-lens', 'storm-coil', 'root-heart', 'crystal-core'];
  state.duel = createDuel({ playerHouse: 'solar', rival, draftedIds: state.drafted, relicIds: state.relics, seed: 99 });
  state.duel.turn = 11;
  state.currentRival = rival;
  state.lastResult = won ? 'win' : 'loss';
  prepareDraft();
  state.screen = 'end';
}

// ---------- ?test=1 harness ----------
function runTests() {
  const results = [];
  const check = (name, ok) => results.push([name, Boolean(ok)]);
  check('132 cards', CARDS.length === 132);
  check('unique names', new Set(CARDS.map((c) => c.name)).size === 132);
  check('6 houses x22', HOUSES.length === 6 && HOUSES.every((h) => CARDS.filter((c) => c.house === h.id).length === 22));
  check('12 rivals', RIVALS.length === 12);
  check('16 keywords', KEYWORDS.length === 16);
  check(`all 16 keywords on cards (scout x${CARDS.filter((c) => c.keywords.includes('scout')).length})`,
    KEYWORDS.every((k) => CARDS.some((c) => c.keywords.includes(k.id))));
  check('18 relics', RELICS.length === 18);
  check('4 seasons', SEASONS.length === 4);
  check('title counts', TITLE.includes('132') && TITLE.includes('16 Keywords'));
  let wins = 0, losses = 0, finished = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const duel = simulateDuel(seed * 131, HOUSES[seed % 6].id, 26 + (seed % 5) * 3);
    if (duel.winner) finished++;
    if (duel.winner === 'player') wins++;
    if (duel.winner === 'enemy') losses++;
  }
  check(`40 sims finish (${finished})`, finished === 40);
  check(`sim wins exist (${wins})`, wins > 0);
  check(`sim losses exist (${losses})`, losses > 0);
  // Guard block rule
  const duel = createDuel({ playerHouse: 'solar', rival: RIVALS[5], seed: 5 });
  const guard = instantiate('crystal-9', 'enemy'); // Diamond Squire, guard house
  if (!guard.keywords.includes('guard')) guard.keywords.push('guard');
  const behind = instantiate('crystal-3', 'enemy');
  duel.enemy.board[0].push(behind, guard);
  const attacker = instantiate('solar-12', 'player');
  attacker.ready = true; attacker.attacksLeft = 1; attacker.atk = 3;
  duel.player.board[0].push(attacker);
  const guardHp = guard.hp;
  attackWith(duel, duel.player, 0, attacker.uid);
  check('guard blocks lane', guard.hp < guardHp || !duel.enemy.board[0].includes(guard));
  const passed = results.filter(([, ok]) => ok).length;
  const summary = `TEST ${passed}/${results.length} — wins ${wins} losses ${losses} in 40 sims`;
  document.title = summary;
  app.innerHTML = `<div id="test-result">${summary}<br><span style="font-size:20px;color:#e7e5ff">${
    results.map(([n, ok]) => `${ok ? '✓' : '✗'} ${n}`).join(' · ')}</span></div>`;
  console.log(summary, results);
}

const shot = params.get('shot');
if (params.get('test') === '1') {
  runTests();
} else if (shot === 'cover') {
  stageCover(); render();
} else if (shot === 'win') {
  stageEnd(true); render();
} else if (shot === 'loss') {
  stageEnd(false); render();
} else if (shot === 'map') {
  state.beaten = ['r1', 'r3']; state.tier = 2; state.relics = ['dawn-lens', 'moon-ink'];
  state.drafted = ['storm-18']; state.screen = 'map'; render();
} else if (shot === 'codex') {
  state.screen = 'codex'; render();
} else {
  render();
}
