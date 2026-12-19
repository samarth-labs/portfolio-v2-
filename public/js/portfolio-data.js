/* ============================================================
   SAMARTH.DEV — UNIFIED DATA ADAPTER
   Priority:
     1. Supabase Cloud (when configured)
     2. Local Node + SQLite API (/api/*)
     3. Offline localStorage + PORTFOLIO_DEFAULTS (file://)
   ============================================================ */

window.PORTFOLIO_DEFAULTS = {
  profile: {
    statusText: 'Open to opportunities',
    heroHeadline: 'Engineering reliable software across <span class="text-accent">web, AI &amp; IoT.</span>',
    heroBio:
      "I'm <strong style=\"color:var(--text)\">Samarth Nagpure</strong>, a software developer in Yeola, Nashik. I design and ship responsive web interfaces, Java desktop systems, conversational AI apps, and hardware-connected dashboards.",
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
  },
  projects: [
    {
      id: 'nexsera',
      title: 'NEXSERA Chat Bot',
      category: 'ai web',
      categoryLabel: 'AI / Web',
      colorHex: '#8b5cf6',
      description:
        'Intelligent AI-powered chatbot simulating natural conversations with real-time message rendering, responsive conversational UI, and context-aware conversation management.',
      features: [
        'Real-time message rendering with clean conversational layout',
        'Context-aware multi-turn prompt handling via API integration',
        'Responsive interface tuned for both desktop and mobile browsers',
        'Lightweight vanilla JavaScript architecture with fast load times'
      ],
      tech: ['JavaScript', 'API Integration', 'Frontend', 'Responsive'],
      codeSample: '',
      liveUrl: 'https://nexsera.netlify.app/',
      githubUrl: 'https://github.com/codewithsamarthx/Ai-chat-bot',
      repoSlug: 'codewithsamarthx/Ai-chat-bot',
      featured: true
    },
    {
      id: 'nxr',
      title: 'NXr Vault OS',
      category: 'web ui',
      categoryLabel: 'Web / UI',
      colorHex: '#3b82f6',
      description:
        'OS-inspired web interface for a secure vault system. Desktop-like environment with window management, taskbar, and encrypted file storage UI.',
      features: [
        'Interactive multi-window desktop environment in the browser',
        'Custom taskbar, app launcher, and state management',
        'Vault-inspired file organization and access UI',
        'Smooth CSS transitions and modular JavaScript controls'
      ],
      tech: ['HTML/CSS', 'JavaScript', 'OS UI'],
      codeSample: '',
      liveUrl: 'https://samarth-labs.github.io/NXr-Vault-OS/',
      githubUrl: 'https://github.com/samarth-labs/NXr-Vault-OS',
      repoSlug: 'samarth-labs/NXr-Vault-OS',
      featured: false
    },
    {
      id: 'waste',
      title: 'Smart Waste Management',
      category: 'web iot',
      categoryLabel: 'Web / IoT',
      colorHex: '#10b981',
      description:
        'IoT-integrated waste management dashboard with real-time bin level monitoring, route optimization visualization, and smart city analytics.',
      features: [
        'Live status indicators for distributed smart waste bins',
        'Collection route visibility and threshold alerts',
        'Clean analytical cards for municipal monitoring',
        'Mobile-friendly dashboard layout'
      ],
      tech: ['IoT', 'Dashboard', 'Responsive'],
      codeSample: '',
      liveUrl: 'https://samarth-labs.github.io/smart-waste-management-system/',
      githubUrl: 'https://github.com/samarth-labs/smart-waste-management-system',
      repoSlug: 'samarth-labs/smart-waste-management-system',
      featured: false
    },
    {
      id: 'billing',
      title: 'Billing Software',
      category: 'desktop',
      categoryLabel: 'Desktop App',
      colorHex: '#f59e0b',
      description:
        'Java-based desktop application with Swing UI for streamlined billing, inventory tracking, PDF invoices, and customer management.',
      features: [
        'Complete inventory management with stock tracking and alerts',
        'Customer database with purchase history and contact details',
        'Automated invoice generation with printable PDF formats',
        'Sales analytics and reporting dashboard',
        'MySQL backend with relational data integrity'
      ],
      tech: ['Java', 'Swing', 'MySQL', 'JDBC', 'iText PDF'],
      codeSample: `// Sample: generate invoice from cart items\npublic Invoice generateInvoice(Customer c, List<CartItem> items) {\n    Invoice inv = new Invoice(c);\n    for (CartItem item : items) {\n        LineItem line = new LineItem(\n            item.getProduct(),\n            item.getQty(),\n            item.getUnitPrice()\n        );\n        inv.addLine(line);\n        inventory.decrement(item.getProduct(), item.getQty());\n    }\n    inv.computeTotals();\n    inv.setInvoiceNo(dao.save(inv));\n    PdfExporter.export(inv, "invoices/" + inv.getInvoiceNo() + ".pdf");\n    return inv;\n}`,
      liveUrl: '',
      githubUrl: 'https://github.com/samarth-labs',
      repoSlug: '',
      featured: false
    },
    {
      id: 'smarthome',
      title: 'Smart Home Hub',
      category: 'web iot',
      categoryLabel: 'IoT / Web',
      colorHex: '#06b6d4',
      description:
        'Smart home control dashboard for managing lights, fans, and connected appliances with clean, responsive device cards.',
      features: [
        'Room-by-room appliance controls for lights and fans',
        'CSS Grid layout adapting cleanly across screen sizes',
        'Clear active/inactive visual device states',
        'Designed for ESP8266 and home automation workflows'
      ],
      tech: ['IoT Design', 'CSS Grid', 'Responsive'],
      codeSample: '',
      liveUrl: 'https://codewithsamarthx.github.io/Smart-Home-Hub/',
      githubUrl: 'https://github.com/codewithsamarthx/Smart-Home-Hub',
      repoSlug: 'codewithsamarthx/Smart-Home-Hub',
      featured: false
    },
    {
      id: 'cloud',
      title: 'Cloud Storage UI',
      category: 'ui',
      categoryLabel: 'UI / UX',
      colorHex: '#f43f5e',
      description:
        'Cloud-storage themed interface featuring animated folder interactions and clean file management layout patterns.',
      features: [
        'Animated folder and file card interactions',
        'Structured sidebar navigation and storage breakdown',
        'Clean visual hierarchy for file browsing',
        'Pure CSS animations and responsive layout'
      ],
      tech: ['UI Design', 'Animation', 'CSS Layout'],
      codeSample: '',
      liveUrl: 'https://codewithsamarthx.github.io/Cloud-Storage-/',
      githubUrl: 'https://github.com/codewithsamarthx/Cloud-Storage-',
      repoSlug: 'codewithsamarthx/Cloud-Storage-',
      featured: false
    }
  ],
  articles: [
    {
      id: 'retry',
      tag: 'engineering',
      readTime: '8 min',
      date: 'Jan 14, 2025',
      title: 'Designing resilient retry logic for flaky APIs',
      excerpt: 'Exponential backoff, jitter, and circuit breakers — a practical pattern for unreliable upstreams.',
      summary:
        'Network calls fail in bursts. Retrying immediately creates thundering herds; combining exponential backoff with randomized jitter keeps downstream services healthy.',
      points: [
        'Only retry idempotent requests (GET, PUT, or keyed POSTs) on transient 5xx/429 responses.',
        'Multiply delay exponentially (base * 2^attempt) and add random jitter so clients spread out.',
        'Cap maximum attempts and total timeout budget so UI callers fail fast instead of hanging.'
      ]
    },
    {
      id: 'dp',
      tag: 'dsa',
      readTime: '12 min',
      date: 'Jan 7, 2025',
      title: 'I finally understood dynamic programming',
      excerpt: 'Memoization first, tabulation second, and recognizing overlapping subproblems cleanly.',
      summary:
        'Dynamic programming stops feeling abstract once you separate state definition from transitions. Start top-down with a clear recurrence, memoize repeated states, then convert to bottom-up.',
      points: [
        'Identify the minimal state parameters needed to uniquely describe a subproblem.',
        'Write the plain recursive relation first and verify base cases before optimizing.',
        'Cache computed states in a map or array; optimize space only after correctness is proven.'
      ]
    },
    {
      id: 'weekend',
      tag: 'builds',
      readTime: '5 min',
      date: 'Dec 30, 2024',
      title: 'Shipping a side project in 48 hours',
      excerpt: 'Scope discipline, lightweight tooling, and the trade-offs needed to ship working software quickly.',
      summary:
        'The fastest way to finish a weekend build is cutting scope early. Pick one core user loop, use familiar tools, and deploy live before polishing edge cases.',
      points: [
        'Define a single end-to-end happy path that works completely on day one.',
        'Prefer lightweight stacks you know well over learning multiple new tools at once.',
        'Ship live early so real usage guides what to refine next.'
      ]
    },
    {
      id: 'terminal',
      tag: 'tooling',
      readTime: '6 min',
      date: 'Dec 22, 2024',
      title: 'My terminal setup for shipping fast',
      excerpt: 'Shell aliases, workflow automations, and Python utilities that cut repetitive daily friction.',
      summary:
        'Small command-line habits compound quickly. A clean prompt, Git shortcuts, and automated scripts eliminate context-switching overhead across daily tasks.',
      points: [
        'Alias frequent Git status, diff, and branch workflows to short commands.',
        'Keep project scripts consistent so building and verifying require zero guesswork.',
        'Automate repetitive file organization and reporting with Python utilities.'
      ]
    },
    {
      id: 'junior',
      tag: 'career',
      readTime: '9 min',
      date: 'Dec 15, 2024',
      title: 'What I wish I knew as a junior dev',
      excerpt: 'Asking sharper questions, owning edge cases early, and communicating clearly across teams.',
      summary:
        'Technical skill opens the door, but engineering maturity comes from clear communication, reading existing codebases carefully, and owning issues end to end.',
      points: [
        'Reproduce issues cleanly and share exact steps before asking for help.',
        'Read surrounding modules to match existing conventions rather than reinventing patterns.',
        'Document trade-offs and edge cases clearly in pull requests and commit messages.'
      ]
    },
    {
      id: 'caching',
      tag: 'web',
      readTime: '7 min',
      date: 'Dec 8, 2024',
      title: 'Caching done right: CDN to service worker',
      excerpt: 'Layered caching strategies that absorb traffic spikes and keep web apps fast when origin lags.',
      summary:
        'Effective caching layers work together: immutable asset hashes at the CDN edge, short stale-while-revalidate headers on APIs, and graceful offline fallbacks in the browser.',
      points: [
        'Serve versioned static assets with long Cache-Control max-age and immutable directives.',
        'Use stale-while-revalidate so users see instant responses while fresh data loads silently.',
        'Always design cache invalidation paths before enabling aggressive caching.'
      ]
    }
  ],
  snippets: [
    {
      id: 'debounce',
      title: 'Debounce',
      lang: 'javascript',
      code: `const debounce = (fn, ms = 300) => {\n  let t;\n  return (...args) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), ms);\n  };\n};\n\n// usage\nconst onSearch = debounce(q => fetch(\`/api?q=\${q}\`), 400);\ninput.addEventListener('input', e => onSearch(e.target.value));`
    },
    {
      id: 'fetch-timeout',
      title: 'Fetch with timeout',
      lang: 'javascript',
      code: `const fetchWithTimeout = (url, opts = {}, ms = 8000) =>\n  Promise.race([\n    fetch(url, opts),\n    new Promise((_, reject) =>\n      setTimeout(() => reject(new Error('timeout')), ms)\n    )\n  ]);\n\n// usage\ntry {\n  const r = await fetchWithTimeout('/api/users', {}, 5000);\n  const users = await r.json();\n} catch (e) {\n  console.error('request failed:', e.message);\n}`
    },
    {
      id: 'group-by',
      title: 'Group by',
      lang: 'javascript',
      code: `const groupBy = (arr, key) =>\n  arr.reduce((acc, item) => {\n    const k = typeof key === 'function' ? key(item) : item[key];\n    (acc[k] ||= []).push(item);\n    return acc;\n  }, {});\n\n// usage\nconst byRole = groupBy(users, u => u.role);\n// { admin: [...], editor: [...], viewer: [...] }`
    },
    {
      id: 'retry-backoff',
      title: 'Retry with backoff',
      lang: 'javascript',
      code: `const retry = async (fn, attempts = 3, base = 400) => {\n  for (let i = 0; i < attempts; i++) {\n    try {\n      return await fn();\n    } catch (e) {\n      if (i === attempts - 1) throw e;\n      const delay = base * 2 ** i + Math.random() * 100;\n      await new Promise(r => setTimeout(r, delay));\n    }\n  }\n};\n\n// usage\nconst data = await retry(() => fetch('/flaky').then(r => r.json()));`
    }
  ]
};

