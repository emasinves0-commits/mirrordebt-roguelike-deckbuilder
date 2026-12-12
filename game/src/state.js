// Shared run state for the Archivist's climb through Veyra.
import { STARTER_DECK } from "./data-cards.js";

let seed = 20261212;
export function setSeed(s) { seed = s >>> 0 || 1; }
export function rng() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
export function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }
export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const G = {
  screen: "title", // title | map | combat | reward | event | shop | rest | deck | over | win
  hp: 72, maxHp: 72, gold: 99, floor: 1, act: 1, turn: 1, score: 0,
  deck: [], drawPile: [], hand: [], discard: [], exhaust: [],
  energy: 3, maxEnergy: 3, block: 0, strength: 0, thorns: 0,
  foes: [], target: 0, relics: [], lastCast: null, firstEmberFree: false,
  taught: [], // Mirror Ledger: {name, school, power, room}
  log: [], floaters: [], rewardCards: [], rewardGold: 0, rewardRelic: null,
  eventIdx: 0, shopCards: [], message: "", kills: 0, cardsCast: 0, echoesSuffered: 0,
  roomsCleared: 0, selectedCard: -1,
};

export function logLine(text, cls = "") {
  G.log.unshift({ text, cls });
  G.log = G.log.slice(0, 9);
}

export function newRun() {
  G.hp = 72; G.maxHp = 72; G.gold = 99; G.floor = 1; G.act = 1; G.turn = 1;
  G.score = 0; G.deck = STARTER_DECK.map((c) => ({ ...c, uid: Math.random().toString(36).slice(2, 9) }));
  G.relics = [{ name: "Brass Bookmark", glyph: "🔖", text: "Start each fight with 6 Block." }];
  G.taught = []; G.log = []; G.kills = 0; G.cardsCast = 0; G.echoesSuffered = 0;
  G.roomsCleared = 0; G.screen = "map";
  logLine("Sella lends you the remembering deck. “Spend it strangely, Archivist.”", "npc");
  logLine("Cassian Mirrorhand entered the tower one room ahead of you.", "rival");
}

export function hasRelic(name) { return G.relics.some((r) => r.name === name); }
export function actOf(floor) { return Math.min(3, Math.ceil(floor / 5)); }
