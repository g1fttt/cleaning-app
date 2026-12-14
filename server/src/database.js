import { DAY, Roles } from "./constants.js"
import { calcTaskDamage, taskPower, calcFairShare } from "./game/damage.js"

import Database from "better-sqlite3"

import path from "node:path"
import fs from "node:fs"

/**
 * @typedef {Object} Task
 * @property {number} [id]
 * @property {number} assigneeID
 * @property {string} title
 * @property {TaskDifficulty} difficulty
 * @property {string} category
 * @property {TaskStatus} status
 * @property {number} createdBy
 * @property {string} createdAt
 * @property {string} completedAt
 * @property {number | null} damage
 */

/**
 * @typedef {Object} Team
 * @property {number} id
 * @property {string} name
 * @property {string} inviteCode
 * @property {number} maxClaimedTasks
 * @property {string} role
 * @property {number} memberCount
 * @property {number} myClaimedCount
 * @property {number} openTasksCount
 * @property {number | null} raidID
 * @property {string | null} raidBossKey
 * @property {number | null} raidMaxHP
 * @property {number} raidTotalDamage
 * @property {string | null} raidDeadline
 * @property {string | null} raidStatus
 * @property {string | null} raidStartedAt
 * @property {string | null} raidFinishedAt
 */

/**
 * @typedef {Object} Raid
 * @property {number} id
 * @property {string} bossKey
 * @property {number} maxHP
 * @property {number} totalDamage
 * @property {number} tasksCount
 * @property {number} memberCount
 * @property {string} deadline
 * @property {string} status
 * @property {string} startedAt
 * @property {string | null} finishedAt
 */

export function createDatabase(dest, opts) {
  const root = path.resolve(import.meta.dirname, "../")
  const db = new Database(dest === ":memory:" ? dest : `${root}/${dest}`, opts)

  db.pragma("foreign_keys = ON")
  db.pragma("journal_mode = WAL")

  applyMigrations(root, db)

  return {
    ...prepareOperations(db),
    close: () => db.close(),
  }
}

function applyMigrations(root, db) {
  const baseVersion = db.pragma("user_version", { simple: true })
  const migrations = `${root}/migrations/`

  fs.readdirSync(migrations)
    .map((m) => {
      return {
        fullPath: path.join(migrations, m),
        version: m.match(/^(\d+)_.+\.sql$/)?.at(1),
      }
    })
    .filter((m) => m.version !== null && m.version > baseVersion)
    .toSorted((a, b) => a.version - b.version)
    .forEach((m) => {
      const migrationContent = fs.readFileSync(m.fullPath, "utf8")
      const migration = db.transaction(() => db.exec(migrationContent))
      migration()
    })
}

