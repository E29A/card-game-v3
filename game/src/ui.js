// AETHERFALL ARCHIVE — screen rendering. Every screen is dense scope
// evidence: counted pools, houses, lanes, relics and rivals on show.
import { CAMPAIGN_TIERS, CARDS, CARD_BY_ID, HOUSES, HOUSE_BY_ID, KEYWORDS, KEYWORD_BY_ID, LANES, RELICS, RIVALS, SEASONS, TITLE } from './cards.js';
import { creatureArt, heroPortrait, rivalPortrait } from './art.js';
import { effectiveCost, minionAttack, season } from './engine.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RARITY_GEM = { common: '○', rare: '◆', epic: '✦', legendary: '👑' };

export function cardHtml(card, cls = 'hand-card', extra = '') {
  const house = HOUSE_BY_ID[card.house];
  const kw = card.keywords.map((k) => `<span class="kw-chip">${KEYWORD_BY_ID[k].glyph} ${KEYWORD_BY_ID[k].name}</span>`).join('');
  const stats = card.kind === 'minion'
    ? `<div class="stats"><div class="stat atk" title="Attack">${card.atk}</div><div class="stat hp" title="Health">${card.hp}</div></div>`
    : `<div class="stats"><div class="stat atk" title="Spell">✦</div><div class="stat hp" title="Spell">♻</div></div>`;
  return `<div class="card ${cls} rarity-${card.rarity}" style="--hc:${house.color};--hd:${house.deep}" ${extra}>
    <div class="cost" title="Mana cost">${card.cost}</div>
    <div class="rarity-gem" title="${card.rarity}">${RARITY_GEM[card.rarity]}</div>
    <div class="inner">
      <div class="cname">${esc(card.name)}</div>
      <div class="art">${creatureArt(card)}</div>
      <div class="ctype">${house.glyph} ${house.name} · ${card.role} · ${card.rarity}</div>
      <div class="ctext">${kw}${esc(card.text.length > 96 ? card.text.slice(0, 94) + "…" : card.text)}</div>
      ${stats}
    </div></div>`;
}

export function boardCardHtml(duel, who, lane, minion) {
  const base = CARD_BY_ID[minion.cardId];
  const house = HOUSE_BY_ID[minion.house];
  const shown = { ...base, atk: minionAttack(duel, who, lane, minion), hp: minion.hp, keywords: minion.keywords };
  const stateCls = minion.frozen > 0 ? 'frozen' : (who.side === 'player' && minion.ready && minion.attacksLeft > 0 ? 'ready' : 'exhausted');
  const kw = minion.keywords.slice(0, 3).map((k) => `<span class="kw-chip">${KEYWORD_BY_ID[k].glyph} ${KEYWORD_BY_ID[k].name}</span>`).join('');
  return `<div class="card board-card rarity-${minion.rarity} ${stateCls}" style="--hc:${house.color};--hd:${house.deep}"
      data-attack="${lane}:${minion.uid}" title="${esc(minion.name)} — click to attack">
    ${minion.shieldUp ? '<div class="shield-ring"></div>' : ''}
    <div class="cost">${minion.cost}</div><div class="rarity-gem">${RARITY_GEM[minion.rarity]}</div>
    <div class="inner">
      <div class="cname">${esc(minion.name)}</div>
      <div class="art">${creatureArt(shown)}</div>
      <div class="ctype">${house.glyph} ${house.name} · ${base.role}</div>
      <div class="ctext">${kw}</div>
      <div class="stats"><div class="stat atk">${shown.atk}</div>
      <div class="stat hp ${minion.hp < minion.maxHp ? 'hurt' : ''}">${minion.hp}</div></div>
    </div></div>`;
}

function countsHtml() {
  return `<div class="counts">
    <span class="count-chip"><b>132</b> Cards</span><span class="count-chip"><b>6</b> Houses</span>
    <span class="count-chip"><b>12</b> Rivals</span><span class="count-chip"><b>16</b> Keywords</span>
    <span class="count-chip"><b>18</b> Relics</span><span class="count-chip"><b>3</b> Terrain Lanes</span>
    <span class="count-chip">☀⚡❄✦ Season Dial</span></div>`;
}

