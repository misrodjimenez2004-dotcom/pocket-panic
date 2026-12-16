export const names =
  "Bunbun Quackers Squeak Mittens Bubby Hoppy Biscuit Rusty Sheldon Nibbles Oinky Prickles Bandit Cotton Peanut".split(
    " ",
  );
export const hp = [3, 3, 2, 6, 14, 5, 7, 6, 12, 4, 9, 8, 10, 10, 32];
export const speed = [14, 13, 32, 17, 9, 12, 15, 17, 9, 23, 11, 15, 19, 13, 8];
export const traits = [
  "Hops steadily",
  "Travels in flocks",
  "Sprints",
  "Dodges taps",
  "Heavy steps",
  "Leaps",
  "Accelerates when hurt",
  "Zigzags",
  "Armored",
  "Tiny target",
  "Rich",
  "Swipe resistant",
  "Double phone damage",
  "Blast protection aura",
  "Tank",
];
export const jokes = [
  "Enjoys carrots, warm blankets and being alive.",
  "Refuses to split the bill.",
  "Runs on espresso.",
  "Nine lives. One login.",
  "Gives dangerously good hugs.",
  "Skipped leg day. Literally.",
  "Still waiting for a treat.",
  "Knows your password.",
  "Brings his own bunker.",
  "Has 8 GB of cheek storage.",
  "Owns the piggy bank.",
  "Requests personal space.",
  "Steals your Wi-Fi.",
  "Cloud storage with legs.",
  "Remembers every tap.",
];
export const variants = [
  "Normal",
  "Golden",
  "Rainbow",
  "Glitched",
  "Giant",
  "Diamond",
  "Mutant",
];
export const rewards = [1, 10, 50, 25, 8, 100, 4];
export const bosses = ["Big Bubby", "King Bunbun", "Quackzilla", "Bandit King"];
export const powers = [
  "Overclock",
  "Payday",
  "Freeze",
  "Big Finger",
  "Repair Kit",
  "Slow Motion",
  "Annihilation",
];
export const branches = [
  "Physical Damage",
  "Touch Abilities",
  "Smartphone Defense",
  "Economy",
  "Overpopulation",
];
// name, first cost, ranks, effect, prerequisite ids
export const skills: [string, number, number, string, number[]][] = [
  ["Strong Finger", 1, 24, "+1 tap power, then scales exponentially", []],
  ["Fat Finger", 12, 5, "+4 reach", [0]],
  ["Critical Touch", 30, 6, "+5% critical chance", [0]],
  ["Heavy Impact", 70, 4, "Push targets back", [1]],
  ["Fragile Bones", 150, 4, "+25% against injured pals", [2]],
  ["Overkill", 400, 3, "Transfer excess damage", [4]],
  ["Explosive Touch", 5200, 4, "Kills blast nearby pals", [5, 3]],
  ["Bigger Boom", 3500, 4, "+14 blast range", [6]],
  ["Domino Effect", 25000, 3, "Chain blasts further", [7]],
  ["Obliteration", 60000, 4, "+1 critical multiplier", [8, 2]],
  ["Swipe License", 1050, 1, "Drag to attack", [1]],
  ["Friction", 900, 5, "+25% swipe power", [10]],
  ["Smooth Operator", 1200, 4, "Shorter hit cooldown", [10]],
  ["Multitouch", 1900, 1, "Attack with multiple fingers", [12]],
  ["Static Touch", 18000, 4, "Arc to more targets", [11]],
  ["Hot Hands", 10000, 3, "Leave burning trails", [14]],
  ["Cold Hands", 12000, 3, "Slow and freeze", [14]],
  ["Ghost Finger", 32000, 3, "Repeat strikes automatically", [13]],
  ["Gravity Touch", 50000, 3, "Pull groups together", [16]],
  ["Black Hole", 4500000, 4, "Periodic damaging vortex", [18, 17]],
  ["Finger of God", 18000000, 1, "Triple power and delete clusters", [19, 9]],
  ["Screen Protector", 8, 10, "+40 phone HP", []],
  ["Protective Case", 26, 5, "Reduce damage 8% per rank", [21]],
  ["Tempered Glass", 180, 5, "Additional 7% resistance per rank", [22]],
  ["Auto Repair", 450, 6, "Slowly restore HP", [22]],
  ["Shockproof", 700, 5, "+5% block chance", [23]],
  ["Emergency Firewall", 2500, 3, "Periodic shield", [25]],
  ["Reboot", 8000, 1, "Revive at half health once", [24]],
  ["Unbreakable", 22000, 1, "Survive another fatal hit at 1 HP", [27, 26]],
  ["Data Mining", 14, 5, "+20% income", []],
  ["Data Compression", 120, 4, "Extra for tough pals", [29]],
  ["Lucky Touch", 250, 5, "+6% double chance", [29]],
  ["Golden Pals", 480, 1, "Rare 10× pals", [31]],
  ["Combo Bonus", 800, 4, "Longer, richer combos", [30]],
  ["Blood Money", 4500, 4, "Extra blast rewards", [33, 6]],
  ["Boss Bounty", 1600, 5, "+50% boss payout", [32]],
  ["Infinite Storage", 85000, 4, "+25% all income", [35, 34]],
  ["Population Boom", 240, 4, "Faster spawning", [29]],
  ["Family Reunion", 800, 2, "+1 pal per wave", [37]],
  ["Speed Dating", 1400, 3, "+20% speed and income", [37]],
  ["Big Babies", 2200, 3, "+35% health and income", [39]],
  ["Double Trouble", 4200, 4, "Extra spawn chance", [38]],
  ["Mutation", 10000, 2, "Valuable tough mutants", [40]],
  ["Crowd Control", 16000, 4, "Damage scales with crowd", [41]],
  ["Infestation", 40000, 3, "Periodic swarms", [42]],
  ["Overpopulation", 120000, 2, "Double or triple spawn rate", [44, 43]],
  ["Appocalypse", 800000, 1, "Huge waves and triple rewards", [45]],
  ["Fast Forward", 50, 5, "Accelerate cleared territory", [21]],
];
export const cost = (i: number, n: number) =>
  Math.ceil(skills[i][1] * (i === 0 ? 1.97 : 2.6) ** n);
export const power = (n: number) =>
  n < 4 ? n + 1 : Math.round(5 * 1.55 ** (n - 4));
export const threshold = [10, 50, 100, 250, 500, 1000];
export const combo = (n: number) =>
  [1, 1.2, 1.5, 2, 3, 4, 5][threshold.filter((x) => n >= x).length];
export const quota = (p: number) =>
  Math.round(
    chapters[Math.floor(p / 10)] * (1 - (p % 10) / 10) +
      (chapters[Math.floor(p / 10) + 1] || 0) * ((p % 10) / 10),
  );
export const difficulty = (p: number) => 1.092 ** p;
export const limit = 320,
  breakAfter = 180,
  rest = 30;
// Expected eliminations per percentage point, interpolated by chapter.
export const chapters = [
  115, 235, 735, 1300, 2100, 3200, 4900, 7200, 10100, 14900, 19500,
];
export function spawnInterval(p: number, pop: number, density: number) {
  return 2 / (1 + p * 0.045) / (1 + 0.25 * pop) / (1 + density);
}
