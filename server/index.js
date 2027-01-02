import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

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

const SERVER_STARTED_AT = Date.now();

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

function readDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return { ...DEFAULT_DB, ...JSON.parse(raw) };
    }
  } catch {
    // fallback to default
  }
  return structuredClone(DEFAULT_DB);
}

function writeDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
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

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 15 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function analyzeSeo(payload) {
  const { title = '', description = '', keyphrase = '', slug = 'index.html', textContent = '', headings = [], imagesCount = 0, imagesWithAlt = 0 } = payload;
  const checks = [];
  let score = 0;
  const maxScore = 100;

  const kw = keyphrase.trim().toLowerCase();
  const titleLen = title.trim().length;
  const descLen = description.trim().length;
  const words = textContent.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 1. Focus Keyphrase defined (10 pts)
  if (kw.length >= 2) {
    score += 10;
    checks.push({ id: 'kw-set', status: 'good', label: 'Focus keyphrase set', detail: `Targeting "${keyphrase.trim()}".` });
  } else {
    checks.push({ id: 'kw-set', status: 'poor', label: 'Focus keyphrase missing', detail: 'Add a focus keyphrase so Kenweb SEO Pro can score relevance.' });
  }

  // 2. SEO Title length (15 pts)
  if (titleLen >= 40 && titleLen <= 62) {
    score += 15;
    checks.push({ id: 'title-len', status: 'good', label: 'SEO title length is optimal', detail: `${titleLen} characters (ideal: 40–62).` });
  } else if (titleLen > 0) {
    score += 7;
    checks.push({ id: 'title-len', status: 'ok', label: 'SEO title length could be improved', detail: `${titleLen} characters — aim for 40–62 characters.` });
  } else {
    checks.push({ id: 'title-len', status: 'poor', label: 'SEO title is empty', detail: 'Write a compelling title tag for Google search results.' });
  }

  // 3. Keyphrase in SEO Title (15 pts)
  if (kw && title.toLowerCase().includes(kw)) {
    score += 15;
    checks.push({ id: 'kw-title', status: 'good', label: 'Keyphrase in SEO title', detail: 'Your focus keyphrase appears in the page title.' });
  } else if (kw) {
    checks.push({ id: 'kw-title', status: 'poor', label: 'Keyphrase missing from SEO title', detail: `Include "${keyphrase.trim()}" near the beginning of your SEO title.` });
  }

  // 4. Meta Description length (15 pts)
  if (descLen >= 115 && descLen <= 165) {
    score += 15;
    checks.push({ id: 'desc-len', status: 'good', label: 'Meta description length is ideal', detail: `${descLen} characters (ideal: 115–165).` });
  } else if (descLen > 0) {
    score += 8;
    checks.push({ id: 'desc-len', status: 'ok', label: 'Meta description length needs tuning', detail: `${descLen} characters — target 115–165 characters.` });
  } else {
    checks.push({ id: 'desc-len', status: 'poor', label: 'Meta description is missing', detail: 'Add a summary so Google displays your preferred snippet.' });
  }

  // 5. Keyphrase in Meta Description (10 pts)
  if (kw && description.toLowerCase().includes(kw)) {
    score += 10;
    checks.push({ id: 'kw-desc', status: 'good', label: 'Keyphrase in meta description', detail: 'Great! Searchers will see bolded matching terms.' });
  } else if (kw) {
    checks.push({ id: 'kw-desc', status: 'ok', label: 'Keyphrase not in meta description', detail: `Mention "${keyphrase.trim()}" naturally in your meta description.` });
  }

  // 6. Content Word Count (15 pts)
  if (wordCount >= 180) {
    score += 15;
    checks.push({ id: 'word-count', status: 'good', label: 'Strong content length', detail: `${wordCount} words detected on this page.` });
  } else if (wordCount >= 60) {
    score += 8;
    checks.push({ id: 'word-count', status: 'ok', label: 'Moderate content length', detail: `${wordCount} words — adding 150+ words helps search rankings.` });
  } else {
    checks.push({ id: 'word-count', status: 'poor', label: 'Thin page content', detail: `Only ${wordCount} words. Add descriptive headings and paragraphs.` });
  }

  // 7. Heading structure (10 pts)
  if (headings.length >= 2) {
    score += 10;
    checks.push({ id: 'headings', status: 'good', label: 'Clear heading hierarchy', detail: `${headings.length} headings found across your page blocks.` });
  } else {
    score += 4;
    checks.push({ id: 'headings', status: 'ok', label: 'Add more section headings', detail: 'Use H1/H2 headings to help search engines parse your page.' });
  }

  // 8. Image Alt Attributes (10 pts)
  if (imagesCount === 0 || imagesWithAlt === imagesCount) {
    score += 10;
    checks.push({ id: 'img-alt', status: 'good', label: 'Image alt attributes look great', detail: imagesCount ? `All ${imagesCount} images have descriptive alt text.` : 'No missing alt attributes.' });
  } else {
    score += 4;
    checks.push({ id: 'img-alt', status: 'ok', label: 'Some images missing alt text', detail: `${imagesWithAlt}/${imagesCount} images have alt attributes.` });
  }

  const clamped = Math.min(maxScore, score);
  const level = clamped >= 75 ? 'good' : clamped >= 45 ? 'ok' : 'poor';
  const readability = wordCount >= 80 && headings.length >= 2 ? 'Good' : 'Needs Improvement';

  return { score: clamped, level, readability, wordCount, slug, checks };
}

