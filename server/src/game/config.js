import { Difficulty } from "../constants.js"

export const basePower = Object.freeze({
  [Difficulty.Trivial]: 1,
  [Difficulty.Easy]: 2,
  [Difficulty.Medium]: 3,
  [Difficulty.Hard]: 5,
})

export const DEFAULT_BOSS_HP_FACTOR = 0.8
export const DEFAULT_FATIGUE_FACTOR = 0.25
