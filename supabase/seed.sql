-- ============================================================
-- SAMARTH.DEV PORTFOLIO — SUPABASE INITIAL SEED DATA
-- Run after supabase/schema.sql in Supabase SQL Editor
-- ============================================================

insert into public.profile_settings (key, value) values
  ('statusText', 'Open to opportunities'),
  ('heroHeadline', 'Engineering reliable software across <span class="text-accent">web, AI &amp; IoT.</span>'),
  ('heroBio', 'I''m <strong style="color:var(--text)">Samarth Nagpure</strong>, a software developer in Yeola, Nashik. I design and ship responsive web interfaces, Java desktop systems, conversational AI apps, and hardware-connected dashboards.'),
  ('aboutTitle', 'Turning ideas into dependable software.'),
  ('aboutParagraph1', 'I''m Samarth Nagpure, a developer focused on building interfaces and systems that feel fast, predictable, and purposeful — spanning browser OS simulations, AI assistants, Java/MySQL business software, and IoT monitoring dashboards.'),
  ('aboutParagraph2', 'Press Cmd+K (or Ctrl+K) anywhere on the site to jump between projects, switch themes, or copy contact details.'),
  ('email', 'samarthnagpure47@gmail.com'),
  ('githubUrl', 'https://github.com/samarth-labs'),
  ('githubUsername', 'samarth-labs'),
  ('linkedinUrl', 'https://www.linkedin.com/in/samarth-nagpure-30943b259'),
  ('instagramUrl', 'https://www.instagram.com/hey_sam.in?dlrf=MTBqNmc2ZzUzNTl5ZA=='),
  ('instagramHandle', '@hey_sam.in'),
  ('twitterUrl', ''),
  ('websiteUrl', ''),
  ('locationText', 'Yeola, Nashik')
on conflict (key) do update set value = excluded.value;

insert into public.articles (id, tag, read_time, date, title, excerpt, summary, points, sort_order) values
  ('retry', 'engineering', '8 min', 'Jan 14, 2025', 'Designing resilient retry logic for flaky APIs',
   'Exponential backoff, jitter, and circuit breakers — a practical pattern for unreliable upstreams.',
   'Network calls fail in bursts. Retrying immediately creates thundering herds; combining exponential backoff with randomized jitter keeps downstream services healthy.',
   '["Only retry idempotent requests (GET, PUT, or keyed POSTs) on transient 5xx/429 responses.","Multiply delay exponentially (base * 2^attempt) and add random jitter so clients spread out.","Cap maximum attempts and total timeout budget so UI callers fail fast instead of hanging."]'::jsonb, 0),
  ('dp', 'dsa', '12 min', 'Jan 7, 2025', 'I finally understood dynamic programming',
   'Memoization first, tabulation second, and recognizing overlapping subproblems cleanly.',
   'Dynamic programming stops feeling abstract once you separate state definition from transitions. Start top-down with a clear recurrence, memoize repeated states, then convert to bottom-up.',
   '["Identify the minimal state parameters needed to uniquely describe a subproblem.","Write the plain recursive relation first and verify base cases before optimizing.","Cache computed states in a map or array; optimize space only after correctness is proven."]'::jsonb, 1),
  ('weekend', 'builds', '5 min', 'Dec 30, 2024', 'Shipping a side project in 48 hours',
   'Scope discipline, lightweight tooling, and the trade-offs needed to ship working software quickly.',
   'The fastest way to finish a weekend build is cutting scope early. Pick one core user loop, use familiar tools, and deploy live before polishing edge cases.',
   '["Define a single end-to-end happy path that works completely on day one.","Prefer lightweight stacks you know well over learning multiple new tools at once.","Ship live early so real usage guides what to refine next."]'::jsonb, 2),
  ('terminal', 'tooling', '6 min', 'Dec 22, 2024', 'My terminal setup for shipping fast',
   'Shell aliases, workflow automations, and Python utilities that cut repetitive daily friction.',
   'Small command-line habits compound quickly. A clean prompt, Git shortcuts, and automated scripts eliminate context-switching overhead across daily tasks.',
   '["Alias frequent Git status, diff, and branch workflows to short commands.","Keep project scripts consistent so building and verifying require zero guesswork.","Automate repetitive file organization and reporting with Python utilities."]'::jsonb, 3),
  ('junior', 'career', '9 min', 'Dec 15, 2024', 'What I wish I knew as a junior dev',
   'Asking sharper questions, owning edge cases early, and communicating clearly across teams.',
   'Technical skill opens the door, but engineering maturity comes from clear communication, reading existing codebases carefully, and owning issues end to end.',
   '["Reproduce issues cleanly and share exact steps before asking for help.","Read surrounding modules to match existing conventions rather than reinventing patterns.","Document trade-offs and edge cases clearly in pull requests and commit messages."]'::jsonb, 4),
  ('caching', 'web', '7 min', 'Dec 8, 2024', 'Caching done right: CDN to service worker',
   'Layered caching strategies that absorb traffic spikes and keep web apps fast when origin lags.',
   'Effective caching layers work together: immutable asset hashes at the CDN edge, short stale-while-revalidate headers on APIs, and graceful offline fallbacks in the browser.',
   '["Serve versioned static assets with long Cache-Control max-age and immutable directives.","Use stale-while-revalidate so users see instant responses while fresh data loads silently.","Always design cache invalidation paths before enabling aggressive caching."]'::jsonb, 5)
