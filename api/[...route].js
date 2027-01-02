import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DB_FILE = path.join('/tmp', 'kenweb-studio-db.json');
const SERVER_STARTED_AT = Date.now();

const DEFAULT_DB = {
  users: [],
  sessions: {},
  projects: {},
  publishedSites: {},
  assets: [],
  submissions: [],
  events: [],
};

const RESERVED_SUBDOMAINS = new Set([
  'www', 'api', 'admin', 'app', 'mail', 'smtp', 'ftp', 'ns1', 'ns2',
  'cdn', 'static', 'assets', 'support', 'help', 'docs', 'blog', 'status',
]);

function readDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      return { ...DEFAULT_DB, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf-8')) };
    }
  } catch {
    // ignore
  }
  return structuredClone(DEFAULT_DB);
}

function writeDb(db) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db), 'utf-8');
  } catch {
    // ignore
  }
}

function logEvent(db, type, summary, actor = 'system') {
  if (!Array.isArray(db.events)) db.events = [];
  db.events.unshift({
    id: `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    type,
    summary,
    actor,
    timestamp: new Date().toISOString(),
  });
  if (db.events.length > 100) db.events = db.events.slice(0, 100);
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 32).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

function analyzeSeo(payload) {
  const { title = '', description = '', keyphrase = '', slug = 'index.html', textContent = '', headings = [], imagesCount = 0, imagesWithAlt = 0 } = payload || {};
  const checks = [];
  let score = 0;
  const kw = keyphrase.trim().toLowerCase();
  const titleLen = title.trim().length;
  const descLen = description.trim().length;
  const wordCount = textContent.trim().split(/\s+/).filter(Boolean).length;

  if (kw.length >= 2) {
    score += 10;
    checks.push({ id: 'kw-set', status: 'good', label: 'Focus keyphrase set', detail: `Targeting "${keyphrase.trim()}".` });
  } else {
    checks.push({ id: 'kw-set', status: 'poor', label: 'Focus keyphrase missing', detail: 'Add a focus keyphrase to score relevance.' });
  }
  if (titleLen >= 40 && titleLen <= 62) {
    score += 15;
    checks.push({ id: 'title-len', status: 'good', label: 'SEO title length is optimal', detail: `${titleLen} characters (ideal: 40–62).` });
  } else if (titleLen > 0) {
    score += 7;
    checks.push({ id: 'title-len', status: 'ok', label: 'SEO title length could be improved', detail: `${titleLen} characters — aim for 40–62.` });
  } else {
    checks.push({ id: 'title-len', status: 'poor', label: 'SEO title is empty', detail: 'Write a compelling title tag.' });
  }
  if (kw && title.toLowerCase().includes(kw)) {
    score += 15;
    checks.push({ id: 'kw-title', status: 'good', label: 'Keyphrase in SEO title', detail: 'Your focus keyphrase appears in the title.' });
  } else if (kw) {
    checks.push({ id: 'kw-title', status: 'poor', label: 'Keyphrase missing from SEO title', detail: `Include "${keyphrase.trim()}" in your title.` });
  }
  if (descLen >= 115 && descLen <= 165) {
    score += 15;
    checks.push({ id: 'desc-len', status: 'good', label: 'Meta description length is ideal', detail: `${descLen} characters (ideal: 115–165).` });
  } else if (descLen > 0) {
    score += 8;
    checks.push({ id: 'desc-len', status: 'ok', label: 'Meta description needs tuning', detail: `${descLen} characters — target 115–165.` });
  } else {
    checks.push({ id: 'desc-len', status: 'poor', label: 'Meta description missing', detail: 'Add a meta description.' });
  }
  if (kw && description.toLowerCase().includes(kw)) {
    score += 10;
    checks.push({ id: 'kw-desc', status: 'good', label: 'Keyphrase in meta description', detail: 'Matching terms get bolded on Google.' });
  } else if (kw) {
    checks.push({ id: 'kw-desc', status: 'ok', label: 'Keyphrase not in meta description', detail: `Mention "${keyphrase.trim()}" naturally.` });
  }
  if (wordCount >= 180) {
    score += 15;
    checks.push({ id: 'word-count', status: 'good', label: 'Strong content length', detail: `${wordCount} words detected.` });
  } else if (wordCount >= 60) {
    score += 8;
    checks.push({ id: 'word-count', status: 'ok', label: 'Moderate content length', detail: `${wordCount} words — 180+ is stronger.` });
  } else {
    checks.push({ id: 'word-count', status: 'poor', label: 'Thin page content', detail: `Only ${wordCount} words.` });
  }
  if (headings.length >= 2) {
    score += 10;
    checks.push({ id: 'headings', status: 'good', label: 'Clear heading hierarchy', detail: `${headings.length} headings found.` });
  } else {
    score += 4;
    checks.push({ id: 'headings', status: 'ok', label: 'Add more section headings', detail: 'Use H1/H2 headings.' });
  }
  if (imagesCount === 0 || imagesWithAlt === imagesCount) {
    score += 10;
    checks.push({ id: 'img-alt', status: 'good', label: 'Image alt attributes complete', detail: imagesCount ? `All ${imagesCount} images have alt text.` : 'No missing alt attributes.' });
  } else {
    score += 4;
    checks.push({ id: 'img-alt', status: 'ok', label: 'Images missing alt text', detail: `${imagesWithAlt}/${imagesCount} images have alt attributes.` });
  }

  const clamped = Math.min(100, score);
  return {
    score: clamped,
    level: clamped >= 75 ? 'good' : clamped >= 45 ? 'ok' : 'poor',
    readability: wordCount >= 80 && headings.length >= 2 ? 'Good' : 'Needs Improvement',
    wordCount,
    slug,
    checks,
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const url = new URL(req.url || '/', `https://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

  try {
    if (pathname === '/api/health') {
      return res.status(200).json({ ok: true, service: 'Kenweb Studio Vercel API', timestamp: new Date().toISOString() });
    }

    if (pathname === '/api/auth/signup' && req.method === 'POST') {
      const { name, email, password, studioName } = body;
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!name || !cleanEmail || String(password || '').length < 6) {
        return res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' });
      }
      const db = readDb();
      if (db.users.some((u) => u.email === cleanEmail)) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }
      const user = {
        id: `usr-${Date.now().toString(36)}`,
        name: String(name).trim(),
        email: cleanEmail,
        studioName: String(studioName || `${name}'s Studio`).trim(),
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      const token = crypto.randomBytes(24).toString('hex');
      db.users.push(user);
      db.sessions[token] = user.id;
      logEvent(db, 'signup', `New account created (${user.email})`, user.name);
      writeDb(db);
      const { passwordHash: _, ...safeUser } = user;
      return res.status(201).json({ user: safeUser, token });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const { email, password } = body;
      const cleanEmail = String(email || '').trim().toLowerCase();
      const db = readDb();
      const user = db.users.find((u) => u.email === cleanEmail);
      if (!user || !verifyPassword(String(password || ''), user.passwordHash)) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      const token = crypto.randomBytes(24).toString('hex');
      db.sessions[token] = user.id;
      logEvent(db, 'login', `User signed in (${user.email})`, user.name);
      writeDb(db);
      const { passwordHash: _, ...safeUser } = user;
      return res.status(200).json({ user: safeUser, token });
    }

    if (pathname === '/api/auth/reset-password' && req.method === 'POST') {
      const { email, newPassword } = body;
      const cleanEmail = String(email || '').trim().toLowerCase();
      const db = readDb();
      const idx = db.users.findIndex((u) => u.email === cleanEmail);
      if (idx < 0) return res.status(404).json({ error: 'No account found for that email.' });
      db.users[idx].passwordHash = hashPassword(newPassword);
      writeDb(db);
      return res.status(200).json({ ok: true });
    }

    if (pathname === '/api/project' && req.method === 'PUT') {
      const { userId = 'default', project } = body;
      const db = readDb();
      db.projects[userId] = project;
      logEvent(db, 'project_save', `Saved "${project?.name || 'Untitled'}"`, userId);
      writeDb(db);
      return res.status(200).json({ ok: true });
    }

    if (pathname === '/api/seo/analyze' && req.method === 'POST') {
      return res.status(200).json(analyzeSeo(body));
    }

    if (pathname === '/api/seo/sitemap.xml') {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://${req.headers.host || 'kenweb.vercel.app'}/index.html</loc></url>\n</urlset>`;
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      return res.status(200).send(xml);
    }

    if (pathname === '/api/seo/robots.txt') {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(200).send(`User-agent: *\nAllow: /\nSitemap: https://${req.headers.host || 'kenweb.vercel.app'}/api/seo/sitemap.xml\n`);
    }

    if (pathname === '/api/stock/search' && req.method === 'GET') {
      const q = (url.searchParams.get('q') || '').trim();
      const limit = Math.min(24, Math.max(6, Number(url.searchParams.get('limit') || 16)));
      if (!q) {
        const r = await fetch(`https://picsum.photos/v2/list?page=1&limit=${limit}`);
        const list = r.ok ? await r.json() : [];
        return res.status(200).json({
          query: '',
          photos: list.map((p) => ({
            id: `picsum-${p.id}`,
            title: `Photo by ${p.author}`,
            author: p.author,
            thumb: `https://picsum.photos/id/${p.id}/600/400`,
            url: `https://picsum.photos/id/${p.id}/1200/800`,
            width: p.width,
            height: p.height,
            source: 'Picsum Free',
          })),
        });
      }
      const wikiUrl =
        `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
        `&gsrnamespace=6&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}` +
        `&gsrlimit=${limit + 6}&prop=imageinfo&iiprop=url|dimensions|mime|user` +
        `&iiurlwidth=900&format=json&origin=*`;
      const wikiRes = await fetch(wikiUrl, { headers: { 'User-Agent': 'KenwebStudio/2.0' } });
      const wikiJson = wikiRes.ok ? await wikiRes.json() : {};
      const photos = Object.values(wikiJson?.query?.pages || {})
        .filter((p) => p?.imageinfo?.[0]?.url && /^image\/(jpeg|png|webp)$/i.test(p.imageinfo[0].mime || '') && (p.imageinfo[0].width || 0) >= 400)
        .slice(0, limit)
        .map((p) => {
          const info = p.imageinfo[0];
          const cleanTitle = String(p.title || 'Photo').replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
          return {
            id: `wiki-${p.pageid}`,
            title: cleanTitle,
            author: info.user || 'Wikimedia Commons',
            thumb: info.thumburl || info.url,
            url: info.thumburl || info.url,
            width: info.width || 1200,
            height: info.height || 800,
            source: 'Wikimedia Free',
          };
        });
      return res.status(200).json({ query: q, photos });
    }

    if (pathname === '/api/stock/download' && req.method === 'GET') {
      const targetUrl = url.searchParams.get('url');
      const name = (url.searchParams.get('name') || 'kenweb-photo').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 60);
      if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) return res.status(400).json({ error: 'Valid URL required.' });
      const imgRes = await fetch(targetUrl, { headers: { 'User-Agent': 'KenwebStudio/2.0' } });
      if (!imgRes.ok) return res.status(502).json({ error: 'Failed to fetch image.' });
      const ct = imgRes.headers.get('content-type') || 'image/jpeg';
      const ext = ct.includes('png') ? 'png' : ct.includes('webp') ? 'webp' : 'jpg';
      const buf = Buffer.from(await imgRes.arrayBuffer());
      res.setHeader('Content-Type', ct);
      res.setHeader('Content-Disposition', `attachment; filename="${name}.${ext}"`);
      return res.status(200).send(buf);
    }

    if (pathname === '/api/contact/submit' && req.method === 'POST') {
      const db = readDb();
      const entry = { id: `sub-${Date.now().toString(36)}`, ...body, receivedAt: new Date().toISOString() };
      db.submissions.unshift(entry);
      writeDb(db);
      return res.status(201).json({ ok: true, submission: entry });
    }

    if (pathname === '/api/sites/check' && req.method === 'GET') {
      const raw = String(url.searchParams.get('subdomain') || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      const db = readDb();
      const reserved = RESERVED_SUBDOMAINS.has(raw) || raw.length < 2;
      const existing = db.publishedSites?.[raw];
      return res.status(200).json({
        subdomain: raw,
        available: !reserved && !existing,
        reserved,
        takenBy: existing ? existing.projectName : null,
        url: raw ? `https://${raw}.benisite.com` : null,
      });
    }

    if (pathname === '/api/sites/publish' && req.method === 'POST') {
      const raw = String(body.subdomain || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (!raw || raw.length < 2 || RESERVED_SUBDOMAINS.has(raw)) {
        return res.status(400).json({ error: 'Please choose a valid subdomain name (min 2 letters/numbers, not reserved).' });
      }
      if (!body.files || typeof body.files !== 'object' || !body.files['index.html']) {
        return res.status(400).json({ error: 'Site HTML bundle is required to publish.' });
      }
      const db = readDb();
      if (!db.publishedSites) db.publishedSites = {};
      db.publishedSites[raw] = {
        subdomain: raw,
        projectName: String(body.projectName || raw),
        ownerEmail: String(body.ownerEmail || ''),
        files: body.files,
        publishedAt: new Date().toISOString(),
      };
      logEvent(db, 'publish', `Published free site to ${raw}.benisite.com`, body.ownerEmail || 'creator');
      writeDb(db);
      return res.status(200).json({
        ok: true,
        subdomain: raw,
        subdomainUrl: `https://${raw}.benisite.com`,
        instantUrl: `https://www.benisite.com/s/${raw}`,
        publishedAt: db.publishedSites[raw].publishedAt,
      });
    }

    if (pathname === '/api/sites' && req.method === 'GET') {
      const db = readDb();
      const sites = Object.values(db.publishedSites || {}).map((s) => ({
        subdomain: s.subdomain,
        projectName: s.projectName,
        publishedAt: s.publishedAt,
        subdomainUrl: `https://${s.subdomain}.benisite.com`,
        instantUrl: `https://www.benisite.com/s/${s.subdomain}`,
      }));
      return res.status(200).json({ sites });
    }

    if (pathname === '/api/site-serve' && req.method === 'GET') {
      const raw = String(url.searchParams.get('subdomain') || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      let page = String(url.searchParams.get('page') || 'index.html').replace(/^\/+/, '');
      if (!page) page = 'index.html';
      const db = readDb();
      const site = db.publishedSites?.[raw];
      if (!site || !site.files) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(404).send(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${raw || 'Site'}.benisite.com — Claim Free on Beni Web Builder</title><style>body{margin:0;font-family:system-ui,sans-serif;background:#0F0F10;color:#fff;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center}.card{max-width:480px;border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:36px;background:#18181B}.badge{display:inline-block;padding:6px 12px;border-radius:99px;background:rgba(234,88,12,.2);color:#FB923C;font-size:12px;font-family:monospace;margin-bottom:14px}a{display:inline-block;margin-top:20px;padding:12px 24px;border-radius:8px;background:#EA580C;color:#fff;text-decoration:none;font-weight:600}</style></head><body><div class="card"><span class="badge">BENISITE.COM FREE HOSTING</span><h1>${raw || 'This subdomain'}.benisite.com is available!</h1><p style="color:#a1a1aa">Build and publish your website here for free with Beni Web Builder by Create For More.</p><a href="https://www.benisite.com">Claim This Subdomain Free</a></div></body></html>`);
      }
      const content = site.files[page] || site.files['index.html'];
      if (page.endsWith('.css')) {
        res.setHeader('Content-Type', 'text/css; charset=utf-8');
      } else if (page.endsWith('.xml')) {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      } else {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
      }
      return res.status(200).send(content);
    }

    if (pathname === '/api/admin/event' && req.method === 'POST') {
      const db = readDb();
      logEvent(db, body.type || 'activity', body.summary || '', body.actor || 'user');
      writeDb(db);
      return res.status(201).json({ ok: true });
    }

    if (pathname === '/api/admin/overview' && req.method === 'GET') {
      const db = readDb();
      const projectsList = Object.entries(db.projects || {}).map(([ownerId, proj]) => ({
        ownerId,
        id: proj?.id || ownerId,
        name: proj?.name || 'Untitled',
        subdomain: proj?.subdomain || 'mysite',
        pagesCount: proj?.pages?.length || 0,
        blocksCount: (proj?.pages || []).reduce((a, p) => a + (p.blocks?.length || 0), 0),
        activePlugins: (proj?.plugins || []).filter((pl) => pl.installed).map((pl) => pl.name),
        lastSavedAt: proj?.lastSavedAt || null,
      }));
      const pluginCounts = {};
      for (const proj of Object.values(db.projects || {})) {
        for (const pl of proj?.plugins || []) {
          if (pl.installed) pluginCounts[pl.name] = (pluginCounts[pl.name] || 0) + 1;
        }
      }
      return res.status(200).json({
        stats: {
          totalUsers: db.users.length,
          activeSessions: Object.keys(db.sessions || {}).length,
          totalProjects: projectsList.length,
          totalPages: projectsList.reduce((a, p) => a + p.pagesCount, 0),
          totalBlocks: projectsList.reduce((a, p) => a + p.blocksCount, 0),
          totalAssets: (db.assets || []).length,
          totalSubmissions: (db.submissions || []).length,
          totalExports: (db.events || []).filter((e) => e.type === 'export_zip').length,
          serverUptimeSec: Math.round((Date.now() - SERVER_STARTED_AT) / 1000),
          memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
          dbSizeKb: fs.existsSync(DB_FILE) ? Math.max(1, Math.round(fs.statSync(DB_FILE).size / 1024)) : 1,
        },
        pluginUsage: pluginCounts,
        users: db.users.map(({ passwordHash: _, ...safe }) => safe),
        projects: projectsList,
        submissions: db.submissions || [],
        events: (db.events || []).slice(0, 40),
      });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Server error' });
  }
}