export function titleScreen(state) {
  const houses = HOUSES.map((h) => `
    <button class="house-pick ${state.house === h.id ? 'selected' : ''}" data-house="${h.id}"
      style="--hc:${h.color};--hd:${h.deep}">
      <div class="hg">${h.glyph}</div><div class="hn">${h.name}</div><div class="hm">“${h.motto}”</div>
    </button>`).join('');
  const mapStrip = RIVALS.map((r, i) => {
    const h = HOUSE_BY_ID[r.house];
    return `${i ? '<span class="map-arrow">›</span>' : ''}<span class="map-dot" style="--hc:${h.color};--hd:${h.deep}" title="${esc(r.name)}">${h.glyph}</span>`;
  }).join('');
  return `<div class="screen"><div class="stars"></div>
    <div class="title-layout">
      <div class="hero-frame">${heroPortrait(330)}<div class="hero-caption">You are the Sky Archivist — and your owl, Index.</div></div>
      <div class="title-centre">
        <h1 class="game-title">AETHERFALL<br>ARCHIVE</h1>
        <div class="subtitle">Defend the floating archive across 3 terrain lanes. Draft cards, collect relics, turn the Season Dial, and out-read 12 rival archivists.</div>
        ${countsHtml()}
        <div style="font-weight:900;color:#ffd166">Choose your House:</div>
        <div class="house-grid">${houses}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn" data-action="start-campaign">▶ Start Campaign</button>
          <button class="btn secondary" data-action="quick-duel">⚔ Quick Duel</button>
          <button class="btn secondary" data-action="codex">📖 Codex · 132</button>
          <button class="btn secondary" data-action="help">? How to Play</button>
        </div>
      </div>
      <aside class="title-side">
        <h3>🗺 The Rival Road — 12 Archivists</h3>
        <div class="map-strip">${mapStrip}</div>
        <p>Branch through <b>6 tiers</b> of rivals, from Pippa Larkspur to <b>The First Archivist</b>. Win to draft 1 of 3 rewards: new cards for your deck, or one of <b>18 relics</b>.</p>
        <h3>⚔ How a duel works</h3>
        <ul>
          <li>Play minions into <b>Sky</b> (+1 attack), <b>Root</b> (heals) and <b>Deep</b> (Armor) lanes.</li>
          <li><b>Guard</b> blocks its lane. Empty lane? Strike the hero directly.</li>
          <li>Read the rival's <b>intent</b>, then counter it. The <b>Season Dial</b> turns every 2 turns.</li>
          <li>16 keywords combine: Venom, Pierce, Twin-strike, Lifedrain, Frost…</li>
        </ul>
        <p><b>Keys:</b> 1–8 pick a card · Q/W/E choose lane · Space end turn · H help · M mute</p>
      </aside>
    </div></div>`;
}

export function mapScreen(state) {
  const tiers = CAMPAIGN_TIERS.map((tier, ti) => `
    <div class="tier-row">${tier.map((rid) => {
      const r = RIVALS.find((x) => x.id === rid);
      const h = HOUSE_BY_ID[r.house];
      const done = state.beaten.includes(rid);
      const available = ti === state.tier && !done;
      return `<button class="node ${done ? 'done' : available ? 'available' : 'locked'}"
          style="--hc:${h.color};--hd:${h.deep}" ${available ? `data-rival="${rid}"` : 'disabled'}>
        <div class="portrait">${rivalPortrait(r, 64)}</div>
        <div class="nname">${h.glyph} ${esc(r.name)}</div>
        <div class="ntitle">${esc(r.title)} · ♥ ${r.life}</div>
        ${done ? '<div class="stamp">✓ DEFEATED</div>' : available ? '<div class="stamp" style="color:#ffd166">⚔ CHALLENGE</div>' : '<div class="stamp" style="color:#cbd5e1">🔒</div>'}
      </button>`;
    }).join('')}</div>`).join('');
  const relics = state.relics.length
    ? state.relics.map((id) => { const r = RELICS.find((x) => x.id === id); return `<span class="relic-chip" title="${esc(r.text)}">${r.glyph} ${r.name}</span>`; }).join('')
    : '<span style="color:#c7d2fe">No relics yet — win a duel to draft one.</span>';
  return `<div class="screen"><div class="stars"></div>
    <div class="topbar"><div class="screen-heading">🗺 The Rival Road</div>
      <span class="count-chip">Tier <b>${Math.min(state.tier + 1, 6)}/6</b></span>
      <span class="count-chip">Defeated <b>${state.beaten.length}/12</b></span>
      <span class="count-chip">Deck <b>${24 + state.drafted.length}</b> cards</span>
      <div class="spacer"></div>
      <button class="btn secondary small" data-action="codex">📖 Codex</button>
      <button class="btn secondary small" data-action="title">⌂ Title</button></div>
    <div class="map-layout">
      <div class="campaign-map">${tiers}</div>
      <aside class="panel" style="display:flex;flex-direction:column;gap:10px">
        <h3 style="color:#ffd166">Your Archive</h3>
        <p style="font-size:14.5px;line-height:1.45">House: <b>${HOUSE_BY_ID[state.house].glyph} ${HOUSE_BY_ID[state.house].name}</b><br>
        Drafted cards: <b>${state.drafted.length}</b> · Relics: <b>${state.relics.length}/18</b></p>
        <div class="relic-row">${relics}</div>
        <p style="font-size:14px;line-height:1.45;color:#e7e5ff">Pick a glowing rival. Each win drafts <b>1 of 3</b> rewards and opens the next tier. Lose, and the archive falls — but you may retry the rival with a fresh deck shuffle.</p>
        <div class="hero-frame" style="margin-top:auto">${heroPortrait(190)}</div>
      </aside>
    </div></div>`;
}

