import { TaskStatus } from "../constants.js"
import { basePower, DEFAULT_BOSS_HP_FACTOR, DEFAULT_FATIGUE_FACTOR } from "./config.js"

/**
 * @param {string} dif
 * @returns {number}
 */
export function taskPower(dif) {
  if (!Object.hasOwn(basePower, dif)) {
    throw new Error("Unknown difficulty")
  }
  return basePower[dif]
}

/**
 * @param {Array<{ difficulty: string }>} tasks
 * @param {number} [factor]
 * @returns {number}
 */
export function calcMaxBossHP(tasks, factor = DEFAULT_BOSS_HP_FACTOR) {
  if (tasks.length === 0 || factor <= 0.0) {
    return 0
  }

  const totalPower = tasks
    .filter((t) => t.status !== TaskStatus.Done)
    .map((t) => taskPower(t.difficulty))
    .reduce((acc, val) => acc + val, 0)

  return Math.ceil(totalPower * factor)
}

/**
 * @param {number} maxHP
 * @param {number} memberCount
 * @returns {number}
 */
export function calcFairShare(maxHP, memberCount) {
  return memberCount <= 0 ? 0 : maxHP / memberCount
}

/**
 * @param {number} rawPower
 * @param {number} fairShare
 * @param {number} [alpha]
 * @returns {number}
 */
export function calcEffectiveDamage(rawPower, fairShare, alpha = DEFAULT_FATIGUE_FACTOR) {
  return rawPower <= fairShare ? rawPower : fairShare + alpha * (rawPower - fairShare)
}

/**
 * @param {number} prevRawPower
 * @param {number} taskPower
 * @param {number} fairShare
 * @param {number} [alpha]
 * @returns {number}
 */
export function calcTaskDamage(prevRawPower, taskPower, fairShare, alpha = DEFAULT_FATIGUE_FACTOR) {
  return (
    calcEffectiveDamage(prevRawPower + taskPower, fairShare, alpha) -
    calcEffectiveDamage(prevRawPower, fairShare, alpha)
  )
}