const PORT = Number(process.env.PORT || 3001);

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    return res.end();
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  try {
    // Health check
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, service: 'Kenweb Studio Backend', timestamp: new Date().toISOString() });
    }

    // AUTH: Signup
    if (pathname === '/api/auth/signup' && req.method === 'POST') {
      const { name, email, password, studioName } = await readBody(req);
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!name || !cleanEmail || String(password || '').length < 6) {
        return sendJson(res, 400, { error: 'Name, valid email, and password (min 6 chars) are required.' });
      }
      const db = readDb();
      if (db.users.some((u) => u.email === cleanEmail)) {
        return sendJson(res, 409, { error: 'An account with this email already exists.' });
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
      return sendJson(res, 201, { user: safeUser, token });
    }

    // AUTH: Login
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const { email, password } = await readBody(req);
      const cleanEmail = String(email || '').trim().toLowerCase();
      const db = readDb();
      const user = db.users.find((u) => u.email === cleanEmail);
      if (!user || !verifyPassword(String(password || ''), user.passwordHash)) {
        return sendJson(res, 401, { error: 'Invalid email or password.' });
      }
      const token = crypto.randomBytes(24).toString('hex');
      db.sessions[token] = user.id;
      logEvent(db, 'login', `User signed in (${user.email})`, user.name);
      writeDb(db);
      const { passwordHash: _, ...safeUser } = user;
      return sendJson(res, 200, { user: safeUser, token });
    }

    // AUTH: Reset Password
    if (pathname === '/api/auth/reset-password' && req.method === 'POST') {
      const { email, newPassword } = await readBody(req);
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!cleanEmail || String(newPassword || '').length < 6) {
        return sendJson(res, 400, { error: 'Valid email and new password (min 6 chars) required.' });
      }
      const db = readDb();
      const idx = db.users.findIndex((u) => u.email === cleanEmail);
      if (idx < 0) return sendJson(res, 404, { error: 'No account found for that email.' });
      db.users[idx].passwordHash = hashPassword(newPassword);
      writeDb(db);
      return sendJson(res, 200, { ok: true, message: 'Password updated successfully.' });
    }

    // PROJECTS: Save / Load
    if (pathname === '/api/project' && req.method === 'GET') {
      const userId = url.searchParams.get('userId') || 'default';
      const db = readDb();
      return sendJson(res, 200, { project: db.projects[userId] || null });
    }

    if (pathname === '/api/project' && req.method === 'PUT') {
      const { userId = 'default', project } = await readBody(req);
      const db = readDb();
      db.projects[userId] = project;
      logEvent(db, 'project_save', `Saved "${project?.name || 'Untitled'}" (${project?.pages?.length || 0} pages)`, userId);
      writeDb(db);
      return sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
    }

    // ASSETS: List / Upload / Delete
    if (pathname === '/api/assets' && req.method === 'GET') {
      const db = readDb();
      return sendJson(res, 200, { assets: db.assets });
    }

    if (pathname === '/api/assets' && req.method === 'POST') {
      const asset = await readBody(req);
      const db = readDb();
      db.assets.unshift(asset);
      writeDb(db);
      return sendJson(res, 201, { ok: true, asset });
    }

    if (pathname.startsWith('/api/assets/') && req.method === 'DELETE') {
      const id = pathname.replace('/api/assets/', '');
      const db = readDb();
      db.assets = db.assets.filter((a) => a.id !== id);
      writeDb(db);
      return sendJson(res, 200, { ok: true });
    }

    // SEO: Real-time Server Analyzer
    if (pathname === '/api/seo/analyze' && req.method === 'POST') {
      const payload = await readBody(req);
      const report = analyzeSeo(payload);
      return sendJson(res, 200, report);
    }

    // SEO: Live XML Sitemap
    if (pathname === '/api/seo/sitemap.xml' && req.method === 'GET') {
      const userId = url.searchParams.get('userId') || 'default';
      const db = readDb();
      const proj = db.projects[userId];
      const base = `https://${proj?.subdomain || 'kestrel'}.mywebsite.com`;
      const pages = proj?.pages || [{ id: 'index.html' }];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
        .map((p) => `  <url><loc>${base}/${p.id}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`)
        .join('\n')}\n</urlset>`;
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
      return res.end(xml);
    }

    // SEO: Live robots.txt
    if (pathname === '/api/seo/robots.txt' && req.method === 'GET') {
      const userId = url.searchParams.get('userId') || 'default';
      const db = readDb();
      const proj = db.projects[userId];
      const base = `https://${proj?.subdomain || 'kestrel'}.mywebsite.com`;
      const txt = `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`;
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
      return res.end(txt);
    }

    // CONTACT FORM SUBMISSIONS
    if (pathname === '/api/contact/submit' && req.method === 'POST') {
      const submission = await readBody(req);
      const db = readDb();
      const entry = {
        id: `sub-${Date.now().toString(36)}`,
        ...submission,
        receivedAt: new Date().toISOString(),
      };
      db.submissions.unshift(entry);
      writeDb(db);
      return sendJson(res, 201, { ok: true, submission: entry });
    }

    if (pathname === '/api/contact/submissions' && req.method === 'GET') {
      const db = readDb();
      return sendJson(res, 200, { submissions: db.submissions });
    }

    // STOCK PHOTOS: Free Online Photo Database Search (Wikimedia Commons + Picsum)
    if (pathname === '/api/stock/search' && req.method === 'GET') {
      const q = (url.searchParams.get('q') || '').trim();
      const limit = Math.min(24, Math.max(6, Number(url.searchParams.get('limit') || 16)));

      if (!q) {
        // Curated high-res featured photography from Picsum
        const r = await fetch(`https://picsum.photos/v2/list?page=1&limit=${limit}`);
        const list = r.ok ? await r.json() : [];
        const photos = list.map((p) => ({
          id: `picsum-${p.id}`,
          title: `Photo by ${p.author}`,
          author: p.author,
          thumb: `https://picsum.photos/id/${p.id}/600/400`,
          url: `https://picsum.photos/id/${p.id}/1200/800`,
          width: p.width,
          height: p.height,
          source: 'Picsum Free',
        }));
        return sendJson(res, 200, { query: '', photos });
      }

      const wikiUrl =
        `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
        `&gsrnamespace=6&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}` +
        `&gsrlimit=${limit + 6}&prop=imageinfo&iiprop=url|dimensions|mime|user` +
        `&iiurlwidth=900&format=json&origin=*`;

      const wikiRes = await fetch(wikiUrl, {
        headers: { 'User-Agent': 'KenwebStudio/2.0 (offline-website-builder)' },
      });
      const wikiJson = wikiRes.ok ? await wikiRes.json() : {};
      const pagesObj = wikiJson?.query?.pages || {};

      const photos = Object.values(pagesObj)
        .filter((p) => {
          const info = p?.imageinfo?.[0];
          return (
            info &&
            info.url &&
            /^image\/(jpeg|png|webp)$/i.test(info.mime || '') &&
            (info.width || 0) >= 400
          );
        })
        .slice(0, limit)
        .map((p) => {
          const info = p.imageinfo[0];
          const cleanTitle = String(p.title || 'Photo')
            .replace(/^File:/i, '')
            .replace(/\.[^.]+$/, '')
            .replace(/[_-]+/g, ' ');
          return {
            id: `wiki-${p.pageid}`,
            title: cleanTitle,
            author: info.user || 'Wikimedia Commons',
            thumb: info.thumburl || info.url,
            url: info.thumburl || info.url,
            fullUrl: info.url,
            width: info.width || 1200,
            height: info.height || 800,
            source: 'Wikimedia Free',
          };
        });

      const db = readDb();
      logEvent(db, 'stock_search', `Searched free online photos for "${q}" (${photos.length} results)`, 'studio');
      writeDb(db);

      return sendJson(res, 200, { query: q, photos });
    }

    // STOCK PHOTOS: Direct Download Proxy (bypasses browser CORS for clean file download)
    if (pathname === '/api/stock/download' && req.method === 'GET') {
      const targetUrl = url.searchParams.get('url');
      const name = (url.searchParams.get('name') || 'kenweb-photo')
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .slice(0, 60);
      if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
        return sendJson(res, 400, { error: 'Valid image URL required.' });
      }
      const imgRes = await fetch(targetUrl, {
        headers: { 'User-Agent': 'KenwebStudio/2.0 (offline-website-builder)' },
      });
      if (!imgRes.ok) {
        return sendJson(res, 502, { error: 'Failed to fetch remote image.' });
      }
      const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
      const ext = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
      const arrayBuf = await imgRes.arrayBuffer();
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${name}.${ext}"`,
        'Access-Control-Allow-Origin': '*',
      });
      return res.end(Buffer.from(arrayBuf));
    }

    // ADMIN: Telemetry Event Logging
    if (pathname === '/api/admin/event' && req.method === 'POST') {
      const { type = 'activity', summary = '', actor = 'user' } = await readBody(req);
      const db = readDb();
      logEvent(db, type, summary, actor);
      writeDb(db);
      return sendJson(res, 201, { ok: true });
    }

    // ADMIN: Clear Activity Log
    if (pathname === '/api/admin/clear-events' && req.method === 'POST') {
      const db = readDb();
      db.events = [];
      writeDb(db);
      return sendJson(res, 200, { ok: true });
    }

    // ADMIN: Delete User
    if (pathname.startsWith('/api/admin/users/') && req.method === 'DELETE') {
      const id = pathname.replace('/api/admin/users/', '');
      const db = readDb();
      db.users = db.users.filter((u) => u.id !== id);
      logEvent(db, 'admin', `Removed user account ${id}`, 'admin');
      writeDb(db);
      return sendJson(res, 200, { ok: true });
    }

    // ADMIN: Delete Submission
    if (pathname.startsWith('/api/admin/submissions/') && req.method === 'DELETE') {
      const id = pathname.replace('/api/admin/submissions/', '');
      const db = readDb();
      db.submissions = db.submissions.filter((s) => s.id !== id);
      writeDb(db);
      return sendJson(res, 200, { ok: true });
    }

    // FREE SUBDOMAIN HOSTING ON BENISITE.COM
    if (pathname === '/api/sites/check' && req.method === 'GET') {
      const raw = String(url.searchParams.get('subdomain') || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      const db = readDb();
      const reserved = RESERVED_SUBDOMAINS.has(raw) || raw.length < 2;
      const existing = db.publishedSites?.[raw];
      return sendJson(res, 200, {
        subdomain: raw,
        available: !reserved && !existing,
        reserved,
        takenBy: existing ? existing.projectName : null,
        url: raw ? `https://${raw}.benisite.com` : null,
      });
    }

    if (pathname === '/api/sites/publish' && req.method === 'POST') {
      const body = await readBody(req);
      const raw = String(body.subdomain || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (!raw || raw.length < 2 || RESERVED_SUBDOMAINS.has(raw)) {
        return sendJson(res, 400, { error: 'Please choose a valid subdomain name (min 2 letters/numbers, not reserved).' });
      }
      if (!body.files || typeof body.files !== 'object' || !body.files['index.html']) {
        return sendJson(res, 400, { error: 'Site HTML bundle is required to publish.' });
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
      return sendJson(res, 200, {
        ok: true,
        subdomain: raw,
        subdomainUrl: `https://${raw}.benisite.com`,
        instantUrl: `/api/site-serve?subdomain=${raw}&page=index.html`,
        publishedAt: db.publishedSites[raw].publishedAt,
      });
    }

    if (pathname === '/api/site-serve' && req.method === 'GET') {
      const raw = String(url.searchParams.get('subdomain') || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
      const page = String(url.searchParams.get('page') || 'index.html').replace(/^\/+/, '') || 'index.html';
      const db = readDb();
      const site = db.publishedSites?.[raw];
      if (!site || !site.files) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(`<h1>${raw}.benisite.com is available!</h1><p>Publish your site on Beni Web Builder.</p>`);
      }
      const content = site.files[page] || site.files['index.html'];
      const ct = page.endsWith('.css') ? 'text/css; charset=utf-8' : page.endsWith('.xml') ? 'application/xml; charset=utf-8' : 'text/html; charset=utf-8';
      res.writeHead(200, { 'Content-Type': ct });
      return res.end(content);
    }

    // ADMIN: Full Overview & Metrics
    if (pathname === '/api/admin/overview' && req.method === 'GET') {
      const db = readDb();
      const projectsList = Object.entries(db.projects || {}).map(([ownerId, proj]) => {
        const pages = Array.isArray(proj?.pages) ? proj.pages : [];
        const blocksCount = pages.reduce((acc, p) => acc + (p.blocks?.length || 0), 0);
        const activePlugins = (proj?.plugins || []).filter((pl) => pl.installed).map((pl) => pl.name);
        return {
          ownerId,
          id: proj?.id || ownerId,
          name: proj?.name || 'Untitled',
          subdomain: proj?.subdomain || 'mysite',
          pagesCount: pages.length,
          blocksCount,
          activePlugins,
          lastSavedAt: proj?.lastSavedAt || null,
        };
      });

      const pluginCounts = {};
      for (const proj of Object.values(db.projects || {})) {
        for (const pl of proj?.plugins || []) {
          if (pl.installed) {
            pluginCounts[pl.name] = (pluginCounts[pl.name] || 0) + 1;
          }
        }
      }

      const dbSizeKb = fs.existsSync(DB_FILE) ? Math.max(1, Math.round(fs.statSync(DB_FILE).size / 1024)) : 1;
      const memoryMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
      const uptimeSec = Math.round((Date.now() - SERVER_STARTED_AT) / 1000);
      const exportCount = (db.events || []).filter((e) => e.type === 'export_zip').length;

      return sendJson(res, 200, {
        stats: {
          totalUsers: db.users.length,
          activeSessions: Object.keys(db.sessions || {}).length,
          totalProjects: projectsList.length,
          totalPages: projectsList.reduce((a, p) => a + p.pagesCount, 0),
          totalBlocks: projectsList.reduce((a, p) => a + p.blocksCount, 0),
          totalAssets: (db.assets || []).length,
          totalSubmissions: (db.submissions || []).length,
          totalExports: exportCount,
          serverUptimeSec: uptimeSec,
          memoryMb,
          dbSizeKb,
        },
        pluginUsage: pluginCounts,
        users: db.users.map(({ passwordHash: _, ...safe }) => safe),
        projects: projectsList,
        submissions: db.submissions || [],
        events: (db.events || []).slice(0, 40),
      });
    }

    return sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    return sendJson(res, 500, { error: err?.message || 'Internal server error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Kenweb Studio Backend API listening on http://127.0.0.1:${PORT}`);
});
