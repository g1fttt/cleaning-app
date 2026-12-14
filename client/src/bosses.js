import clutterBeastImage from "@/assets/bosses/clutter_beast.svg"
import defaultBossImage from "@/assets/bosses/default.svg"
import dustGolemImage from "@/assets/bosses/dust_golem.svg"
import kitchenSlimeImage from "@/assets/bosses/kitchen_slime.svg"
import laundryHydraImage from "@/assets/bosses/laundry_hydra.svg"

export const BOSS_CATALOG = Object.freeze({
  dust_golem: {
    name: "Dust Golem",
    description: "Ancient guardian of forgotten corners",
    image: dustGolemImage,
  },
  kitchen_slime: {
    name: "Kitchen Slime",
    description: "Grows stronger behind every unwashed pan",
    image: kitchenSlimeImage,
  },
  clutter_beast: {
    name: "Clutter Beast",
    description: "Hoarder of socks, cables, and stray mugs",
    image: clutterBeastImage,
  },
  laundry_hydra: {
    name: "Laundry Hydra",
    description: "Fold one pile and two more appear",
    image: laundryHydraImage,
  },
})

export function getBossInfo(bossKey, fallbackDescription = "") {
  const known = BOSS_CATALOG[bossKey]
  if (known) {
    return {
      name: known.name,
      description: fallbackDescription || known.description,
      image: known.image,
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
    image: defaultBossImage,
  }
}
