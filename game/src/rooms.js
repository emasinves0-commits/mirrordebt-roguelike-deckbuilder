// Map doors, events, Sella's shop, rests and card rewards between fights.
import { G, rng, pick, logLine, hasRelic } from "./state.js";
import { EVENTS, RELICS } from "./data-world.js";
import { makeCard, CARD_TEMPLATES } from "./data-cards.js";
import { startCombat } from "./combat.js";
import { unlearnLessons } from "./mirror-ledger.js";
import { sfx } from "./audio.js";

export function enterRoom(kind) {
  G.message = "";
  if (kind === "fight" || kind === "elite" || kind === "boss") { startCombat(kind); return; }
  if (kind === "event") { G.eventIdx = Math.floor(rng() * EVENTS.length); G.screen = "event"; return; }
  if (kind === "rest") { G.screen = "rest"; return; }
  if (kind === "shop") {
    G.shopCards = Array.from({ length: 4 }, () => {
      const t = CARD_TEMPLATES[Math.floor(rng() * CARD_TEMPLATES.length)];
      const card = makeCard(t.id, rng() < 0.35 ? 2 : 1);
      card.price = Math.round((card.rarity === "Rare" ? 130 : card.rarity === "Uncommon" ? 85 : 50) * (hasRelic("Vault Key") ? 0.8 : 1));
      return card;
    });
    G.screen = "shop";
  }
}

export function advanceFloor() {
  G.floor++;
  G.screen = G.floor > 15 ? "win" : "map";
}

export function takeReward(idx) {
  if (idx >= 0 && G.rewardCards[idx]) {
    G.deck.push(G.rewardCards[idx]);
    logLine(`Drafted “${G.rewardCards[idx].name}” into your deck (${G.deck.length} cards).`, "good");
  } else logLine("Skipped the draft. A thinner deck teaches fewer lessons.", "");
  advanceFloor();
}

export function eventChoice(choice) {
  const [title] = EVENTS[G.eventIdx];
  if (choice === 0) { // pay / risk
    if (G.gold >= 30) {
      G.gold -= 30;
      const relic = pick(RELICS.filter((r) => !G.relics.some((x) => x.name === r[0])));
      if (relic) { G.relics.push({ name: relic[0], glyph: relic[1], text: relic[2] }); applyRelic(relic[0]); logLine(`${title}: paid 30 gold, gained relic ${relic[1]} ${relic[0]}.`, "gold"); }
      else { G.hp = Math.min(G.maxHp, G.hp + 12); logLine(`${title}: paid 30 gold, healed 12.`, "good"); }
    } else { G.hp -= 8; logLine(`${title}: no gold to pay — the tower takes 8 HP instead.`, "bad"); }
  } else if (choice === 1) { // unlearn
    const n = unlearnLessons(3);
    logLine(`${title}: the Mirror forgets ${n} lesson${n === 1 ? "" : "s"}.`, "good");
    sfx.mirror();
  } else { // gamble a card
    const t = pick(CARD_TEMPLATES);
    const card = makeCard(t.id, 2);
    G.deck.push(card); G.hp -= 5;
    logLine(`${title}: took “${card.name}” II, paid 5 HP in red ink.`, "cast");
  }
  if (G.hp <= 0) { G.hp = 0; G.screen = "over"; return; }
  G.roomsCleared++;
  advanceFloor();
}

function applyRelic(name) {
  if (name === "Inkwell Heart") { G.maxHp += 8; G.hp += 8; }
  if (name === "Sun Coin") G.gold += 40;
}

export function shopBuy(idx) {
  const card = G.shopCards[idx];
  if (!card || card.sold) return;
  if (G.gold < card.price) { G.message = `Sella shakes her head: “${card.name}” costs ${card.price}, you hold ${G.gold}.`; return; }
  G.gold -= card.price; card.sold = true;
  G.deck.push(card); sfx.coin();
  logLine(`Bought “${card.name}” for ${card.price} gold from Sella. Purse ${G.gold}.`, "gold");
}

export function shopRemove() {
  const price = hasRelic("Errata Slip") && !G.errataUsed ? 0 : 60;
  if (G.gold < price) { G.message = `Card removal costs ${price} gold.`; return; }
  if (G.deck.length <= 5) { G.message = "Sella refuses: a deck under 6 cards is a pamphlet."; return; }
  G.gold -= price; if (price === 0) G.errataUsed = true;
  const removed = G.deck.splice(Math.floor(rng() * G.deck.length), 1)[0];
  logLine(`Sella burns “${removed.name}” out of your deck for ${price} gold.`, "gold");
}

export function restChoice(choice) {
  if (choice === 0) {
    const heal = Math.round(G.maxHp * 0.3);
    G.hp = Math.min(G.maxHp, G.hp + heal);
    logLine(`Rested in the margin: +${heal} HP (${G.hp}/${G.maxHp}).`, "good");
  } else {
    const upgradable = G.deck.filter((c) => c.tier < 3);
    if (upgradable.length) {
      const c = pick(upgradable);
      const upgraded = makeCard(c.templateId, c.tier + 1);
      G.deck[G.deck.indexOf(c)] = upgraded;
      logLine(`Rewrote “${c.name}” to tier ${"I".repeat(upgraded.tier)}: ${upgraded.text}`, "good");
    }
    if (hasRelic("Quill of Rewriting")) logLine("Quill of Rewriting hums approvingly.", "npc");
  }
  G.roomsCleared++;
  advanceFloor();
}

export function leaveShop() { G.roomsCleared++; advanceFloor(); }
