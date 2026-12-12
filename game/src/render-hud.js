// Rendering: the number-dense HUD. One screenshot must show the whole
// bargain — hand, energy, intents, Mirror Ledger, map, counts, objective.
import { G } from "./state.js";
import { SCHOOLS, CARD_FORM_COUNT } from "./data-cards.js";
import { MAP_PLAN, ROOM_ICONS, ROOM_NAMES, EVENTS } from "./data-world.js";
import { cardCost } from "./combat.js";
import { echoDamage, dominantSchool } from "./mirror-ledger.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ART = { Ember: "🔥", Tide: "🌊", Thorn: "🌿", Gilt: "🪙" };

export function cardHtml(card, attrs = "") {
  const cost = cardCost(card);
  const afford = G.screen !== "combat" || cost <= G.energy;
  return `<button class="card ${afford ? "" : "unaffordable"}" ${attrs} style="border-color:${SCHOOLS[card.school].color}">
    <span class="cost">${cost}</span><span class="tier">${"I".repeat(card.tier)} · ${card.rarity}</span>
    <h4>${esc(card.name)}</h4>
    <div class="school" style="color:${SCHOOLS[card.school].color}">${SCHOOLS[card.school].glyph} ${card.school}</div>
    <div class="art">${ART[card.school]}</div>
    <p>${esc(card.text)}</p>
    <div class="teach">🪞 Casting teaches the Mirror — it ${SCHOOLS[card.school].lesson} next room.</div>
  </button>`;
}

function topbar() {
  return `<div class="topbar">
    <div><div class="logo">🪞 MIRRORDEBT</div>
    <div class="tagline">Every card you cast is taught to the foe who survives it, and returns against you next room.</div></div>
    <div class="stat hp"><b>♥ ${G.hp}/${G.maxHp}</b><span>Archivist HP</span></div>
    <div class="stat gold"><b>◈ ${G.gold}</b><span>Gold</span></div>
    <div class="stat"><b>${G.floor}/15</b><span>Room · Act ${G.act}</span></div>
    <div class="stat"><b>${G.deck.length}</b><span>Deck cards</span></div>
    <div class="stat"><b>${G.score}</b><span>Score</span></div>
    <div class="relics" title="${esc(G.relics.map((r) => r.name + ": " + r.text).join(" | "))}">${G.relics.map((r) => r.glyph).join("")}</div>
  </div>`;
}

function ledgerPanel() {
  const rows = G.taught.slice(-7).reverse().map((t) =>
    `<div class="ledger-row"><span>“${esc(t.name)}” <small>(${t.school}, rm ${t.room})</small></span><span class="echo">echo ${echoDamage(t)}</span></div>`).join("")
    || `<div class="ledger-row"><span>The Mirror knows nothing. Yet.</span></div>`;
  const resist = dominantSchool();
  return `<div class="panel">
    <div class="npc"><div class="face">👵</div><div><b>Sella, the Ink-Keeper</b>
    <p>“Spend your hand strangely, Archivist. Whatever you teach the tower, the tower teaches back.”</p></div></div>
    <h3>🪞 Mirror Ledger — ${G.taught.length} lessons taught</h3>
    ${rows}
    ${resist ? `<div class="ledger-row"><span>⚠ Tower resists <b>${resist}</b></span><span class="echo">½ dmg</span></div>` : ""}
    <div class="counts">
      <div class="count"><b>${CARD_FORM_COUNT}</b><span>Card forms</span></div>
      <div class="count"><b>36</b><span>Foes</span></div>
      <div class="count"><b>18</b><span>Relics</span></div>
      <div class="count"><b>24</b><span>Events</span></div>
      <div class="count"><b>15</b><span>Rooms</span></div>
      <div class="count"><b>3</b><span>Bosses</span></div>
    </div>
    <h3 style="margin-top:12px">📜 Transaction Log</h3>
    <div class="log">${G.log.map((l) => `<div class="${l.cls}">${esc(l.text)}</div>`).join("")}</div>
  </div>`;
}