function heroBar(duel, who, isEnemy) {
  const house = HOUSE_BY_ID[who.house];
  const portrait = isEnemy ? rivalPortrait(duel.rival, 58) : heroPortrait(58);
  const mana = Array.from({ length: 10 }, (_, i) => `<span class="mana-gem ${i < who.mana ? 'full' : ''}"></span>`).join('');
  return `<div class="hero-bar">
    <div class="portrait">${portrait}</div>
    <div style="min-width:0">
      <div class="hero-name">${house.glyph} ${esc(who.name)}</div>
      <div class="hero-sub">${isEnemy ? `“${esc(duel.rival.taunt)}”` : `${house.name} · deck ${who.deck.length} · hand ${who.hand.length}`}</div>
      <div class="mana-row">${mana}<span class="mana-num">${who.mana}/${who.maxMana} ◆</span></div>
    </div>
    <div class="spacer" style="flex:1"></div>
    <div class="life-orb" title="Life">${who.life}</div>
  </div>`;
}

export function battleScreen(state) {
  const duel = state.duel;
  const s = season(duel);
  const foeHand = duel.enemy.hand.map(() => '<div class="card-back">✦</div>').join('');
  const lanes = LANES.map((lane, li) => {
    const foeCards = duel.enemy.board[li].map((m) => boardCardHtml(duel, duel.enemy, li, m)).join('')
      || '<div class="empty-slot">·</div>';
    const myCards = duel.player.board[li].map((m) => boardCardHtml(duel, duel.player, li, m)).join('')
      || '<div class="empty-slot">＋</div>';
    const targetable = state.selectedHand !== null && duel.active === 'player' ? 'targetable' : '';
    return `<div class="lane lane-${lane.id} ${targetable}" data-lane="${li}">
      <div class="lane-head">${lane.glyph} ${lane.name} — ${lane.terrain}<small>${lane.text}</small></div>
      <div class="lane-side">${foeCards}</div>
      <div class="lane-divider">⚔ · ⚔ · ⚔</div>
      <div class="lane-side">${myCards}</div>
    </div>`;
  }).join('');
  const hand = duel.player.hand.map((id, i) => {
    const card = CARD_BY_ID[id];
    const cost = effectiveCost(duel, duel.player, card);
    const shown = { ...card, cost };
    const cls = `hand-card ${state.selectedHand === i ? 'selected' : ''} ${cost > duel.player.mana ? 'unaffordable' : ''}`;
    return cardHtml(shown, cls, `data-hand="${i}" title="Play ${esc(card.name)} (key ${i + 1})"`)
      .replace('</div></div>', `<div class="key-hint">${i + 1}</div></div></div>`);
  }).join('');
  const logLines = duel.log.map((l) => `<div>${esc(l)}</div>`).join('');
  const relics = state.relics.map((id) => { const r = RELICS.find((x) => x.id === id); return `<span class="relic-chip" title="${esc(r.text)}">${r.glyph} ${r.name}</span>`; }).join('');
  return `<div class="screen"><div class="stars"></div>
    ${state.banner ? `<div class="banner">${esc(state.banner)}</div>` : ''}
    <div class="battle-top">
      ${heroBar(duel, duel.enemy, true)}
      <div class="season-dial"><div class="sname">${s.glyph} ${s.name} · Turn ${duel.turn}</div>
        <div class="stext">${s.text}<br>Dial: ${SEASONS.map((x, i) => i === duel.seasonIndex ? `<b style="color:#fff">${x.glyph}</b>` : x.glyph).join(' → ')}</div></div>
      <div class="panel" style="padding:7px 12px;text-align:center">
        <div style="font-size:12px;font-weight:800;color:#c7d2fe">RIVAL HAND · DECK ${duel.enemy.deck.length}</div>
        <div class="foe-hand">${foeHand}</div></div>
    </div>
    <div class="intent-bar"><span>👁 <b>Rival intent:</b> ${esc(duel.intent)}</span>
      <span style="flex:1"></span>
      <span class="turn-flag ${duel.active === 'enemy' ? 'enemy' : ''}">${duel.active === 'player' ? '▶ YOUR TURN — play cards, click glowing minions to attack' : '⏳ RIVAL TURN…'}</span></div>
    <div class="board">${lanes}</div>
    <div class="battle-bottom">
      ${heroBar(duel, duel.player, false)}
      <div class="hand">${hand || '<div style="font-weight:900;color:#c7d2fe;padding-bottom:70px">Hand empty — end your turn to draw.</div>'}</div>
      <div class="side-panel">
        <div class="relic-row">${relics}</div>
        <div class="log-box">${logLines}</div>
        <div style="display:flex;gap:7px">
          <button class="btn" data-action="end-turn" ${duel.active !== 'player' || duel.winner ? 'disabled' : ''} style="flex:1">End Turn ⏎</button>
          <button class="btn secondary small" data-action="help">?</button>
          <button class="btn secondary small" data-action="mute">${state.muted ? '🔇' : '🔊'}</button>
          <button class="btn secondary small" data-action="flee">Flee</button>
        </div>
      </div>
    </div></div>`;
}