on conflict (id) do nothing;

insert into public.snippets (id, title, lang, code, sort_order) values
  ('debounce', 'Debounce', 'javascript', E'const debounce = (fn, ms = 300) => {\n  let t;\n  return (...args) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), ms);\n  };\n};\n\n// usage\nconst onSearch = debounce(q => fetch(`/api?q=${q}`), 400);\ninput.addEventListener(\'input\', e => onSearch(e.target.value));', 0),
  ('fetch-timeout', 'Fetch with timeout', 'javascript', E'const fetchWithTimeout = (url, opts = {}, ms = 8000) =>\n  Promise.race([\n    fetch(url, opts),\n    new Promise((_, reject) =>\n      setTimeout(() => reject(new Error(\'timeout\')), ms)\n    )\n  ]);\n\n// usage\ntry {\n  const r = await fetchWithTimeout(\'/api/users\', {}, 5000);\n  const users = await r.json();\n} catch (e) {\n  console.error(\'request failed:\', e.message);\n}', 1),
  ('group-by', 'Group by', 'javascript', E'const groupBy = (arr, key) =>\n  arr.reduce((acc, item) => {\n    const k = typeof key === \'function\' ? key(item) : item[key];\n    (acc[k] ||= []).push(item);\n    return acc;\n  }, {});\n\n// usage\nconst byRole = groupBy(users, u => u.role);\n// { admin: [...], editor: [...], viewer: [...] }', 2),
  ('retry-backoff', 'Retry with backoff', 'javascript', E'const retry = async (fn, attempts = 3, base = 400) => {\n  for (let i = 0; i < attempts; i++) {\n    try {\n      return await fn();\n    } catch (e) {\n      if (i === attempts - 1) throw e;\n      const delay = base * 2 ** i + Math.random() * 100;\n      await new Promise(r => setTimeout(r, delay));\n    }\n  }\n};\n\n// usage\nconst data = await retry(() => fetch(\'/flaky\').then(r => r.json()));', 3)
on conflict (id) do nothing;

