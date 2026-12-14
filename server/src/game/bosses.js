export const bosses = Object.freeze([
  {
    key: "kitchen_slime",
    name: "Kitchen Slime",
    description: "Grows stronger behind every unwashed pan",
    minShare: 0,
  },
  {
    key: "dust_golem",
    name: "Dust Golem",
    description: "Ancient guardian of forgotten corners",
    minShare: 5,
  },
  {
    key: "clutter_beast",
    name: "Clutter Beast",
    description: "Hoarder of socks, cables, and stray mugs",
    minShare: 9,
  },
  {
    key: "laundry_hydra",
    name: "Laundry Hydra",
    description: "Fold one pile and two more appear",
    minShare: 15,
  },
])

/**
 * @param {number} fairShare
 * @returns {{ key: string, name: string, description: string, minShare: number }}
 */
export function chooseBoss(fairShare) {
  let chosen = bosses[0]

  for (const boss of bosses) {
    if (fairShare >= boss.minShare) {
      chosen = boss
    }
  }

  return chosen
}

/**
 * @param {string} key
 * @returns {{ key: string, name: string, description: string, minShare: number } | null}
 */
export function getBossByKey(key) {
  return bosses.find((boss) => boss.key === key) ?? null
}