export function draftScreen(state) {
  const picks = state.draftOptions.map((opt, i) => {
    if (opt.type === 'relic') {
      const r = RELICS.find((x) => x.id === opt.id);
      return `<button class="draft-pick relic-pick" data-draft="${i}">
        <div style="font-weight:900;color:#fff">RELIC ${i + 1}/3</div>
        <div class="rg">${r.glyph}</div><div class="rn">${r.name}</div>
        <div class="rt">${esc(r.text)}</div>
        <div class="rt" style="color:#ffd166;font-weight:900">Click to claim</div></button>`;
    }
    const card = CARD_BY_ID[opt.id];
    return `<div class="draft-pick" data-draft="${i}" title="Draft ${esc(card.name)}">${cardHtml(card, 'draft-card')}</div>`;
  }).join('');
  return `<div class="screen"><div class="stars"></div>
    <div class="topbar"><div class="screen-heading">✦ Draft a Reward</div>
      <span class="count-chip">Deck <b>${24 + state.drafted.length}</b></span>
      <span class="count-chip">Relics <b>${state.relics.length}/18</b></span></div>
    <p class="subtitle" style="text-align:center">The archive grows. Choose <b>1 of 3</b> — a card for your deck, or a relic that bends every future duel.</p>
    <div class="draft-row" style="flex:1;align-items:center">${picks}</div>
    <p style="text-align:center;color:#c7d2fe;font-weight:700">Next rival tier unlocks after your pick · Keys 1–3 also work</p>
  </div>`;
}

export function codexScreen(state) {
  const filter = state.codexFilter;
  const shown = CARDS.filter((c) => filter === 'all' || c.house === filter);
  const filters = [{ id: 'all', name: `All 132`, glyph: '📖', color: '#64748b', deep: '#1e293b' }, ...HOUSES]
    .map((h) => `<button class="filter-btn ${filter === h.id ? 'selected' : ''}" data-filter="${h.id}"
      style="--hc:${h.color};--hd:${h.deep}">${h.glyph} ${h.name}${h.id !== 'all' ? ' · 22' : ''}</button>`).join('');
  const kwLegend = KEYWORDS.map((k) => `<span class="kw-chip" title="${esc(k.text)}">${k.glyph} ${k.name}</span>`).join('');
  return `<div class="screen"><div class="stars"></div>
    <div class="topbar"><div class="screen-heading">📖 Codex of Aetherfall</div>
      <span class="count-chip"><b>${shown.length}</b> cards shown</span>
      <span class="count-chip"><b>16</b> keywords</span><span class="count-chip"><b>18</b> relics</span>
      <div class="spacer"></div>
      <button class="btn secondary small" data-action="back">← Back</button></div>
    <div class="filter-row">${filters}</div>
    <div style="line-height:1.9">${kwLegend}</div>
    <div class="codex-grid">${shown.map((c) => cardHtml(c, 'mini-card', `title="${esc(c.name)} — ${esc(c.text)}"`)).join('')}</div>
  </div>`;
}

