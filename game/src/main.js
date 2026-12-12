// Wiring: clicks, keys, and the deterministic ?shot= states for screenshots.
import { G, newRun, setSeed, logLine } from "./state.js";
import { render } from "./render-hud.js";
import { playCard, endTurn, startCombat, drawCards } from "./combat.js";
import { enterRoom, takeReward, eventChoice, shopBuy, shopRemove, restChoice, leaveShop } from "./rooms.js";
import { makeCard } from "./data-cards.js";
import { sfx } from "./audio.js";

let beforeDeck = "map";

function act(action, el) {
  const i = Number(el.dataset.i ?? -1);
  if (action === "start") { setSeed((Date.now() % 100000) + 7); newRun(); }
  else if (action === "room") enterRoom(el.dataset.k);
  else if (action === "play") playCard(i);
  else if (action === "target") { G.target = i; }
  else if (action === "endturn") endTurn();
  else if (action === "reward") takeReward(i);
  else if (action === "event") eventChoice(i);
  else if (action === "buy") shopBuy(i);
  else if (action === "remove") shopRemove();
  else if (action === "rest") restChoice(i);
  else if (action === "leave") leaveShop();
  else if (action === "deck") { beforeDeck = G.screen; G.screen = "deck"; }
  else if (action === "back") G.screen = beforeDeck;
  render();
}

document.getElementById("app").addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (el) act(el.dataset.act, el);
});

window.addEventListener("keydown", (e) => {
  if (G.screen === "combat") {
    if (e.key >= "1" && e.key <= "9") { playCard(Number(e.key) - 1); render(); }
    else if (e.key === " ") { e.preventDefault(); endTurn(); render(); }
  }
  if (e.key === "d" || e.key === "D") {
    if (G.screen === "deck") G.screen = beforeDeck;
    else { beforeDeck = G.screen; G.screen = "deck"; }
    render();
  }
  if (e.key === "Enter" && G.screen === "title") { newRun(); render(); }
});

// Rich mid-run states so screenshots show the real game at its most complete.
function shotState(kind) {
  setSeed(20261212);
  newRun();
  G.floor = kind === "boss" ? 15 : 7;
  G.act = kind === "boss" ? 3 : 2;
  G.hp = 54; G.maxHp = 80; G.gold = 187; G.score = 1240;
  G.deck.push(makeCard(6, 2), makeCard(16, 1), makeCard(39, 2), makeCard(27, 1), makeCard(44, 1));
  G.relics.push(
    { name: "Cracked Mirror", glyph: "🪞", text: "The Mirror forgets 1 lesson after each fight." },
    { name: "Gilt Abacus", glyph: "🧮", text: "+25% gold from fights." },
    { name: "Thorn Brooch", glyph: "🌹", text: "Gain 2 Thorns each fight." },
  );
  G.taught = [
    { name: "Ember Lance", school: "Ember", power: 8, room: 6 },
    { name: "Furnace Hymn", school: "Ember", power: 15, room: 6 },
    { name: "Tide Jab", school: "Tide", power: 7, room: 6 },
    { name: "Ember Tithe", school: "Ember", power: 7, room: 5 },
    { name: "Thorn Dart", school: "Thorn", power: 6, room: 6 },
    { name: "Cinder Fan", school: "Ember", power: 4, room: 6 },
  ];
  G.cardsCast = 38; G.echoesSuffered = 5; G.kills = 14; G.roomsCleared = 6;
  if (kind === "map") { G.screen = "map"; render(); return; }
  startCombat(kind === "boss" ? "boss" : "fight");
  G.turn = 3; G.block = 11; G.strength = 2; G.thorns = 2; G.energy = 3;
  if (G.foes[0]) {
    G.foes[0].hp = Math.round(G.foes[0].maxHp * 0.62); G.foes[0].poison = 4; G.foes[0].vuln = 1;
    G.foes[0].echo = { name: "Furnace Hymn", school: "Ember", power: 15, room: 6 };
    G.foes[0].intent = { type: "echo", label: "🪞 Casts YOUR “Furnace Hymn” for 11", amount: 11 };
  }
  if (G.foes[1]) { G.foes[1].hp = Math.round(G.foes[1].maxHp * 0.81); G.foes[1].block = 9; G.foes[1].weak = 1; }
  G.hand = [makeCard(6, 2), makeCard(19, 1), makeCard(39, 2), makeCard(14, 1), makeCard(33, 1)];
  logLine("You cast “Furnace Hymn” II (Ember, 2⚡).", "cast");
  logLine("Mirror Ledger +1: “Furnace Hymn” taught in room 6 — it burns back.", "mirror");
  logLine("Sella: “Four Ember lessons, Archivist. The tower resists Ember now. Vary your hand!”", "npc");
  if (kind === "reward") {
    G.rewardGold = 38;
    G.rewardCards = [makeCard(10, 1), makeCard(23, 2), makeCard(41, 1)];
    G.screen = "reward";
  }
  render();
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot) shotState(shot);
else render();
window.__mirrordebt = { G, playCard, endTurn, enterRoom, newRun };
