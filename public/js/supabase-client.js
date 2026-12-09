/* ============================================================
   SAMARTH.DEV — SUPABASE AUTH + POSTGREST CLIENT
   Lightweight, zero-dependency adapter for Supabase Auth & DB.
   ============================================================ */

(function () {
  'use strict';

  const SESSION_KEY = 'samarth_sb_session_v1';

  function cfg() {
    return window.PortfolioConfig ? window.PortfolioConfig.getConfig() : { supabaseUrl: '', supabaseAnonKey: '' };
  }

  function isConfigured() {
    const c = cfg();
    return Boolean(c.supabaseUrl && c.supabaseAnonKey);
  }

  function readSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch (_) {
      return null;
    }
  }

  function writeSession(sess) {
    if (!sess) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
  }

  async function authRequest(path, method, body, token) {
    const c = cfg();
    const headers = {
      apikey: c.supabaseAnonKey,
      'Content-Type': 'application/json'
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${c.supabaseUrl}/auth/v1/${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(json.error_description || json.msg || json.error || `Auth error (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return json;
  }

  async function ensureToken() {
    const sess = readSession();
    if (!sess || !sess.access_token) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    if (sess.expires_at && sess.expires_at - 30 > nowSec) {
      return sess.access_token;
    }
    if (!sess.refresh_token) {
      writeSession(null);
      return null;
    }
    try {
      const refreshed = await authRequest('token?grant_type=refresh_token', 'POST', {
        refresh_token: sess.refresh_token
      });
      writeSession({
        access_token: refreshed.access_token,
        refresh_token: refreshed.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + (refreshed.expires_in || 3600),
        user: refreshed.user
      });
      return refreshed.access_token;
    } catch (_) {
      writeSession(null);
      return null;
    }
  }

  async function signIn(email, password) {
    const res = await authRequest('token?grant_type=password', 'POST', { email, password });
    writeSession({
      access_token: res.access_token,
      refresh_token: res.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (res.expires_in || 3600),
      user: res.user
    });
    return {
      ok: true,
      user: { id: res.user.id, username: res.user.email }
    };
  }

  async function signOut() {
    const token = await ensureToken();
    if (token) {
      try {
        await authRequest('logout', 'POST', undefined, token);
      } catch (_) {}
    }
    writeSession(null);
    return { ok: true };
  }

  async function getAuthUser() {
    const token = await ensureToken();
    if (!token) {
      const err = new Error('Not authenticated');
      err.status = 401;
      throw err;
    }
    const user = await authRequest('user', 'GET', undefined, token);
    return { ok: true, user: { id: user.id, username: user.email } };
  }

  async function updatePassword(newPassword) {
    const token = await ensureToken();
    if (!token) throw new Error('Not authenticated');
    await authRequest('user', 'PUT', { password: newPassword }, token);
    return { ok: true };
  }

  async function rest(method, pathAndQuery, body, options = {}) {
    const c = cfg();
    const token = options.auth ? await ensureToken() : null;
    if (options.auth && !token) {
      const err = new Error('Authentication required');
      err.status = 401;
      throw err;
    }
    const headers = {
      apikey: c.supabaseAnonKey,
      'Content-Type': 'application/json',
      Prefer: options.prefer || 'return=representation'
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else if (c.supabaseAnonKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${c.supabaseAnonKey}`;
    }
    const res = await fetch(`${c.supabaseUrl}/rest/v1/${pathAndQuery}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const err = new Error((json && (json.message || json.hint || json.error)) || `Supabase error (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return json;
  }

  function mapArticle(r) {
    return {
      id: r.id,
      tag: r.tag,
      readTime: r.read_time,
      date: r.date,
      title: r.title,
      excerpt: r.excerpt,
      summary: r.summary,
      points: Array.isArray(r.points) ? r.points : []
    };
  }

  function mapProject(r) {
    return {
      id: r.id,
      title: r.title,
      category: r.category,
      categoryLabel: r.category_label,
      colorHex: r.color_hex,
      description: r.description,
      features: Array.isArray(r.features) ? r.features : [],
      tech: Array.isArray(r.tech) ? r.tech : [],
      codeSample: r.code_sample || '',
      liveUrl: r.live_url || '',
      githubUrl: r.github_url || '',
      repoSlug: r.repo_slug || '',
      featured: Boolean(r.featured)
    };
  }

  async function getPortfolio() {
    const [profileRows, articleRows, snippetRows, projectRows] = await Promise.all([
      rest('GET', 'profile_settings?select=key,value'),
      rest('GET', 'articles?select=*&order=sort_order.asc'),
      rest('GET', 'snippets?select=*&order=sort_order.asc'),
      rest('GET', 'projects?select=*&order=featured.desc,sort_order.asc')
    ]);
    const profile = {};
    (profileRows || []).forEach(r => { profile[r.key] = r.value; });
    return {
      profile,
      articles: (articleRows || []).map(mapArticle),
      snippets: (snippetRows || []).map(s => ({ id: s.id, title: s.title, lang: s.lang, code: s.code })),
      projects: (projectRows || []).map(mapProject)
    };
  }

  window.SupabaseClient = {
    isConfigured,
    signIn,
    signOut,
    getAuthUser,
    updatePassword,
    rest,
    getPortfolio
  };
})();
