# Design System & UI Guidelines

Source of truth for the Cleaning App UI design, visual conventions, and Figma structure. Intended for both human contributors and LLMs working on Figma mockups or implementing the Vue 3 frontend (`client/`).

- **Figma file:** [Cleaning-app](https://www.figma.com/design/aL1v5tTzB6M8WiXtH2zScN/Cleaning-app) (`fileKey`: `aL1v5tTzB6M8WiXtH2zScN`)
- **Canvas:** `Page 1` (`0:1`), master components live in frame `Components` (`5:2`)
- **UI language in current mockups:** English (keep labels consistent across screens unless the entire UI is localized)

---

## 1. Core Design Principles

1. **Mobile-first geometry:** Base frame `390×844`, centered content column **`358 px`** (`x = 16`, standard `16 px` mobile side margins aligned with `Nav-bar`), `Nav-bar` full-bleed **`390×52`**. In `client/` CSS, keep cards fluid (`width: 100%; max-width: 480px; padding-inline: 16px`) rather than hardcoding `358 px`.
2. **Sharp, architectural style:** `border-radius: 0` everywhere (cards, inputs, buttons, badges, bars). Visual rhythm comes from monospace alignment, spacing, and crisp `1 px` borders (`strokeAlign: INSIDE`).
3. **Strict official Nord palette:** Only use colors from the official Nord palette (Polar Night, Snow Storm, Frost, Aurora). Do not introduce ad-hoc hex colors or off-palette tints.
4. **No math or formula jargon in UI:** Never expose internal balance formulas (`F = 73 PWR`, `45 / 73 PWR`, `×0.25`, `×1.0`) to players.
   - Show concrete outcomes (`140 / 220 HP`, `Complete (−5 HP)`, `55 DMG`).
   - Indicate diminishing returns simply with a `[TIRED]` badge next to the member's name and a plain-language warning banner (`Your hits are weaker now — let teammates pitch in`).
   - Explain the damage-sharing mechanic on demand via the `?` button on the boss card (`Info popover`).
5. **Visual consistency across entities:** One entity = one visual representation everywhere. Role (`ADMIN` / `MEMBER`) is always a `Role badge` (in `Nav-bar`, `Team card`, and `Member row`); outcomes (`WON` / `LOST`) and states (`TIRED`, `HARD`, `EASY`, etc.) all use the same `24 px` badge system.
6. **Zero layout jump between tabs:** Paired screens (`Log in` ↔ `Register`, `Team — Tasks` ↔ `Team — Party`, `Create task` ↔ `Edit task`, `Create team` ↔ `Edit team`) keep identical vertical coordinates for shared headers, hero cards, tabs, form fields, and primary CTAs.
7. **MVP scope discipline:** Do not design dead UI that does not exist in `ROADMAP.md` (e.g. no "Forgot password" — no email in MVP; no OAuth buttons; no `Nav-bar` on unauthenticated auth screens; no delete button on `done` tasks because `contribution.task_id` is `ON DELETE RESTRICT`).
8. **Placeholder convention:** Unfinished artwork (app logo, boss illustrations) uses plain dark squares (`Main` or `Background` fill + `1 px Focused` border): `80×80` for app logo, `40×40` for boss thumbnail on `Home`, `56×56` for boss hero on `Team`.
9. **Inline metadata separator:** Use tilde `~` (e.g. `3 members ~ 2/3 claimed`, `Family ~ max 3 tasks`, `Anna ~ −1 HP`) consistently across cards instead of mixing `·` and `~`.

---

## 2. Color Tokens (Local Figma Variables — `Collection 1`)

All fills, strokes, and text colors must bind to these variables (no hardcoded hex in Figma; map to CSS custom properties in `client/`).

| Token | Figma ID | Hex | Nord Ref | Usage |
|---|---|---|---|---|
| `Background` | `VariableID:2:12` | `#2e3440` | Nord0 | Page canvas, secondary button bg, badge bg, bar tracks, boss placeholder |
| `Main` | `VariableID:2:8` | `#434c5e` | Nord2 | Cards, inputs, `Nav-bar`, tab tracks, inactive filters |
| `Focused` | `VariableID:2:9` | `#4c566a` | Nord3 | Active tab bg, `1 px` card/input/button borders, dividers, `Compact button` fill |
| `Text` | `VariableID:2:10` | `#e5e9f0` | Nord5 | Primary text (`100%`), prominent game values / popover body (`85–90%`), secondary card descriptions & metadata (`75%`), form helpers / warnings / nav context / dates & counts (`70–72%`), input placeholders & disabled controls (`45%`) |
| `Accent` | `VariableID:2:3` | `#88c0d0` | Nord8 | Primary CTAs (`Log in`, `Register`, `+ Create team`, `+ Task`, `Start raid`), active tab indicator (`2 px`), deadlines, invite code, `ADMIN` tinted badge border & text |
| `Accent text` | `VariableID:2:13` | `#2e3440` | Nord0 (alias) | Dark text on filled `Accent` and `Success` buttons |
| `Danger` | `VariableID:28:46` | `#bf616a` | Nord11 | Boss HP bar fill, `HARD` badge, `LOST` badge, future errors & destructive actions |
| `Success` | `VariableID:29:109` | `#a3be8c` | Nord14 | `Complete (−N HP)` button, `EASY` badge, `WON` badge, done checkmarks |
| `Warning` | `VariableID:29:110` | `#ebcb8b` | Nord13 | `MEDIUM` badge, `TIRED` badge, fatigue warning banner |

> **Rejected / removed tokens:** `Purple` (`#b48ead`, Nord15) was tried for per-member chart segments and removed when member progress bars were dropped to reduce visual clutter.

---

## 3. Typography

- **Font family:** `Ubuntu Sans Mono` (built into Figma; available for web via Google Fonts and `@fontsource/ubuntu-sans-mono`, includes Cyrillic).
- **Weights:** `Regular` (400) and `Medium` (500) only.
- **Letter spacing:** **`0%` everywhere**. Monospace characters already have fixed advance width; positive tracking stretches words and wastes horizontal space on `390 px` screens.
- **Strict 5-step scale (`12 / 14 / 16 / 18 / 26 px`):** Every text layer in Figma binds to one of **9 local Text Styles** (no ad-hoc `13 px` or `15 px` sizes; map 1-to-1 to `--text-xs`…`--text-xl` in `client/`):

| Step | Size | Local Figma Text Styles | Usage |
|---|---|---|---|
| `XS` | `12 px` | `Text / XS Regular` (`S:76d3a7d151259244941ec6c5089c3cca39001a87,`) · `Text / XS Medium` (`S:e3d11b5f0fbf62f8612e44abb711667878f04c27,`) | All `24 px` badges (`ADMIN`, `TRIVIAL`…`HARD`, `TIRED`, `WON`, `LOST`), category tags, task filter pills, `+ Task`, `Compact button` (`Copy` / `Edit`), `Difficulty selector` & `Deadline selector` options, `?` icon |
| `SM` | `14 px` | `Text / SM Regular` (`S:146397b4a4aac1d05d11a8b8af5194754df0640b,`) · `Text / SM Medium` (`S:87cb9d69100e5b7ad1b126b2ff1651aef28135f1,`) | All card descriptions & metadata (`3 members ~ 2/3 claimed`, `2/3 tasks`, `Family ~ max 3 tasks`, boss description), form `Label` / `Hint` / helpers / warnings, section counts & dates, deadlines (`2d 4h left`, Medium), `140 / 220 HP`, invite code `A3F9C10B`, card action buttons (`Claim`, `Unclaim`, `Complete (−N HP)`, `Start raid`), `Info popover` |
| `MD` | `16 px` | `Text / MD Regular` (`S:0c718ae7a046f39ebc57ec2aa36dca9b7f34fafd,`) · `Text / MD Medium` (`S:c9817dfe4ffc38484a5737b6f60a64d0ac4140ab,`) | All section headings (`My teams`, `Members`, `Raid history`), row/card titles (`Task`, `Member`, `Team settings`, `Invite code`, `Raid history` boss, mini boss on `Home`), `Member damage` (`55 DMG`, Medium), `Section tabs`, `Nav-bar` `(Family)` context, `Action button`, `Danger button` |
| `LG` | `18 px` | `Text / LG Regular` (`S:f5bec528fa033220da18b22c7242289c1c7a823b,`) · `Text / LG Medium` (`S:ee3f6ec2f50b34f4ff0ae430a785940f77f1e835,`) | `Nav-bar` titles, `Auth tabs`, full-width `Accent button`, primary card/modal titles (`Team card`, `Boss raid card`, `Join team modal`), `Stepper field` value |
| `XL` | `26 px` | `Text / XL Medium` (`S:db3a4739da8f006cbf3722d04a5e906711e0cb5a,`) | App display title (`Cleaning App`) |

---

## 4. Component Standards & Decisions

### Badges & Tags (Strict Uniformity)
- **Height:** Every badge and tag is **`24 px` fixed height** (`counterAxisSizingMode: FIXED`, `strokeAlign: INSIDE`, `padding: 0 8px`, `0 6px` on `Raid result badge`).
- **Font:** **`12 px` `Ubuntu Sans Mono`** (`Text / XS Medium` for badges, `Text / XS Regular` for category tags).
- **Tinted badge pattern:** `Background` fill + `1 px` `INSIDE` colored stroke (`Accent` / `Danger` / `Success` / `Warning`) + colored text. Avoid translucent colored fills behind colored text (poor contrast & Figma variable-opacity gotcha).
- **Uniform widths within stacked families:**
  - **`Role badge`** (`ADMIN` / `MEMBER`): fixed **`62×24`** so roles align vertically on `Home` cards and `Party` rows (`ADMIN` uses the tinted `Background` + `1 px Accent` pattern; `MEMBER` uses neutral `Background` + `Text`).
  - **`Raid result badge`** (`WON` / `LOST`): fixed **`50×24`** so outcomes align in a column in `Raid history`.
  - **`Difficulty badge`** (`TRIVIAL` / `EASY` / `MEDIUM` / `HARD`): plain difficulty label (no base-power number), `24 px` tall, `minWidth: 50` (`EASY`/`HARD` = `50×24`, `MEDIUM` = `58×24`, `TRIVIAL` = `64×24`).
  - **`Tired badge`:** `24 px` tall (`Warning` tinted style), placed **right next to the member's name and role badge** (not next to `2/3 tasks`) so it clearly describes the player's fatigue state.

### Buttons, Form Controls & Modals
- **Hierarchy:**
  - **Primary CTA:** Solid `Accent` (or `Success` for `Complete`) fill + `Accent text`, **no border** (`Accent button` `358×52`, `Action button Style=Primary` `46 px`).
  - **Secondary action:** Dark fill (`Main` on page background, `Background` inside `Main` cards) + `1 px Focused` `INSIDE` border + `Text` (`Action button Style=Secondary` `46 px`).
  - **Destructive action (`Danger button`):** `358×46`, `Background` fill + `1 px Danger` `INSIDE` border + `16×16` trash SVG + `Danger` `16 px Medium` label. Placed below a `1 px Focused` divider in a `Danger zone` on Edit screens to prevent accidental taps.
  - **Inline compact action (`Compact button`):** `76×32` (`Action=Copy`, `Action=Edit`), `Focused` fill, no border, `14×14` square-cap SVG + `12 px Medium` `Text`. Both variants share identical `76×32` dimensions and are used consistently in `Task card (Open / Mine)`, `Team settings card`, and `Invite code card`. In `client/` CSS, expand the invisible tap hit-target of compact controls (`Compact button`, `?` `28×28` info button) to `≥ 44×44 px` via `::after` pseudo-element.
- **Task card actions (`State=Mine`):**
  - `Unclaim` (`HUG×40`, secondary) on left, `Complete (−N HP)` (`HUG×40` with `minWidth: 170`, `Success` fill) on right, `SPACE_BETWEEN` leaving `~68 px` horizontal breathing room to prevent accidental taps on mobile. Both buttons match at `40 px` fixed height (`Claim` on `Open` is `38 px`, `Start raid` on `Idle` is `36 px`).
- **Form controls:**
  - **`Input field` (`358×67`):** `STRETCH/MAX` `Body` (`44 px`), `MIN/MIN` `Label`, `MIN/MAX` `Hint` — safely resizes horizontally (e.g. `316 px` inside modals). Placeholder uses `node.opacity: 0.45`; filled value uses `1.0`. Exposes boolean property **`Show action`** (`default: false`) to display an optional trailing `32×32` `Focused` icon button (`MAX/MAX`, `6 px` inset inside `Body`, `16×16` square-cap calendar SVG) for invoking the native date/time picker (`input.showPicker()` on `<input type="datetime-local">`; expand tap target to `≥ 44×44 px` in `client/` CSS).
  - **`Difficulty selector` (`358×67`):** 4 equal `44 px` cells (`TRIVIAL`, `EASY`, `MEDIUM`, `HARD`) with semantic selected highlight matching `Difficulty badge` (no power numbers); inactive options use `node.opacity: 0.65`.
  - **`Deadline selector` (`358×67`):** 4 equal `44 px` duration presets (`24H`, `3 DAYS`, `5 DAYS`, `1 WEEK`) sharing `Difficulty selector` geometry, using `Background` fill + `1 px Accent` border + `Accent` label for the selected preset and `node.opacity: 0.65` for inactive options.
  - **`Stepper field` (`358×89`):** `44×44` `−` and `+` buttons flanking a `FILL×44` `Background` value box (`18 px Medium`) plus a `14 px` muted helper line (`node.opacity: 0.70`). `State=Min` dims `−` to `opacity: 0.4`.
- **Empty states (`Empty state`):** Single unified component (`358 px` wide, `padding: 20 px`, `6 px` gap, vertical auto-height / `HUG` so longer text expands cleanly with `≥ 20 px` outer padding), `Background` fill + `1 px` dashed (`[4, 4]`) `Focused` `INSIDE` border, centered monospace copy (`16 px Medium` title @ `90%`, `14 px Regular` description @ `70%`). Used consistently across `Home`, `Team — Tasks`, and `Raid history`.
- **Modal overlay pattern (unified positioning):** All dialog modals (`Join team modal`, `Confirm delete modal`, `Raid result modal`) share identical geometry (`358 px` wide, `AUTO` height, `20 px` padding, `Background` fill + `1 px` semantic `INSIDE` border) over a `Background` scrim (`node.opacity: 0.78`) and open at a **unified fixed top offset `y = 190`** (`x = 16`, upper third of the viewport, ~`22vh` in CSS). This keeps every modal opening in the exact same place and prevents input modals from jumping when the mobile soft keyboard opens.
  - **`Join team modal`:** `1 px Accent` `INSIDE` border (matching `Info popover`).
  - **`Confirm delete modal`:** `1 px Danger` `INSIDE` border, warning copy (`14 px Regular @ 75%`), `Cancel` (`Action button Style=Secondary`) + solid `Danger` confirm button (`Text` `#e5e9f0` `16 px Medium`, `46 px`). Reused for both **Delete team** and **Delete task** (open/claimed tasks only) so destructive warnings appear at confirmation time rather than cluttering Edit forms.
  - **`Raid result modal`:** `Result=Won` (`1 px Success` `INSIDE` border, `Raid won!` title, boss card with white max HP `220 HP`, `Defeated before the deadline`, `10 tasks ~ 3 members`) and `Result=Lost` (`1 px Danger` `INSIDE` border, `Raid lost` title, boss card with white remaining HP `75 / 220 HP`, `Escaped after the deadline`, `7 tasks ~ 3 members`, plus remaining `HP bar`). Both use `Close` (`Action button Style=Secondary`) + `View details` (`Action button Style=Primary`, navigating to `Raid detail screen`) and intentionally omit the member list to stay compact and avoid duplicating `Raid detail screen`.

### Layout Patterns Decided
- **Auth screens (`Log in` / `Register`):** No `Nav-bar`. Top `Auth header` (logo placeholder + title + subtitle) + `Auth tabs` (`Log in` / `Register`) + form fields (`Register` includes `Name`, `Login`, `Password`, `Confirm password` — confirmation is kept because MVP has no email password reset). Bottom space is intentionally left clear for the mobile soft keyboard.
- **Home screen:** Unified `Team card` list (each team has at most 1 active raid, so active raid status is embedded directly inside the team card rather than duplicated in a separate "Active raids" list). Top `Nav-bar` shows `Home` on the left and `Username` + logout icon on the right. `+ Create team` and `Join by code` sit side-by-side at top of content (`Join by code` opens `Join team modal` overlay).
- **Team screen:** Compact `Boss raid card` pinned at top (boss placeholder, name, auto-wrapping description, deadline, `HP`, `?` info button, `HP bar`; optional auto-wrapping plain-language fatigue warning in `State=Fatigued`). Below it, `Section tabs` (`Tasks | Party`):
  - **`Tasks` (default):** Filter pills `Mine 2/3` · `Open 4` · `Done 3` (`32 px` tall) + admin `+ Task` button (`32 px` tall); default view focuses on `Mine` to avoid clutter. Editable cards (`Open`, `Mine`) expose `Compact button (Action=Edit)` in the header.
  - **`Party`:** `Members` list (`64 px` rows: name + `Role badge` + optional `TIRED` badge, `X/3 tasks`, `N DMG` in `16 px Medium` — **no** segmented contribution bar or per-member progress bars), admin `Team settings` card (`64 px`: `Max 3 tasks` + `Compact button (Edit)`), `Invite code` card (`64 px`: `Invite code` heading + `Accent` code `A3F9C10B` + `Compact button (Copy)`), and `Raid history` (`46 px` rows) with `WON` / `LOST` badges.
- **Create / Edit / Start forms (`Create/Edit task`, `Create/Edit team`, `Start raid`):** Full-screen `390×844` pages using `Nav-bar (Type=Detail)` with boolean properties `Show context` (muted `(Family)` `16 px Regular @ 70%` so admins know which team they are editing) and `Show role` (`false` on `Create team` before a team exists). Form content sits at `x = 16, y = 72` with `16 px` field gaps and `32 px` before the primary CTA, leaving bottom space clear for the mobile soft keyboard / system picker. Edit screens place a `Danger zone` (`1 px Focused` divider + `Danger button`) below `Save changes`. `Start raid` stays a full screen (not a modal) for continuity with task and team creation: `Deadline selector` presets + single full-width `Deadline` `Input field` (`Show action: true`, native `datetime-local` picker) + `Raid preview card` (`State=Ready` shows boss placeholder, name, description, locked HP, `6 open tasks ~ 3 members`; `State=Blocked` shows a `Warning` card when open tasks < members).
- **Empty states:** Populated screens preserve exact header/tab/action coordinates when empty: `Home screen — Empty` keeps `+ Create team` / `Join by code` and replaces cards with `Empty state`; `Team screen — Tasks (Empty)` shows `Boss raid card (State=Idle)` with disabled `Start raid` (`opacity: 0.45`), zeroed filter pills (`Mine 0/3`, `Open 0`, `Done 0`), and `Empty state`; `Team screen — Party (Empty history)` replaces history rows with the same `Empty state`.
- **Raid detail screen (`Raid details`):** Opened from a `Raid history` row on `Team screen — Party`. Uses `Nav-bar (Type=Detail, Show context: (Family))` + `Raid summary card` (`Result=Won` / `Result=Lost`: boss placeholder, name, `Raid result badge`, description, start–finish dates, white `Text @ 85%` HP — max HP only `200 HP` when `WON`, `dealt / max HP` when `LOST` — plus total tasks & member count) + `Contributions` (per-member breakdown derived from `contribution` via `Member row`: completed task count + total `DMG`, without repeating the member count) + `Timeline` (reverse-chronological combat log built from `contribution` rows + milestones connected by a continuous `1 px Focused` vertical rail with `6×6` square markers: `Success`/`Danger` for outcome without redundant timestamp on `Boss defeated` since the killing blow closes the raid, `Accent` for `Raid started` with start timestamp, neutral muted white `Text @ 55%` marker + white `−N HP` for normal hits, and `Warning` marker + damage + `~ tired` label for fatigued hits where `damage < raw_power`).

---

## 5. Current Figma Inventory (`Page 1`, `0:1`)

### Screens (`390×844`, grouped in Figma Sections on `Page 1`)

#### `Auth` (`123:912`, `0, 0`)
| Screen | Node ID | Notes |
|---|---|---|
| `Log in screen` | `1:2` | `Auth header`, `Auth tabs (Log in)`, `Login`, `Password`, `Log in` button |
| `Register screen` | `20:27` | `Auth header`, `Auth tabs (Register)`, `Name`, `Login`, `Password`, `Confirm password`, `Register` button |

#### `Home & Teams` (`123:913`, `0, 1084`)
| Screen | Node ID | Notes |
|---|---|---|
| `Home screen` | `28:102` | `Nav-bar (Root)`, `+ Create team` / `Join by code`, 3 unified `Team card` examples (2 active raids, 1 idle) |
| `Create team screen` | `58:305` | `Nav-bar (Detail, Show role: false)`, `Team name`, `Stepper field (3)`, `Create team` CTA |
| `Edit team screen` | `58:337` | `Nav-bar (Detail, Show context: (Family))`, prefilled `Team name`/`Stepper field (3)`, `Save changes` CTA, `Danger zone` (`Delete team`) |
| `Home screen — Empty` | `104:555` | Below `Home screen`: `Nav-bar (Root)`, `+ Create team` / `Join by code`, `My teams` (`0 teams`), `Empty state` |
| `Home screen — Join team modal` | `58:381` | Dimmed `Home screen` (`Background` scrim `78%`) + `Join team modal` at `x = 16, y = 190` |
| `Edit team screen — Delete modal` | `83:462` | Below `Edit team screen`: dimmed screen (`Background` scrim `78%`) + `Confirm delete modal` at `x = 16, y = 190` (reused for `Delete task`) |

#### `Team & Tasks` (`123:914`, `0, 3092`)
| Screen | Node ID | Notes |
|---|---|---|
| `Team screen — Tasks` | `30:124` | `Nav-bar (Detail)`, `Boss raid card (Active)`, `Section tabs (Tasks)`, filters (`Mine 2/3` active) + `+ Task`, 2 `Task card (Mine)` with `Edit` button |
| `Team screen — Party` | `30:216` | `Nav-bar (Detail)`, `Boss raid card (Active)`, `Section tabs (Party)`, 3 `Member row` (`Heorhii` tired, `Anna`, `Max`), `Team settings` (`Edit`), `Invite code` (`Copy`), `Raid history` |
| `Create task screen` | `46:233` | `Nav-bar (Detail, Show context: (Family))`, `Title`, `Difficulty selector (Easy)`, `Category (optional)`, `Create task` CTA |
| `Edit task screen` | `46:265` | `Nav-bar (Detail, Show context: (Family))`, prefilled `Title`/`Difficulty (Medium)`/`Category`, `Save changes` CTA, `Danger zone` (`Delete task`) |
| `Team screen — Tasks (Empty)` | `104:624` | Below `Team screen — Tasks`: `Nav-bar (Detail)`, `Boss raid card (Idle, Start raid disabled)`, `Section tabs (Tasks)`, zeroed filters + `+ Task`, `Empty state` |
| `Team screen — Party (Empty history)` | `104:694` | Below `Team screen — Party`: `Nav-bar (Detail)`, `Boss raid card (Active)`, `Section tabs (Party)`, members, settings, invite code, `Raid history` with `Empty state` |

#### `Raids` (`123:915`, `0, 5100`)
| Screen | Node ID | Notes |
|---|---|---|
| `Start raid screen` | `98:556` | `Nav-bar (Detail, Show context: (Family))`, `Deadline selector (3 days)`, `Deadline` `Input field (Show action: true)` + helper, `Raid preview card (Ready)`, `Start raid` CTA |
| `Raid detail screen` | `113:737` | `Nav-bar (Detail, Show context: (Family))`, `Raid summary card (Won, white 200 HP)`, `Contributions` (`Member row` × 3), `Timeline` (`Boss defeated` → `Contribution row` × 3 → `Raid started` with start time) |
| `Team screen — Raid victory modal` | `119:737` | Dimmed `Team screen — Tasks` (`Background` scrim `78%`) + `Raid result modal (Won)` at `x = 16, y = 190` |
| `Team screen — Raid defeat modal` | `119:786` | Dimmed `Team screen — Tasks` (`Background` scrim `78%`) + `Raid result modal (Lost)` at `x = 16, y = 190` |

### Master Components (`Components`, `5:2`, `888×3348`)
| Component | Node ID | Variants / Size |
|---|---|---|
| `Input field` | `5:7` | `358×67` (`Label` + `44 px Body` + `Hint`; resizable horizontally; boolean prop `Show action` for trailing `32×32` calendar picker button) |
| `Accent button` | `5:22` | `358×52` (full-width form CTA) |
| `Auth header` | `20:17` | `358×150` (`80×80` logo square + `26 px` title + `14 px` subtitle) |
| `Auth tabs` | `16:29` | `Active=Log in`, `Active=Register` (`358×48`) |
| `Nav-bar` | `29:120` | `Type=Root`, `Type=Detail` (`390×52`; `20×20` icons; boolean props `Show context`, `Show role`) |
| `Action button` | `28:58` | `Style=Primary`, `Style=Secondary` (`173×46`) |
| `HP bar` | `28:65` | `Fill=High` (64%), `Fill=Mid` (45%), `Fill=Low` (25%) (`324×10`) |
| `Team card` | `28:101` | `State=Active raid` (`358×172`), `State=Idle` (`358×119`) |
| `Section tabs` | `29:139` | `Active=Tasks`, `Active=Party` (`358×44`) |
| `Difficulty badge` | `29:148` | `Level=Trivial` (`64×24`), `Easy` (`50×24`), `Medium` (`58×24`), `Hard` (`50×24`) |
| `Boss raid card` | `29:212` | `State=Active` (`358×146`), `State=Fatigued` (`358×209`), `State=Idle` (`358×78`) |
| `Task card` | `29:267` | `State=Open` (`358×152`), `State=Mine` (`358×154`), `State=Claimed` (`358×92`), `State=Done` (`358×92`) |
| `Info popover` | `32:267` | `324×117` (auto-height plain-language damage tooltip for `?` button) |
| `Member row` | `32:286` | `State=Normal`, `State=Tired` (`358×64`) |
| `Role badge` | `35:227` | `Role=Admin` (tinted `Accent`), `Role=Member` (`62×24`) |
| `Raid result badge` | `35:232` | `Result=Won`, `Result=Lost` (`50×24`) |
| `Difficulty selector` | `45:277` | `Selected=Trivial`, `Easy`, `Medium`, `Hard` (`358×67`, `44 px` options) |
| `Danger button` | `45:278` | `358×46` (full-width outlined `Danger` button with `16×16` trash icon) |
| `Compact button` | `57:302` | `Action=Copy`, `Action=Edit` (`76×32`, `14×14` icon) |
| `Stepper field` | `57:331` | `State=Default` (`3`), `State=Min` (`1`) (`358×89`, `44×44` buttons) |
| `Join team modal` | `57:332` | `358×259` (invite code modal dialog) |
| `Confirm delete modal` | `83:450` | `358×193` (reusable destructive confirmation dialog for deleting a team or task) |
| `Deadline selector` | `98:538` | `Selected=24h`, `3 days`, `5 days`, `1 week` (`358×67`, `44 px` options) |
| `Raid preview card` | `98:555` | `State=Ready` (`358×168`), `State=Blocked` (`358×110`) |
| `Empty state` | `108:645` | `358×84+` (unified component: `20 px` padding, `6 px` gap, vertical auto-height, dashed `1 px Focused` border on `Background`) |
| `Raid summary card` | `111:675` | `Result=Won` (`358×165`), `Result=Lost` (`358×165`) (boss info, `Raid result badge`, dates, total HP dealt, task & member counts) |
| `Contribution row` | `111:706` | `State=Normal` (`358×77`), `State=Tired` (`358×77`) (continuous left timeline rail + `6×6` square marker + task/damage/difficulty/actor/timestamp card) |
| `Raid result modal` | `121:911` | `Result=Won` (`358×229`), `Result=Lost` (`358×251`, includes remaining `HP bar`) (`Close` + `View details` actions) |

---

## 6. Figma / `use_figma` Notes for LLMs

- **Variable paint fallback & opacity:** Always pass the actual Nord RGB color (not `{ r: 0, g: 0, b: 0 }`) as the base paint in `figma.variables.setBoundVariableForPaint(...)`; zeroed fallbacks can render black when overriding fills on component instances. Also note that `setBoundVariableForPaint` resets `paint.opacity` to `1` — always apply dimming via **`node.opacity`** on the target node instead of `paint.opacity`.
- **Optional layers in components:** Hidden layers (`visible = false`) in a master component do not materialize reliably in instances unless bound to a **`BOOLEAN` component property** (`addComponentProperty(..., "BOOLEAN", false)` + `componentPropertyReferences = { visible: prop }`), as done for `Nav-bar` (`Show context`, `Show role`).
- **Auto Layout `SPACE_BETWEEN` + `FILL`:** Never combine `primaryAxisAlignItems = "SPACE_BETWEEN"` with a `FILL` child when expecting a gap — `FILL` consumes all free space and collapses the gap to `0 px`. Use `HUG` children with `SPACE_BETWEEN`, or `MIN` with explicit `itemSpacing`.
- **Stroke box sizing:** Always set `strokeAlign = "INSIDE"` and fixed heights (`24 px` for badges, `40 px` for card buttons) so bordered and unbordered siblings align pixel-for-pixel. Call `resize()` **before** setting `primaryAxisSizingMode = "AUTO"` or `layoutSizing*`, since `resize()` resets sizing modes to `FIXED`.
- **Icons:** Import crisp square-cap SVGs via `figma.createNodeFromSvg(...)` and bind vector strokes to `Text` / semantic variables; never construct icons from rotated rectangles/lines.

---

## 7. Not Yet Designed in Figma (Implemented Directly in `client/`)

- **Boss & app artwork (Stage 8):** Nord pixel-grid SVGs for all 4 bosses + fallback (`client/src/assets/bosses/`) and app shield emblem (`client/src/assets/logo.svg`).
- **Feedback (Stage 8):** Floating damage popup (`−5 HP` / `−1 HP ~ tired`, `DamagePopup.vue`).
- **Errors & limits:** `BaseInput` inline error state mapped from server Zod responses, disabled `Claim` hint (`Claim limit reached`), optional `Start raid screen — Blocked` screen (master `Raid preview card State=Blocked` already exists).
- **Loading states (Stage 9):** `SkeletonBlock.vue` card skeletons for `Home`, `Team`, `RaidDetail`, and `StartRaid`.
- **Desktop responsive layout (Stage 9):** Scales `--content-max-width` to `640 px` at `≥ 768 px` while keeping auth, forms, and modals at `--form-max-width: 480 px`.
