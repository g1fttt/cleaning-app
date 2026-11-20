import { DAY, Roles } from "./constants.js"

import Database from "better-sqlite3"

import path from "node:path"
import fs from "node:fs"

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
  const insertUser = db.prepare(`
    INSERT INTO user (name, login, password_hash, created_at)
    VALUES (@name, @login, @passwordHash, @createdAt)
  `)

  const selectRegisteredUser = db.prepare(`
    SELECT
      id,
      name,
      created_at AS createdAt,
      password_hash AS passwordHash
    FROM user
    WHERE login = @login
  `)

  const deleteExpiredSessions = db.prepare("DELETE FROM session WHERE expires_at <= @now")

  const insertTask = db.prepare(`
    INSERT INTO task (team_id, title, difficulty, category, created_by, created_at)
    VALUES (@teamID, @title, @difficulty, @category, @createdBy, @createdAt)
  `)

  const selectTask = db.prepare(`
    SELECT
      assignee_id AS assigneeID,
      title,
      difficulty,
      category,
      status,
      created_by AS createdBy,
      created_at AS createdAt,
      completed_at AS completedAt
    FROM task
    WHERE id = @id AND team_id = @teamID
  `)

  const insertRaid = db.prepare(`
    INSERT INTO raid (team_id, boss_key, max_hp, deadline, started_at)
    VALUES (@teamID, @bossKey, @maxHP, @deadline, @startedAt)
  `)

  const selectRaid = db.prepare(`
    SELECT
      boss_key AS bossKey,
      max_hp AS maxHP,
      deadline,
      status,
      started_at AS startedAt,
      finished_at AS finishedAt
    FROM raid
    WHERE id = @id AND team_id = @teamID
  `)

  const getTeam = db.prepare(`
    SELECT
      name,
      invite_code AS inviteCode,
      max_claimed_tasks AS maxClaimedTasks
    FROM team
    JOIN  team_user ON team_user.team_id = @id
    WHERE team_user.user_id = @userID
  `)

  const getTeams = db.prepare(`
    SELECT
      name,
      invite_code AS inviteCode,
      max_claimed_tasks AS maxClaimedTasks
    FROM team
    JOIN  team_user ON team_user.team_id = team.id
    WHERE team_user.user_id = @userID
  `)

  const deleteTeam = db.prepare(`
    DELETE FROM team
    WHERE id = @id
      AND id IN (
        SELECT team_id
        FROM team_user
        WHERE user_id = @userID AND role = 'admin'
      );
  `)

  const joinTeam = db.prepare(`
    INSERT INTO team_user (team_id, user_id, role)
    VALUES (@teamID, @userID, @role)
  `)

  const claimTask = db.prepare(`
    UPDATE task
    SET status = 'claimed', assignee_id = @assigneeID
    WHERE id = @id AND status = 'open' AND team_id = @teamID
  `)

  const unclaimTask = db.prepare(`
    UPDATE task
    SET status = 'open', assignee_id = NULL
    WHERE id = @id AND status = 'claimed' AND assignee_id = @assigneeID AND team_id = @teamID
  `)

  const editTask = db.prepare(`
    UPDATE task
    SET title = @title, difficulty = @difficulty, category = @category
    WHERE id = @id AND status = 'open' AND team_id = @teamID
  `)

  const insertSession = db.prepare(`
    INSERT INTO session (id_hash, user_id, created_at, expires_at)
    VALUES (@idHash, @userID, @createdAt, @expiresAt)
  `)

  const selectSessionUser = db.prepare(`
    SELECT
      user.id,
      user.name,
      user.login
    FROM user
    JOIN session ON session.user_id = user.id
    WHERE session.id_hash = @idHash AND session.expires_at > @now
  `)

  const deleteSession = db.prepare("DELETE FROM session WHERE id_hash = @idHash")

  return {
    /**
     * @param name
     * @param login
     * @param passwordHash
     * @returns {Number}
     */
    addUser: (args) => {
      return insertUser.run({ ...args, createdAt: currentDateISO() }).lastInsertRowid
    },
    /**
     * @param login
     */
    findRegisteredUser: (args) => selectRegisteredUser.get(args),
    /**
     * @returns {Number} changes
     */
    removeExpiredSessions: () => {
      return deleteExpiredSessions.run({ now: currentDateISO() }).changes
    },
    /**
     * @param teamID
     * @param title
     * @param difficulty
     * @param createdBy
     * @param category (optional)
     * @returns {Number}
     */
    addTask: (args) => {
      const result = insertTask.run({
        ...args,
        category: args.category ?? null,
        createdAt: currentDateISO(),
      })

      return result.lastInsertRowid
    },
    /**
     * @param id
     * @param teamID
     */
    getTask: (args) => selectTask.get(args),
    /**
     * @param teamID
     * @param bossKey
     * @param deadline
     * @returns {Number}
     */
    addRaid: (args) => {
      // TODO: HP based on boss key, difficulty, team size, etc.
      return insertRaid.run({ ...args, maxHP: 100, startedAt: currentDateISO() }).lastInsertRowid
    },
    /**
     * @param id
     * @param teamID
     */
    getRaid: (args) => selectRaid.get(args),
    /**
     * @param name
     * @param inviteCode
     * @param userID
     * @returns {Number}
     */
    addTeam: createAddTeamTransaction(db, joinTeam),
    /**
     * @param userID
     * @param inviteCode
     */
    joinTeamViaInviteCode: createJoinTeamViaInviteCodeTransaction(db, joinTeam),
    /**
     * @param id
     * @param userID
     */
    getTeam: (args) => getTeam.get(args),
    /**
     * @param userID
     */
    getTeams: (args) => getTeams.all(args),
    /**
     * @param id
     * @param userID
     */
    deleteTeam: (args) => deleteTeam.run(args),
    /**
     * @param id
     * @param assigneeID
     * @param teamID
     */
    claimTask: (args) => claimTask.run(args),
    /**
     * @param id
     * @param assigneeID
     * @param teamID
     */
    unclaimTask: (args) => unclaimTask.run(args),
    /**
     * @param id
     * @param teamID
     * @param title
     * @param difficulty
     * @param category
     */
    editTask: (args) => editTask.run(args),
    /**
     * @param id
     * @param userID
     * @returns {Number?}
     */
    completeTask: createCompleteTaskTransaction(db),
    /**
     * @param idHash
     * @param userID
     */
    addSession: (args) => {
      const createdAt = new Date()
      const expiresAt = new Date(createdAt.getTime() + 7 * DAY)

      insertSession.run({
        ...args,
        createdAt: createdAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
      })

      return { maxAge: expiresAt.getTime() - createdAt.getTime() }
    },
    // TODO: More typedefs
    /**
     * @typedef {Object} User
     * @property {Number} id
     * @property {string} name
     * @property {string} login
     *
     * @param idHash
     * @returns {User}
     */
    getSessionUser: (args) => selectSessionUser.get({ ...args, now: currentDateISO() }),
    /**
     * @param idHash
     */
    removeSession: (args) => deleteSession.run(args),
  }
}

