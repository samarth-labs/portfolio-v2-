/* ============================================================
   SAMARTH.DEV — CLIENT CONFIGURATION
   Paste your Supabase Project URL & Anon Key below for static
   deployments (GitHub Pages / Vercel / Netlify), OR set
   SUPABASE_URL & SUPABASE_ANON_KEY in .env when running Node.
   ============================================================ */

(function () {
  const CFG_KEY = 'samarth_supabase_cfg_v1';

  const staticDefaults = {
    supabaseUrl: 'https://pvzqdplkemsfakuoiyxw.supabase.co',
    supabaseAnonKey: 'sb_publishable_kueOYAZFK3nAiNUduitPpg_KzqcZrhN'
  };

  function getConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
      return {
        supabaseUrl: (saved.supabaseUrl || staticDefaults.supabaseUrl || '').replace(/\/+$/, ''),
        supabaseAnonKey: (saved.supabaseAnonKey || staticDefaults.supabaseAnonKey || '').trim()
      };
    } catch (_) {
      return { ...staticDefaults };
    }
  }

  function saveConfig(cfg) {
    localStorage.setItem(
      CFG_KEY,
      JSON.stringify({
        supabaseUrl: (cfg.supabaseUrl || '').trim().replace(/\/+$/, ''),
        supabaseAnonKey: (cfg.supabaseAnonKey || '').trim()
      })
    );
  }

  function clearConfig() {
    localStorage.removeItem(CFG_KEY);
  }

  async function hydrateFromServer() {
    if (window.location.protocol === 'file:') return getConfig();
    const curr = getConfig();
    if (curr.supabaseUrl && curr.supabaseAnonKey) return curr;
    try {
      const res = await fetch('/api/config', { cache: 'no-store' });
      if (!res.ok) return curr;
      const srv = await res.json();
      if (srv.supabaseUrl && srv.supabaseAnonKey) {
        staticDefaults.supabaseUrl = srv.supabaseUrl.replace(/\/+$/, '');
        staticDefaults.supabaseAnonKey = srv.supabaseAnonKey.trim();
        return {
          supabaseUrl: staticDefaults.supabaseUrl,
          supabaseAnonKey: staticDefaults.supabaseAnonKey
        };
      }
    } catch (_) {}
    return curr;
  }

  window.PortfolioConfig = {
    CFG_KEY,
    getConfig,
    saveConfig,
    clearConfig,
    hydrateFromServer
  };
})();