function minimapPanel() {
  const rooms = MAP_PLAN.map((doors, i) => {
    const floor = i + 1;
    const kind = doors[0];
    const cls = floor < G.floor ? "done" : floor === G.floor ? "now" : "";
    return `<div class="mroom ${cls} ${kind === "boss" ? "boss" : ""}"><span>${floor}. ${ROOM_ICONS[kind]} ${ROOM_NAMES[kind]}</span><span>${floor < G.floor ? "✓" : floor === G.floor ? "◀ YOU" : doors.length > 1 ? doors.length + " doors" : ""}</span></div>`;
  }).join("");
  return `<div class="panel"><h3>🗺 Tower of Veyra — 15 rooms</h3>
    <div class="minimap">${rooms}</div>
    <div class="rival">🪞 <b>Cassian Mirrorhand</b>, your rival: “Cast your best card, Archivist. I'll be wearing it by the next landing.”</div>
    <div class="counts">
      <div class="count"><b>${G.cardsCast}</b><span>Cards cast</span></div>
      <div class="count"><b>${G.echoesSuffered}</b><span>Echoes suffered</span></div>
      <div class="count"><b>${G.kills}</b><span>Foes unbound</span></div>
      <div class="count"><b>${G.roomsCleared}</b><span>Rooms cleared</span></div>
    </div></div>`;
}

function foeHtml(foe, i) {
  const pct = Math.max(0, Math.round((foe.hp / foe.maxHp) * 100));
  const badges = [
    foe.block ? `<span class="badge grey">🛡 ${foe.block} Block</span>` : "",
    foe.poison ? `<span class="badge">☠ ${foe.poison} Poison</span>` : "",
    foe.weak ? `<span class="badge purple">Weak ${foe.weak}</span>` : "",
    foe.vuln ? `<span class="badge red">Vulnerable ${foe.vuln}</span>` : "",
    foe.strength ? `<span class="badge red">+${foe.strength} Strength</span>` : "",
    foe.resistSchool ? `<span class="badge purple">Resists ${foe.resistSchool}</span>` : "",
  ].join("");
  return `<div class="foe ${i === G.target && !foe.dead ? "target" : ""} ${foe.dead ? "dead" : ""}" data-act="target" data-i="${i}" title="Click to target">
    <div class="glyph">${foe.glyph}</div><h4>${esc(foe.name)}</h4>
    <div class="flavor">${esc(foe.flavor)}</div>
    <div class="hpbar"><i style="width:${pct}%"></i></div>
    <div class="hptext">♥ ${Math.max(0, foe.hp)}/${foe.maxHp} HP</div>
    ${foe.dead ? `<div class="intent">✝ Unbound</div>` : `<div class="intent ${foe.intent && foe.intent.type === "echo" ? "echo" : ""}">Intent: ${esc(foe.intent ? foe.intent.label : "…")}</div>`}
    <div class="badges">${badges}</div></div>`;
}

function combatScreen() {
  return `<div class="layout">${ledgerPanel()}<div>
    <div class="objective">🎯 <b>OBJECTIVE — Room ${G.floor}/15, Turn ${G.turn}:</b>
    unbind ${G.foes.filter((f) => !f.dead).length} foe(s) before their intents land.
    Every cast is <b>taught to the Mirror</b> and echoed back next room — feed it cheap tricks, vary your schools, save finishers for Cassian.</div>
    <div class="foes">${G.foes.map(foeHtml).join("")}</div>
    <div class="piles">
      <div class="pile">🂠 Draw <b>${G.drawPile.length}</b></div>
      <div class="energy-orb" title="Energy">⚡${G.energy}/${G.maxEnergy}</div>
      <div class="pile">🛡 Block <b>${G.block}</b> · 💪 Str <b>${G.strength}</b> · 🌹 Thorns <b>${G.thorns}</b></div>
      <div class="pile">🗑 Discard <b>${G.discard.length}</b> · Exhaust <b>${G.exhaust.length}</b></div>
      <button class="bigbtn" data-act="endturn">END TURN ⏭</button>
      <button class="ghostbtn" data-act="deck">🂡 Deck (${G.deck.length})</button>
    </div>
    <div class="hand">${G.hand.map((c, i) => cardHtml(c, `data-act="play" data-i="${i}" title="Key ${i + 1}"`)).join("") || "<p>Hand empty — end the turn.</p>"}</div>
    ${G.message ? `<p style="text-align:center;color:#ff9d9d;font-size:15px">${esc(G.message)}</p>` : ""}
  </div>${minimapPanel()}</div>`;
}