function prepareOperations(db) {
  const st = prepareStatements(db)

  return {
    /**
     * @param {{
     *  name: string,
     *  login: string,
     *  passwordHash: string
     * }} args
     * @returns {bool}
     */
    addUser: (args) => {
      return st.addUser.run({ ...args, createdAt: currentDateISO() }).changes > 0
    },
    /**
     * @param {{ login: string }} args
     * @returns {User}
     */
    findRegisteredUser: (args) => {
      return st.findRegisteredUser.get(args)
    },
    /**
     * @returns {number} amount of deleted sessions
     */
    deleteExpiredSessions: () => {
      return st.deleteExpiredSessions.run({ now: currentDateISO() }).changes
    },
    /**
     * @param {{
     *  teamID: number,
     *  title: string,
     *  difficulty: string,
     *  createdBy: number,
     *  category?: string,
     * }} args
     * @returns {bool}
     */
    addTask: (args) => {
      const result = st.addTask.run({
        ...args,
        category: args.category ?? null,
        createdAt: currentDateISO(),
      })
      return result.changes > 0
    },
    /**
     * @param {{ id: number, teamID: number }} args
     * @returns {bool}
     */
    deleteTask: (args) => {
      return st.deleteTask.run(args).changes > 0
    },
    /**
     * @param {{ id: number, teamID: number, userID: number }} args
     * @returns {Task}
     */
    getTask: (args) => {
      return st.getTask.get(args)
    },
    /**
     * @param {{ teamID: number, userID: number }} args
     * @returns {Array<Task>}
     */
    getTasks: (args) => {
      return st.getTasks.all(args)
    },
    /**
     * @param {{ teamID: number, bossKey: string, maxHP: number, deadline: string }} args
     * @returns {number | null}
     */
    addRaid: createAddRaidTransaction(db, st.addRaid, st.closeExpiredRaid),
    /**
     * @param {{ teamID: number, userID: number }} args
     * @returns {Raid | undefined}
     */
    getRaid: createGetRaidTransaction(db, st.getRaid, st.closeExpiredRaid),
    /**
     * @param {{ id: number, teamID: number, userID: number }} args
     * @returns {Raid | undefined}
     */
    getRaidByID: createGetRaidTransaction(db, st.getRaidByID, st.closeExpiredRaid),
    /**
     * @param {{ teamID: number, userID: number }} args
     * @returns {Array<Raid>}
     */
    getRaidHistory: createGetRaidHistoryTransaction(db, st.getRaidHistory, st.closeExpiredRaid),
    /**
     * @param {{ raidID: number }} args
     * @returns {Array<Object>}
     */
    getRaidTimeline: (args) => {
      return st.getRaidTimeline.all(args)
    },
    /**
     * @param {{ name: string, inviteCode: string, maxClaimedTasks?: number, userID: number }} args
     * @returns {number | null}
     */
    addTeam: createAddTeamTransaction(db, st.joinTeam),
    /**
     * @param {{ id: number, name: string, maxClaimedTasks: number }} args
     * @returns {bool}
     */
    editTeam: (args) => {
      return st.editTeam.run(args).changes > 0
    },
    /**
     * @param {{ userID: number, inviteCode: string }} args
     * @returns {bool}
     */
    joinTeamByInviteCode: createJoinTeamByInviteCodeTransaction(db, st.joinTeam),
    /**
     * @param {{ id: number, userID: number }} args
     * @returns {Team | undefined}
     */
    getTeam: createGetTeamTransaction(db, st.getTeam, st.closeExpiredRaid),
    /**
     * @param {{ userID: number }} args
     * @returns {Array<Team>}
     */
    getTeams: createGetTeamsTransaction(db, st.getTeams, st.closeExpiredUserRaids),
    /**
     * @param {{ id: number, requestUserID: number, targetUserID: number }} args
     * @returns {{ role: Roles, name: string }}
     */
    getTeamMember: (args) => {
      return st.getTeamMember.get(args)
    },
    /**
     * @param {{ id: number, userID: number }} args
     * @returns {{ Array<{ role: Roles, id: number, name: string }> }}
     */
    getTeamMembers: (args) => {
      return st.getTeamMembers.all(args)
    },
    /**
     * @param {{ id: number, userID: number }}
     * @returns {bool}
     */
    deleteTeam: (args) => {
      return st.deleteTeam.run(args).changes > 0
    },
    /**
     * @param {{ id: number, assigneeID: number, teamID: number }} args
     * @returns {bool}
     */
    claimTask: (args) => {
      return st.claimTask.run(args).changes > 0
    },
    /**
     * @param {{ id: number, assigneeID: number, teamID: number }} args
     * @returns {bool}
     */
    unclaimTask: (args) => {
      return st.unclaimTask.run(args).changes > 0
    },
    /**
     * @param {{
     *  id: number,
     *  teamID: number,
     *  title: string,
     *  difficulty: string,
     *  category: string
     * }} args
     * @returns {bool}
     */
    editTask: (args) => {
      const result = st.editTask.run({
        ...args,
        category: args.category ?? null,
      })
      return result.changes > 0
    },
    /**
     * @param {{ id: number, teamID: number, userID: number }} args
     * @returns {{ damage: number, isTired: boolean, raidStatus: string | null } | null}
     */
    completeTask: createCompleteTaskTransaction(db, st.getTeamMembers, st.closeExpiredRaid),
    /**
     * @param {{ idHash: string, userID: number }} args
     * @returns {{ maxAge: number }}
     */
    addSession: (args) => {
      const createdAt = new Date()
      const expiresAt = new Date(createdAt.getTime() + 7 * DAY)

      st.addSession.run({
        ...args,
        createdAt: createdAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
      })

      return { maxAge: expiresAt.getTime() - createdAt.getTime() }
    },
    /**
     * @param {{ idHash: string }} args
     * @returns {{ id: number, name: string, login: string }}
     */
    getSessionUser: (args) => {
      return st.getSessionUser.get({ ...args, now: currentDateISO() })
    },
    /**
     * @param {{ idHash: string }} args
     * @returns {bool}
     */
    deleteSession: (args) => {
      return st.deleteSession.run(args).changes > 0
    },
  }
}

