/* ============================================================
   SAMARTH NAGPURE — ADVANCED PORTFOLIO RUNTIME
   Theme, Command Palette (Cmd/Ctrl+K), Spotlight, Clock, Modals
   ============================================================ */

(function () {
  'use strict';

  /* ============ 3-STATE THEME TOGGLE ============ */
  const THEME_KEY = 'devlog-theme';
  const html = document.documentElement;
  const themeButtons = document.querySelectorAll('.theme-pill button');

  function setTheme(theme) {
    if (!['light', 'dim', 'dark'].includes(theme)) theme = 'dark';
    html.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) { }
    themeButtons.forEach(b => b.classList.toggle('active', b.dataset.set === theme));
  }
  window.setPortfolioTheme = setTheme;

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
  } catch (_) { }
  setTheme(savedTheme);

  themeButtons.forEach(b => {
    b.addEventListener('click', () => setTheme(b.dataset.set));
  });

  /* ============ LIVE IST CLOCK ============ */
  function updateClocks() {
    const els = document.querySelectorAll('[data-ist-clock]');
    if (!els.length) return;
    try {
      const now = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      els.forEach(el => { el.textContent = `${now} IST`; });
    } catch (_) {
      els.forEach(el => { el.textContent = 'IST'; });
    }
  }
  updateClocks();
  setInterval(updateClocks, 30000);

  /* ============ CURSOR SPOTLIGHT TRACKING ============ */
  document.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.spotlight-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });

  /* ============ MOBILE MENU ============ */
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.add('hidden');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      menuBtn.setAttribute('aria-expanded', String(!isHidden));
    });
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) closeMenu();
    });
  }

  /* ============ READING PROGRESS & BACK TO TOP ============ */
  const progress = document.getElementById('progress');
  const backToTop = document.getElementById('backToTop');

  function updateScrollUI() {
    const top = window.scrollY;
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (top / h) * 100 : 0) + '%';
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', top > 420);
    }
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateScrollUI();
        if (typeof window.onPortfolioScroll === 'function') {
          window.onPortfolioScroll();
        }
        ticking = false;
      });
      ticking = true;
    }
  });
  updateScrollUI();

  /* ============ REVEAL ON SCROLL ============ */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
  );
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ============ TOAST ============ */
  window.toast = function toast(msg, type = 'info') {
    const wrap = document.getElementById('toasts');
    if (!wrap) return;
    const t = document.createElement('div');
    t.className = 'toast';
    const color =
      type === 'success' ? '#3b82f6' : type === 'error' ? '#ef4444' : 'var(--primary)';
    t.innerHTML = `<span style="width:7px;height:7px;border-radius:50%;background:${color};flex-shrink:0"></span><span>${msg}</span>`;
    wrap.appendChild(t);
    setTimeout(() => {
      t.classList.add('out');
      t.addEventListener('animationend', () => t.remove());
    }, 2600);
  };

  /* ============ COPY CLIPBOARD HELPER ============ */
  window.copyText = async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    if (successMsg) window.toast(successMsg, 'success');
  };

  /* ============ COPY-FLASH CODE BLOCKS ============ */
  const COPY_ICON =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  const CHECK_ICON =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg>';

  window.wireCopyButton = function wireCopyButton(block) {
    const btn = block.querySelector('.copy-btn');
    const codeEl = block.querySelector('code');
    if (!btn || !codeEl) return;
    const code = codeEl.textContent;

    btn.addEventListener('click', async () => {
      await window.copyText(code);
      block.classList.add('flash');
      btn.classList.add('copied');
      btn.innerHTML = `${CHECK_ICON} copied`;
      setTimeout(() => {
        block.classList.remove('flash');
        btn.classList.remove('copied');
        btn.innerHTML = `${COPY_ICON} copy`;
      }, 1400);
      window.toast('Snippet copied to clipboard', 'success');
    });
  };

  document.querySelectorAll('.code-block[data-code]').forEach(window.wireCopyButton);

  /* ============ COMMAND PALETTE (Cmd/Ctrl + K) ============ */
  const cmdOverlay = document.createElement('div');
  cmdOverlay.className = 'cmd-overlay';
  cmdOverlay.setAttribute('role', 'dialog');
  cmdOverlay.setAttribute('aria-modal', 'true');
  cmdOverlay.setAttribute('aria-label', 'Quick command palette');
  cmdOverlay.innerHTML = `
    <div class="cmd-dialog card rounded-2xl w-full max-w-lg overflow-hidden">
      <div class="flex items-center gap-3 px-4 py-3 border-b" style="border-color:var(--border)">
        <svg class="w-4 h-4 shrink-0" style="color:var(--text-muted)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <input id="cmdInput" type="text" placeholder="Type a command or search..." autocomplete="off"
          class="flex-1 bg-transparent outline-none text-sm" style="color:var(--text)" />
        <span class="kbd">ESC</span>
      </div>
      <div id="cmdList" class="p-2 max-h-80 overflow-y-auto space-y-0.5"></div>
      <div class="px-4 py-2.5 border-t flex items-center justify-between text-[11px]" style="border-color:var(--border);color:var(--text-muted)">
        <span>Navigate portfolio &amp; actions</span>
        <span>↑↓ select · ↵ run</span>
      </div>
    </div>
  `;
  document.body.appendChild(cmdOverlay);

  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  let selectedIdx = 0;

  const commands = [
    { group: 'Navigate', label: 'Go to Home', hint: 'index.html', run: () => { window.location.href = 'index.html'; } },
    { group: 'Navigate', label: 'Browse All Projects', hint: 'projects.html', run: () => { window.location.href = 'projects.html'; } },
    { group: 'Navigate', label: 'Open Contact Page', hint: 'contact.html', run: () => { window.location.href = 'contact.html'; } },
    { group: 'Navigate', label: 'Admin Login', hint: 'login.html', run: () => { window.location.href = 'login.html'; } },
    { group: 'Navigate', label: 'Open Admin CMS', hint: 'admin.html', run: () => { window.location.href = 'admin.html'; } },
    { group: 'Navigate', label: 'Jump to Code Snippets', hint: '#snippets', run: () => { window.location.href = 'index.html#snippets'; } },
    { group: 'Navigate', label: 'Jump to GitHub Stats', hint: '#github', run: () => { window.location.href = 'index.html#github'; } },
    { group: 'Actions', label: 'Copy Email Address', hint: 'samarthnagpure47@gmail.com', run: () => { window.copyText('samarthnagpure47@gmail.com', 'Email copied to clipboard'); } },
    { group: 'Actions', label: 'Switch Theme: Dark', hint: 'Obsidian Black', run: () => { setTheme('dark'); window.toast('Theme switched to Dark'); } },
    { group: 'Actions', label: 'Switch Theme: Dim', hint: 'Midnight Navy', run: () => { setTheme('dim'); window.toast('Theme switched to Dim'); } },
    { group: 'Actions', label: 'Switch Theme: Light', hint: 'Studio White', run: () => { setTheme('light'); window.toast('Theme switched to Light'); } },
    { group: 'Social', label: 'Open GitHub Profile', hint: '@samarth-labs', run: () => { window.open('https://github.com/samarth-labs', '_blank', 'noopener'); } },
    { group: 'Social', label: 'Open LinkedIn Profile', hint: 'Samarth Nagpure', run: () => { window.open('https://www.linkedin.com/in/samarth-nagpure-30943b259', '_blank', 'noopener'); } },
    { group: 'Social', label: 'Open Instagram', hint: '@hey_sam.in', run: () => { window.open('https://www.instagram.com/hey_sam.in?dlrf=MTBqNmc2ZzUzNTl5ZA==', '_blank', 'noopener'); } }
  ];

  function getFiltered() {
    const q = (cmdInput.value || '').trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(c =>
      c.label.toLowerCase().includes(q) ||
      c.hint.toLowerCase().includes(q) ||
      c.group.toLowerCase().includes(q)
    );
  }

  function renderCmdList() {
    const items = getFiltered();
    if (selectedIdx >= items.length) selectedIdx = 0;
    if (!items.length) {
      cmdList.innerHTML = `<div class="px-3 py-6 text-center text-xs" style="color:var(--text-muted)">No matching commands found.</div>`;
      return;
    }
    cmdList.innerHTML = items.map((item, idx) => `
      <button type="button" class="cmd-item ${idx === selectedIdx ? 'selected' : ''}" data-cmd-idx="${idx}">
        <span class="flex items-center gap-2.5">
          <span class="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded" style="background:var(--surface-2);color:var(--primary)">${item.group}</span>
          <span class="font-medium">${item.label}</span>
        </span>
        <span class="font-mono text-[11px] truncate max-w-[160px]" style="color:var(--text-muted)">${item.hint}</span>
      </button>
    `).join('');

    cmdList.querySelectorAll('[data-cmd-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = items[Number(btn.dataset.cmdIdx)];
        closeCmd();
        if (item) item.run();
      });
    });
  }

  function openCmd() {
    cmdInput.value = '';
    selectedIdx = 0;
    renderCmdList();
    cmdOverlay.classList.add('show');
    setTimeout(() => cmdInput.focus(), 40);
  }

  function closeCmd() {
    cmdOverlay.classList.remove('show');
  }

  document.querySelectorAll('[data-cmd-open]').forEach(btn => btn.addEventListener('click', openCmd));
  cmdOverlay.addEventListener('click', (e) => {
    if (e.target === cmdOverlay) closeCmd();
  });

  cmdInput.addEventListener('input', () => {
    selectedIdx = 0;
    renderCmdList();
  });

  cmdInput.addEventListener('keydown', (e) => {
    const items = getFiltered();
    if (!items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % items.length;
      renderCmdList();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + items.length) % items.length;
      renderCmdList();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = items[selectedIdx];
      closeCmd();
      if (item) item.run();
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      cmdOverlay.classList.contains('show') ? closeCmd() : openCmd();
    } else if (e.key === 'Escape' && cmdOverlay.classList.contains('show')) {
      closeCmd();
    }
  });

  /* ============ YEAR ============ */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
