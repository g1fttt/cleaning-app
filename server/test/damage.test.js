import { Difficulty } from "../src/constants.js"
import * as d from "../src/game/damage.js"

import { test, describe } from "node:test"

describe("Damage", () => {
  test("Task power", async (t) => {
    t.assert.strictEqual(d.taskPower(Difficulty.Trivial), 1)
    t.assert.throws(() => d.taskPower("Very hard"))
  })

  test("Calculate max HP", (t) => {
    const tasks = [{ difficulty: Difficulty.Medium }, { difficulty: Difficulty.Hard }]

    t.assert.strictEqual(d.calcMaxBossHP(tasks), 7)
  })

  test("Calculate fair share", (t) => {
    t.assert.strictEqual(d.calcFairShare(100, 4), 25)
    t.assert.strictEqual(d.calcFairShare(100, 0), 0)
  })

  test("Calculate effective & task damage", (t) => {
    const maxHP = 30
    const memberCount = 3

    const fairShare = d.calcFairShare(maxHP, memberCount)

    const effDamage = d.calcEffectiveDamage(d.taskPower(Difficulty.Hard), fairShare)
    t.assert.strictEqual(effDamage, 5)

    t.assert.strictEqual(d.calcTaskDamage(0, d.taskPower(Difficulty.Hard), fairShare), 5)
    t.assert.strictEqual(d.calcTaskDamage(5, d.taskPower(Difficulty.Medium), fairShare), 3)
    t.assert.strictEqual(d.calcTaskDamage(8, d.taskPower(Difficulty.Medium), fairShare), 2.25)
    t.assert.strictEqual(d.calcTaskDamage(10, d.taskPower(Difficulty.Easy), fairShare), 0.5)
  })
})
