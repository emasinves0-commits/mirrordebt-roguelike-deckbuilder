// Combat: energy, hand, intents, statuses — and the Mirror casting back.
import { G, rng, shuffle, logLine, hasRelic, actOf } from "./state.js";
import { makeFoe, BOSSES } from "./data-world.js";
import { makeCard, CARD_TEMPLATES } from "./data-cards.js";
import { teachCard, armFoesWithEchoes, unlearnLessons, echoDamage } from "./mirror-ledger.js";
import { sfx } from "./audio.js";

export function startCombat(kind) {
  G.act = actOf(G.floor);
  G.turn = 1; G.block = hasRelic("Brass Bookmark") ? 6 : 0;
  G.strength = 0; G.thorns = hasRelic("Thorn Brooch") ? 2 : 0;
  G.energy = G.maxEnergy + (hasRelic("Iron Margin") ? 1 : 0);
  G.firstEmberFree = hasRelic("Ember Lantern");
  G.drawPile = shuffle(G.deck.map((c) => ({ ...c })));
  G.hand = []; G.discard = []; G.exhaust = []; G.lastCast = null; G.selectedCard = -1;
  if (kind === "boss") {
    const b = BOSSES[G.act - 1];
    G.foes = [{ ...b, maxHp: b.hp, block: 0, poison: 0, weak: 0, vuln: 0, strength: 0, intent: null, resistSchool: null, echo: null, elite: true }];
    logLine(`♛ ${b.name} — ${b.flavor}.`, "rival");
  } else {
    const n = kind === "elite" ? 2 : 2 + (rng() < 0.45 ? 1 : 0);
    G.foes = Array.from({ length: n }, () => makeFoe(Math.floor(rng() * 12), G.act, kind === "elite" && rng() < 0.6));
  }
  if (hasRelic("Poison Vial")) G.foes.forEach((f) => { f.poison += 2; });
  armFoesWithEchoes(G.foes);
  G.foes.forEach(rollIntent);
  drawCards(hasRelic("Sella's Spectacles") ? 6 : 5);
  G.screen = "combat";
  logLine(`Room ${G.floor}/15 — ${G.foes.map((f) => f.name).join(", ")} block the stairs.`, "");
}

export function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!G.drawPile.length) {
      if (!G.discard.length) break;
      G.drawPile = shuffle(G.discard); G.discard = [];
      logLine("Discard reshuffled into the draw pile.", "");
    }
    if (G.hand.length < 10) G.hand.push(G.drawPile.pop());
  }
}

function rollIntent(foe) {
  const r = rng();
  if (foe.echo && r < 0.42) foe.intent = { type: "echo", label: `🪞 Casts YOUR “${foe.echo.name}” for ${echoDamage(foe.echo)}`, amount: echoDamage(foe.echo) };
  else if (r < 0.72) foe.intent = { type: "attack", label: `⚔ Attacks for ${foe.atk + foe.strength}`, amount: foe.atk + foe.strength };
  else if (r < 0.86) foe.intent = { type: "block", label: "🛡 Gains 9 Block", amount: 9 };
  else foe.intent = { type: "buff", label: "✦ Gains 2 Strength", amount: 2 };
}