export function endScreen(state) {
  const won = state.lastResult === 'win';
  const duel = state.duel;
  const rival = duel ? duel.rival : RIVALS[0];
  const campaignDone = won && state.beaten.length >= 12;
  const portrait = won ? heroPortrait(340) : rivalPortrait(rival, 340);
  const stats = `
    <div class="stat-grid">
      <div class="stat-box"><div class="v">${state.beaten.length}/12</div><div class="k">Rivals beaten</div></div>
      <div class="stat-box"><div class="v">${24 + state.drafted.length}</div><div class="k">Deck cards</div></div>
      <div class="stat-box"><div class="v">${state.relics.length}/18</div><div class="k">Relics</div></div>
      <div class="stat-box"><div class="v">${duel ? duel.turn : 0}</div><div class="k">Turns</div></div>
    </div>`;
  const codexStrip = CARDS.filter((c) => c.rarity === 'legendary').slice(0, 6)
    .map((c) => cardHtml(c, 'mini-card')).join('');
  return `<div class="screen"><div class="stars"></div>
    <div class="end-layout">
      <div class="hero-frame">${portrait}
        <div class="hero-caption">${won ? 'The Sky Archivist triumphs!' : `${esc(rival.name)} closes your book…`}</div></div>
      <div style="display:flex;flex-direction:column;gap:13px">
        <div class="end-title ${won ? '' : 'lose'}">${campaignDone ? '🏆 ARCHIVE SAVED!' : won ? '✦ VICTORY!' : '☠ DEFEAT'}</div>
        <p class="subtitle">${campaignDone
          ? 'All 12 rival archivists defeated. The Aetherfall Archive floats on, every page intact.'
          : won
            ? `${esc(rival.name)}, ${esc(rival.title)}, yields their page. Draft a reward and climb the Rival Road.`
            : `“${esc(rival.taunt)}” — ${esc(rival.name)} wins this duel. Shuffle up and challenge them again; your drafted cards and relics remain.`}</p>
        ${countsHtml()}
        ${stats}
        <div>
          <div style="font-weight:900;color:#ffd166;margin-bottom:6px">👑 The 6 Legendary Archivists of the 132-card pool:</div>
          <div style="display:flex;gap:8px">${codexStrip}</div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          ${won && !campaignDone ? '<button class="btn" data-action="to-draft">✦ Draft Reward →</button>' : ''}
          ${!won ? '<button class="btn" data-action="retry">↻ Retry Rival</button>' : ''}
          <button class="btn secondary" data-action="map">🗺 Rival Road</button>
          <button class="btn secondary" data-action="codex">📖 Codex</button>
          <button class="btn secondary" data-action="title">⌂ Title</button>
        </div>
      </div>
    </div></div>`;
}

export function helpOverlay() {
  const kws = KEYWORDS.map((k) => `<li><b>${k.glyph} ${k.name}</b> — ${k.text}</li>`).join('');
  const seasons = SEASONS.map((s) => `<li><b>${s.glyph} ${s.name}</b> — ${s.text}</li>`).join('');
  return `<div class="help-overlay" data-action="close-help"><div class="help-card">
    <h2>📖 How to Play — Aetherfall Archive</h2>
    <p><b>Goal:</b> reduce the rival archivist to 0 life before they do the same to you. Win duels to climb the Rival Road of 12 rivals, drafting cards and relics as you go.</p>
    <ul>
      <li><b>Play:</b> click a card in hand (or press 1–8), then click a lane (or Q/W/E). Spells cast immediately.</li>
      <li><b>Attack:</b> click a glowing minion. It strikes the <b>Guard</b> in its lane first, else the front minion, else the rival hero. Defenders strike back.</li>
      <li><b>Lanes:</b> ☁ Sky +1 attack · ❧ Root heals 1 · ◆ Deep grants Armor. Each lane holds 3 minions per side.</li>
      <li><b>Mana:</b> +1 crystal each turn (max 10), refills every turn. Draw 1 card per turn; empty deck = fatigue damage.</li>
      <li><b>Intent:</b> the red bar telegraphs the rival's plan — block the lane they will push.</li>
      <li><b>Keys:</b> 1–8 card · Q/W/E lane · Space/Enter end turn · H help · M mute · Esc deselect.</li>
    </ul>
    <h2>☀⚡❄✦ The Season Dial (turns every 2 turns)</h2><ul>${seasons}</ul>
    <h2>16 Keywords</h2><ul>${kws}</ul>
    <button class="btn" data-action="close-help">Close (H)</button>
  </div></div>`;
}

export { TITLE };