function prepareStatements(db) {
  const addUser = db.prepare(`
    INSERT INTO user (name, login, password_hash, created_at)
    VALUES (@name, @login, @passwordHash, @createdAt)
  `)

  const findRegisteredUser = db.prepare(`
    SELECT
      id,
      name,
      created_at AS createdAt,
      password_hash AS passwordHash
    FROM user
    WHERE login = @login
  `)

  const addTask = db.prepare(`
    INSERT INTO task (team_id, title, difficulty, category, created_by, created_at)
    VALUES (@teamID, @title, @difficulty, @category, @createdBy, @createdAt)
  `)

  const deleteTask = db.prepare(
    "DELETE FROM task WHERE id = @id AND team_id = @teamID AND status != 'done'",
  )

  const getTask = db.prepare(`
    SELECT
      task.id,
      task.assignee_id AS assigneeID,
      task.title,
      task.difficulty,
      task.category,
      task.status,
      task.created_by AS createdBy,
      task.created_at AS createdAt,
      task.completed_at AS completedAt,
      contribution.damage
    FROM task
    JOIN team_user ON team_user.team_id = task.team_id
    LEFT JOIN contribution ON contribution.task_id = task.id
    WHERE task.id = @id AND team_user.team_id = @teamID AND team_user.user_id = @userID
  `)

  const getTasks = db.prepare(`
    SELECT
      task.id,
      task.assignee_id AS assigneeID,
      task.title,
      task.difficulty,
      task.category,
      task.status,
      task.created_by AS createdBy,
      task.created_at AS createdAt,
      task.completed_at AS completedAt,
      contribution.damage
    FROM task
    JOIN team_user ON team_user.team_id = task.team_id
    LEFT JOIN contribution ON contribution.task_id = task.id
    WHERE team_user.team_id = @teamID AND team_user.user_id = @userID
  `)

  const addRaid = db.prepare(`
    INSERT INTO raid (team_id, boss_key, max_hp, deadline, started_at)
    VALUES (@teamID, @bossKey, @maxHP, @deadline, @startedAt)
  `)

  const getRaid = db.prepare(`
    SELECT
      raid.id,
      raid.boss_key AS bossKey,
      raid.max_hp AS maxHP,
      COALESCE((
        SELECT SUM(contribution.damage)
        FROM contribution
        WHERE contribution.raid_id = raid.id
      ), 0) AS totalDamage,
      (
        SELECT COUNT(*)
        FROM contribution
        WHERE contribution.raid_id = raid.id
      ) AS tasksCount,
      (
        SELECT COUNT(*)
        FROM team_user AS tu
        WHERE tu.team_id = raid.team_id
      ) AS memberCount,
      raid.deadline,
      raid.status,
      raid.started_at AS startedAt,
      raid.finished_at AS finishedAt
    FROM raid
    JOIN team_user ON team_user.team_id = raid.team_id
    WHERE team_user.user_id = @userID
      AND raid.team_id = @teamID
      AND raid.status = 'active'
  `)

  const getRaidByID = db.prepare(`
    SELECT
      raid.id,
      raid.boss_key AS bossKey,
      raid.max_hp AS maxHP,
      COALESCE((
        SELECT SUM(contribution.damage)
        FROM contribution
        WHERE contribution.raid_id = raid.id
      ), 0) AS totalDamage,
      (
        SELECT COUNT(*)
        FROM contribution
        WHERE contribution.raid_id = raid.id
      ) AS tasksCount,
      (
        SELECT COUNT(*)
        FROM team_user AS tu
        WHERE tu.team_id = raid.team_id
      ) AS memberCount,
      raid.deadline,
      raid.status,
      raid.started_at AS startedAt,
      raid.finished_at AS finishedAt
    FROM raid
    JOIN team_user ON team_user.team_id = raid.team_id
    WHERE raid.id = @id
      AND raid.team_id = @teamID
      AND team_user.user_id = @userID
  `)

  const getRaidHistory = db.prepare(`
    SELECT
      raid.id,
      raid.boss_key AS bossKey,
      raid.max_hp AS maxHP,
      COALESCE((
        SELECT SUM(contribution.damage)
        FROM contribution
        WHERE contribution.raid_id = raid.id
      ), 0) AS totalDamage,
      (
        SELECT COUNT(*)
        FROM contribution
        WHERE contribution.raid_id = raid.id
      ) AS tasksCount,
      (
        SELECT COUNT(*)
        FROM team_user AS tu
        WHERE tu.team_id = raid.team_id
      ) AS memberCount,
      raid.deadline,
      raid.status,
      raid.started_at AS startedAt,
      raid.finished_at AS finishedAt
    FROM raid
    JOIN team_user ON team_user.team_id = raid.team_id
    WHERE team_user.user_id = @userID
      AND raid.team_id = @teamID
      AND raid.status != 'active'
    ORDER BY raid.finished_at DESC, raid.id DESC
  `)

  const getRaidTimeline = db.prepare(`
    SELECT
      contribution.id,
      contribution.task_id AS taskID,
      task.title AS taskTitle,
      task.difficulty,
      contribution.user_id AS userID,
      user.name AS userName,
      team_user.role AS userRole,
      contribution.raw_power AS rawPower,
      contribution.damage,
      contribution.created_at AS createdAt
    FROM contribution
    JOIN task ON task.id = contribution.task_id
    JOIN user ON user.id = contribution.user_id
    LEFT JOIN team_user
      ON team_user.team_id = task.team_id
      AND team_user.user_id = contribution.user_id
    WHERE contribution.raid_id = @raidID
    ORDER BY contribution.created_at DESC, contribution.id DESC
  `)

  const closeExpiredRaid = db.prepare(`
    UPDATE raid
    SET status = 'lost', finished_at = deadline
    WHERE team_id = @teamID
      AND status = 'active'
      AND deadline <= @now
  `)

  const closeExpiredUserRaids = db.prepare(`
    UPDATE raid
    SET status = 'lost', finished_at = deadline
    WHERE status = 'active'
      AND deadline <= @now
      AND team_id IN (
        SELECT team_user.team_id
        FROM team_user
        WHERE team_user.user_id = @userID
      )
  `)

  const getTeam = db.prepare(`
    SELECT
      team.id,
      team.name,
      team.invite_code AS inviteCode,
      team.max_claimed_tasks AS maxClaimedTasks,
      team_user.role,
      (
        SELECT COUNT(*)
        FROM team_user AS tu
        WHERE tu.team_id = team.id
      ) AS memberCount,
      (
        SELECT COUNT(*)
        FROM task
        WHERE task.team_id = team.id
          AND task.status = 'claimed'
          AND task.assignee_id = @userID
      ) AS myClaimedCount,
      (
        SELECT COUNT(*)
        FROM task
        WHERE task.team_id = team.id
          AND task.status = 'open'
      ) AS openTasksCount,
      raid.id AS raidID,
      raid.boss_key AS raidBossKey,
      raid.max_hp AS raidMaxHP,
      COALESCE((
        SELECT SUM(contribution.damage)
        FROM contribution
        WHERE contribution.raid_id = raid.id
      ), 0) AS raidTotalDamage,
      raid.deadline AS raidDeadline,
      raid.status AS raidStatus,
      raid.started_at AS raidStartedAt,
      raid.finished_at AS raidFinishedAt
    FROM team
    JOIN team_user ON team_user.team_id = team.id
    LEFT JOIN raid ON raid.team_id = team.id AND raid.status = 'active'
    WHERE team.id = @id AND team_user.user_id = @userID
  `)

  const getTeams = db.prepare(`
    SELECT
      team.id,
      team.name,
      team.invite_code AS inviteCode,
      team.max_claimed_tasks AS maxClaimedTasks,
      team_user.role,
      (
        SELECT COUNT(*)
        FROM team_user AS tu
        WHERE tu.team_id = team.id
      ) AS memberCount,
      (
        SELECT COUNT(*)
        FROM task
        WHERE task.team_id = team.id
          AND task.status = 'claimed'
          AND task.assignee_id = @userID
      ) AS myClaimedCount,
      (
        SELECT COUNT(*)
        FROM task
        WHERE task.team_id = team.id
          AND task.status = 'open'
      ) AS openTasksCount,
      raid.id AS raidID,
      raid.boss_key AS raidBossKey,
      raid.max_hp AS raidMaxHP,
      COALESCE((
        SELECT SUM(contribution.damage)
        FROM contribution
        WHERE contribution.raid_id = raid.id
      ), 0) AS raidTotalDamage,
      raid.deadline AS raidDeadline,
      raid.status AS raidStatus,
      raid.started_at AS raidStartedAt,
      raid.finished_at AS raidFinishedAt
    FROM team
    JOIN team_user ON team_user.team_id = team.id
    LEFT JOIN raid ON raid.team_id = team.id AND raid.status = 'active'
    WHERE team_user.user_id = @userID
  `)

  const getTeamMember = db.prepare(`
    SELECT
      team_user.role,
      user.name
    FROM user
    JOIN  team_user ON team_user.user_id = user.id
    WHERE team_user.team_id = @id
      AND user.id = @targetUserID
      AND EXISTS (
        SELECT 1
        FROM team_user AS tu
        WHERE tu.team_id = @id AND tu.user_id = @requestUserID
      )
  `)

  const getTeamMembers = db.prepare(`
    SELECT
      team_user.role,
      user.id,
      user.name
    FROM user
    JOIN  team_user ON team_user.user_id = user.id
    WHERE team_user.team_id = @id
      AND EXISTS (
        SELECT 1
        FROM team_user AS tu
        WHERE tu.team_id = @id AND tu.user_id = @userID
      )
  `)

  const deleteTeam = db.prepare(`
    DELETE FROM team
    WHERE team.id = @id
      AND team.id IN (
        SELECT team_user.team_id
        FROM team_user
        WHERE team_user.user_id = @userID AND team_user.role = 'admin'
      )
  `)

  const editTeam = db.prepare(`
    UPDATE team
    SET name = @name, max_claimed_tasks = @maxClaimedTasks
    WHERE id = @id
  `)

  const joinTeam = db.prepare(`
    INSERT INTO team_user (team_id, user_id, role)
    VALUES (@teamID, @userID, @role)
  `)

  const claimTask = db.prepare(`
    UPDATE task
    SET status = 'claimed', assignee_id = @assigneeID
    WHERE id = @id AND team_id = @teamID AND status = 'open' 
  `)

  const unclaimTask = db.prepare(`
    UPDATE task
    SET status = 'open', assignee_id = NULL
    WHERE id = @id AND status = 'claimed' AND assignee_id = @assigneeID AND team_id = @teamID
  `)

  const editTask = db.prepare(`
    UPDATE task
    SET title = @title, difficulty = @difficulty, category = @category
    WHERE id = @id AND status != 'done' AND team_id = @teamID
  `)

  const addSession = db.prepare(`
    INSERT INTO session (id_hash, user_id, created_at, expires_at)
    VALUES (@idHash, @userID, @createdAt, @expiresAt)
  `)

  const getSessionUser = db.prepare(`
    SELECT
      user.id,
      user.name,
      user.login
    FROM user
    JOIN session ON session.user_id = user.id
    WHERE session.id_hash = @idHash AND session.expires_at > @now
  `)

  const deleteSession = db.prepare("DELETE FROM session WHERE id_hash = @idHash")
  const deleteExpiredSessions = db.prepare("DELETE FROM session WHERE expires_at <= @now")

  return {
    addUser,
    findRegisteredUser,
    addTask,
    deleteTask,
    getTask,
    getTasks,
    addRaid,
    getRaid,
    getRaidByID,
    getRaidHistory,
    getRaidTimeline,
    closeExpiredRaid,
    closeExpiredUserRaids,
    getTeam,
    getTeams,
    getTeamMember,
    getTeamMembers,
    deleteTeam,
    editTeam,
    joinTeam,
    claimTask,
    unclaimTask,
    editTask,
    addSession,
    getSessionUser,
    deleteSession,
    deleteExpiredSessions,
  }
}

