// The 48 named cards of Veyra. Each exists in 3 tiers (I / II / III),
// so the tower holds 48 x 3 = 144 card forms. Fields:
// name, school, cost, kind, power, extra, text. Kinds drive combat.js.
export const SCHOOLS = {
  Ember: { color: "#e4572e", glyph: "◆", lesson: "burns back" },
  Tide: { color: "#2a9d8f", glyph: "●", lesson: "drowns back" },
  Thorn: { color: "#7fb069", glyph: "▲", lesson: "pricks back" },
  Gilt: { color: "#e9c46a", glyph: "■", lesson: "bills back" },
};

const raw = [
  ["Ember Lance", "Ember", 1, "strike", 8, 0, "Deal {p} damage."],
  ["Cinder Fan", "Ember", 1, "strikeAll", 4, 0, "Deal {p} damage to ALL foes."],
  ["Ashen Oath", "Ember", 0, "strikeSelf", 12, 3, "Deal {p} damage. Lose {x} HP."],
  ["Kiln Heart", "Ember", 2, "strength", 2, 0, "Gain {p} Strength."],
  ["Soot Veil", "Ember", 1, "block", 8, 0, "Gain {p} Block."],
  ["Brand of Debt", "Ember", 1, "vuln", 2, 6, "Apply {p} Vulnerable. Deal {x}."],
  ["Furnace Hymn", "Ember", 2, "strikeDraw", 10, 1, "Deal {p}. Draw {x}."],
  ["Ember Tithe", "Ember", 1, "strikeGold", 7, 8, "Deal {p}. Gain {x} gold."],
  ["Pyre Ledger", "Ember", 2, "strikeTaught", 6, 2, "Deal {p} +{x} per taught card."],
  ["Coal Sprite", "Ember", 1, "poison", 3, 4, "Apply {p} Burn-poison. Deal {x}."],
  ["Magma Clause", "Ember", 3, "strike", 24, 0, "Deal {p} damage. Exhaust."],
  ["Last Spark", "Ember", 0, "energy", 1, 1, "Gain {p} Energy. Draw {x}. Exhaust."],
  ["Tide Jab", "Tide", 1, "strike", 7, 0, "Deal {p} damage."],
  ["Undertow", "Tide", 1, "weak", 2, 5, "Apply {p} Weak. Deal {x}."],
  ["Salt Aegis", "Tide", 1, "block", 9, 0, "Gain {p} Block."],
  ["Moonwell", "Tide", 2, "heal", 7, 0, "Heal {p} HP. Exhaust."],
  ["Riptide Waltz", "Tide", 2, "strikeTwice", 6, 0, "Deal {p} damage twice."],
  ["Drowned Bell", "Tide", 2, "strikeAll", 7, 0, "Deal {p} to ALL foes."],
  ["Cold Reading", "Tide", 0, "draw", 2, 0, "Draw {p} cards."],
  ["Mirror Polish", "Tide", 1, "unlearn", 1, 6, "Erase {p} taught lesson. Gain {x} Block."],
  ["Pearl Snare", "Tide", 1, "poison", 4, 0, "Apply {p} Poison."],
  ["Floodgate", "Tide", 2, "blockDraw", 12, 1, "Gain {p} Block. Draw {x}."],
  ["Sirens' Receipt", "Tide", 1, "strikeGold", 6, 12, "Deal {p}. Gain {x} gold."],
  ["Abyssal Index", "Tide", 3, "strike", 21, 2, "Deal {p}. Draw {x}."],
  ["Thorn Dart", "Thorn", 1, "strike", 6, 2, "Deal {p}. Apply {x} Poison."],
  ["Briar Wall", "Thorn", 1, "block", 10, 0, "Gain {p} Block."],
  ["Grafting Knife", "Thorn", 1, "strikeHeal", 8, 3, "Deal {p}. Heal {x}."],
  ["Seed Vault", "Thorn", 2, "strength", 2, 4, "Gain {p} Strength, {x} Block."],
  ["Venom Margin", "Thorn", 1, "poison", 5, 0, "Apply {p} Poison."],
  ["Canopy Ambush", "Thorn", 2, "strikeAll", 6, 2, "Deal {p} to ALL. Apply {x} Weak to all."],
  ["Root Snare", "Thorn", 1, "weak", 3, 0, "Apply {p} Weak."],
  ["Pollen Debt", "Thorn", 0, "draw", 2, 2, "Draw {p}. Lose {x} HP."],
  ["Heartwood", "Thorn", 2, "block", 16, 0, "Gain {p} Block."],
  ["Thistle Crown", "Thorn", 2, "thorns", 4, 0, "Gain {p} Thorns this fight."],
  ["Overgrowth", "Thorn", 3, "strikeAll", 13, 0, "Deal {p} to ALL foes."],
  ["First Sprout", "Thorn", 0, "energy", 1, 0, "Gain {p} Energy. Exhaust."],
  ["Gilt Slash", "Gilt", 1, "strike", 8, 0, "Deal {p} damage."],
  ["Coin Toss", "Gilt", 0, "strikeGold", 4, 6, "Deal {p}. Gain {x} gold."],
  ["Vault Door", "Gilt", 2, "block", 15, 0, "Gain {p} Block."],
  ["Interest Due", "Gilt", 1, "strikeTaught", 5, 3, "Deal {p} +{x} per taught card."],
  ["Bribe the Mirror", "Gilt", 1, "unlearn", 2, 0, "Erase {p} taught lessons. Costs 15 gold."],
  ["Golden Parry", "Gilt", 1, "blockDraw", 7, 1, "Gain {p} Block. Draw {x}."],
  ["Tax Collector", "Gilt", 2, "strikeGold", 12, 16, "Deal {p}. Gain {x} gold."],
  ["Silk Contract", "Gilt", 1, "vuln", 2, 4, "Apply {p} Vulnerable. Deal {x}."],
  ["Mint Guard", "Gilt", 1, "block", 8, 4, "Gain {p} Block and {x} gold."],
  ["Ledger Spear", "Gilt", 2, "strike", 16, 0, "Deal {p} damage."],
  ["Bankrupt Sun", "Gilt", 3, "strikeAll", 15, 0, "Deal {p} to ALL. Exhaust."],
  ["Forged Signature", "Gilt", 1, "copy", 1, 0, "Copy the last card you cast this turn."],
];