function damageFoe(foe, amount, school) {
  let dmg = amount + G.strength;
  if (foe.resistSchool && school === foe.resistSchool) dmg = Math.ceil(dmg / 2);
  if (foe.vuln > 0) dmg = Math.round(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked; foe.hp -= dmg - blocked;
  G.floaters.push({ text: `-${dmg - blocked}`, cls: "dmg", foe: foe.name });
  logLine(`${foe.name} takes ${dmg - blocked}${blocked ? ` (${blocked} blocked)` : ""}. HP ${Math.max(0, foe.hp)}/${foe.maxHp}.`, "");
  if (foe.hp <= 0 && !foe.dead) {
    foe.dead = true; G.kills++; G.score += foe.elite ? 120 : 60;
    logLine(`✝ ${foe.name} is unbound. It dies remembering your hand.`, "good");
  }
}

function hurtPlayer(amount, source) {
  const blocked = Math.min(G.block, amount);
  G.block -= blocked; G.hp -= amount - blocked;
  G.floaters.push({ text: `-${amount - blocked}`, cls: "hurt", foe: "you" });
  logLine(`${source} hits you for ${amount - blocked}${blocked ? ` (${blocked} blocked)` : ""}. HP ${Math.max(0, G.hp)}/${G.maxHp}.`, "bad");
  if (amount - blocked > 0) sfx.hurt();
}

export function cardCost(card) {
  if (card.school === "Ember" && G.firstEmberFree) return 0;
  return card.cost;
}

export function playCard(handIdx) {
  const card = G.hand[handIdx];
  if (!card || G.screen !== "combat") return;
  const cost = cardCost(card);
  if (cost > G.energy) { G.message = `Not enough Energy for “${card.name}” (needs ${cost}).`; return; }
  if (card.kind === "unlearn" && card.name === "Bribe the Mirror" && G.gold < 15) { G.message = "Bribe the Mirror needs 15 gold."; return; }
  G.energy -= cost;
  if (card.school === "Ember") G.firstEmberFree = false;
  G.hand.splice(handIdx, 1);
  G.cardsCast++; G.score += 4;
  const foe = G.foes[G.target] && !G.foes[G.target].dead ? G.foes[G.target] : G.foes.find((f) => !f.dead);
  const p = card.power, x = card.extra;
  sfx.card();
  logLine(`You cast “${card.name}” ${"I".repeat(card.tier)} (${card.school}, ${cost}⚡).`, "cast");
  switch (card.kind) {
    case "strike": if (foe) damageFoe(foe, p, card.school); break;
    case "strikeAll": G.foes.filter((f) => !f.dead).forEach((f) => damageFoe(f, p, card.school)); break;
    case "strikeTwice": if (foe) { damageFoe(foe, p, card.school); if (!foe.dead) damageFoe(foe, p, card.school); } break;
    case "strikeSelf": if (foe) damageFoe(foe, p, card.school); G.hp -= x; logLine(`The oath bites: you lose ${x} HP.`, "bad"); break;
    case "strikeDraw": if (foe) damageFoe(foe, p, card.school); drawCards(x); break;
    case "strikeGold": if (foe) damageFoe(foe, p, card.school); G.gold += x; sfx.coin(); logLine(`+${x} gold. Purse ${G.gold}.`, "gold"); break;
    case "strikeHeal": if (foe) damageFoe(foe, p, card.school); G.hp = Math.min(G.maxHp, G.hp + x); break;
    case "strikeTaught": if (foe) damageFoe(foe, p + x * G.taught.length, card.school); break;
    case "block": G.block += p; sfx.block(); logLine(`+${p} Block (now ${G.block}).`, ""); break;
    case "blockDraw": G.block += p; drawCards(x); sfx.block(); break;
    case "strength": G.strength += p; if (x) G.block += x; logLine(`+${p} Strength (now ${G.strength}).`, "good"); break;
    case "thorns": G.thorns += p; logLine(`Thorns ${G.thorns}: attackers bleed.`, "good"); break;
    case "poison": if (foe) { foe.poison += p; if (x) damageFoe(foe, x, card.school); logLine(`${foe.name} poisoned ${foe.poison}.`, ""); } break;
    case "weak": if (foe) { foe.weak += p + (hasRelic("Foxglove Gloves") ? 1 : 0); if (x) damageFoe(foe, x, card.school); logLine(`${foe.name} Weak ${foe.weak}: its attacks shrink.`, ""); } break;
    case "vuln": if (foe) { foe.vuln += p; damageFoe(foe, x, card.school); logLine(`${foe.name} Vulnerable ${foe.vuln}.`, ""); } break;
    case "heal": G.hp = Math.min(G.maxHp, G.hp + p); logLine(`Healed to ${G.hp}/${G.maxHp}.`, "good"); break;
    case "draw": drawCards(p); if (x) G.hp -= x; break;
    case "energy": G.energy += p; if (x) drawCards(x); break;
    case "unlearn":
      if (card.name === "Bribe the Mirror") { G.gold -= 15; logLine("Paid the Mirror 15 gold to forget.", "gold"); }
      unlearnLessons(p); if (x) G.block += x; sfx.mirror(); break;
    case "copy":
      if (G.lastCast) { G.hand.push({ ...G.lastCast, uid: Math.random().toString(36).slice(2, 9) }); logLine(`Forged a copy of “${G.lastCast.name}” into your hand.`, "good"); }
      else G.message = "Nothing cast yet this turn to forge.";
      break;
  }
  // THE DEBT: casting teaches the Mirror. Unlearn cards are the exception
  // that proves the rule — erasing is the one spell it cannot keep.
  if (card.kind !== "unlearn") teachCard(card);
  G.lastCast = card;
  if (card.kind === "energy" || card.name === "Magma Clause" || card.name === "Bankrupt Sun" || card.kind === "heal") G.exhaust.push(card);
  else G.discard.push(card);
  G.selectedCard = -1; G.message = "";
  checkCombatEnd();
}

export function endTurn() {
  if (G.screen !== "combat") return;
  G.discard.push(...G.hand); G.hand = [];
  for (const foe of G.foes) {
    if (foe.dead) continue;
    if (foe.poison > 0) {
      foe.hp -= foe.poison;
      logLine(`☠ Poison ticks on ${foe.name} for ${foe.poison}.`, "");
      foe.poison = Math.max(0, foe.poison - 1);
      if (foe.hp <= 0) { foe.dead = true; G.kills++; logLine(`✝ ${foe.name} dissolves in poison.`, "good"); continue; }
    }
    const it = foe.intent;
    if (!it) continue;
    if (it.type === "attack") {
      let amt = it.amount;
      if (foe.weak > 0) amt = Math.floor(amt * 0.7);
      hurtPlayer(amt, foe.name);
      if (G.thorns > 0) { foe.hp -= G.thorns; logLine(`🌹 Thorns bite ${foe.name} for ${G.thorns}.`, ""); if (foe.hp <= 0) { foe.dead = true; G.kills++; } }
    } else if (it.type === "echo") {
      G.echoesSuffered++; sfx.mirror();
      hurtPlayer(it.amount, `${foe.name} casting YOUR “${foe.echo.name}” back`);
      if (hasRelic("Cassian's Glove")) { foe.hp -= 3; logLine("Cassian's Glove: the echo scorches its caster for 3.", "good"); }
    } else if (it.type === "block") { foe.block += it.amount; logLine(`${foe.name} gains ${it.amount} Block.`, ""); }
    else if (it.type === "buff") { foe.strength += it.amount; logLine(`${foe.name} gains ${it.amount} Strength.`, "bad"); }
    if (foe.weak > 0) foe.weak--;
    if (foe.vuln > 0) foe.vuln--;
    if (G.hp <= 0) break;
  }
  if (G.hp <= 0) { G.hp = 0; G.screen = "over"; sfx.hurt(); return; }
  if (checkCombatEnd()) return;
  G.turn++; G.energy = G.maxEnergy; G.block = 0; G.lastCast = null;
  G.foes.filter((f) => !f.dead).forEach(rollIntent);
  drawCards(5);
  logLine(`— Turn ${G.turn}. Energy refilled. The Mirror is still reading. —`, "");
}

function checkCombatEnd() {
  if (G.foes.length && G.foes.every((f) => f.dead)) {
    const boss = G.floor % 5 === 0;
    G.rewardGold = Math.round((boss ? 90 : 22 + Math.floor(rng() * 22)) * (hasRelic("Gilt Abacus") ? 1.25 : 1));
    G.gold += G.rewardGold;
    if (hasRelic("Tide Pearl")) G.hp = Math.min(G.maxHp, G.hp + 2);
    if (hasRelic("Cracked Mirror")) unlearnLessons(1);
    G.rewardCards = Array.from({ length: 3 }, () => {
      const t = CARD_TEMPLATES[Math.floor(rng() * CARD_TEMPLATES.length)];
      return makeCard(t.id, rng() < 0.22 ? 2 : 1);
    });
    G.score += boss ? 400 : 100;
    G.roomsCleared++;
    sfx.win(); sfx.coin();
    logLine(`Room ${G.floor} cleared. +${G.rewardGold} gold. The Ledger keeps ${G.taught.length} lessons.`, "good");
    G.screen = boss && G.floor >= 15 ? "win" : "reward";
    return true;
  }
  return false;
}
