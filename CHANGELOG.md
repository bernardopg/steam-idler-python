# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog, and this project adheres to Semantic Versioning.

## [Unreleased]

## [2.0.3] - 2026-12-27

### Changed

- Updated Python dependencies to FastAPI 0.168.5, Starlette 1.11.2, python-dotenv 1.2.5, httpx2 2.18.2, Pygments 2.21.1 and coverage 7.18.1, and raised the FastAPI and httpx2 floors in `pyproject.toml` to the locked versions.
- Updated frontend dependencies to Vite 8.4.6 and `@vitejs/plugin-react` 6.4.0.
- The release workflow runs the full CI workflow on the tagged commit and publishes the exact artifacts CI built and tested. Versions, changelog notes and the tag being on `main` are checked before anything is published. Running it by hand from a branch is a rehearsal that publishes nothing.
- GitHub releases are created with `gh release create` instead of `softprops/action-gh-release`.
- CI lints workflows and shell scripts (actionlint, zizmor, shellcheck), and Dependabot waits seven days before proposing a new release (security updates are not delayed).

### Added

- Release assets carry a signed build provenance: `gh attestation verify <file> --repo bernardopg/steam-idler-python`.
- CI builds the wheel on every change, installs it in a clean environment and checks that the CLI and the bundled web UI work.

### Fixed

- The CI matrix tested Python 3.15 in every job; it now tests 3.12, 3.13, 3.14 and 3.15.
- Tests that depended on a global fake clock (one hung on Python 3.12) or on thread timing.
- A docs build for a pull request could replace a pending production deploy of the docs site.

## [2.0.2] - 2026-12-19

### Changed

- Updated Python dependencies to FastAPI 0.168.3, Starlette 1.11.1, uvicorn 0.58.0, urllib3 2.8.1, mypy 2.5.0 and ruff 0.17.8, and raised the dependency floors in `pyproject.toml` to the locked versions.
- Updated frontend dependencies to Vite 8.4.4, TypeScript 7.1.2, `@playwright/test` 1.66.1 and `@types/react` 19.3.4.
- Updated CI and release toolchains to Node.js 26.15.1 and uv 0.14.0, and `actions/upload-pages-artifact` to v5.0.1.

## [2.0.1] - 2026-12-13

### Changed

- Updated Python dependencies to FastAPI 0.168.0, uvicorn 0.56.0, uvloop 0.24.0, httpx2 2.18.1, idna 3.22 and ruff 0.17.7, and raised the dependency floors in `pyproject.toml` to the locked versions.
- Updated frontend dependencies to Vite 8.4.2, `@vitejs/plugin-react` 6.3.1, `@playwright/test` 1.66.0 and `@types/react` 19.3.3.
- Updated CI and release toolchains to Node.js 26.15.0 and uv 0.13.15, `softprops/action-gh-release` to v3.0.6, and the frontend browser-test job to the Ubuntu 26.04 runner (supported by Playwright 1.66).
- The local development Python (`.python-version`) is now 3.15.

## [2.0.0] - 2026-12-07

### Removed

- **Breaking:** the legacy `python` idling backend (`SteamClientWrapper`, `steam_idle_bot/steam/client.py`) and its dependencies: `steam[client]`, `protobuf`, `gevent`, `gevent-eventemitter`, `greenlet`, `zope.event`, `zope.interface`, `vdf`, `six`, `cachetools` and `cffi`/`pycparser`.
  - `IDLING_BACKEND=python` in `.env` or saved web settings keeps working: it is read as `native` and logs a warning. Saving settings from the web UI rewrites it as `native`.
  - `steam_idle_bot.SteamClientWrapper` still imports, as a deprecated alias of `NativeSteamClient`.


### Changed


- `native` is now the default idling backend. It still falls back to `steam_utility` when it cannot log in or idle.
- The cookie-to-`requests.Session` helper moved to `steam_idle_bot/steam/web_session.py` (`build_web_session_from_cookies`).

- Updated Python and frontend dependencies, including FastAPI 0.165.2, httpx2 2.18.0 and Vite 8.4.1.
- Updated CI and release toolchains to Node.js 26.14.0, npm 12.2.3 and uv 0.13.13, plus newer setup-uv, setup-node and action-gh-release pins.
- Added a Chromium Playwright suite to CI covering Dashboard, Settings, Steam Guard, Logs, Reports and mobile navigation.

