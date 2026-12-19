/* ============================================================
   SAMARTH.DEV — SQLITE DATABASE LAYER (server/db.js)
   ============================================================ */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'portfolio.db');
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function hashPassword(password, saltHex) {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS profile_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    tag TEXT NOT NULL,
    read_time TEXT NOT NULL,
    date TEXT NOT NULL,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    summary TEXT NOT NULL,
    points_json TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS snippets (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    lang TEXT NOT NULL,
    code TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    category_label TEXT NOT NULL,
    color_hex TEXT NOT NULL,
    description TEXT NOT NULL,
    features_json TEXT NOT NULL,
    tech_json TEXT NOT NULL,
    code_sample TEXT DEFAULT '',
    live_url TEXT DEFAULT '',
    github_url TEXT DEFAULT '',
    repo_slug TEXT DEFAULT '',
    featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unread',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

function seedIfEmpty() {
  if (db.prepare('SELECT COUNT(*) AS c FROM users').get().c === 0) {
    const initialPass = process.env.ADMIN_PASS || 'Samarth@2026';
    const { salt, hash } = hashPassword(initialPass);
    db.prepare('INSERT INTO users (username, password_hash, salt) VALUES (?, ?, ?)').run('samarth', hash, salt);
  }

  if (db.prepare('SELECT COUNT(*) AS c FROM profile_settings').get().c === 0) {
    const defaults = {
      statusText: 'Open to opportunities',
      heroHeadline: 'Engineering reliable software across <span class="text-accent">web, AI &amp; IoT.</span>',
      heroBio:
        'I\'m <strong style="color:var(--text)">Samarth Nagpure</strong>, a software developer in Yeola, Nashik. I design and ship responsive web interfaces, Java desktop systems, conversational AI apps, and hardware-connected dashboards.',
      aboutTitle: 'Turning ideas into dependable software.',
      aboutParagraph1:
        "I'm Samarth Nagpure, a developer focused on building interfaces and systems that feel fast, predictable, and purposeful — spanning browser OS simulations, AI assistants, Java/MySQL business software, and IoT monitoring dashboards.",
      aboutParagraph2:
        'Press Cmd+K (or Ctrl+K) anywhere on the site to jump between projects, switch themes, or copy contact details.',
      email: 'samarthnagpure47@gmail.com',
      githubUrl: 'https://github.com/samarth-labs',
      githubUsername: 'samarth-labs',
      linkedinUrl: 'https://www.linkedin.com/in/samarth-nagpure-30943b259',
      instagramUrl: 'https://www.instagram.com/hey_sam.in?dlrf=MTBqNmc2ZzUzNTl5ZA==',
      instagramHandle: '@hey_sam.in',
      twitterUrl: '',
      websiteUrl: '',
      locationText: 'Yeola, Nashik'
    };
    const stmt = db.prepare('INSERT INTO profile_settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(defaults)) stmt.run(k, v);
  }

  if (db.prepare('SELECT COUNT(*) AS c FROM articles').get().c === 0) {
    const seedArticles = [
      {
        id: 'retry', tag: 'engineering', readTime: '8 min', date: 'Jan 14, 2025',
        title: 'Designing resilient retry logic for flaky APIs',
        excerpt: 'Exponential backoff, jitter, and circuit breakers — a practical pattern for unreliable upstreams.',
        summary: 'Network calls fail in bursts. Retrying immediately creates thundering herds; combining exponential backoff with randomized jitter keeps downstream services healthy.',
        points: ['Only retry idempotent requests (GET, PUT, or keyed POSTs) on transient 5xx/429 responses.', 'Multiply delay exponentially (base * 2^attempt) and add random jitter so clients spread out.', 'Cap maximum attempts and total timeout budget so UI callers fail fast instead of hanging.']
      },
      {
        id: 'dp', tag: 'dsa', readTime: '12 min', date: 'Jan 7, 2025',
        title: 'I finally understood dynamic programming',
        excerpt: 'Memoization first, tabulation second, and recognizing overlapping subproblems cleanly.',
        summary: 'Dynamic programming stops feeling abstract once you separate state definition from transitions. Start top-down with a clear recurrence, memoize repeated states, then convert to bottom-up.',
        points: ['Identify the minimal state parameters needed to uniquely describe a subproblem.', 'Write the plain recursive relation first and verify base cases before optimizing.', 'Cache computed states in a map or array; optimize space only after correctness is proven.']
      },
      {
        id: 'weekend', tag: 'builds', readTime: '5 min', date: 'Dec 30, 2024',
        title: 'Shipping a side project in 48 hours',
        excerpt: 'Scope discipline, lightweight tooling, and the trade-offs needed to ship working software quickly.',
        summary: 'The fastest way to finish a weekend build is cutting scope early. Pick one core user loop, use familiar tools, and deploy live before polishing edge cases.',
        points: ['Define a single end-to-end happy path that works completely on day one.', 'Prefer lightweight stacks you know well over learning multiple new tools at once.', 'Ship live early so real usage guides what to refine next.']
      },
      {
        id: 'terminal', tag: 'tooling', readTime: '6 min', date: 'Dec 22, 2024',
        title: 'My terminal setup for shipping fast',
        excerpt: 'Shell aliases, workflow automations, and Python utilities that cut repetitive daily friction.',
        summary: 'Small command-line habits compound quickly. A clean prompt, Git shortcuts, and automated scripts eliminate context-switching overhead across daily tasks.',
        points: ['Alias frequent Git status, diff, and branch workflows to short commands.', 'Keep project scripts consistent so building and verifying require zero guesswork.', 'Automate repetitive file organization and reporting with Python utilities.']
      },
      {
        id: 'junior', tag: 'career', readTime: '9 min', date: 'Dec 15, 2024',
        title: 'What I wish I knew as a junior dev',
        excerpt: 'Asking sharper questions, owning edge cases early, and communicating clearly across teams.',
        summary: 'Technical skill opens the door, but engineering maturity comes from clear communication, reading existing codebases carefully, and owning issues end to end.',
        points: ['Reproduce issues cleanly and share exact steps before asking for help.', 'Read surrounding modules to match existing conventions rather than reinventing patterns.', 'Document trade-offs and edge cases clearly in pull requests and commit messages.']
      },
      {
        id: 'caching', tag: 'web', readTime: '7 min', date: 'Dec 8, 2024',
        title: 'Caching done right: CDN to service worker',
        excerpt: 'Layered caching strategies that absorb traffic spikes and keep web apps fast when origin lags.',
        summary: 'Effective caching layers work together: immutable asset hashes at the CDN edge, short stale-while-revalidate headers on APIs, and graceful offline fallbacks in the browser.',
        points: ['Serve versioned static assets with long Cache-Control max-age and immutable directives.', 'Use stale-while-revalidate so users see instant responses while fresh data loads silently.', 'Always design cache invalidation paths before enabling aggressive caching.']
      }
    ];
    const stmt = db.prepare(`INSERT INTO articles (id, tag, read_time, date, title, excerpt, summary, points_json, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    seedArticles.forEach((a, i) => stmt.run(a.id, a.tag, a.readTime, a.date, a.title, a.excerpt, a.summary, JSON.stringify(a.points), i));
  }

  if (db.prepare('SELECT COUNT(*) AS c FROM snippets').get().c === 0) {
    const seedSnippets = [
      { id: 'debounce', title: 'Debounce', lang: 'javascript', code: `const debounce = (fn, ms = 300) => {\n  let t;\n  return (...args) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), ms);\n  };\n};\n\n// usage\nconst onSearch = debounce(q => fetch(\`/api?q=\${q}\`), 400);\ninput.addEventListener('input', e => onSearch(e.target.value));` },
      { id: 'fetch-timeout', title: 'Fetch with timeout', lang: 'javascript', code: `const fetchWithTimeout = (url, opts = {}, ms = 8000) =>\n  Promise.race([\n    fetch(url, opts),\n    new Promise((_, reject) =>\n      setTimeout(() => reject(new Error('timeout')), ms)\n    )\n  ]);\n\n// usage\ntry {\n  const r = await fetchWithTimeout('/api/users', {}, 5000);\n  const users = await r.json();\n} catch (e) {\n  console.error('request failed:', e.message);\n}` },
      { id: 'group-by', title: 'Group by', lang: 'javascript', code: `const groupBy = (arr, key) =>\n  arr.reduce((acc, item) => {\n    const k = typeof key === 'function' ? key(item) : item[key];\n    (acc[k] ||= []).push(item);\n    return acc;\n  }, {});\n\n// usage\nconst byRole = groupBy(users, u => u.role);\n// { admin: [...], editor: [...], viewer: [...] }` },
      { id: 'retry-backoff', title: 'Retry with backoff', lang: 'javascript', code: `const retry = async (fn, attempts = 3, base = 400) => {\n  for (let i = 0; i < attempts; i++) {\n    try {\n      return await fn();\n    } catch (e) {\n      if (i === attempts - 1) throw e;\n      const delay = base * 2 ** i + Math.random() * 100;\n      await new Promise(r => setTimeout(r, delay));\n    }\n  }\n};\n\n// usage\nconst data = await retry(() => fetch('/flaky').then(r => r.json()));` }
    ];
    const stmt = db.prepare('INSERT INTO snippets (id, title, lang, code, sort_order) VALUES (?, ?, ?, ?, ?)');
    seedSnippets.forEach((s, i) => stmt.run(s.id, s.title, s.lang, s.code, i));
  }

  if (db.prepare('SELECT COUNT(*) AS c FROM projects').get().c === 0) {
    const seedProjects = [
      { id: 'nexsera', title: 'NEXSERA Chat Bot', category: 'ai web', categoryLabel: 'AI / Web', colorHex: '#8b5cf6', description: 'Intelligent AI-powered chatbot simulating natural conversations with real-time message rendering, responsive conversational UI, and context-aware conversation management.', features: ['Real-time message rendering with clean conversational layout', 'Context-aware multi-turn prompt handling via API integration', 'Responsive interface tuned for both desktop and mobile browsers', 'Lightweight vanilla JavaScript architecture with fast load times'], tech: ['JavaScript', 'API Integration', 'Frontend', 'Responsive'], codeSample: '', liveUrl: 'https://nexsera.netlify.app/', githubUrl: 'https://github.com/codewithsamarthx/Ai-chat-bot', repoSlug: 'codewithsamarthx/Ai-chat-bot', featured: 1 },
      { id: 'nxr', title: 'NXr Vault OS', category: 'web ui', categoryLabel: 'Web / UI', colorHex: '#3b82f6', description: 'OS-inspired web interface for a secure vault system. Desktop-like environment with window management, taskbar, and encrypted file storage UI.', features: ['Interactive multi-window desktop environment in the browser', 'Custom taskbar, app launcher, and state management', 'Vault-inspired file organization and access UI', 'Smooth CSS transitions and modular JavaScript controls'], tech: ['HTML/CSS', 'JavaScript', 'OS UI'], codeSample: '', liveUrl: 'https://samarth-labs.github.io/NXr-Vault-OS/', githubUrl: 'https://github.com/samarth-labs/NXr-Vault-OS', repoSlug: 'samarth-labs/NXr-Vault-OS', featured: 0 },
      { id: 'waste', title: 'Smart Waste Management', category: 'web iot', categoryLabel: 'Web / IoT', colorHex: '#10b981', description: 'IoT-integrated waste management dashboard with real-time bin level monitoring, route optimization visualization, and smart city analytics.', features: ['Live status indicators for distributed smart waste bins', 'Collection route visibility and threshold alerts', 'Clean analytical cards for municipal monitoring', 'Mobile-friendly dashboard layout'], tech: ['IoT', 'Dashboard', 'Responsive'], codeSample: '', liveUrl: 'https://samarth-labs.github.io/smart-waste-management-system/', githubUrl: 'https://github.com/samarth-labs/smart-waste-management-system', repoSlug: 'samarth-labs/smart-waste-management-system', featured: 0 },
      { id: 'billing', title: 'Billing Software', category: 'desktop', categoryLabel: 'Desktop App', colorHex: '#f59e0b', description: 'Java-based desktop application with Swing UI for streamlined billing, inventory tracking, PDF invoices, and customer management.', features: ['Complete inventory management with stock tracking and alerts', 'Customer database with purchase history and contact details', 'Automated invoice generation with printable PDF formats', 'Sales analytics and reporting dashboard', 'MySQL backend with relational data integrity'], tech: ['Java', 'Swing', 'MySQL', 'JDBC', 'iText PDF'], codeSample: `// Sample: generate invoice from cart items\npublic Invoice generateInvoice(Customer c, List<CartItem> items) {\n    Invoice inv = new Invoice(c);\n    for (CartItem item : items) {\n        LineItem line = new LineItem(\n            item.getProduct(),\n            item.getQty(),\n            item.getUnitPrice()\n        );\n        inv.addLine(line);\n        inventory.decrement(item.getProduct(), item.getQty());\n    }\n    inv.computeTotals();\n    inv.setInvoiceNo(dao.save(inv));\n    PdfExporter.export(inv, "invoices/" + inv.getInvoiceNo() + ".pdf");\n    return inv;\n}`, liveUrl: '', githubUrl: 'https://github.com/samarth-labs', repoSlug: '', featured: 0 },
      { id: 'smarthome', title: 'Smart Home Hub', category: 'web iot', categoryLabel: 'IoT / Web', colorHex: '#06b6d4', description: 'Smart home control dashboard for managing lights, fans, and connected appliances with clean, responsive device cards.', features: ['Room-by-room appliance controls for lights and fans', 'CSS Grid layout adapting cleanly across screen sizes', 'Clear active/inactive visual device states', 'Designed for ESP8266 and home automation workflows'], tech: ['IoT Design', 'CSS Grid', 'Responsive'], codeSample: '', liveUrl: 'https://codewithsamarthx.github.io/Smart-Home-Hub/', githubUrl: 'https://github.com/codewithsamarthx/Smart-Home-Hub', repoSlug: 'codewithsamarthx/Smart-Home-Hub', featured: 0 },
      { id: 'cloud', title: 'Cloud Storage UI', category: 'ui', categoryLabel: 'UI / UX', colorHex: '#f43f5e', description: 'Cloud-storage themed interface featuring animated folder interactions and clean file management layout patterns.', features: ['Animated folder and file card interactions', 'Structured sidebar navigation and storage breakdown', 'Clean visual hierarchy for file browsing', 'Pure CSS animations and responsive layout'], tech: ['UI Design', 'Animation', 'CSS Layout'], codeSample: '', liveUrl: 'https://codewithsamarthx.github.io/Cloud-Storage-/', githubUrl: 'https://github.com/codewithsamarthx/Cloud-Storage-', repoSlug: 'codewithsamarthx/Cloud-Storage-', featured: 0 }
    ];
    const stmt = db.prepare(`INSERT INTO projects (id, title, category, category_label, color_hex, description, features_json, tech_json, code_sample, live_url, github_url, repo_slug, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    seedProjects.forEach((p, i) => stmt.run(p.id, p.title, p.category, p.categoryLabel, p.colorHex, p.description, JSON.stringify(p.features), JSON.stringify(p.tech), p.codeSample, p.liveUrl, p.githubUrl, p.repoSlug, p.featured, i));
  }
}

seedIfEmpty();

function readPortfolioPayload() {
  const profile = {};
  for (const row of db.prepare('SELECT key, value FROM profile_settings').all()) profile[row.key] = row.value;

  const articles = db.prepare('SELECT * FROM articles ORDER BY sort_order ASC').all().map(r => ({
    id: r.id, tag: r.tag, readTime: r.read_time, date: r.date, title: r.title,
    excerpt: r.excerpt, summary: r.summary, points: JSON.parse(r.points_json || '[]')
  }));

  const snippets = db.prepare('SELECT * FROM snippets ORDER BY sort_order ASC').all().map(r => ({
    id: r.id, title: r.title, lang: r.lang, code: r.code
  }));

  const projects = db.prepare('SELECT * FROM projects ORDER BY featured DESC, sort_order ASC').all().map(r => ({
    id: r.id, title: r.title, category: r.category, categoryLabel: r.category_label,
    colorHex: r.color_hex, description: r.description,
    features: JSON.parse(r.features_json || '[]'), tech: JSON.parse(r.tech_json || '[]'),
    codeSample: r.code_sample || '', liveUrl: r.live_url || '', githubUrl: r.github_url || '',
    repoSlug: r.repo_slug || '', featured: Boolean(r.featured)
  }));

  return { profile, articles, snippets, projects };
}

module.exports = {
  db,
  DB_PATH,
  SESSION_TTL_MS,
  hashPassword,
  verifyPassword,
  readPortfolioPayload
};
