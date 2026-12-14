import { Difficulty, TaskStatus } from "../src/constants.js"
import { bosses, chooseBoss, getBossByKey } from "../src/game/bosses.js"
import { DEFAULT_BOSS_HP_FACTOR, DEFAULT_FATIGUE_FACTOR } from "../src/game/config.js"
import * as d from "../src/game/damage.js"

import { test, describe } from "node:test"

describe("Damage", () => {
  test("Task power", (t) => {
    t.assert.strictEqual(d.taskPower(Difficulty.Trivial), 1)
    t.assert.throws(() => d.taskPower("Very hard"))
  })

  test("Calculate max HP", (t) => {
    const tasks = [{ difficulty: Difficulty.Medium }, { difficulty: Difficulty.Hard }]

    t.assert.strictEqual(d.calcMaxBossHP(tasks), 7)

    const doneTasks = [
      { difficulty: Difficulty.Hard, status: TaskStatus.Done },
      { difficulty: Difficulty.Medium, status: TaskStatus.Done },
    ]
    t.assert.strictEqual(d.calcMaxBossHP(doneTasks), 0)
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

  test("Boss selection by fair share", (t) => {
    t.assert.strictEqual(chooseBoss(0).key, "kitchen_slime")
    t.assert.strictEqual(chooseBoss(4.9).key, "kitchen_slime")
    t.assert.strictEqual(chooseBoss(5).key, "dust_golem")
    t.assert.strictEqual(chooseBoss(8.9).key, "dust_golem")
    t.assert.strictEqual(chooseBoss(9).key, "clutter_beast")
    t.assert.strictEqual(chooseBoss(14.9).key, "clutter_beast")
    t.assert.strictEqual(chooseBoss(15).key, "laundry_hydra")
    t.assert.strictEqual(chooseBoss(100).key, "laundry_hydra")

    t.assert.strictEqual(getBossByKey("dust_golem"), bosses[1])
    t.assert.strictEqual(getBossByKey("unknown_boss"), null)
  })

  test("Raid scenarios", (t) => {
    const tasks = [
      { difficulty: Difficulty.Hard },
      { difficulty: Difficulty.Hard },
      { difficulty: Difficulty.Medium },
      { difficulty: Difficulty.Medium },
      { difficulty: Difficulty.Easy },
      { difficulty: Difficulty.Easy },
    ]
    const totalPower = tasks.reduce((sum, task) => sum + d.taskPower(task.difficulty), 0)
    const maxHP = d.calcMaxBossHP(tasks)

    // Solo cannot kill boss in a 2-person team
    const fairShare2 = d.calcFairShare(maxHP, 2)
    let soloDamage = 0
    let soloRaw = 0
    for (const task of tasks) {
      const power = d.taskPower(task.difficulty)
      soloDamage += d.calcTaskDamage(soloRaw, power, fairShare2)
      soloRaw += power
    }
    t.assert.ok(soloDamage < maxHP)

    // Equal split defeats boss
    const halfPower = totalPower / 2
    const equalDamage = 2 * d.calcEffectiveDamage(halfPower, fairShare2)
    t.assert.ok(equalDamage >= maxHP)

    // One slacker in 3-person team: two people doing half each can still struggle or barely pass
    const fairShare3 = d.calcFairShare(maxHP, 3)
    const twoPeopleDamage = 2 * d.calcEffectiveDamage(totalPower / 2, fairShare3)
    t.assert.ok(twoPeopleDamage > d.calcEffectiveDamage(totalPower, fairShare3))

    // Single-member team (N = 1) can finish the raid
    const fairShare1 = d.calcFairShare(maxHP, 1)
    t.assert.ok(d.calcEffectiveDamage(totalPower, fairShare1) >= maxHP)

    // Solo-impossible inequality for config values: 1/N + alpha * (1/k - 1/N) < 1 for N >= 2
    for (const members of [2, 3, 4, 5]) {
      const ratio =
        1 / members + DEFAULT_FATIGUE_FACTOR * (1 / DEFAULT_BOSS_HP_FACTOR - 1 / members)
      t.assert.ok(ratio < 1)
    }
  })
})