function createAddTeamTransaction(db, joinTeam) {
  const createTeam = db.prepare(`
    INSERT INTO team (name, invite_code)
    VALUES (@name, @inviteCode)
  `)

  return db.transaction((args) => {
    const createTeamResult = createTeam.run(args)
    const teamID = createTeamResult.lastInsertRowid

    joinTeam.run({ teamID, userID: args.userID, role: Roles.Admin })

    return teamID
  })
}

function createJoinTeamViaInviteCodeTransaction(db, joinTeam) {
  const findTeamByInviteCode = db.prepare("SElECT id FROM team WHERE invite_code = @inviteCode")

  return db.transaction((args) => {
    const teamID = findTeamByInviteCode.get(args)

    joinTeam.run({ teamID, userID: args.userID, role: Roles.Member })
  })
}

function createCompleteTaskTransaction(db) {
  const insertContribution = db.prepare(`
    INSERT INTO contribution (user_id, task_id, raid_id, raw_power, damage, created_at)
    VALUES (@userID, @taskID, @raidID, @rawPower, @damage, @createdAt)
  `)

  const markTaskDone = db.prepare(`
    UPDATE task
    SET status = 'done', completed_at = @completedAt
    WHERE id = @id AND status = 'claimed' AND assignee_id = @assigneeID
  `)

  const selectRaidID = db.prepare(`
    SELECT raid.id AS raidID FROM task
    LEFT JOIN raid ON raid.team_id = task.team_id AND raid.status = 'active'
    WHERE task.id = @taskID
  `)

  return db.transaction((args) => {
    const now = currentDateISO()

    const markTaskDoneResult = markTaskDone.run({
      id: args.id,
      assigneeID: args.userID,
      completedAt: now,
    })

    // Unable to mark task as `done`.
    if (markTaskDoneResult.changes === 0) {
      throw "No task was satisfied: forgot to claim it?"
    }

    const selectRaidIDResult = selectRaidID.get({ taskID: args.id })
    const damage = 1337 // TODO: Damage module
    const insertContributionResult = insertContribution.run({
      taskID: args.id,
      userID: args.userID,
      raidID: selectRaidIDResult.raidID,
      rawPower: damage, // TODO
      damage: damage, // TODO
      createdAt: now,
    })

    return insertContributionResult.lastInsertRowid
  })
}

function currentDateISO() {
  return new Date().toISOString()
}
