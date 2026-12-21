export const LINEAGES = {
  human: { id: "human", name: "Human", icon: "⚔️", desc: "Mortal Will defying destiny", color: "#e2e8f0" },
  demon: { id: "demon", name: "Demon", icon: "🩸", desc: "Abyssal wrath & crushing fury", color: "#f43f5e" },
  god: { id: "god", name: "God", icon: "☀️", desc: "Celestial divinity & radiant rule", color: "#facc15" },
  beast: { id: "beast", name: "Beast", icon: "🐺", desc: "Primal apex & untamed ferocity", color: "#4ade80" },
  titan: { id: "titan", name: "Titan", icon: "🗿", desc: "World crusher & mountain of iron", color: "#fb923c" },
  dragon: { id: "dragon", name: "Dragon", icon: "🐉", desc: "Draconic fire & sky sovereign", color: "#67e8f9" },
  kingx: { id: "kingx", name: "KINGx", icon: "👑⚡", desc: "Supreme Sovereign of the Arena", color: "#a855f7" }
};

const PREFIXES = [
  "Ancient", "Primordial", "Abyssal", "Celestial", "Calamity", "Immortal", "Void", "Berserk", "Mythic", "Ruthless",
  "Shadow", "Infernal", "Dread", "Apex", "Eternal", "Cataclysmic", "Bloodforged", "Obsidian", "Savage", "Phantom",
  "Astral", "Ironclad", "Colossal", "Omni", "Vicious", "Glacial", "Thunderous", "Forbidden", "Sovereign", "Awakened"
];

const ROOTS = {
  gym: ["Juggernaut", "Colossus", "Crusher", "Warlord", "Gladiator", "Iron-Monarch", "Breaker", "Berserker", "Vanguard", "Warmaster"],
  cardio: ["Strider", "Phantom", "Gale-Walker", "Reaper", "Sonic-Beast", "Shadow-Runner", "Tempest", "Wind-Sovereign", "Prowler", "Drifter"],
  home: ["Monk", "Ninja", "Shadow-Weaver", "Shinobi", "Acrobat-King", "Calisthenic-God", "Duelist", "Silent-Striker", "Floor-General", "Hermit"],
  hybrid: ["Omni-Beast", "Chimera-King", "Hybrid-Titan", "Apex-Sovereign", "Warmachine", "Tri-Domain-Deity", "Abyssal-Engine", "Storm-God"]
};

const SUFFIXES = [
  "of the Ruined Heavens", "of the Shattered Abyss", "of the Eternal Flame", "the Undying", "of the Bleeding Void",
  "of the Iron Throne", "the Limit-Breaker", "of the Primordial Eclipse", "the Mountain-Sunderer", "of Nine Hells",
  "the Unbroken", "of the Crimson Realm", "of the Sky Citadel", "the World-Eater", "of the Black Citadel",
  "the Relentless", "of the Thunder Peak", "the Sovereign", "of Fallen Gods", "the Deathless"
];

const KINGX_TITLES = [
  "DangerLord07",
  "BlueDragon27",
  "KINGx • Apex Monarch",
  "KINGx • Void Sovereign",
  "KINGx • Cataclysm Overlord",
  "KINGx • Throne-Shatterer"
];

function pseudoHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function generateTitle(u) {
  const race = u?.lineage || "human";
  const gym = u?.gymCount || 0, home = u?.homeCount || 0, cardio = u?.cardioCount || 0;
  const streak = u?.streak || 0, prs = u?.prsHit || 0, xp = u?.xp || 0;
  const uid = u?.uid || "anon";
  const seed = pseudoHash(uid + (u?.name || ""));

  if (race === "kingx") {
    if (u?.customKingTitle && KINGX_TITLES.includes(u.customKingTitle)) {
      return u.customKingTitle;
    }
    if (prs >= 3 || gym >= cardio) return "DangerLord07";
    if (streak >= 5 || cardio > gym) return "BlueDragon27";
    const kIdx = (seed + xp) % KINGX_TITLES.length;
    return KINGX_TITLES[kIdx];
  }

  let style = "hybrid";
  if (gym > home && gym > cardio) style = "gym";
  else if (cardio > gym && cardio > home) style = "cardio";
  else if (home > gym && home > cardio) style = "home";

  const pList = PREFIXES;
  const rList = ROOTS[style];
  const sList = SUFFIXES;

  const pIdx = (seed + streak * 7 + prs * 3) % pList.length;
  const rIdx = (seed + (u?.totalVolumeKg || 0) + (u?.totalCardioKm || 0)) % rList.length;
  const sIdx = (seed + xp * 13 + (u?.waterGoalsHit || 0)) % sList.length;

  const raceTag = LINEAGES[race] ? `[${LINEAGES[race].name}] ` : "";
  return `${raceTag}${pList[pIdx]} ${rList[rIdx]} ${sList[sIdx]}`;
}

export function computeUniqueTitles(users) {
  const map = {};
  users.forEach(u => {
    map[u.uid] = generateTitle(u);
  });
  return map;
}
export const TITLES_READY = true;
