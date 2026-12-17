# dailyindiegame-steam-ownership-check

Adds owned / not-owned badges to Steam store links on DailyIndieGame, using Steam's `dynamicstore/userdata` with the browser's Steam login. Single-file Tampermonkey userscript (`dailyindiegame-steam-ownership-check.user.js`), no build step, no dependencies.

## Cold start
- Read `HANDOFF.md`, `TASKS.md` and `DECISIONS.md` before exploring or editing.

## Commands
- Syntax check: `node --check dailyindiegame-steam-ownership-check.user.js`
- There is no test suite.

## Rules
- Bump `@version` on every script change. Pushing to `main` publishes it: `@updateURL`/`@downloadURL` point there.
- Keep `@name` unchanged: Tampermonkey treats a new name as a new script.
- `@icon` points to `icon.png` in this repo (raw GitHub URL). Keep it there: dailyindiegame.com blocks non-browser requests, so its own images can't be used as the icon.
- License: GPL-3.0-or-later.