function createAddTeamTransaction(db, joinTeam) {
  const createTeam = db.prepare(`
    INSERT INTO team (name, invite_code, max_claimed_tasks)
    VALUES (@name, @inviteCode, @maxClaimedTasks)
  `)

  return db.transaction((args) => {
    const createTeamResult = createTeam.run({
      name: args.name,
      inviteCode: args.inviteCode,
      maxClaimedTasks: args.maxClaimedTasks ?? 3,
    })
    const teamID = Number(createTeamResult.lastInsertRowid)

    const joinTeamResult = joinTeam.run({ teamID, userID: args.userID, role: Roles.Admin })

    return joinTeamResult.changes > 0 ? teamID : null
  })
}

function createJoinTeamByInviteCodeTransaction(db, joinTeam) {
  const findTeamByInviteCode = db.prepare("SELECT id FROM team WHERE invite_code = @inviteCode")

  return db.transaction((args) => {
    const team = findTeamByInviteCode.get({ inviteCode: args.inviteCode })
    if (!team) {
      return false
    }

    const joinTeamResult = joinTeam.run({
      teamID: team.id,
      userID: args.userID,
      role: Roles.Member,
    })

    return joinTeamResult.changes > 0
  })
}

function createGetTeamTransaction(db, getTeam, closeExpiredRaid) {
  return db.transaction((args) => {
    const now = currentDateISO()

    closeExpiredRaid.run({ teamID: args.id, now })

    return getTeam.get(args)
  })
}