insert into public.projects (id, title, category, category_label, color_hex, description, features, tech, code_sample, live_url, github_url, repo_slug, featured, sort_order) values
  ('nexsera', 'NEXSERA Chat Bot', 'ai web', 'AI / Web', '#8b5cf6',
   'Intelligent AI-powered chatbot simulating natural conversations with real-time message rendering, responsive conversational UI, and context-aware conversation management.',
   '["Real-time message rendering with clean conversational layout","Context-aware multi-turn prompt handling via API integration","Responsive interface tuned for both desktop and mobile browsers","Lightweight vanilla JavaScript architecture with fast load times"]'::jsonb,
   '["JavaScript","API Integration","Frontend","Responsive"]'::jsonb,
   '', 'https://nexsera.netlify.app/', 'https://github.com/codewithsamarthx/Ai-chat-bot', 'codewithsamarthx/Ai-chat-bot', true, 0),
  ('nxr', 'NXr Vault OS', 'web ui', 'Web / UI', '#3b82f6',
   'OS-inspired web interface for a secure vault system. Desktop-like environment with window management, taskbar, and encrypted file storage UI.',
   '["Interactive multi-window desktop environment in the browser","Custom taskbar, app launcher, and state management","Vault-inspired file organization and access UI","Smooth CSS transitions and modular JavaScript controls"]'::jsonb,
   '["HTML/CSS","JavaScript","OS UI"]'::jsonb,
   '', 'https://samarth-labs.github.io/NXr-Vault-OS/', 'https://github.com/samarth-labs/NXr-Vault-OS', 'samarth-labs/NXr-Vault-OS', false, 1),
  ('waste', 'Smart Waste Management', 'web iot', 'Web / IoT', '#10b981',
   'IoT-integrated waste management dashboard with real-time bin level monitoring, route optimization visualization, and smart city analytics.',
   '["Live status indicators for distributed smart waste bins","Collection route visibility and threshold alerts","Clean analytical cards for municipal monitoring","Mobile-friendly dashboard layout"]'::jsonb,
   '["IoT","Dashboard","Responsive"]'::jsonb,
   '', 'https://samarth-labs.github.io/smart-waste-management-system/', 'https://github.com/samarth-labs/smart-waste-management-system', 'samarth-labs/smart-waste-management-system', false, 2),
  ('billing', 'Billing Software', 'desktop', 'Desktop App', '#f59e0b',
   'Java-based desktop application with Swing UI for streamlined billing, inventory tracking, PDF invoices, and customer management.',
   '["Complete inventory management with stock tracking and alerts","Customer database with purchase history and contact details","Automated invoice generation with printable PDF formats","Sales analytics and reporting dashboard","MySQL backend with relational data integrity"]'::jsonb,
   '["Java","Swing","MySQL","JDBC","iText PDF"]'::jsonb,
   E'// Sample: generate invoice from cart items\npublic Invoice generateInvoice(Customer c, List<CartItem> items) {\n    Invoice inv = new Invoice(c);\n    for (CartItem item : items) {\n        LineItem line = new LineItem(\n            item.getProduct(),\n            item.getQty(),\n            item.getUnitPrice()\n        );\n        inv.addLine(line);\n        inventory.decrement(item.getProduct(), item.getQty());\n    }\n    inv.computeTotals();\n    inv.setInvoiceNo(dao.save(inv));\n    PdfExporter.export(inv, "invoices/" + inv.getInvoiceNo() + ".pdf");\n    return inv;\n}',
   '', 'https://github.com/samarth-labs', '', false, 3),
  ('smarthome', 'Smart Home Hub', 'web iot', 'IoT / Web', '#06b6d4',
   'Smart home control dashboard for managing lights, fans, and connected appliances with clean, responsive device cards.',
   '["Room-by-room appliance controls for lights and fans","CSS Grid layout adapting cleanly across screen sizes","Clear active/inactive visual device states","Designed for ESP8266 and home automation workflows"]'::jsonb,
   '["IoT Design","CSS Grid","Responsive"]'::jsonb,
   '', 'https://codewithsamarthx.github.io/Smart-Home-Hub/', 'https://github.com/codewithsamarthx/Smart-Home-Hub', 'codewithsamarthx/Smart-Home-Hub', false, 4),
  ('cloud', 'Cloud Storage UI', 'ui', 'UI / UX', '#f43f5e',
   'Cloud-storage themed interface featuring animated folder interactions and clean file management layout patterns.',
   '["Animated folder and file card interactions","Structured sidebar navigation and storage breakdown","Clean visual hierarchy for file browsing","Pure CSS animations and responsive layout"]'::jsonb,
   '["UI Design","Animation","CSS Layout"]'::jsonb,
   '', 'https://codewithsamarthx.github.io/Cloud-Storage-/', 'https://github.com/codewithsamarthx/Cloud-Storage-', 'codewithsamarthx/Cloud-Storage-', false, 5)
on conflict (id) do nothing;
