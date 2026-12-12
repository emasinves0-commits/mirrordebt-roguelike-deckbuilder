// THE TWIST: every card you cast is taught to the Mirror. The next room's
// foes cast your strongest lessons back at you (echo intents), and the whole
// tower grows resistant to the school you lean on. Winning teaches the enemy.
import { G, logLine } from "./state.js";

export function teachCard(card) {
  G.taught.push({ name: card.name, school: card.school, power: card.power, room: G.floor });
  if (G.taught.length > 14) G.taught.shift();
  logLine(`Mirror Ledger +1: “${card.name}” (${card.school}) taught in room ${G.floor}.`, "mirror");
}

export function strongestLessons(n) {
  return [...G.taught].sort((a, b) => b.power - a.power).slice(0, n);
}

export function dominantSchool() {
  const counts = {};
  for (const t of G.taught) counts[t.school] = (counts[t.school] || 0) + 1;
  let best = null, bestN = 0;
  for (const [s, n] of Object.entries(counts)) if (n > bestN) { best = s; bestN = n; }
  return bestN >= 3 ? best : null;
}

export function armFoesWithEchoes(foes) {
  const lessons = strongestLessons(foes.length);
  const resist = dominantSchool();
  foes.forEach((foe, i) => {
    foe.resistSchool = resist;
    if (lessons[i]) {
      foe.echo = lessons[i];
      logLine(`${foe.name} memorised YOUR “${lessons[i].name}” — it will cast it back.`, "mirror");
    }
  });
  if (resist) logLine(`The tower resists ${resist}: your ${resist} damage is halved here. Vary your hand!`, "mirror");
}

export function unlearnLessons(n) {
  const removed = G.taught.splice(0, n);
  if (removed.length) logLine(`Erased from the Mirror Ledger: ${removed.map((r) => "“" + r.name + "”").join(", ")}.`, "good");
  return removed.length;
}

export function echoDamage(lesson) {
  return Math.max(3, Math.round(lesson.power * 0.7));
}
