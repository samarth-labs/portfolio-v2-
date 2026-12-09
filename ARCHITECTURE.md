# Portfolio Architecture (`Samarth.dev`)

Full-stack developer portfolio with a modular client/server layout supporting **Supabase (Auth + Postgres + RLS)** for cloud deployments and **Node.js + SQLite** for local full-stack development.

---

## 1. Directory Structure

```text
porfolio/
├── index.html                  # Main landing page, terminal hero, snippets & articles
├── projects.html               # Multicolor domain project showcase & live GitHub stats
├── contact.html                # Contact form, FAQ & social channels
├── login.html                  # Admin sign-in (Supabase Auth)
├── admin.html                  # Protected CMS dashboard (Articles, Projects, Snippets, Inbox, Profile)
├── package.json                # Node.js >= 22.5 scripts (npm start / npm run dev)
├── .env.example                # Template environment variables (copy to .env)
├── .gitignore                  # Ignores .env and server/data/*.db*
│
├── public/                     # Static browser assets
│   ├── css/
│   │   └── styles.css          # Theme tokens (Light / Dim / Dark), obsidian surfaces & UI styles
│   └── js/
│       ├── config.js           # Client config loader (localStorage + GET /api/config hydration)
│       ├── supabase-client.js  # Zero-dependency Supabase GoTrue Auth + PostgREST fetch client
│       ├── portfolio-data.js   # PortfolioStore router (Supabase <-> Node /api/* <-> static defaults)
│       └── app.js              # Theme switcher, scroll progress bar, mobile menu & toast UI
│
├── server/                     # Local Node.js backend (zero npm dependencies)
│   ├── db.js                   # node:sqlite database, schema, seed data & scrypt password hashing
│   ├── server.js               # Static server (with protected prefixes) + REST API & cookie sessions
│   └── data/                   # Runtime SQLite WAL database directory (portfolio.db)
│
└── supabase/                   # Supabase cloud SQL setup
    ├── schema.sql              # Postgres tables + Row Level Security (RLS) policies
    └── seed.sql                # Initial profile, articles, snippets & multicolor projects
```

---

## 2. Architecture & Request Flow

```text
+-------------------------------------------------------------------+
| Browser Pages (index, projects, contact, login, admin)            |
|  -> window.PortfolioStore (public/js/portfolio-data.js)           |
+---------------------------------+---------------------------------+
                                  |
            +---------------------+---------------------+
            |                                           |
   [Supabase Configured]                      [No Supabase Config]
            |                                           |
            v                                           v
+---------------------------+             +---------------------------+
| SupabaseClient            |             | Node.js HTTP Server       |
| (public/js/supabase-      |             | (server/server.js)        |
|  client.js)               |             | -> /api/* REST endpoints  |
+-------------+-------------+             +-------------+-------------+
              |                                         |
              v                                         v
+---------------------------+             +---------------------------+
| Supabase Cloud            |             | SQLite WAL DB             |
| - /auth/v1/* (GoTrue JWT) |             | (server/db.js)            |
| - /rest/v1/* (PostgREST)  |             | -> server/data/           |
| - Postgres + RLS Policies |             |    portfolio.db           |
+---------------------------+             +---------------------------+
```

When opened directly from disk (`file://`) without Supabase configured, public pages gracefully render `window.PORTFOLIO_DEFAULTS` from `public/js/portfolio-data.js`.

---

## 3. Database & Security Model

### Supabase (`supabase/schema.sql`)
Six tables in `public`:
- `profile_settings`, `articles`, `snippets`, `projects`
- `contact_messages`, `subscribers`

Row Level Security (RLS) is enabled on every table:
- `anon`: `SELECT` only on `profile_settings`, `articles`, `snippets`, `projects`; `INSERT` only on `contact_messages` and `subscribers`.
- `authenticated` (signed-in admin via Supabase Auth): full `SELECT / INSERT / UPDATE / DELETE` across all tables.

### Local Node + SQLite (`server/server.js` & `server/db.js`)
- Passwords hashed with Node's native `crypto.scryptSync` and verified with `crypto.timingSafeEqual`.
- HTTP-only `SameSite=Lax` cookie sessions stored in SQLite (`sessions` table).
- Static handler explicitly blocks access to `server/`, `supabase/`, `.env`, `.git`, and `package.json` (`404 Not Found`).
- `GET /api/config` exposes only public client keys (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) — never secrets or `ADMIN_PASS`.

---

## 4. Running Locally or with Supabase

### Option A — Local Node.js + SQLite
1. Ensure Node.js `>= 22.5.0` is installed.
2. Optionally copy `.env.example` to `.env` and set `ADMIN_PASS`.
3. Run:
   ```bash
   npm start
   ```
4. Open `http://127.0.0.1:3000/index.html` (Admin login at `login.html`).

### Option B — Connect Supabase Cloud
1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql), then [`supabase/seed.sql`](supabase/seed.sql).
3. Under **Authentication -> Users**, create your admin user (email + password).
4. Provide your **Project URL** and **Anon Key** either:
   - In `.env` (`SUPABASE_URL` + `SUPABASE_ANON_KEY`) when running `npm start`, **or**
   - Directly inside the **Supabase Connection** drawer on [`login.html`](login.html) (or `staticDefaults` in [`public/js/config.js`](public/js/config.js)) for static hosting (GitHub Pages / Vercel / Netlify).
