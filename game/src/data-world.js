// The tower of Veyra: 12 foe species across 3 acts = 36 foes, 18 relics,
// 24 events, a 15-room branching map and 3 bosses.
export const FOE_SPECIES = [
  ["Ink Imp", "✒", 34, 7, "scribbles your margins"],
  ["Page Wraith", "❧", 42, 8, "folds itself thin"],
  ["Margin Wolf", "🐺", 48, 9, "hunts in the white space"],
  ["Bookmark Serpent", "🐍", 44, 8, "marks where you stopped"],
  ["Dust Golem", "🗿", 62, 10, "sweeps the stacks"],
  ["Footnote Fox", "🦊", 40, 9, "small print, sharp teeth"],
  ["Candle Revenant", "🕯", 52, 11, "reads by its own burning"],
  ["Index Knight", "♞", 66, 11, "alphabetised armour"],
  ["Quill Harpy", "🪶", 46, 12, "signs in blood-red ink"],
  ["Vault Mimic", "🧰", 58, 12, "your gold, its mouth"],
  ["Errata Hound", "🐕", 50, 13, "corrects you, violently"],
  ["Colophon Shade", "☾", 70, 13, "the last page, walking"],
];

export function makeFoe(speciesIdx, act, elite = false) {
  const [name, glyph, hp, atk, flavor] = FOE_SPECIES[speciesIdx % FOE_SPECIES.length];
  const mult = [1, 1.45, 1.95][act - 1] * (elite ? 1.7 : 1);
  return {
    name: (elite ? "Elite " : "") + name + (act > 1 ? " " + ["", "", "of Act II", "of Act III"][act] : ""),
    glyph, flavor, elite,
    maxHp: Math.round(hp * mult), hp: Math.round(hp * mult),
    atk: Math.round(atk * (1 + (act - 1) * 0.35) * (elite ? 1.3 : 1)),
    block: 0, poison: 0, weak: 0, vuln: 0, strength: 0,
    intent: null, resistSchool: null, echo: null,
  };
}

export const BOSSES = [
  { name: "The First Draft", glyph: "✎", hp: 150, atk: 13, flavor: "every crossed-out line of you, standing up" },
  { name: "Sella's Shadow", glyph: "🖋", hp: 210, atk: 16, flavor: "the Ink-Keeper's price, come to collect" },
  { name: "Cassian Mirrorhand", glyph: "🪞", hp: 285, atk: 19, flavor: "your rival, wearing your best hand" },
];

export const RELICS = [
  ["Brass Bookmark", "🔖", "Start each fight with 6 Block."],
  ["Inkwell Heart", "🖤", "+8 max HP."],
  ["Sella's Spectacles", "👓", "Draw 6 cards on turn 1."],
  ["Cracked Mirror", "🪞", "The Mirror forgets 1 lesson after each fight."],
  ["Gilt Abacus", "🧮", "+25% gold from fights."],
  ["Thorn Brooch", "🌹", "Gain 2 Thorns each fight."],
  ["Ember Lantern", "🏮", "First Ember card each fight costs 0."],
  ["Tide Pearl", "🦪", "Heal 2 HP after each fight."],
  ["Quill of Rewriting", "🪶", "Upgrade a card at every rest, free."],
  ["Vault Key", "🗝", "Shop prices −20%."],
  ["Poison Vial", "🧪", "Foes start each fight with 2 Poison."],
  ["Iron Margin", "▦", "+1 Energy on turn 1."],
  ["Foxglove Gloves", "🧤", "Weak you apply lasts +1 turn."],
  ["Sun Coin", "☀", "Gain 40 gold now."],
  ["Drowned Compass", "🧭", "See one extra map branch."],
  ["Heartwood Ring", "💍", "Block no longer decays on turn 1."],
  ["Errata Slip", "📜", "Remove a card at shops for free, once."],
  ["Cassian's Glove", "🧤", "Your echoes hit foes for 3 when cast back."],
];

export const EVENTS = [
  ["The Margin Shrine", "A shrine built from crossed-out prayers."],
  ["Sella's Lost Page", "A page in Sella's hand. It knows your name."],
  ["The Polite Mimic", "It only wants to talk about interest rates."],
  ["A Well of Ink", "Something at the bottom is writing back."],
  ["The Duplicate Door", "Two doors. Both are you, leaving."],
  ["Cassian's Footprint", "Still warm. He is one room ahead."],
  ["The Burning Index", "Save a letter, any letter."],
  ["A Choir of Bookmarks", "They sing the page numbers of the dead."],
  ["The Taxman's Ghost", "He audits the Mirror Ledger."],
  ["Orchard of Quills", "The fruit is sharp and literate."],
  ["The Silent Reading Room", "Shhh. The shelves are listening."],
  ["A Fountain of Footnotes", "Drink deep, cite everything."],
  ["The Eraser's Den", "It has forgotten why it is hungry."],
  ["Two Sellas", "One of them is lying about the price."],
  ["The Gilt Elevator", "It only goes up. It only takes gold."],
  ["A Deck of Decks", "Every card is a smaller deck."],
  ["The Proofreader", "She finds the error in your stance."],
  ["Rain of Loose Leaves", "Catch one. It is addressed to you."],
  ["The Understudy", "An actor rehearsing your death scene."],
  ["Vault of First Lines", "Every story here begins with you."],
  ["The Mirror's Nap", "It dreams your hand, badly."],
  ["A Bargain in Red Ink", "The terms are small. The ink is not."],
  ["The Last Librarian", "She stamps your wrist: DUE."],
  ["Cassian's Calling Card", "“Nice deck. I'll be wearing it.”"],
];

// 15 rooms: 3 acts of 5. Each room offers up to 3 doors.
export const MAP_PLAN = [
  ["fight", "fight", "event"], ["fight", "elite", "shop"], ["event", "fight", "rest"],
  ["elite", "fight", "event"], ["boss"],
  ["fight", "event", "elite"], ["shop", "fight", "rest"], ["elite", "event", "fight"],
  ["fight", "elite", "shop"], ["boss"],
  ["elite", "fight", "event"], ["fight", "shop", "elite"], ["rest", "elite", "fight"],
  ["event", "elite", "rest"], ["boss"],
];

export const ROOM_ICONS = { fight: "⚔", elite: "☠", event: "?", shop: "◈", rest: "☾", boss: "♛" };
export const ROOM_NAMES = { fight: "Reading Room", elite: "Elite Stacks", event: "Loose Leaf", shop: "Sella's Stall", rest: "Margin Rest", boss: "Boss Chamber" };
