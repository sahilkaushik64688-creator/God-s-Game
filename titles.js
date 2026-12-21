export const TITLE_TIERS = {
  common: { id: "common", name: "Common", icon: "⚪", color: "#94a3b8", glow: "" },
  elite: { id: "elite", name: "Elite", icon: "🔵", color: "#38bdf8", glow: "aura-elite" },
  mythic: { id: "mythic", name: "Mythic", icon: "🟣", color: "#c084fc", glow: "aura-mythic" },
  legendary: { id: "legendary", name: "Legendary", icon: "🟡", color: "#facc15", glow: "aura-legendary" },
  kingx: { id: "kingx", name: "KINGx", icon: "👑⚡", color: "#e11d48", glow: "aura-kingx" }
};

export const LINEAGES = {
  human: { id: "human", name: "Human", icon: "⚔️", desc: "Mortal Will defying destiny", color: "#e2e8f0" },
  demon: { id: "demon", name: "Demon", icon: "🩸", desc: "Abyssal wrath & crushing fury", color: "#f43f5e" },
  god: { id: "god", name: "God", icon: "☀️", desc: "Celestial divinity & radiant rule", color: "#facc15" },
  beast: { id: "beast", name: "Beast", icon: "🐺", desc: "Primal apex & untamed ferocity", color: "#4ade80" },
  titan: { id: "titan", name: "Titan", icon: "🗿", desc: "World crusher & mountain of iron", color: "#fb923c" },
  dragon: { id: "dragon", name: "Dragon", icon: "🐉", desc: "Draconic fire & sky sovereign", color: "#67e8f9" },
  kingx: { id: "kingx", name: "KINGx", icon: "👑⚡", desc: "Supreme Sovereign Caste", color: "#a855f7" }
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

function pseudoHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function getPlayerTitleData(u) {
  const race = u?.lineage || "human";
  const xp = u?.xp || 0, streak = u?.streak || 0, prs = u?.prsHit || 0, vol = u?.totalVolumeKg || 0;
  const gym = u?.gymCount || 0, home = u?.homeCount || 0, cardio = u?.cardioCount || 0;

  if (race === "kingx") {
    let tName = "DangerLord07";
    if (u?.customKingTitle === "BlueDragon27") tName = "BlueDragon27";
    else if (u?.customKingTitle) tName = u.customKingTitle;
    else if (streak >= 5 || cardio > gym) tName = "BlueDragon27";

    const vfx = tName === "DangerLord07" ? "vfx-dangerlord" : tName === "BlueDragon27" ? "vfx-bluedragon" : "aura-kingx";
    return {
      title: tName,
      rank: "KINGx",
      tierData: TITLE_TIERS.kingx,
      isPowerful: true,
      auraClass: vfx
    };
  }

  let rankKey = "common";
  if (xp >= 2500 || streak >= 21 || prs >= 10 || vol >= 30000) rankKey = "legendary";
  else if (xp >= 1200 || streak >= 10 || prs >= 5 || vol >= 12000) rankKey = "mythic";
  else if (xp >= 400 || streak >= 3 || prs >= 2) rankKey = "elite";

  const tier = TITLE_TIERS[rankKey];
  const isPowerful = rankKey === "legendary";

  const uid = u?.uid || "anon";
  const seed = pseudoHash(uid + (u?.name || ""));

  let style = "hybrid";
  if (gym > home && gym > cardio) style = "gym";
  else if (cardio > gym && cardio > home) style = "cardio";
  else if (home > gym && home > cardio) style = "home";

  const pIdx = (seed + streak * 7 + prs * 3) % PREFIXES.length;
  const rIdx = (seed + vol + (u?.totalCardioKm || 0)) % ROOTS[style].length;
  const sIdx = (seed + xp * 13 + (u?.waterGoalsHit || 0)) % SUFFIXES.length;

  const raceTag = LINEAGES[race] ? `[${LINEAGES[race].name}] ` : "";
  const fullTitle = `${raceTag}${PREFIXES[pIdx]} ${ROOTS[style][rIdx]} ${SUFFIXES[sIdx]}`;

  return {
    title: fullTitle,
    rank: tier.name,
    tierData: tier,
    isPowerful,
    auraClass: tier.glow
  };
}

export function generateTitle(u) {
  return getPlayerTitleData(u).title;
}

export function computeUniqueTitles(users) {
  const map = {};
  users.forEach(u => {
    map[u.uid] = getPlayerTitleData(u).title;
  });
  return map;
}

export const TITLES_READY = true;
