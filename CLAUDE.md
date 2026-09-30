# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Fofweb is a full-stack RSS feed reader. It is a port of a legacy PHP application
("fofgit") into a Node.js/Express + MySQL backend and an Angular frontend. The two
halves live in separate directories with their own `package.json` and `node_modules`,
under an Angular CLI workspace at the repo root.

## Repository layout

- Root `package.json` — Angular workspace (Angular 22, TypeScript ~6, `@angular/build`
  builders). All root npm scripts operate on the frontend.
- `projects/angularfe/` — Angular frontend (source in `projects/angularfe/src/`).
- `projects/nodebe/` — Node/Express backend (source at `projects/nodebe/` root;
  `server.js` is the entry point).
- `dist/angularfe/` — built frontend output.

## Commands

Frontend (run from repo root):
- `npm start` — `ng serve`, dev server at `http://localhost:4200`.
- `npm run build` — production build into `dist/angularfe/`.
- `npm run watch` — development build with watch mode.
- `npm test` — run unit tests via Karma (Jasmine). There is a `test.ts` / `karma.conf.js`
  under `projects/angularfe/`.

Backend (run from `projects/nodebe/`):
- `npm start` — `node server.js`, listens on port **3080**.
- `npm run dev` — `nodemon ./server.js localhost 3080` (auto-reload).

The backend's `npm test` is a stub (no tests). There is no end-to-end test setup.

### Running a single frontend test

Tests run under Karma/Jasmine, so they are filtered with Jasmine's `--grep`:
- `ng test --grep "some describe or it name"` — run only matching specs.
- `ng test --include 'projects/angularfe/src/app/some.component.spec.ts'` — run only a
  specific spec file.

## Prerequisites / runtime dependencies

- The backend requires a running **MySQL** instance. Connection details are in
  `projects/nodebe/config/db.config.js` (database `fofgit`, user `fofgit`). Note there
  is also a stale `projects/nodebe/dbconfig.js` that is **not** referenced by the code —
  ignore it; `config/db.config.js` is the live config.
- At startup the backend calls `db.sequelize.sync({force: false, alter: false})`, so the
  expected tables must exist (it will not drop or alter them).
- The frontend dev server proxies `/api/**` to `http://localhost:3080`
  (see `projects/angularfe/proxy.conf.json`), so the backend must be running on 3080
  for the frontend to work in dev.

## Architecture

### Backend (`projects/nodebe/`)

Classic Express + Sequelize + MySQL layout:
- `server.js` — sets up rate limiting (express-rate-limit), CORS (origin locked to
  `http://localhost:4200`), body-parser, mounts routes, syncs the DB, listens on 3080.
- `routes/` — `auth.routes.js` (`POST /api/auth/signin`) and `user.routes.js` (the
  `/api/...` endpoints). Each protected route is wrapped with `authJwt.verifyToken`.
- `controllers/` — `auth.controller.js` (signin: bcryptjs hash check + JWT sign) and
  `user.controller.js` (feed/item/tag endpoints; thin wrappers over the `db` layer).
- `middleware/` — `authJwt.verifyToken` verifies the Bearer token and sets
  `req.userId` / `req.username` / `req.roles` for downstream controllers.
- `config/` — `auth.config.js` (JWT secret + header key) and `db.config.js` (MySQL).

**Key quirk — the data layer is a PHP port.** `models/index.js` is *not* a conventional
Sequelize model file. It builds a `db` object containing dozens of async `fof_*`
functions (e.g. `fof_get_feeds`, `fof_get_items`, `fof_db_mark_read`) that run raw
Sequelize queries and implement the original PHP feed-reader logic. To stay compatible
with the legacy app it:
- depends on **`locutus`** for PHP compatibility functions (`empty`, `implode`, `usort`,
  `strtolower`, `htmlentities`, `json_encode`, etc.), and
- depends on **`php-unserialize`** to read **PHP-serialized** preference data stored in
  the shared `fofgit` MySQL database (e.g. `fof_db_prefs_get` unserializes
  `user_prefs`).

Consequently the backend shares its MySQL database with the legacy PHP app and must keep
reading/writing PHP-serialized values. Treat `models/index.js` as the single source of
feed/item/tag behavior; controllers do almost no logic themselves.

`user.model.js` / `tag.model.js` are minimal Sequelize model definitions
(`fof_user`, `fof_item_tag`-related tables) used by a few `db` functions.

### Frontend (`projects/angularfe/`)

Angular 22 using NgModule-style `AppModule` (not standalone components).
- `app-routing.module.ts` — routes: `/login`, `/home` and `/profile` (the latter two
  guarded by `AuthGuard`), with `''` redirecting to `/home`.
- `_services/` — `auth.service.ts` (calls `/api/auth/`), `user.service.ts` (calls
  `/api/`), `token-storage.service.ts` (stores JWT in localStorage),
  `auth-guard.service.ts`. Services use **relative** API URLs (`/api/...`), relying on
  the dev proxy / same-origin deployment.
- `auth-interceptor.service.ts` — global `HTTP_INTERCEPTOR` that attaches the Bearer
  token and redirects to `/login` on a 401.
- Custom pipes port PHP output filters using **locutus**: `htmlspecialchars.pipe.ts`,
  `htmlentitydecode.pipe.ts`, `gmdate.pipe.ts`, `nl2br.pipe.ts`, `linktarget.pipe.ts`.
  These mirror the PHP template functions the legacy app used to render feed HTML.
- UI: Bootstrap 5 + `ngx-bootstrap-icons`; `jquery` is also a dependency.

## Deployment

The backend is deployed as a Docker image. `projects/nodebe/build.sh` stops/removes the
old container, rebuilds image `andrei/nodejs-fofbe` (Dockerfile in `projects/nodebe/`),
and runs it detached on port **3080** with `--network="host"`.

