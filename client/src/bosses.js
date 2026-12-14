export const BOSS_CATALOG = Object.freeze({
  dust_golem: {
    name: "Dust Golem",
    description: "Ancient guardian of forgotten corners",
  },
  kitchen_slime: {
    name: "Kitchen Slime",
    description: "Grows stronger behind every unwashed pan",
  },
  clutter_beast: {
    name: "Clutter Beast",
    description: "Hoarder of socks, cables, and stray mugs",
  },
  laundry_hydra: {
    name: "Laundry Hydra",
    description: "Fold one pile and two more appear",
  },
})

export function getBossInfo(bossKey, fallbackDescription = "") {
  const known = BOSS_CATALOG[bossKey]
  if (known) {
    return {
      name: known.name,
      description: fallbackDescription || known.description,
    }
  }

  const name = String(bossKey || "Unknown Boss")
    .split("_")
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ")

  return {
    name,
    description: fallbackDescription,
  }
}
