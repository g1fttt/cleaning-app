# Frontend Notes & Backend Contract

Заметки по реализации фронтенда (`client/`): временные клиентские обходы/адаптеры и список доработок на сервере (`server/`), нужных для полного перехода на реальный API без моков.

---

## 1. Оставшиеся клиентские адаптеры

### Команды — `client/src/api/teams.js`
- **`enrichTeamSummary` (дополнительные запросы на карточку команды)**:
  - `GET /api/teams` возвращает `{ id, name, inviteCode, maxClaimedTasks }`, поэтому клиент догружает `role`, `memberCount`, `myClaimedCount`, `openTasksCount` и `activeRaid` параллельными запросами к `/members`, `/tasks` и `/raids`.

### Задачи — `TaskCard.vue`
- В карточке выполненной задачи (`Done`) часть `~ −N HP` отображается из поля `task.damage`, возвращаемого сервером (`contribution.damage`).

### Рейды — `client/src/api/raids.js`
- Работает напрямую с серверными роутами (`/preview`, `/create`, `/`, `/history`, `/:raidID`), без `localStorage`-заглушек. Локально оставлена только чистая функция `calcIncrementalDamage` для предпросмотра ожидаемого урона на кнопке `Complete` до клика.

---

## 2. Что нужно доработать на бэкенде (`server/`)

### Команды (`server/src/api/teams.js`, `server/src/database.js`)
- [x] **`POST /api/teams/create`**: принимать опциональный `maxClaimedTasks` (целое `>= 1`, по умолчанию `3`) и возвращать `{ id, inviteCode }`.
- [x] **`PUT /api/teams/:teamID/edit`** (только админ): обновление `name` и `maxClaimedTasks`.
- [x] **`POST /api/teams/join`**: обработать несуществующий `inviteCode` (`404` вместо падения деструктуризации `const { teamID } = ...`).
- [ ] **`GET /api/teams`** (опционально): вернуть сразу `role`, `memberCount`, `myClaimedCount`, `openTasksCount` и сводку `activeRaid`.

### Задачи (`server/src/api/tasks.js`, `server/src/database.js`)
- [x] **`GET /api/teams/:teamID/tasks`**: `task.id` добавлен в `SELECT` (для симметрии можно добавить и в `getTask`).
- [x] **`PUT /api/teams/:teamID/tasks/:taskID/edit`**: решить, можно ли редактировать `claimed`-задачи (в Figma кнопка `Edit` есть и у `Mine`, сейчас SQL ограничивает `WHERE status = 'open'`).
- [x] **`DELETE /api/teams/:teamID/tasks/:taskID/delete`**: добавить проверку `team_id = @teamID` и явный `409` при попытке удалить `done`-задачу (`ON DELETE RESTRICT` в `contribution`).
- [x] **`GET /api/teams/:teamID/tasks`** (опционально): присоединить `contribution.damage` для `done`-задач, чтобы в карточке отображалось `Anna ~ −1 HP`.

### Рейды (`server/src/api/raids.js`, `server/src/database.js`, `server/src/game/`)
- [x] **Реальный урон в `completeTask`**: заменить заглушку `damage = 1337` на модуль `damage.js`, проверять победу (`currentHP <= 0` → `status = 'won'`, `finished_at`), возвращать `{ damage, isTired, raidStatus }`.
- [x] **Ленивый дедлайн**: при запросе к рейду переводить просроченный активный рейд в `status = 'lost'`.
- [x] **Расширить `GET /api/teams/:teamID/raids`**: добавить `currentHP`, список вкладов участников (`damage`, `isTired`, `tasksCount`) или `timeline`.
- [x] **`GET /api/teams/:teamID/raids/history`**: список завершённых рейдов команды (`id`, `bossKey`, `maxHP`, `currentHP`, `status`, `startedAt`, `finishedAt`).
- [x] **`GET /api/teams/:teamID/raids/:raidID`**: детали рейда с `contributions` (`[{ id, name, role, tasksCount, damage }]`) и `timeline` (`[{ id, taskTitle, difficulty, userID, userName, damage, isTired, createdAt }]`).