export const CARD_TEMPLATES = raw.map(([name, school, cost, kind, power, extra, text], i) => ({
  id: i, name, school, cost, kind, power, extra, text,
  rarity: cost >= 3 ? "Rare" : cost === 2 ? "Uncommon" : "Common",
}));

export function makeCard(templateId, tier = 1) {
  const t = CARD_TEMPLATES[templateId % CARD_TEMPLATES.length];
  const scale = tier === 1 ? 1 : tier === 2 ? 1.5 : 2.1;
  return {
    uid: Math.random().toString(36).slice(2, 9),
    templateId: t.id, name: t.name, school: t.school, kind: t.kind,
    cost: Math.max(0, t.cost - (tier === 3 && t.cost > 1 ? 1 : 0)),
    power: Math.round(t.power * scale), extra: Math.round(t.extra * scale),
    tier, rarity: t.rarity,
    text: t.text.replace("{p}", Math.round(t.power * scale)).replace("{x}", Math.round(t.extra * scale)),
  };
}

export const STARTER_DECK = [
  [0, 1], [0, 1], [12, 1], [24, 1], [36, 1], [4, 1], [14, 1], [25, 1],
  [18, 1], [37, 1], [1, 1], [20, 1],
].map(([id, tier]) => makeCard(id, tier));

export const CARD_FORM_COUNT = CARD_TEMPLATES.length * 3; // 144