### Fixed

- Honor an explicit dotenv path or disabled dotenv loading while retaining flexible CSV parsing and legacy backend migration.
- First-run Settings use backend defaults, recover from a failed load and mask secrets immediately after saving.
- Steam Guard keeps a new prompt when it arrives before the previous HTTP response, and keeps keyboard focus inside the dialog. A prompt cleared in another tab can be dismissed when the API returns 409.
- The closed mobile menu leaves the tab order and restores focus when dismissed.
- Dashboard durations round across hour boundaries. Maintenance accepts decimal App IDs, removes duplicates and checks the API's batch limit.

### Security

- The protobuf advisories GHSA-8qvm-5x2c-j2w7 and GHSA-7gcm-g887-7qv7 no longer apply: protobuf is no longer installed. CI runs `pip-audit` with no ignored advisories, and Dependabot no longer holds protobuf back.
- Native codec hardening: truncated packed fields raise `ProtobufDecodeError` instead of `struct.error`, and nested `Multi` packets are dropped instead of recursing without bound. Fuzz-style tests cover random and mutated buffers against every message schema.

### Included pull requests

- [#76](https://github.com/bernardopg/steam-idler-python/pull/76) refreshed dependencies and fixed web UI regressions ([`6a7edfd`](https://github.com/bernardopg/steam-idler-python/commit/6a7edfd)).
- [#77](https://github.com/bernardopg/steam-idler-python/pull/77) completed the native backend migration ([`940b9bd`](https://github.com/bernardopg/steam-idler-python/commit/940b9bd)).

[All commits and file changes since v1.1.2](https://github.com/bernardopg/steam-idler-python/compare/v1.1.2...v2.0.0)

## [1.1.2] - 2026-11-29

### Changed

- Updated Python dependencies, including FastAPI 0.165.0, Pydantic 2.14.4, Uvicorn 0.55.0 and Ruff 0.17.6, along with their locked dependencies.
- Updated frontend dependencies, including Vite 8.4.0 and React type definitions 19.3.3.
- Updated the `astral-sh/setup-uv` GitHub Action to 10.4.0.
- Retained protobuf 3 for compatibility with the legacy Steam client.

## [1.1.1] - 2026-11-16

### Changed

- Python 3.15 is now supported and tested in CI (matrix 3.12–3.15).
- CI and release workflows run on Node.js 26 LTS (was 24).
- Python dependencies refreshed in `uv.lock`: `pydantic` 2.14.3 (`pydantic-core` 2.50.4), `pydantic-settings` 2.16.3, `fastapi` 0.163.1, `anyio` 4.16.0, `cachetools` 8.0.0, `click` 8.5.1, `pycryptodomex` 3.24.2; dev tools `ruff` 0.17.5, `coverage` 7.17.3, `httpx2` 2.16.2.
- Frontend: `vite` 8.3.8 plus refreshed transitive dependencies.
- `softprops/action-gh-release` 3.0.4.

## [1.1.0] - 2026-11-10

### Added

- New `IDLING_BACKEND=native`: a built-in Steam client (`steam_idle_bot/steam/native/`) that replaces the unmaintained `steam` library without gevent or protobuf.
  - **Transport:** a TLS WebSocket to Steam CMs, picked from `ISteamDirectory`. The pure-Python protobuf codec follows the official `.proto` dumps, and gzip `Multi` packets are unpacked with a bounded inflate.
  - **Login:** Steam's current `IAuthenticationService` flow (RSA-encrypted password, mobile/e-mail code or in-app approval). It produces a refresh token saved in `NATIVE_SESSION_PATH` (`0600`). Later runs and reconnects log on with it: Steam Guard is asked once per machine, and the token renews itself before it expires.
  - **Idling:** uses `ClientGamesPlayedWithDataBlob`, with heartbeats and reconnects. When another session is playing a game on the account, the bot waits instead of kicking it, and resumes when that game closes.
  - **Web session:** the `steamLoginSecure` cookie is minted from the login (`GenerateAccessTokenForApp`), so card-drop scraping no longer depends on browser cookies. It is re-minted every 6 hours during long runs.
  - **Fallback:** falls back to `steam_utility` like the `python` backend does.
  - **Tests:** a scripted fake CM speaks the real wire protocol, covering login, codes, token reuse/rejection/renewal, idling, session blocking, logoff and reconnect. Opt-in live tests (`STEAM_IDLE_LIVE_TESTS=1 uv run pytest tests/live`) check the protocol against Steam's servers with an anonymous logon.
- `NATIVE_SESSION_PATH` setting, editable in the web UI. `websockets` is now a declared dependency (it was already installed through `uvicorn[standard]`).

### Security

- Web UI: a new `LocalOriginGuard` middleware rejects requests whose `Host` is not a loopback name (DNS rebinding could previously read `GET /api/settings`, including the Steam API key and session cookies, from any website), and refuses cross-origin mutating requests and WebSocket handshakes (CSRF on `/api/bot/stop`, cross-site WebSocket hijacking of live logs).
- `GET /api/settings` now masks `STEAM_API_KEY` and `STEAM_WEB_COOKIES` like the password. Sending the mask back keeps the saved value; sending a blank value clears it.
- `.env` is written atomically with mode `0600`. Values containing ` #`, line breaks, or leading/trailing spaces or quotes are now quoted, so python-dotenv reads them back unchanged. Before, a password such as `abc #1` was silently cut to `abc`.
- `certifi` 2026.7.22 → 2026.10.23 (PYSEC-2026-4320).
- `pydantic` 2.14.1 → 2.14.2 (`pydantic-core` 2.50.2): fixes GHSA-qpmf-fgh3-ff25 and GHSA-3r8g-cqwr-jr29.
- The native backend's machine-id SHA-1 is marked `usedforsecurity=False`. It derives an opaque device identifier fixed by the Steam protocol, not a credential hash (CodeQL `py/weak-sensitive-data-hashing`, dismissed as a false positive).

### Fixed

- A failed Steam login or initialization raises `SteamConnectionError` instead of calling `sys.exit(1)`. On the web UI worker thread, `SystemExit` had ended the run silently and showed "Parado" with no error.
- steam-utility idle processes no longer hang once their stdout/stderr buffer fills: both pipes are drained to DEBUG logs. `dotnet run` JSON commands time out after 180 s, and a missing .NET SDK is reported as `SteamUtilityError`.
- The web UI restores the correct Steam Guard prompt (e-mail vs. mobile, wrong-code notice) after a reconnect.
- The wheel published to PyPI now ships the built web UI, so `steam-idle-bot --web` works without a source checkout or Node.js.

### Changed

- Stopping a second time forces the stop and skips the post-run card re-verification wait, from both the web UI ("Forçar parada") and the API.
- New `--no-browser` flag for `--web`. The server prints the URL it listens on.
- Removed the `ENABLE_ENCRYPTION` setting. It never encrypted anything, yet the UI offered it as "Criptografar credenciais". Old `.env` files that still set it are ignored.
- Web UI:
  - per-field validation errors;
  - secret fields with "Alterar" / "Manter o valor salvo";
  - fields disabled when their toggle is off;
  - unsaved-changes guard;
  - a sticky save bar;
  - a maintenance panel to stop leftover steam-utility idles (`/api/stop-app-ids`);
  - SVG icons and a logo in place of mixed emoji;
  - visible keyboard focus, `prefers-reduced-motion`, and dialog, label and table semantics;
  - a WebSocket reconnect backoff;
  - an error-colored unread-logs dot.
- `run-web.sh` installs with `npm ci` (lockfile-exact) and rebuilds when the lockfile or Vite config changes.
- CI:
  - new frontend build job;
  - new dependency-audit job (`pip-audit` + `npm audit`);
  - `uv sync --locked`;
  - uv's built-in cache;
  - Xvfb dropped (no test needs a display since the Tk GUI was removed).
- Dependabot now covers `uv.lock` and `frontend/` (npm), with grouped minor/patch updates.
- Dependency refresh:
  - Python: `fastapi` 0.143.1 → 0.162.0, `starlette` 1.8.0 → 1.10.0, `pydantic-settings` 2.16.0 → 2.16.2, `websockets` 17.3 → 17.4, `httpx2` 2.13.1 → 2.16.0, `ruff` 0.17.0 → 0.17.3, `mypy` 2.4.0 → 2.4.1, `pytest` 9.1.1 → 9.2.0, `types-requests` → 2.33.0.20261030, plus transitive bumps;
  - frontend: `vite` 8.3.4 → 8.3.5, `tailwindcss`/`@tailwindcss/vite` 4.3.3 → 4.3.5, `@vitejs/plugin-react` 6.1.2 → 6.3.0;
  - Actions: `astral-sh/setup-uv` v10.3.0 → v10.3.3, `actions/setup-python` v7.0.0 → v7.1.0, `pypa/gh-action-pypi-publish` v1.14.2 → v1.14.3.

## [1.0.3] - 2026-10-14

### Changed

- Dependency refresh across the whole stack.
  - Python (`uv.lock` + floors in `pyproject.toml`): `pydantic` 2.13.5 → 2.14.1, `pydantic-settings` 2.15 → 2.16, `fastapi` 0.141.1 → 0.143.1, `mypy` 2.3.1 → 2.4.0, `ruff` 0.16.8 → 0.17.0, plus transitive bumps (`ast-serialize`, `cachetools`, `charset-normalizer`, `httptools`, `iniconfig`, `pycparser`, `pycryptodomex`, `python-dotenv`, `starlette`, `truststore`, `types-requests`, `uvloop`, `websockets`; `opentelemetry-api` added as a new transitive dep of Starlette 1.8). `steam[client]` and `protobuf` stay pinned as documented.
  - Frontend (`package-lock.json`): `react`/`react-dom` 19.3.0 → 19.3.1, `vite` 8.3.1 → 8.3.4, `@vitejs/plugin-react` 6.1.1 → 6.1.2. `npm audit` reports 0 vulnerabilities.
  - GitHub Actions (all re-pinned by commit SHA): `astral-sh/setup-uv` v10.2.0 → v10.3.0, `actions/upload-artifact` v7.0.1 → v7.0.2, `actions/setup-node` v7.0.0 → v7.1.0, `actions/download-artifact` v8.0.1 → v8.0.2.

## [1.0.2] - 2026-09-17

### Changed

- Dependency refresh across the whole stack.
  - Python (`uv.lock` + floors in `pyproject.toml`): `pydantic` 2.13.4 → 2.13.5, `pydantic-settings` 2.14 → 2.15, `urllib3` 2.7 → 2.8, `fastapi` 0.139 → 0.141.1, `uvicorn[standard]` 0.49 → 0.53, `mypy` 2.1 → 2.3.1, `pytest-timeout` 2.3 → 2.4, `ruff` 0.15.18 → 0.16.8, plus transitive bumps (`anyio`, `click`, `coverage`, `gevent`, `greenlet`, `types-requests`, `websockets`). `steam[client]` and `protobuf` stay pinned as documented.
  - Frontend: `react`/`react-dom` and their types 19.2 → 19.3, `vite` 8.2 → 8.3, `@vitejs/plugin-react` 6.1.0 → 6.1.1, and `typescript` 6.0.3 → 7.0.2.
  - GitHub Actions: `astral-sh/setup-uv` v10.0.1 → v10.1.0, `actions/deploy-pages` v5.0.0 → v5.0.1, `softprops/action-gh-release` v3.0.2 → v3.0.3 (all re-pinned by commit SHA). The release workflow now builds the frontend on Node 24 instead of Node 22.
- Test dependency `httpx` replaced with `httpx2`, following the Starlette deprecation warning emitted by `starlette.testclient` (`Using \`httpx\` with \`starlette.testclient\` is deprecated; install \`httpx2\` instead`). The full suite still passes unchanged.
- TypeScript moved to the 7.x line, which 1.0.1 deliberately deferred while 7.0 was pre-release. 7.0.2 is stable, and both `tsc -b --force` and the production Vite build are clean, so the project now tracks it.

## [1.0.1] - 2026-08-26

### Added

- **Test suite expanded** (406 → 546 tests; total coverage 87.9% → 99.0%, with the CI
  regression floor kept at 85%). Highlights are real end-to-end tests, not mocks of
  business logic: `BotController` runs a genuine `SteamIdleBot` dry-run on a real worker
  thread (startup, log forwarding, report emission, teardown, error path), the REST API
  starts a real dry run and observes it finish, `/api/stop-app-ids` scans the real `/proc`,
  and the WebSocket loop streams live events plus periodic snapshots over a real socket.
  `SteamClientWrapper`, `SteamTradingCardInventory`, `GameManager`, and the steam-utility
  bridge have comprehensive lifecycle, cache, fallback, parsing, and error-path coverage.

### Fixed

- **Security**: `GameManager._get_owned_games_via_api()` called the Steam Web API
  (`GetOwnedGames`) over plain HTTP, sending `STEAM_API_KEY` unencrypted in the query
  string. Switched to HTTPS, matching every other Steam API/community call in the
  codebase.
- Web UI: `webapi/server.py` docstring and the "frontend not built" API hint referenced
  `pnpm`; the project uses `npm` everywhere else (`run-web.sh`, `frontend/package-lock.json`,
  docs). Corrected both to `npm`.

### Changed

- Dependency refresh across the stack: `uv.lock` (fastapi, starlette, uvicorn, mypy, ruff,
  gevent, and other transitive pins), `astral-sh/setup-uv` GitHub Action v9.0.0 → v10.0.1,
  and frontend packages (`vite`, `react`/`react-dom`, `@vitejs/plugin-react`, `tailwindcss`)
  to their latest compatible minor/patch versions. Resolves a high-severity `npm audit`
  finding in a transitive `nanoid` dependency of `vite`/`postcss`. `typescript` intentionally
  stayed on the 6.x line — TypeScript 7 is a major rewrite (native Go compiler) with
  breaking `tsconfig` defaults and no stable API yet for the wider tooling ecosystem.

## [1.0.0] - 2026-07-20

### Removed

- **Tkinter desktop GUI** (`gui.py`, `run-gui.sh`): the web UI (FastAPI + React) is now the single
  graphical frontend. `--gui` is deprecated and launches the web UI instead. All GUI features
  (settings persistence, Steam Guard prompts, dry run, stop-app-ids, live logs/report) already
  had web UI equivalents via `BotController`.

### Added

- **Web UI** — new FastAPI + React interface (`./run-web.sh` or `python -m steam_idle_bot --web`),
  replacing the Tkinter GUI as the recommended graphical frontend. Minimalist dark-green/emerald
  design. Live dashboard (status, account, session time, per-game cards/drops/idle table) streamed
  over WebSocket, full settings editor persisting to `.env` (password write-only/masked), live
  color-coded logs with copy/clear/auto-scroll, session report view, and Steam Guard code dialog.
  Backend: `steam_idle_bot.webapi` (`BotController` worker-thread lifecycle + REST/WS API on
  port 8765). Frontend: React 19 + Vite 8 + TypeScript 6 + Tailwind 4 under `frontend/`
  (built assets served by the backend; `run-web.sh` builds on demand). A parity test enforces
  that the React settings form covers every `Settings` field.

- Runner: **colored terminal output restored** — `run.sh` routes bot output through a FIFO
  (not a TTY), which made `rich` silently disable all color; the runner now exports
  `FORCE_COLOR=1` when the real destination is a terminal, and strips ANSI codes from the
  `logs/runs/` transcript copy so it stays greppable.
- Reliability: **exponential backoff with jitter** on failed reconnects (10s doubling to a
  5-minute cap, reset on success) — replaces the fixed 10s cooldown so a Steam outage no
  longer produces a tight reconnect storm.
- Terminal panel: the status panel is now **reprinted on every refresh interval** (not only
  when the game list changes), so the idle-time and session columns stay live.
- Packaging: `pyproject.toml` gained a **build system (hatchling), `steam-idle-bot` console
  entry point, license/authors/classifiers/urls** — groundwork for PyPI publication
  (`pipx install steam-idle-bot`).
- CI: **ruff lint + format check and mypy** now gate the pipeline; coverage floor enforced
  with `--cov-fail-under=85`; `pytest-timeout` (120s, thread method) kills hung tests.
- Logs: `DetailedLogger` outputs are now **bounded** — append-style JSON files keep the last
  500 entries and `game_filtering_*.json` snapshots are pruned to the newest 50.

- GUI: **dark theme** — full Tokyo Night-inspired dark palette across all widgets (inputs, treeview, tabs, scrollbars, console, report, badges). Log lines color-coded by level (INFO/WARNING/ERROR/DEBUG/SUCCESS).
- GUI: **keyboard shortcuts** — `Ctrl+Enter` start, `Escape` stop, `Ctrl+L` clear logs, `Ctrl+S` save settings.
- GUI: **auto-scroll toggle** and **clear buttons** for both Live Logs and Session Report tabs.
- GUI: all CLI flags now have GUI equivalents — `Keep completed drops`, `Dry run`, `Stop App IDs` maintenance, `Log Level`, `Log File`.
- GUI: **171 tests** covering construction, settings loading/building, status badges, log/report operations, UI events, auth requests, status panel updates, start/stop lifecycle, collapsible sections, keyboard shortcuts, mousewheel scrolling, and the bot worker thread.

- CLI/config: **checkpoint report mode** — `--checkpoint-minutes N` (`CHECKPOINT_MINUTES`)
  writes a structured JSON + Markdown snapshot of the live session (selected games, card
  counts, drops, durations, totals) to `logs/checkpoints/` every N minutes; `--duration-minutes`
  (`DURATION_MINUTES`) stops idling after a fixed run length. New `IdleTracker.to_dict()`.
- CLI/config: **delayed post-run verification** — `--post-run-verify-seconds N`
  (`POST_RUN_VERIFY_SECONDS`) re-scrapes card counts N seconds after stopping, because Steam
  badge pages can lag behind the actual drops at the moment idling ends.
- CLI: **`--stop-app-ids`** maintenance mode — stop running steam-utility idles for the given
  App IDs (JSON or CSV) and exit, without starting the bot.
- Preflight: advisory **environment checks** for the `steam_utility` backend — warn when no
  local Steam client is running, and additionally when no graphical session
  (`DISPLAY`/`WAYLAND_DISPLAY`) is available to launch it. Never aborts; skipped for the
  `python` backend and on platforms without `/proc`.
- steam_utility: **idle process reconciliation** before starting — existing idles for target
  App IDs (e.g. from a previous run) are detected via `/proc`, the first is reused (adopted),
  duplicates are stopped, and idles for non-target apps are left untouched and reported. Avoids
  spawning duplicate idlers across restarts. Linux-only; a no-op without `/proc`.
- Drops: persistent **no-drop cache** (`.cache/no_drop_cards.json`, per account) — games
  confirmed without remaining drops are skipped on later runs, so each run scans less.
  New settings `DROP_CACHE_PATH` / `DROP_CACHE_TTL_DAYS`.
- Auth: **session verification** before trusting card-drop verdicts — a logged-out /
  store-only (`web:store`) session is detected and reported instead of silently idling
  drained games.
- Auth: **browser cookie recovery** — recover a valid `web:community` session from a
  locally logged-in browser. New settings `AUTO_BROWSER_COOKIES` / `BROWSER_COOKIES_BROWSER`
  (via the optional `browser-cookie3` dependency, import-guarded).
- UX: rich terminal **status panel** (game names, cards remaining, idle time) at start
  and on each refresh; resolved game names from the Steam API.
- UX: card-drop counts parsed from badge pages so the panel and session report show real
  numbers even when the badge API has no `cards_remaining`.
- CLI: `--config PATH` to load a custom configuration file.
- CLI/config: `--refresh-interval-seconds` flag and `REFRESH_INTERVAL_SECONDS` setting
  (default 600, min 10) to tune how often the selection pipeline re-runs while idling —
  previously hard-coded to 10 minutes.
- README: language toggle badges (English / Português-BR).

### Changed

- GUI/UX: **dropdowns for fixed-choice fields** — Backend, Log Level and Browser are now
  read-only `ttk.Combobox`es instead of free-text entries, so typos can no longer fail the
  Start with a validation error.
- GUI/UX: **one clear card-filter control** — the contradictory "Filter completed drops" +
  "Keep completed drops" checkboxes were merged into a single "Skip already-farmed games
  (no drops left)" toggle, removing the confusing inverse-of-an-inverse logic.
- GUI/UX: **live card counts** in the Status Panel — the "Cards Left" column now shows the
  most recent count (`cards_after`) while idling, falling back to the start-of-session count.
- GUI/UX: **polish** — numeric fields reject non-numeric input as you type; per-field hover
  tooltips explain every setting; a "Show password" toggle; the Dry-run option sits right
  above Start (no longer buried in a collapsed section); the window centers itself on launch.
- GUI: complete **UI overhaul** — dark theme replacing light palette, reorganized form with collapsible sections (no emoji prefixes), horizontal button row (Start | Stop | Save), themed Treeview status panel, and consistent dark treatment across all widgets.
- Drops: card-drop scraping only re-checks games that still had drops plus new games;
  per-game scrape/badge log spam moved to `DEBUG`, with concise summaries and scan progress.
- Docs (EN/PT-BR): rewritten for clarity — added Authentication & card-drop accuracy guide,
  idling backends, caches, GUI, and a full configuration reference; `.env` is now the
  documented primary config path. Security policy now covers cookie handling and the
  accepted protobuf advisories.

### Fixed

- **Tests: hanging `_main_loop` suite** — three `test_main_extra.py` loop tests patched
  `time.sleep` to break the loop, but `_main_loop` sleeps via `self.client.sleep()`; the
  no-op `DummyClient.sleep` never set the stop event, so the loop span forever (the whole
  pytest run froze). The tests now drive the stop through `client.sleep`.
- **Tests: env-dependent `steam_utility` failures** — `TestRunJsonCommand` mocked
  `subprocess.run` but `run_json_command` first resolves the project root by filesystem
  autodiscovery, so the tests passed locally (sibling `steam-utility-multiplataform` repo
  present) yet failed in CI. They now stub `bridge._project_root`.
- Tooling: cleaned lint in the new `*_extra` test files and `gitignore`s rotated log
  backups (`*.log.*`) and local `.claude/` settings.
- **Main loop `UnboundLocalError`**: `new_games` was referenced outside its `if now - last_refresh` block, causing `cannot access local variable 'new_games'` errors every ~31 seconds until the first refresh interval triggered. Moved the game-comparison logic inside the refresh block.
- Idle tracker: `update_games()` now properly accumulates idle time when games are added/removed mid-session, and `end_session()` uses `stop_game()` for consistent timing.

- Card-drop filtering no longer idles fully-farmed games (or misses games with real drops)
  when the web session is not genuinely authenticated against `steamcommunity.com`.
- Terminal status panel now shows a **live, growing idle/session duration** instead of a
  frozen `0 min`: `IdleTracker` durations fall back to the current time while a session is
  still running (`end_time` not yet set).
- Logging: switched the file handler to a **rotating** one (10 MB × 3 backups) so a
  long-running idle session can no longer grow a single log file without bound.
- Trading-card detection tolerates malformed Steam `appdetails` payloads (e.g. app
  `2321720` returning a list where a dict is expected) instead of treating them as errors.
- Shutdown: `SIGINT`/`SIGTERM` now trigger a **graceful stop** that still emits the session
  report and runs cleanup. Previously `SIGTERM` (e.g. when `run.sh` is terminated) killed the
  process before the `finally` report could run.
- Report: final card counts are now **backfilled to 0** for games that started with known
  cards but are no longer reported by the authenticated badge/scraper read at stop — a drained
  badge means no remaining drops, so the session report shows a confident before/after instead
  of `?`. Backfill only runs when an authenticated read actually returned data.

### Security

- Account-name redaction is now consistent across both idling backends: the shared
  `utils.redaction.mask_username` helper masks the active account name in `steam_utility`
  connection logs (previously logged in full), matching the python backend.
- Documented why `protobuf` stays pinned `<4` (enforced by `steam[client]`), making
  advisories GHSA-8qvm-5x2c-j2w7 / GHSA-7gcm-g887-7qv7 non-actionable; accepted as
  tolerable risk (only trusted Steam-server data is deserialized).
