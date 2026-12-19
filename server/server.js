/* ============================================================
   SAMARTH.DEV — HTTP SERVER & API ROUTER (server/server.js)
   Serves static portfolio + REST API backed by server/db.js.
   ============================================================ */

'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT_DIR = path.resolve(__dirname, '..');

/* Load .env if present (zero external dependencies) */
(function loadEnv() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eq = trimmed.indexOf('=');
    if (eq === -1) return;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (key && process.env[key] === undefined) process.env[key] = val;
  });
})();

const { db, DB_PATH, SESSION_TTL_MS, hashPassword, verifyPassword, readPortfolioPayload } = require('./db');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const SESSION_COOKIE = 'sam_session';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

const BLOCKED_PREFIXES = ['server/', 'supabase/', '.env', '.git', 'package.json'];

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach(part => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const k = part.slice(0, idx).trim();
    const v = decodeURIComponent(part.slice(idx + 1).trim());
    if (k) out[k] = v;
  });
  return out;
}

function getAuthUser(req) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const row = db.prepare(`
    SELECT u.id, u.username, s.expires_at
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return { id: row.id, username: row.username, token };
}

function slugify(str) {
  return String(str || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 32) || 'item';
}

async function handleApi(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, db: 'sqlite', time: new Date().toISOString() });
  }

  if (req.method === 'GET' && pathname === '/api/config') {
    const url = process.env.SUPABASE_URL || '';
    const key = process.env.SUPABASE_ANON_KEY || '';
    const isValid = url && !url.includes('YOUR_PROJECT_ID') && key && !key.includes('YOUR_SUPABASE_ANON_KEY');
    return sendJson(res, 200, {
      supabaseUrl: isValid ? url : '',
      supabaseAnonKey: isValid ? key : ''
    });
  }

  if (req.method === 'GET' && pathname === '/api/portfolio') {
    return sendJson(res, 200, readPortfolioPayload());
  }

  if (req.method === 'POST' && pathname === '/api/contact') {
    const body = await readJsonBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();
    if (!name || !email || !message) return sendJson(res, 400, { ok: false, error: 'Name, email, and message are required.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return sendJson(res, 400, { ok: false, error: 'Please provide a valid email address.' });
    const info = db.prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)').run(name, email, subject, message);
    return sendJson(res, 201, { ok: true, id: Number(info.lastInsertRowid) });
  }

  if (req.method === 'POST' && pathname === '/api/subscribe') {
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return sendJson(res, 400, { ok: false, error: 'Valid email is required.' });
    db.prepare('INSERT OR IGNORE INTO subscribers (email) VALUES (?)').run(email);
    return sendJson(res, 201, { ok: true, email });
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const body = await readJsonBody(req);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const user = db.prepare('SELECT id, username, password_hash, salt FROM users WHERE username = ?').get(username);
    if (!user || !verifyPassword(password, user.salt, user.password_hash)) {
      return sendJson(res, 401, { ok: false, error: 'Invalid username or password.' });
    }
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + SESSION_TTL_MS;
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
    db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, user.id, expiresAt);
    const cookie = `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`;
    return sendJson(res, 200, { ok: true, user: { id: user.id, username: user.username } }, { 'Set-Cookie': cookie });
  }

  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    const auth = getAuthUser(req);
    if (auth) db.prepare('DELETE FROM sessions WHERE token = ?').run(auth.token);
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0` });
  }

  if (req.method === 'GET' && pathname === '/api/auth/me') {
    const auth = getAuthUser(req);
    if (!auth) return sendJson(res, 401, { ok: false, error: 'Not authenticated' });
    return sendJson(res, 200, { ok: true, user: { id: auth.id, username: auth.username } });
  }

  const auth = getAuthUser(req);
  if (!auth) return sendJson(res, 401, { ok: false, error: 'Authentication required' });

  if (req.method === 'POST' && pathname === '/api/auth/password') {
    const body = await readJsonBody(req);
    const currentPass = String(body.currentPassword || '');
    const newPass = String(body.newPassword || '');
    if (newPass.length < 6) return sendJson(res, 400, { ok: false, error: 'New password must be at least 6 characters.' });
    const user = db.prepare('SELECT id, password_hash, salt FROM users WHERE id = ?').get(auth.id);
    if (!verifyPassword(currentPass, user.salt, user.password_hash)) {
      return sendJson(res, 401, { ok: false, error: 'Current password is incorrect.' });
    }
    const { salt, hash } = hashPassword(newPass);
    db.prepare('UPDATE users SET password_hash = ?, salt = ? WHERE id = ?').run(hash, salt, auth.id);
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === 'PUT' && pathname === '/api/admin/profile') {
    const body = await readJsonBody(req);
    const stmt = db.prepare(`INSERT INTO profile_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
    const allowed = [
      'statusText', 'heroHeadline', 'heroBio', 'aboutTitle', 'aboutParagraph1', 'aboutParagraph2',
      'email', 'githubUrl', 'githubUsername', 'linkedinUrl', 'instagramUrl', 'instagramHandle',
      'twitterUrl', 'websiteUrl', 'locationText'
    ];
    for (const key of allowed) {
      if (typeof body[key] === 'string') stmt.run(key, body[key]);
    }
    return sendJson(res, 200, { ok: true, profile: readPortfolioPayload().profile });
  }

  if (req.method === 'POST' && pathname === '/api/admin/articles/reorder') {
    const body = await readJsonBody(req);
    const ids = Array.isArray(body.ids) ? body.ids : [];
    const stmt = db.prepare('UPDATE articles SET sort_order = ? WHERE id = ?');
    ids.forEach((id, idx) => stmt.run(idx, String(id)));
    return sendJson(res, 200, { ok: true, articles: readPortfolioPayload().articles });
  }

  if (req.method === 'POST' && pathname === '/api/admin/articles') {
    const b = await readJsonBody(req);
    if (!b.title || !b.summary) return sendJson(res, 400, { ok: false, error: 'Title and summary required.' });
    const id = b.id ? String(b.id) : `${slugify(b.title)}-${Date.now().toString(36).slice(-4)}`;
    const minOrder = db.prepare('SELECT COALESCE(MIN(sort_order), 0) AS m FROM articles').get().m;
    db.prepare(`INSERT INTO articles (id, tag, read_time, date, title, excerpt, summary, points_json, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      id, String(b.tag || 'engineering'), String(b.readTime || '5 min'), String(b.date || ''),
      String(b.title), String(b.excerpt || b.summary), String(b.summary), JSON.stringify(Array.isArray(b.points) ? b.points : []), minOrder - 1
    );
    return sendJson(res, 201, { ok: true, articles: readPortfolioPayload().articles });
  }

  if (pathname.startsWith('/api/admin/articles/')) {
    const id = decodeURIComponent(pathname.slice('/api/admin/articles/'.length));
    if (req.method === 'PUT') {
      const b = await readJsonBody(req);
      const info = db.prepare(`UPDATE articles SET tag=?, read_time=?, date=?, title=?, excerpt=?, summary=?, points_json=? WHERE id=?`).run(
        String(b.tag || 'engineering'), String(b.readTime || '5 min'), String(b.date || ''),
        String(b.title || ''), String(b.excerpt || b.summary || ''), String(b.summary || ''), JSON.stringify(Array.isArray(b.points) ? b.points : []), id
      );
      if (info.changes === 0) return sendJson(res, 404, { ok: false, error: 'Article not found' });
      return sendJson(res, 200, { ok: true, articles: readPortfolioPayload().articles });
    }
    if (req.method === 'DELETE') {
      db.prepare('DELETE FROM articles WHERE id = ?').run(id);
      return sendJson(res, 200, { ok: true, articles: readPortfolioPayload().articles });
    }
  }

  if (req.method === 'POST' && pathname === '/api/admin/snippets') {
    const b = await readJsonBody(req);
    if (!b.title || !b.code) return sendJson(res, 400, { ok: false, error: 'Title and code required.' });
    const id = b.id ? String(b.id) : `${slugify(b.title)}-${Date.now().toString(36).slice(-4)}`;
    const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM snippets').get().m;
    db.prepare('INSERT INTO snippets (id, title, lang, code, sort_order) VALUES (?, ?, ?, ?, ?)').run(
      id, String(b.title), String(b.lang || 'javascript'), String(b.code), maxOrder + 1
    );
    return sendJson(res, 201, { ok: true, snippets: readPortfolioPayload().snippets });
  }

  if (pathname.startsWith('/api/admin/snippets/')) {
    const id = decodeURIComponent(pathname.slice('/api/admin/snippets/'.length));
    if (req.method === 'PUT') {
      const b = await readJsonBody(req);
      const info = db.prepare('UPDATE snippets SET title=?, lang=?, code=? WHERE id=?').run(
        String(b.title || ''), String(b.lang || 'javascript'), String(b.code || ''), id
      );
      if (info.changes === 0) return sendJson(res, 404, { ok: false, error: 'Snippet not found' });
      return sendJson(res, 200, { ok: true, snippets: readPortfolioPayload().snippets });
    }
    if (req.method === 'DELETE') {
      db.prepare('DELETE FROM snippets WHERE id = ?').run(id);
      return sendJson(res, 200, { ok: true, snippets: readPortfolioPayload().snippets });
    }
  }

  if (req.method === 'POST' && pathname === '/api/admin/projects') {
    const b = await readJsonBody(req);
    if (!b.title || !b.description) return sendJson(res, 400, { ok: false, error: 'Title and description required.' });
    const id = b.id ? String(b.id) : `${slugify(b.title)}-${Date.now().toString(36).slice(-4)}`;
    const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM projects').get().m;
    db.prepare(`INSERT INTO projects (id, title, category, category_label, color_hex, description, features_json, tech_json, code_sample, live_url, github_url, repo_slug, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      id, String(b.title), String(b.category || 'web'), String(b.categoryLabel || 'Web App'), String(b.colorHex || '#3b82f6'),
      String(b.description), JSON.stringify(Array.isArray(b.features) ? b.features : []), JSON.stringify(Array.isArray(b.tech) ? b.tech : []),
      String(b.codeSample || ''), String(b.liveUrl || ''), String(b.githubUrl || ''), String(b.repoSlug || ''), b.featured ? 1 : 0, maxOrder + 1
    );
    return sendJson(res, 201, { ok: true, projects: readPortfolioPayload().projects });
  }

  if (pathname.startsWith('/api/admin/projects/')) {
    const id = decodeURIComponent(pathname.slice('/api/admin/projects/'.length));
    if (req.method === 'PUT') {
      const b = await readJsonBody(req);
      const info = db.prepare(`UPDATE projects SET title=?, category=?, category_label=?, color_hex=?, description=?, features_json=?, tech_json=?, code_sample=?, live_url=?, github_url=?, repo_slug=?, featured=? WHERE id=?`).run(
        String(b.title || ''), String(b.category || 'web'), String(b.categoryLabel || 'Web App'), String(b.colorHex || '#3b82f6'),
        String(b.description || ''), JSON.stringify(Array.isArray(b.features) ? b.features : []), JSON.stringify(Array.isArray(b.tech) ? b.tech : []),
        String(b.codeSample || ''), String(b.liveUrl || ''), String(b.githubUrl || ''), String(b.repoSlug || ''), b.featured ? 1 : 0, id
      );
      if (info.changes === 0) return sendJson(res, 404, { ok: false, error: 'Project not found' });
      return sendJson(res, 200, { ok: true, projects: readPortfolioPayload().projects });
    }
    if (req.method === 'DELETE') {
      db.prepare('DELETE FROM projects WHERE id = ?').run(id);
      return sendJson(res, 200, { ok: true, projects: readPortfolioPayload().projects });
    }
  }

  if (req.method === 'GET' && pathname === '/api/admin/messages') {
    return sendJson(res, 200, { ok: true, messages: db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all() });
  }

  if (pathname.startsWith('/api/admin/messages/')) {
    const id = Number(pathname.slice('/api/admin/messages/'.length));
    if (req.method === 'PATCH') {
      const b = await readJsonBody(req);
      db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(b.status === 'read' ? 'read' : 'unread', id);
      return sendJson(res, 200, { ok: true });
    }
    if (req.method === 'DELETE') {
      db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
      return sendJson(res, 200, { ok: true });
    }
  }

  if (req.method === 'GET' && pathname === '/api/admin/subscribers') {
    return sendJson(res, 200, { ok: true, subscribers: db.prepare('SELECT * FROM subscribers ORDER BY id DESC').all() });
  }

  if (pathname.startsWith('/api/admin/subscribers/') && req.method === 'DELETE') {
    const id = Number(pathname.slice('/api/admin/subscribers/'.length));
    db.prepare('DELETE FROM subscribers WHERE id = ?').run(id);
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { ok: false, error: 'API endpoint not found' });
}

function serveStatic(req, res, pathname) {
  let reqPath = pathname === '/' ? '/index.html' : pathname;
  try {
    reqPath = decodeURIComponent(reqPath);
  } catch {
    res.writeHead(400);
    return res.end('Bad Request');
  }

  const relPath = reqPath.replace(/^\/+/, '');
  const lower = relPath.toLowerCase();
  if (!relPath || BLOCKED_PREFIXES.some(p => lower === p || lower.startsWith(p))) {
    res.writeHead(404);
    return res.end('Not Found');
  }

  const resolved = path.resolve(ROOT_DIR, relPath);
  if (!resolved.startsWith(ROOT_DIR + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(resolved, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found');
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (urlObj.pathname.startsWith('/api/')) {
    handleApi(req, res, urlObj.pathname).catch(err => {
      console.error('API Error:', err);
      sendJson(res, 500, { ok: false, error: 'Internal server error' });
    });
    return;
  }
  serveStatic(req, res, urlObj.pathname);
});

server.listen(PORT, HOST, () => {
  console.log(`Portfolio server listening at http://${HOST}:${PORT}`);
  console.log(`SQLite DB: ${DB_PATH}`);
});
