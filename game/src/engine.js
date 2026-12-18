// AETHERFALL ARCHIVE — duel engine. Pure logic, no DOM: the same code
// powers the browser game, the AI rival, and the ?test=1 simulation
// that proves a full duel reaches both a win and a loss.
import { CARDS, CARD_BY_ID, HOUSE_BY_ID, LANES, RELICS, SEASONS } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 123456789;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function shuffle(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// A 24-card deck: the chosen house in depth, splashed with two allies,
// plus any cards drafted during the campaign.
export function buildDeck(houseId, draftedIds, rng) {
  const own = CARDS.filter((c) => c.house === houseId && c.cost <= 7);
  const splash = CARDS.filter((c) => c.house !== houseId && c.cost <= 5 && c.kind === 'minion');
  const picks = [...shuffle(own, rng).slice(0, 16), ...shuffle(splash, rng).slice(0, 8), ...draftedIds.map((id) => CARD_BY_ID[id]).filter(Boolean)];
  return shuffle(picks, rng).map((c) => c.id);
}

export function relicAmount(relicIds, hook) {
  return RELICS.filter((r) => relicIds.includes(r.id) && r.hook === hook).reduce((n, r) => n + r.amount, 0);
}

let uidCounter = 1;
export function instantiate(cardId, owner) {
  const base = CARD_BY_ID[cardId];
  return {
    uid: uidCounter++, cardId, owner, name: base.name, house: base.house,
    kind: base.kind, cost: base.cost, atk: base.atk, hp: base.hp, maxHp: base.hp,
    keywords: [...base.keywords], rarity: base.rarity, seed: base.seed,
    ready: base.keywords.includes('swift'), attacksLeft: base.keywords.includes('double') ? 2 : 1,
    frozen: 0, shieldUp: base.keywords.includes('shield'), justPlayed: true,
  };
}

export function createDuel({ playerHouse, rival, draftedIds = [], relicIds = [], seed = 42 }) {
  const rng = makeRng(seed);
  const player = {
    side: 'player', name: 'You, Sky Archivist', house: playerHouse,
    life: 30 + relicAmount(relicIds, 'heroLife'), maxLife: 30 + relicAmount(relicIds, 'heroLife'),
    mana: 1 + relicAmount(relicIds, 'startMana'), maxMana: 1 + relicAmount(relicIds, 'startMana'),
    deck: buildDeck(playerHouse, draftedIds, rng), hand: [], board: [[], [], []], fatigue: 0,
  };
  const enemy = {
    side: 'enemy', name: rival.name, house: rival.house,
    life: rival.life, maxLife: rival.life, mana: 1, maxMana: 1,
    deck: buildDeck(rival.house, [], rng), hand: [], board: [[], [], []], fatigue: 0,
  };
  const duel = {
    player, enemy, rival, relicIds, turn: 1, active: 'player',
    seasonIndex: 0, log: [], winner: null, rngState: seed,
    intent: '', banner: '',
  };
  drawCards(duel, player, 4 + relicAmount(relicIds, 'firstDraw'));
  drawCards(duel, enemy, 4);
  duel.intent = planIntent(duel);
  log(duel, `Duel vs ${rival.name}, ${rival.title}. Season: ${SEASONS[0].name}.`);
  return duel;
}

export function log(duel, text) {
  duel.log.unshift(text);
  duel.log = duel.log.slice(0, 7);
}

export function season(duel) { return SEASONS[duel.seasonIndex % SEASONS.length]; }

export function effectiveCost(duel, side, card) {
  let cost = card.cost;
  if (season(duel).id === 'dawn' && card.house === 'solar') cost -= 1;
  return Math.max(0, cost);
}

export function drawCards(duel, who, n) {
  for (let i = 0; i < n; i++) {
    if (who.deck.length === 0) {
      who.fatigue += 1;
      who.life -= who.fatigue;
      log(duel, `${who.name} is out of cards and takes ${who.fatigue} fatigue.`);
    } else if (who.hand.length < 8) {
      who.hand.push(who.deck.pop());
      if (who.side === 'player' && season(duel).id === 'star') who.life = Math.min(who.maxLife, who.life + 1);
    }
  }
  checkWinner(duel);
}

function allMinions(who) { return who.board.flat(); }

export function laneAttackBonus(duel, who, lane) {
  let bonus = lane === 0 ? 1 : 0; // Sky Lane high winds
  if (lane === 0 && who.side === 'player') bonus += relicAmount(duel.relicIds, 'laneAttack');
  return bonus;
}

export function minionAttack(duel, who, lane, minion) {
  return minion.atk + laneAttackBonus(duel, who, lane);
}

function hasArmor(duel, lane, minion) {
  return minion.keywords.includes('armor') || lane === 2 || (season(duel).id === 'star' && minion.house === 'crystal');
}

export function damageMinion(duel, owner, lane, minion, amount, source) {
  if (minion.shieldUp && amount > 0) {
    minion.shieldUp = false;
    log(duel, `${minion.name}'s Aegis absorbs the hit.`);
    return 0;
  }
  let dealt = amount;
  if (hasArmor(duel, lane, minion)) dealt = Math.max(0, dealt - 1);
  minion.hp -= dealt;
  if (source && source.keywords && source.keywords.includes('venom') && dealt > 0) minion.hp = Math.min(minion.hp, 0);
  if (minion.hp <= 0) {
    owner.board[lane] = owner.board[lane].filter((m) => m.uid !== minion.uid);
    log(duel, `${minion.name} shatters into aether.`);
  }
  return dealt;
}

export function damageHero(duel, who, amount, attacker) {
  let dealt = amount;
  if (who.side === 'player') dealt = Math.max(0, dealt - relicAmount(duel.relicIds, 'heroArmor'));
  who.life -= dealt;
  if (attacker && who.side === 'player') {
    const thorns = relicAmount(duel.relicIds, 'heroThorns');
    if (thorns) {
      const foe = duel.enemy;
      for (let lane = 0; lane < 3; lane++) {
        if (foe.board[lane].includes(attacker)) damageMinion(duel, foe, lane, attacker, thorns, null);
      }
    }
  }
  checkWinner(duel);
  return dealt;
}

function checkWinner(duel) {
  if (duel.winner) return;
  if (duel.enemy.life <= 0) duel.winner = 'player';
  else if (duel.player.life <= 0) duel.winner = 'enemy';
}

function strongest(who) {
  let best = null;
  who.board.forEach((laneMinions, lane) => laneMinions.forEach((m) => {
    if (!best || m.atk + m.hp > best.m.atk + best.m.hp) best = { m, lane };
  }));
  return best;
}

export function playCard(duel, who, handIndex, lane) {
  if (duel.winner || duel.active !== who.side) return { ok: false, why: 'not your turn' };
  const cardId = who.hand[handIndex];
  if (!cardId) return { ok: false, why: 'no card' };
  const base = CARD_BY_ID[cardId];
  const cost = effectiveCost(duel, who, base);
  if (cost > who.mana) return { ok: false, why: 'not enough mana' };
  if (base.kind === 'minion' && who.board[lane].length >= 3) return { ok: false, why: 'lane full' };
  who.mana -= cost;
  who.hand.splice(handIndex, 1);
  const foe = who.side === 'player' ? duel.enemy : duel.player;
  if (base.kind === 'spell') {
    castSpell(duel, who, foe, base);
    duel.banner = `${who.name} casts ${base.name}!`;
    return { ok: true, spell: true };
  }
  const minion = instantiate(cardId, who.side);
  if (who.side === 'player') {
    const bonus = relicAmount(duel.relicIds, 'creatureHealth');
    minion.hp += bonus; minion.maxHp += bonus;
  }
  if (season(duel).id === 'storm' && minion.house === 'storm') { minion.ready = true; }
  if (season(duel).id === 'frost' && minion.house === 'moon' && !minion.keywords.includes('ward')) minion.keywords.push('ward');
  who.board[lane].push(minion);
  log(duel, `${who.name} plays ${base.name} to ${LANES[lane].name}.`);
  duel.banner = `${base.name} enters ${LANES[lane].name}!`;
  // On-play keywords
  for (const kw of minion.keywords) {
    if (kw === 'rally') {
      const gain = 1 + (who.side === 'player' ? relicAmount(duel.relicIds, 'rallyBonus') : 0);
      allMinions(who).filter((m) => m.uid !== minion.uid).forEach((m) => { m.atk += gain; });
      log(duel, `Rally! ${who.name}'s minions gain +${gain} attack.`);
    }
    if (kw === 'echo') {
      drawCards(duel, who, 1);
      if (who.side === 'player') who.life = Math.min(who.maxLife, who.life + relicAmount(duel.relicIds, 'echoDraw'));
    }
    if (kw === 'surge') who.mana += 1;
    if (kw === 'frost') {
      const target = strongest(foe);
      if (target && !target.m.keywords.includes('ward')) {
        target.m.frozen += 1 + (who.side === 'player' ? relicAmount(duel.relicIds, 'frostBonus') : 0);
        log(duel, `${target.m.name} is frozen solid.`);
      }
    }
    if (kw === 'scout' && foe.board[lane].length === 0) drawCards(duel, who, 2);
  }
  checkWinner(duel);
  return { ok: true, minion };
}

function castSpell(duel, who, foe, base) {
  const bonus = (season(duel).id === 'storm' ? 1 : 0) + (who.side === 'player' ? relicAmount(duel.relicIds, 'spellDamage') : 0);
  if (base.effect === 'damage') {
    const target = strongest(foe);
    const amount = base.amount + bonus;
    if (target && !target.m.keywords.includes('ward')) damageMinion(duel, foe, target.lane, target.m, amount, null);
    else damageHero(duel, foe, amount, null);
    log(duel, `${base.name} blasts for ${amount}.`);
  } else if (base.effect === 'draw') {
    drawCards(duel, who, base.amount);
    who.mana += 1;
    log(duel, `${base.name}: ${who.name} draws ${base.amount}.`);
  } else if (base.effect === 'buff') {
    allMinions(who).forEach((m) => { m.atk += base.amount; m.hp += base.amount; m.maxHp += base.amount; });
    log(duel, `${base.name}: ${who.name}'s board swells +${base.amount}/+${base.amount}.`);
  } else if (base.effect === 'heal') {
    who.life = Math.min(who.maxLife, who.life + base.amount);
    const target = strongest(foe);
    if (target && !target.m.keywords.includes('ward')) target.m.frozen += 1;
    log(duel, `${base.name} restores ${base.amount} life.`);
  }
  checkWinner(duel);
}

// Attack: attacker in a lane strikes the Guard first, else the first
// opposing minion in that lane, else the hero (block rule).
export function attackWith(duel, who, lane, uid) {
  if (duel.winner || duel.active !== who.side) return { ok: false, why: 'not your turn' };
  const attacker = who.board[lane].find((m) => m.uid === uid);
  if (!attacker) return { ok: false, why: 'no attacker' };
  if (attacker.frozen > 0) return { ok: false, why: 'frozen' };
  if (!attacker.ready || attacker.attacksLeft <= 0) return { ok: false, why: 'not ready' };
  const foe = who.side === 'player' ? duel.enemy : duel.player;
  const power = minionAttack(duel, who, lane, attacker);
  attacker.attacksLeft -= 1;
  if (attacker.attacksLeft <= 0) attacker.ready = false;
  const guards = foe.board[lane].filter((m) => m.keywords.includes('guard'));
  const defender = guards[0] || foe.board[lane][0] || null;
  if (defender) {
    const hpBefore = defender.hp;
    const dealt = damageMinion(duel, foe, lane, defender, power, attacker);
    log(duel, `${attacker.name} hits ${defender.name} for ${dealt}.`);
    if (attacker.keywords.includes('pierce') && dealt > hpBefore) {
      damageHero(duel, foe, dealt - hpBefore, attacker);
      log(duel, `Pierce! ${dealt - hpBefore} spills onto ${foe.name}.`);
    }
    if (attacker.keywords.includes('lifedrain') && dealt > 0) {
      who.life = Math.min(who.maxLife, who.life + dealt);
    }
    // Defender strikes back, plus thorns.
    if (defender.hp > 0 || foe.board[lane].includes(defender)) {
      damageMinion(duel, who, lane, attacker, defender.atk, defender);
    }
    let thorns = defender.keywords.includes('thorn') ? 2 : 0;
    if (foe.side === 'player') thorns += relicAmount(duel.relicIds, 'minionThorns');
    if (thorns && who.board[lane].includes(attacker)) damageMinion(duel, who, lane, attacker, thorns, null);
    duel.banner = `${attacker.name} ⚔ ${defender.name}`;
  } else {
    const dealt = damageHero(duel, foe, power, attacker);
    if (attacker.keywords.includes('lifedrain')) who.life = Math.min(who.maxLife, who.life + dealt);
    log(duel, `${attacker.name} strikes ${foe.name} for ${dealt}!`);
    duel.banner = `${attacker.name} hits ${foe.name} for ${dealt}!`;
  }
  checkWinner(duel);
  return { ok: true };
}

export function planIntent(duel) {
  const foe = duel.enemy;
  const affordable = foe.hand.map((id) => CARD_BY_ID[id]).filter((c) => effectiveCost(duel, foe, c) <= foe.maxMana + 1);
  const ready = allMinions(foe).filter((m) => m.frozen === 0).length;
  const parts = [];
  if (affordable.length) parts.push(`play ${Math.min(2, affordable.length)} card${affordable.length > 1 ? 's' : ''} (best: ${affordable.sort((a, b) => b.cost - a.cost)[0].name})`);
  if (ready) parts.push(`attack with ${ready} minion${ready > 1 ? 's' : ''}`);
  if (!parts.length) parts.push('gather aether and pass');
  return `${duel.rival.name} intends to ${parts.join(' and ')}.`;
}

function startTurn(duel, who) {
  who.maxMana = Math.min(10, who.maxMana + (duel.turn > 1 || who.side === 'enemy' ? 1 : 0));
  who.mana = who.maxMana;
  drawCards(duel, who, 1);
  if (who.side === 'player') {
    who.life = Math.min(who.maxLife, who.life + relicAmount(duel.relicIds, 'healPerTurn'));
  }
  who.board.forEach((laneMinions) => laneMinions.forEach((m) => {
    m.justPlayed = false;
    if (m.frozen > 0) { m.frozen -= 1; m.ready = false; m.attacksLeft = 0; }
    else { m.ready = true; m.attacksLeft = m.keywords.includes('double') ? 2 : 1; }
  }));
}

function endOfTurnEffects(duel, who) {
  who.board.forEach((laneMinions, lane) => {
    laneMinions.forEach((m) => {
      if (m.keywords.includes('grow')) { m.atk += 1; m.hp += 1; m.maxHp += 1; }
      if (lane === 1) m.hp = Math.min(m.maxHp, m.hp + 1); // Root Lane
      if (season(duel).id === 'dawn' && m.house === 'verdant') m.hp = Math.min(m.maxHp, m.hp + 1);
    });
  });
}

export function endTurn(duel) {
  if (duel.winner) return;
  const who = duel.active === 'player' ? duel.player : duel.enemy;
  endOfTurnEffects(duel, who);
  if (duel.active === 'player') {
    duel.active = 'enemy';
    startTurn(duel, duel.enemy);
  } else {
    duel.active = 'player';
    duel.turn += 1;
    if (duel.turn % 2 === 1 && duel.turn > 1) {
      duel.seasonIndex = (duel.seasonIndex + 1) % SEASONS.length;
      const s = season(duel);
      duel.banner = `Season shifts: ${s.glyph} ${s.name}`;
      log(duel, `The Season Dial turns to ${s.name}. ${s.text}`);
      duel.player.life = Math.min(duel.player.maxLife, duel.player.life + relicAmount(duel.relicIds, 'seasonHeal'));
    }
    startTurn(duel, duel.player);
    duel.intent = planIntent(duel);
  }
  checkWinner(duel);
}

// Greedy AI: play the most expensive affordable cards into the emptiest
// lane, then attack with everything ready. Skill adds face pressure.
export function aiTakeTurn(duel) {
  const foe = duel.enemy;
  let guard = 0;
  while (!duel.winner && guard++ < 12) {
    const options = foe.hand
      .map((id, i) => ({ i, card: CARD_BY_ID[id], cost: effectiveCost(duel, foe, CARD_BY_ID[id]) }))
      .filter((o) => o.cost <= foe.mana)
      .sort((a, b) => b.cost - a.cost);
    if (!options.length) break;
    const pick = options[0];
    const lanesBySpace = [0, 1, 2].sort((a, b) => foe.board[a].length - foe.board[b].length);
    const lane = lanesBySpace.find((l) => foe.board[l].length < 3) ?? 0;
    const before = foe.hand.length;
    playCard(duel, foe, pick.i, lane);
    if (foe.hand.length === before) break;
  }
  for (let lane = 0; lane < 3; lane++) {
    let safety = 0;
    while (!duel.winner && safety++ < 8) {
      const attacker = foe.board[lane].find((m) => m.ready && m.attacksLeft > 0 && m.frozen === 0);
      if (!attacker) break;
      attackWith(duel, foe, lane, attacker.uid);
    }
  }
}

// Full auto-duel for the test harness: both sides greedy.
export function simulateDuel(seed, playerHouse = 'solar', rivalLife = 30) {
  const rival = { name: 'Sim Rival', title: 'Test', house: 'grave', life: rivalLife, skill: 3, taunt: '' };
  const duel = createDuel({ playerHouse, rival, seed });
  let rounds = 0;
  while (!duel.winner && rounds++ < 60) {
    // Player greedy turn (mirror of AI, on player side)
    let guard = 0;
    while (!duel.winner && guard++ < 12) {
      const options = duel.player.hand
        .map((id, i) => ({ i, card: CARD_BY_ID[id], cost: effectiveCost(duel, duel.player, CARD_BY_ID[id]) }))
        .filter((o) => o.cost <= duel.player.mana)
        .sort((a, b) => b.cost - a.cost);
      if (!options.length) break;
      const lane = [0, 1, 2].sort((a, b) => duel.player.board[a].length - duel.player.board[b].length)
        .find((l) => duel.player.board[l].length < 3) ?? 0;
      const before = duel.player.hand.length;
      playCard(duel, duel.player, options[0].i, lane);
      if (duel.player.hand.length === before) break;
    }
    for (let lane = 0; lane < 3; lane++) {
      let safety = 0;
      while (!duel.winner && safety++ < 8) {
        const attacker = duel.player.board[lane].find((m) => m.ready && m.attacksLeft > 0 && m.frozen === 0);
        if (!attacker) break;
        attackWith(duel, duel.player, lane, attacker.uid);
      }
    }
    if (duel.winner) break;
    endTurn(duel);
    aiTakeTurn(duel);
    if (!duel.winner) endTurn(duel);
  }
  return duel;
}

export function houseName(id) { return HOUSE_BY_ID[id].name; }
