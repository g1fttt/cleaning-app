# Frontend Notes & Backend Contract

Заметки по реализации фронтенда (`client/`): временные клиентские обходы/адаптеры и список доработок на сервере (`server/`), нужных для полного перехода на реальный API без моков.

---

## 1. Временные клиентские обходы (что потом удалить)

### Команды — `client/src/api/teams.js`
- **`TEAM_OVERRIDES_KEY` (`localStorage`)**:
  - `POST /api/teams/create` пока не принимает `maxClaimedTasks`, а роута редактирования команды (`PUT /api/teams/:teamID`) ещё нет.
  - Клиент временно хранит локальный патч `{ name, maxClaimedTasks }` в `localStorage` и накладывает его поверх ответа сервера (`applyTeamOverride`).
  - **Как убрать:** добавить `maxClaimedTasks` в `/teams/create` и роут `PUT /api/teams/:teamID/edit`, удалить `readTeamOverrides` / `saveTeamOverride` / `removeTeamOverride` / `applyTeamOverride` и заменить тело `updateTeam` на `apiRequest`.
- **`enrichTeamSummary` (дополнительные запросы на карточку команды)**:
  - `GET /api/teams` возвращает только `{ id, name, inviteCode, maxClaimedTasks }`, поэтому клиент догружает `role`, `memberCount`, `myClaimedCount`, `openTasksCount` и `activeRaid` параллельными запросами к `/members`, `/tasks` и `/raids`.

### Задачи — `TaskCard.vue`
- В карточке выполненной задачи (`Done`) часть `~ −N HP` отображается, если сервер вернёт поле `task.damage` (из таблицы `contribution`).

### Рейды — `client/src/api/raids.js`
- **`RAIDS_STORAGE_KEY` (`localStorage`) и локальный расчёт урона**:
  - Все методы сначала обращаются к реальным роутам, совместимым с веткой `main`:
    - `GET /api/teams/:teamID/raids/preview` (`{ maxBossHP, bossKey, bossDescription }`)
    - `POST /api/teams/:teamID/raids/create` (`{ deadline }`)
    - `GET /api/teams/:teamID/raids` (`{ id, bossKey, maxHP, deadline, status, startedAt, finishedAt }`)
    - `GET /api/teams/:teamID/raids/history` и `GET /api/teams/:teamID/raids/:raidID`
  - При `404` (пока ветка `main` не смержена или отсутствуют расширенные поля `currentHP`, `history`, `timeline`, `contributions`) используется локальный fallback в `localStorage` с той же математикой урона (`k = 0.8`, `α = 0.25`, `base = 1/2/3/5`), ленивым закрытием дедлайна и каталогом боссов из `client/src/bosses.js`.
  - **Как убрать:** когда на сервере появятся расчёт `currentHP` / вкладов, история рейдов и детали рейда, удалить `readRaidStore` / `writeRaidStore` / `computeLocalPreview` / `recordRaidContribution` и оставить прямые вызовы `apiRequest`.

---

## 2. Что нужно доработать на бэкенде (`server/`)

### Команды (`server/src/api/teams.js`, `server/src/database.js`)
- [ ] **`POST /api/teams/create`**: принимать опциональный `maxClaimedTasks` (целое `>= 1`, по умолчанию `3`) и возвращать `{ id, inviteCode }`.
- [ ] **`PUT /api/teams/:teamID/edit`** (только админ): обновление `name` и `maxClaimedTasks`.
- [ ] **`POST /api/teams/join`**: обработать несуществующий `inviteCode` (`404` вместо падения деструктуризации `const { teamID } = ...`).
- [ ] **`GET /api/teams`** (опционально): вернуть сразу `role`, `memberCount`, `myClaimedCount`, `openTasksCount` и сводку `activeRaid`.

### Задачи (`server/src/api/tasks.js`, `server/src/database.js`)
- [x] **`GET /api/teams/:teamID/tasks`**: `task.id` добавлен в `SELECT` (для симметрии можно добавить и в `getTask`).
- [ ] **`PUT /api/teams/:teamID/tasks/:taskID/edit`**: решить, можно ли редактировать `claimed`-задачи (в Figma кнопка `Edit` есть и у `Mine`, сейчас SQL ограничивает `WHERE status = 'open'`).
- [ ] **`DELETE /api/teams/:teamID/tasks/:taskID/delete`**: добавить проверку `team_id = @teamID` и явный `409` при попытке удалить `done`-задачу (`ON DELETE RESTRICT` в `contribution`).
- [ ] **`GET /api/teams/:teamID/tasks`** (опционально): присоединить `contribution.damage` для `done`-задач, чтобы в карточке отображалось `Anna ~ −1 HP`.

### Рейды (`server/src/api/raids.js`, `server/src/database.js`, `server/src/game/`)
- [ ] **Реальный урон в `completeTask`**: заменить заглушку `damage = 1337` на модуль `damage.js`, проверять победу (`currentHP <= 0` → `status = 'won'`, `finished_at`), возвращать `{ damage, isTired, raidStatus }`.
- [ ] **Ленивый дедлайн**: при запросе к рейду переводить просроченный активный рейд в `status = 'lost'`.
- [ ] **Расширить `GET /api/teams/:teamID/raids`**: добавить `currentHP`, список вкладов участников (`damage`, `isTired`, `tasksCount`) или `timeline`.
- [ ] **`GET /api/teams/:teamID/raids/history`**: список завершённых рейдов команды (`id`, `bossKey`, `maxHP`, `currentHP`, `status`, `startedAt`, `finishedAt`).
- [ ] **`GET /api/teams/:teamID/raids/:raidID`**: детали рейда с `contributions` (`[{ id, name, role, tasksCount, damage }]`) и `timeline` (`[{ id, taskTitle, difficulty, userID, userName, damage, isTired, createdAt }]`).
