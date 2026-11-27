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
  const st = prepareStatements(db)

  return {
    /**
     * @param name
     * @param login
     * @param passwordHash
     * @returns {Number}
     */
    addUser: (args) => {
      return st.addUser.run({ ...args, createdAt: currentDateISO() }).lastInsertRowid
    },
    /**
     * @param login
     */
    findRegisteredUser: (args) => st.findRegisteredUser.get(args),
    /**
     * @returns {Number} changes
     */
    deleteExpiredSessions: () => {
      return st.deleteExpiredSessions.run({ now: currentDateISO() }).changes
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
      const result = st.addTask.run({
        ...args,
        category: args.category ?? null,
        createdAt: currentDateISO(),
      })

      return result.lastInsertRowid
    },
    /**
     * @param id
     */
    deleteTask: (args) => st.deleteTask.run(args),
    /**
     * @param id
     * @param teamID
     * @param userID
     */
    getTask: (args) => st.getTask.get(args),
    /**
     * @param teamID
     * @param userID
     */
    getTasks: (args) => st.getTasks.all(args),
    /**
     * @param teamID
     * @param bossKey
     * @param deadline
     * @returns {Number}
     */
    addRaid: (args) => {
      // TODO: HP based on boss key, difficulty, team size, etc.
      return st.addRaid.run({ ...args, maxHP: 100, startedAt: currentDateISO() }).lastInsertRowid
    },
    /**
     * @param id
     * @param teamID
     */
    getRaid: (args) => st.getRaid.get(args),
    /**
     * @param name
     * @param inviteCode
     * @param userID
     * @returns {Number}
     */
    addTeam: createAddTeamTransaction(db, st.joinTeam),
    /**
     * @param userID
     * @param inviteCode
     */
    joinTeamViaInviteCode: createJoinTeamViaInviteCodeTransaction(db, st.joinTeam),
    /**
     * @param id
     * @param userID
     */
    getTeam: (args) => st.getTeam.get(args),
    /**
     * @param userID
     */
    getTeams: (args) => st.getTeams.all(args),
    /**
     * @param id
     * @param requestUserID
     * @param targetUserID
     */
    getTeamMember: (args) => st.getTeamMember.get(args),
    /**
     * @param id
     * @param userID
     */
    getTeamMembers: (args) => st.getTeamMembers.all(args),
    /**
     * @param id
     * @param userID
     */
    deleteTeam: (args) => st.deleteTeam.run(args),
    /**
     * @param id
     * @param assigneeID
     * @param teamID
     */
    claimTask: (args) => st.claimTask.run(args),
    /**
     * @param id
     * @param assigneeID
     * @param teamID
     */
    unclaimTask: (args) => st.unclaimTask.run(args),
    /**
     * @param id
     * @param teamID
     * @param title
     * @param difficulty
     * @param category
     */
    editTask: (args) => {
      return st.editTask.run({
        ...args,
        category: args.category ?? null,
      })
    },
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

      st.addSession.run({
        ...args,
        createdAt: createdAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
      })

      return { maxAge: expiresAt.getTime() - createdAt.getTime() }
    },
    /**
     * @param idHash
     */
    getSessionUser: (args) => st.getSessionUser.get({ ...args, now: currentDateISO() }),
    /**
     * @param idHash
     */
    deleteSession: (args) => st.deleteSession.run(args),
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

  const deleteTask = db.prepare("DELETE FROM task WHERE id = @id")

  const getTask = db.prepare(`
    SELECT
      task.assignee_id AS assigneeID,
      task.title,
      task.difficulty,
      task.category,
      task.status,
      task.created_by AS createdBy,
      task.created_at AS createdAt,
      task.completed_at AS completedAt
    FROM task
    JOIN team_user ON team_user.team_id = task.team_id
    WHERE task.id = @id AND team_user.team_id = @teamID AND team_user.user_id = @userID
  `)

  const getTasks = db.prepare(`
    SELECT
      task.assignee_id AS assigneeID,
      task.title,
      task.difficulty,
      task.category,
      task.status,
      task.created_by AS createdBy,
      task.created_at AS createdAt,
      task.completed_at AS completedAt
    FROM task
    JOIN team_user ON team_user.team_id = task.team_id
    WHERE team_user.team_id = @teamID AND team_user.user_id = @userID
  `)

  const addRaid = db.prepare(`
    INSERT INTO raid (team_id, boss_key, max_hp, deadline, started_at)
    VALUES (@teamID, @bossKey, @maxHP, @deadline, @startedAt)
  `)

  const getRaid = db.prepare(`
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
      team.id,
      team.name,
      team.invite_code AS inviteCode,
      team.max_claimed_tasks AS maxClaimedTasks
    FROM team
    JOIN  team_user ON team_user.team_id = team.id
    WHERE team.id = @id AND team_user.user_id = @userID
  `)

  const getTeams = db.prepare(`
    SELECT
      team.id,
      team.name,
      team.invite_code AS inviteCode,
      team.max_claimed_tasks AS maxClaimedTasks
    FROM team
    JOIN  team_user ON team_user.team_id = team.id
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
    getTeam,
    getTeams,
    getTeamMember,
    getTeamMembers,
    deleteTeam,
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
  const findTeamByInviteCode = db.prepare("SELECT id FROM team WHERE invite_code = @inviteCode")

  return db.transaction((args) => {
    const { id: teamID } = findTeamByInviteCode.get(args)

    joinTeam.run({ teamID, userID: args.userID, role: Roles.Member })

    return teamID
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