function mapScreen() {
  const doors = MAP_PLAN[G.floor - 1] || ["boss"];
  const cells = MAP_PLAN.map((d, i) => {
    const floor = i + 1;
    return `<div class="mapcell ${floor < G.floor ? "done" : floor === G.floor ? "now" : ""} ${d[0] === "boss" ? "boss" : ""}">
      <div class="icon">${ROOM_ICONS[d[0]]}</div><div>Room ${floor}</div><small>${d.map((k) => ROOM_NAMES[k]).join(" / ")}</small></div>`;
  }).join("");
  return `<div class="center-screen"><h2>🗺 Room ${G.floor} of 15 — choose your door</h2>
    <p>The Mirror Ledger holds <b>${G.taught.length} lessons</b>. Whatever waits behind the next door has already read your hand.
    Sella whispers: “Cheap tricks for the Mirror, Archivist. Keep your true finishers untaught.”</p>
    <div class="doors">${doors.map((k) => `<button class="door" data-act="room" data-k="${k}">
      <div class="icon">${ROOM_ICONS[k]}</div><h4>${ROOM_NAMES[k]}</h4>
      <p>${k === "boss" ? "A boss wears your strongest lessons." : k === "elite" ? "Elite foes, richer rewards, deeper echoes." : k === "shop" ? "Sella sells cards and burns regrets." : k === "rest" ? "Heal 30% or rewrite a card a tier higher." : k === "event" ? "One of 24 loose-leaf events." : "Foes who memorised your last casts."}</p></button>`).join("")}</div>
    <div class="mapgrid">${cells}</div>
    <button class="ghostbtn" data-act="deck">🂡 View deck (${G.deck.length} cards)</button></div>`;
}

function rewardScreen() {
  return `<div class="center-screen"><h2>✦ Room ${G.floor} cleared — draft a card</h2>
    <p>+${G.rewardGold} gold (purse ${G.gold}). The Mirror keeps ${G.taught.length} lessons for the next room.
    Draft wide: a card from a school you rarely cast is a lesson the tower has not learned to resist.</p>
    <div class="rewardrow">${G.rewardCards.map((c, i) => cardHtml(c, `data-act="reward" data-i="${i}"`)).join("")}</div>
    <button class="ghostbtn" data-act="reward" data-i="-1">Skip draft — thinner deck, fewer lessons taught</button></div>`;
}

function eventScreen() {
  const [title, text] = EVENTS[G.eventIdx];
  return `<div class="center-screen"><h2>? ${esc(title)}</h2><p>${esc(text)}</p>
    <p>Room ${G.floor}/15 · ♥ ${G.hp}/${G.maxHp} · ◈ ${G.gold} gold · 🪞 ${G.taught.length} lessons in the Ledger</p>
    <div class="doors">
      <button class="door" data-act="event" data-i="0"><div class="icon">◈</div><h4>Pay 30 gold</h4><p>Gain a relic (18 in the tower). No gold? The tower takes 8 HP.</p></button>
      <button class="door" data-act="event" data-i="1"><div class="icon">🪞</div><h4>Make it forget</h4><p>Erase 3 lessons from the Mirror Ledger. Next room's echoes weaken.</p></button>
      <button class="door" data-act="event" data-i="2"><div class="icon">🩸</div><h4>Sign in red ink</h4><p>Take a tier-II card, pay 5 HP.</p></button>
    </div></div>`;
}

function shopScreen() {
  return `<div class="center-screen"><h2>◈ Sella's Stall — Room ${G.floor}/15</h2>
    <p>“Cards, Archivist? Or shall I burn one out of your deck for 60 gold — a thinner deck teaches the Mirror less.”
    Purse: <b>◈ ${G.gold}</b> · Deck: ${G.deck.length} cards · Ledger: ${G.taught.length} lessons</p>
    <div class="rewardrow">${G.shopCards.map((c, i) => c.sold
      ? `<div class="card" style="opacity:.4"><h4>SOLD</h4><div class="art">✓</div><p>${esc(c.name)}</p></div>`
      : cardHtml(c, `data-act="buy" data-i="${i}"`)).join("")}</div>
    <p>${G.shopCards.map((c) => `${esc(c.name)}: ${c.sold ? "sold" : c.price + " gold"}`).join(" · ")}</p>
    ${G.message ? `<p style="color:#ff9d9d">${esc(G.message)}</p>` : ""}
    <button class="ghostbtn" data-act="remove">🔥 Burn a random card from my deck (60 gold)</button>
    <button class="bigbtn" data-act="leave">Leave the stall ⏭</button></div>`;
}