function createGetTeamsTransaction(db, getTeams, closeExpiredUserRaids) {
  return db.transaction((args) => {
    const now = currentDateISO()

    closeExpiredUserRaids.run({ userID: args.userID, now })

    return getTeams.all(args)
  })
}

function createAddRaidTransaction(db, addRaid, closeExpiredRaid) {
  return db.transaction((args) => {
    const now = currentDateISO()

    closeExpiredRaid.run({ teamID: args.teamID, now })

    const result = addRaid.run({ ...args, startedAt: now })
    return result.changes > 0 ? Number(result.lastInsertRowid) : null
  })
}

function createGetRaidTransaction(db, getRaid, closeExpiredRaid) {
  return db.transaction((args) => {
    const now = currentDateISO()

    closeExpiredRaid.run({ teamID: args.teamID, now })

    return getRaid.get(args)
  })
}

function createGetRaidHistoryTransaction(db, getRaidHistory, closeExpiredRaid) {
  return db.transaction((args) => {
    const now = currentDateISO()

    closeExpiredRaid.run({ teamID: args.teamID, now })

    return getRaidHistory.all(args)
  })
}

function createCompleteTaskTransaction(db, getTeamMembers, closeExpiredRaid) {
  const insertContribution = db.prepare(`
    INSERT INTO contribution (user_id, task_id, raid_id, raw_power, damage, created_at)
    VALUES (@userID, @taskID, @raidID, @rawPower, @damage, @createdAt)
  `)

  const markTaskDone = db.prepare(`
    UPDATE task
    SET status = 'done', completed_at = @completedAt
    WHERE id = @id
      AND status = 'claimed'
      AND assignee_id = @assigneeID
      AND team_id = @teamID
  `)

  const countRaidPower = db.prepare(`
    SELECT
      COALESCE(SUM(raw_power), 0) AS totalRawPower
    FROM contribution
    WHERE raid_id = @raidID
      AND user_id = @userID
  `)

  const selectTaskInfo = db.prepare(`
    SELECT
      raid.id AS raidID,
      raid.max_hp as maxBossHP,
      raid.deadline,
      task.difficulty
    FROM task
    LEFT JOIN raid ON raid.team_id = task.team_id AND raid.status = 'active'
    WHERE task.id = @taskID
  `)

  const selectRaidStatus = db.prepare("SELECT status FROM raid WHERE id = @raidID")

  return db.transaction((args) => {
    const now = currentDateISO()

    const markTaskDoneResult = markTaskDone.run({
      id: args.id,
      assigneeID: args.userID,
      teamID: args.teamID,
      completedAt: now,
    })

    if (markTaskDoneResult.changes === 0) {
      return null
    }

    closeExpiredRaid.run({ teamID: args.teamID, now })

    const taskInfo = selectTaskInfo.get({ taskID: args.id })
    const rawPower = taskPower(taskInfo.difficulty)

    let damage = 0

    if (taskInfo.raidID !== null) {
      const members = getTeamMembers.all({ id: args.teamID, userID: args.userID })
      const fairShare = calcFairShare(taskInfo.maxBossHP, members.length)
      const raidPower = countRaidPower.get({ raidID: taskInfo.raidID, userID: args.userID })
      damage = calcTaskDamage(raidPower.totalRawPower, rawPower, fairShare)
    }

    insertContribution.run({
      taskID: args.id,
      userID: args.userID,
      raidID: taskInfo.raidID,
      rawPower,
      damage,
      createdAt: now,
    })

    let raidStatus = null
    if (taskInfo.raidID !== null) {
      raidStatus = selectRaidStatus.get({ raidID: taskInfo.raidID })?.status ?? null
    }

    return {
      damage: roundHP(damage),
      isTired: taskInfo.raidID !== null && damage < rawPower,
      raidStatus,
    }
  })
}

function roundHP(value) {
  return Math.round(value * 100) / 100
}

function currentDateISO() {
  return new Date().toISOString()
}
