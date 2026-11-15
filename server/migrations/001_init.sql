PRAGMA user_version = 1;

-- NOTE: It is better to rename user to "Unknown user" instead of deleting it.
CREATE TABLE user (
  id            INTEGER           PRIMARY KEY,
  name          TEXT    NOT NULL,
  login         TEXT    NOT NULL  UNIQUE,
  password_hash TEXT    NOT NULL,
  created_at    TEXT    NOT NULL
) STRICT;

CREATE TABLE team (
  id                INTEGER           PRIMARY KEY,
  name              TEXT    NOT NULL,
  invite_code       TEXT    NOT NULL  UNIQUE,
  max_claimed_tasks INTEGER NOT NULL  DEFAULT 3 CHECK (max_claimed_tasks > 0)
) STRICT;

CREATE TABLE team_user (
  team_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  role    TEXT    NOT NULL CHECK (role IN ('admin', 'member')),

  PRIMARY KEY (team_id, user_id),

  FOREIGN KEY (team_id) REFERENCES team (id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE RESTRICT
) STRICT;

CREATE TABLE task (
  id            INTEGER           PRIMARY KEY,
  assignee_id   INTEGER,
  team_id       INTEGER NOT NULL,
  title         TEXT    NOT NULL,
  difficulty    TEXT    NOT NULL  CHECK (difficulty IN ('trivial', 'easy', 'medium', 'hard')),
  category      TEXT,
  status        TEXT    NOT NULL  DEFAULT 'open' CHECK (status IN ('open', 'claimed', 'done')),
  created_by    INTEGER NOT NULL,
  created_at    TEXT    NOT NULL,
  completed_at  TEXT,

  FOREIGN KEY (assignee_id) REFERENCES user (id) ON DELETE RESTRICT,
  FOREIGN KEY (team_id)     REFERENCES team (id) ON DELETE CASCADE,
  FOREIGN KEY (created_by)  REFERENCES user (id) ON DELETE RESTRICT,

  CONSTRAINT task__has_assignee__is_open        CHECK ((assignee_id IS NULL) = (status = 'open')),
  CONSTRAINT task__is_done__has_completion_time CHECK ((status = 'done') = (completed_at IS NOT NULL))
) STRICT;

CREATE TABLE raid (
  id          INTEGER           PRIMARY KEY,
  team_id     INTEGER NOT NULL,
  boss_key    TEXT    NOT NULL,
  max_hp      INTEGER NOT NULL  CHECK (max_hp > 0),
  deadline    TEXT    NOT NULL,
  status      TEXT    NOT NULL  DEFAULT 'active' CHECK (status IN ('active', 'won', 'lost')),
  started_at  TEXT    NOT NULL,
  finished_at TEXT,

  FOREIGN KEY (team_id) REFERENCES team (id) ON DELETE CASCADE,

  CONSTRAINT raid__not_is_active__has_finishing_time CHECK ((status != 'active') = (finished_at IS NOT NULL))
) STRICT;

CREATE TABLE contribution (
  id          INTEGER           PRIMARY KEY,
  user_id     INTEGER NOT NULL,
  task_id     INTEGER NOT NULL  UNIQUE,
  raid_id     INTEGER,
  raw_power   INTEGER NOT NULL  CHECK (raw_power > 0),
  damage      REAL    NOT NULL  CHECK (damage >= 0),
  created_at  TEXT    NOT NULL,

  FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE RESTRICT,
  FOREIGN KEY (task_id) REFERENCES task (id) ON DELETE RESTRICT,
  FOREIGN KEY (raid_id) REFERENCES raid (id)
) STRICT;

CREATE TABLE session (
  id_hash     TEXT              PRIMARY KEY,
  user_id     INTEGER NOT NULL,
  created_at  TEXT    NOT NULL,
  expires_at  TEXT    NOT NULL,

  FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE
) STRICT;