function restScreen() {
  return `<div class="center-screen"><h2>☾ Margin Rest — Room ${G.floor}/15</h2>
    <p>The Mirror dozes. ♥ ${G.hp}/${G.maxHp} · Deck ${G.deck.length} cards · Ledger ${G.taught.length} lessons.</p>
    <div class="doors">
      <button class="door" data-act="rest" data-i="0"><div class="icon">♥</div><h4>Rest</h4><p>Heal 30% of max HP (${Math.round(G.maxHp * 0.3)} HP).</p></button>
      <button class="door" data-act="rest" data-i="1"><div class="icon">✎</div><h4>Rewrite</h4><p>Upgrade a random card one tier (I → II → III).</p></button>
    </div></div>`;
}

function deckScreen() {
  const sorted = [...G.deck].sort((a, b) => a.school.localeCompare(b.school) || a.cost - b.cost);
  return `<div class="center-screen"><h2>🂡 Your deck — ${G.deck.length} of 144 card forms</h2>
    <p>Every one of these, once cast, is taught to the Mirror. Schools: ${["Ember", "Tide", "Thorn", "Gilt"].map((s) => `${s} ${G.deck.filter((c) => c.school === s).length}`).join(" · ")}</p>
    <div class="deckgrid">${sorted.map((c) => cardHtml(c)).join("")}</div>
    <button class="bigbtn" data-act="back">Back</button></div>`;
}

function titleScreen() {
  return `<div class="center-screen">
    <h1>🪞 MIRRORDEBT</h1>
    <p><b>Every card you cast is taught to the foe who survives it, and returns against you next room.</b></p>
    <p>You are the Archivist of Veyra, climbing a 15-room tower with a deck that remembers being read.
    Sella the Ink-Keeper lends you the cards; Cassian Mirrorhand, your rival, is one landing ahead, wearing your best hand.
    Feed the Mirror cheap tricks, vary your four schools before the tower resists them, erase your lessons when you can —
    and save your true finishers for the room that ends the run.</p>
    <div class="counts" style="max-width:760px;margin:18px auto">
      <div class="count"><b>144</b><span>Card forms</span></div><div class="count"><b>36</b><span>Foes</span></div>
      <div class="count"><b>18</b><span>Relics</span></div><div class="count"><b>24</b><span>Events</span></div>
      <div class="count"><b>15</b><span>Rooms</span></div><div class="count"><b>3</b><span>Bosses</span></div>
    </div>
    <button class="bigbtn" data-act="start">▶ BEGIN THE CLIMB</button>
    <p><small>Mouse + keyboard: 1–5 cast cards · Space ends turn · D views deck · click a foe to target it. Runs offline, no network.</small></p>
  </div>`;
}

function endScreen(win) {
  return `<div class="center-screen">
    <h1>${win ? "♛ THE MIRROR BLINKS" : "✝ UNBOUND"}</h1>
    <p>${win
      ? "Cassian Mirrorhand lowers your own best card. “You taught me everything,” he says, “except that.” The Ledger closes. Veyra is yours."
      : "The tower finishes reading you. Somewhere above, Cassian turns your last page."}</p>
    <div class="counts" style="max-width:760px;margin:18px auto">
      <div class="count"><b>${G.score}</b><span>Score</span></div>
      <div class="count"><b>${G.roomsCleared}/15</b><span>Rooms cleared</span></div>
      <div class="count"><b>${G.cardsCast}</b><span>Cards cast</span></div>
      <div class="count"><b>${G.taught.length}</b><span>Lessons taught</span></div>
      <div class="count"><b>${G.echoesSuffered}</b><span>Echoes suffered</span></div>
      <div class="count"><b>${G.kills}</b><span>Foes unbound</span></div>
    </div>
    <button class="bigbtn" data-act="start">↻ NEW RUN</button></div>`;
}

export function render() {
  const app = document.getElementById("app");
  let body = "";
  if (G.screen === "title") body = titleScreen();
  else if (G.screen === "combat") body = combatScreen();
  else if (G.screen === "map") body = mapScreen();
  else if (G.screen === "reward") body = rewardScreen();
  else if (G.screen === "event") body = eventScreen();
  else if (G.screen === "shop") body = shopScreen();
  else if (G.screen === "rest") body = restScreen();
  else if (G.screen === "deck") body = deckScreen();
  else if (G.screen === "win") body = endScreen(true);
  else if (G.screen === "over") body = endScreen(false);
  app.innerHTML = (G.screen === "title" ? "" : topbar()) + body;
  const toast = document.getElementById("toast");
  if (G.message && G.screen !== "combat" && G.screen !== "shop") {
    toast.textContent = G.message; toast.style.display = "block";
  } else toast.style.display = "none";
}