(function () {
  const STORAGE_KEY = 'samarth_portfolio_cms_v1';

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(window.PORTFOLIO_DEFAULTS));
  }

  function getData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaults();
      const parsed = JSON.parse(raw);
      const base = cloneDefaults();
      return {
        profile: Object.assign({}, base.profile, parsed.profile || {}),
        projects: Array.isArray(parsed.projects) ? parsed.projects : base.projects,
        articles: Array.isArray(parsed.articles) ? parsed.articles : base.articles,
        snippets: Array.isArray(parsed.snippets) ? parsed.snippets : base.snippets
      };
    } catch (_) {
      return cloneDefaults();
    }
  }

  async function api(method, url, body) {
    const opts = { method, headers: {}, credentials: 'same-origin' };
    if (body !== undefined) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(url, opts);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(json.error || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return json;
  }

  function slugify(str) {
    return String(str || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 32) || 'item';
  }

  async function getBackendMode() {
    if (window.PortfolioConfig) await window.PortfolioConfig.hydrateFromServer();
    if (window.SupabaseClient && window.SupabaseClient.isConfigured()) return 'supabase';
    if (window.location.protocol !== 'file:') return 'api';
    return 'local';
  }

  async function loadLive() {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      try {
        const data = await window.SupabaseClient.getPortfolio();
        return { mode: 'supabase', data };
      } catch (err) {
        console.warn('Supabase read fallback:', err.message);
      }
    }
    if (mode === 'api') {
      try {
        const data = await api('GET', '/api/portfolio');
        return { mode: 'api', data };
      } catch (_) {}
    }
    return { mode: 'local', data: getData() };
  }

  async function submitContact(payload) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      await window.SupabaseClient.rest('POST', 'contact_messages', {
        name: payload.name,
        email: payload.email,
        subject: payload.subject || '',
        message: payload.message,
        status: 'unread'
      });
      return { ok: true };
    }
    if (mode === 'api') {
      return api('POST', '/api/contact', payload);
    }
    throw new Error('Connect Supabase or run "node server/server.js" to save messages.');
  }

  async function subscribeEmail(email) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      await window.SupabaseClient.rest('POST', 'subscribers?on_conflict=email', { email }, {
        prefer: 'resolution=ignore-duplicates,return=minimal'
      });
      return { ok: true };
    }
    if (mode === 'api') {
      return api('POST', '/api/subscribe', { email });
    }
    return { ok: true };
  }

  async function login(identifier, password) {
    const mode = await getBackendMode();
    if (mode === 'supabase') return window.SupabaseClient.signIn(identifier, password);
    if (mode === 'api') return api('POST', '/api/auth/login', { username: identifier, password });
    throw new Error('Authentication requires Supabase or local Node server.');
  }

  async function logout() {
    const mode = await getBackendMode();
    if (mode === 'supabase') return window.SupabaseClient.signOut();
    if (mode === 'api') return api('POST', '/api/auth/logout');
    return { ok: true };
  }

  async function authMe() {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      const res = await window.SupabaseClient.getAuthUser();
      return { ...res, mode };
    }
    if (mode === 'api') {
      const res = await api('GET', '/api/auth/me');
      return { ...res, mode };
    }
    const err = new Error('Backend required');
    err.status = 401;
    throw err;
  }

  async function updatePassword(currentPassword, newPassword) {
    const mode = await getBackendMode();
    if (mode === 'supabase') return window.SupabaseClient.updatePassword(newPassword);
    return api('POST', '/api/auth/password', { currentPassword, newPassword });
  }

  async function saveProfile(profile) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      const rows = Object.entries(profile).map(([key, value]) => ({ key, value: String(value ?? '') }));
      await window.SupabaseClient.rest('POST', 'profile_settings?on_conflict=key', rows, {
        auth: true,
        prefer: 'resolution=merge-duplicates,return=minimal'
      });
      const live = await window.SupabaseClient.getPortfolio();
      return { ok: true, profile: live.profile };
    }
    return api('PUT', '/api/admin/profile', profile);
  }

  async function saveArticle(id, payload, isNew) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      const finalId = id || `${slugify(payload.title)}-${Date.now().toString(36).slice(-4)}`;
      const row = {
        id: finalId,
        tag: payload.tag,
        read_time: payload.readTime,
        date: payload.date,
        title: payload.title,
        excerpt: payload.excerpt,
        summary: payload.summary,
        points: payload.points || []
      };
      if (isNew) {
        row.sort_order = -Math.floor(Date.now() / 1000);
        await window.SupabaseClient.rest('POST', 'articles', row, { auth: true });
      } else {
        await window.SupabaseClient.rest('PATCH', `articles?id=eq.${encodeURIComponent(finalId)}`, row, { auth: true });
      }
      return { articles: (await window.SupabaseClient.getPortfolio()).articles };
    }
    return isNew
      ? api('POST', '/api/admin/articles', payload)
      : api('PUT', `/api/admin/articles/${encodeURIComponent(id)}`, payload);
  }

  async function deleteArticle(id) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      await window.SupabaseClient.rest('DELETE', `articles?id=eq.${encodeURIComponent(id)}`, undefined, { auth: true });
      return { articles: (await window.SupabaseClient.getPortfolio()).articles };
    }
    return api('DELETE', `/api/admin/articles/${encodeURIComponent(id)}`);
  }

  async function reorderArticles(ids) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      await Promise.all(
        ids.map((id, idx) =>
          window.SupabaseClient.rest('PATCH', `articles?id=eq.${encodeURIComponent(id)}`, { sort_order: idx }, { auth: true })
        )
      );
      return { ok: true };
    }
    return api('POST', '/api/admin/articles/reorder', { ids });
  }

  async function saveProject(id, payload, isNew) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      const finalId = id || `${slugify(payload.title)}-${Date.now().toString(36).slice(-4)}`;
      const row = {
        id: finalId,
        title: payload.title,
        category: payload.category,
        category_label: payload.categoryLabel,
        color_hex: payload.colorHex,
        description: payload.description,
        features: payload.features || [],
        tech: payload.tech || [],
        code_sample: payload.codeSample || '',
        live_url: payload.liveUrl || '',
        github_url: payload.githubUrl || '',
        repo_slug: payload.repoSlug || '',
        featured: Boolean(payload.featured)
      };
      if (isNew) {
        await window.SupabaseClient.rest('POST', 'projects', row, { auth: true });
      } else {
        await window.SupabaseClient.rest('PATCH', `projects?id=eq.${encodeURIComponent(finalId)}`, row, { auth: true });
      }
      return { projects: (await window.SupabaseClient.getPortfolio()).projects };
    }
    return isNew
      ? api('POST', '/api/admin/projects', payload)
      : api('PUT', `/api/admin/projects/${encodeURIComponent(id)}`, payload);
  }

  async function deleteProject(id) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      await window.SupabaseClient.rest('DELETE', `projects?id=eq.${encodeURIComponent(id)}`, undefined, { auth: true });
      return { projects: (await window.SupabaseClient.getPortfolio()).projects };
    }
    return api('DELETE', `/api/admin/projects/${encodeURIComponent(id)}`);
  }

  async function saveSnippet(id, payload, isNew) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      const finalId = id || `${slugify(payload.title)}-${Date.now().toString(36).slice(-4)}`;
      const row = { id: finalId, title: payload.title, lang: payload.lang, code: payload.code };
      if (isNew) {
        await window.SupabaseClient.rest('POST', 'snippets', row, { auth: true });
      } else {
        await window.SupabaseClient.rest('PATCH', `snippets?id=eq.${encodeURIComponent(finalId)}`, row, { auth: true });
      }
      return { snippets: (await window.SupabaseClient.getPortfolio()).snippets };
    }
    return isNew
      ? api('POST', '/api/admin/snippets', payload)
      : api('PUT', `/api/admin/snippets/${encodeURIComponent(id)}`, payload);
  }

  async function deleteSnippet(id) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      await window.SupabaseClient.rest('DELETE', `snippets?id=eq.${encodeURIComponent(id)}`, undefined, { auth: true });
      return { snippets: (await window.SupabaseClient.getPortfolio()).snippets };
    }
    return api('DELETE', `/api/admin/snippets/${encodeURIComponent(id)}`);
  }

  async function getMessages() {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      const rows = await window.SupabaseClient.rest('GET', 'contact_messages?select=*&order=id.desc', undefined, { auth: true });
      return { messages: rows || [] };
    }
    return api('GET', '/api/admin/messages');
  }

  async function setMessageStatus(id, status) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      await window.SupabaseClient.rest('PATCH', `contact_messages?id=eq.${id}`, { status }, { auth: true });
      return { ok: true };
    }
    return api('PATCH', `/api/admin/messages/${id}`, { status });
  }

  async function deleteMessage(id) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      await window.SupabaseClient.rest('DELETE', `contact_messages?id=eq.${id}`, undefined, { auth: true });
      return { ok: true };
    }
    return api('DELETE', `/api/admin/messages/${id}`);
  }

  async function getSubscribers() {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      const rows = await window.SupabaseClient.rest('GET', 'subscribers?select=*&order=id.desc', undefined, { auth: true });
      return { subscribers: rows || [] };
    }
    return api('GET', '/api/admin/subscribers');
  }

  async function deleteSubscriber(id) {
    const mode = await getBackendMode();
    if (mode === 'supabase') {
      await window.SupabaseClient.rest('DELETE', `subscribers?id=eq.${id}`, undefined, { auth: true });
      return { ok: true };
    }
    return api('DELETE', `/api/admin/subscribers/${id}`);
  }

  window.PortfolioStore = {
    STORAGE_KEY,
    getData,
    api,
    getBackendMode,
    loadLive,
    submitContact,
    subscribeEmail,
    login,
    logout,
    authMe,
    updatePassword,
    saveProfile,
    saveArticle,
    deleteArticle,
    reorderArticles,
    saveProject,
    deleteProject,
    saveSnippet,
    deleteSnippet,
    getMessages,
    setMessageStatus,
    deleteMessage,
    getSubscribers,
    deleteSubscriber
  };
})();
