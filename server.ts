import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

// Installer storage & auth constants
const UPLOAD_DIR = path.resolve(__dirname, 'uploads');
const MANIFEST_PATH = path.resolve(UPLOAD_DIR, 'manifest.json');
const ADMIN_AUTH_PATH = path.resolve(UPLOAD_DIR, 'admin.json');
const MAX_INSTALLER_BYTES = 250 * 1024 * 1024; // 250 MB max installer size
const ALLOWED_APP_IDS = new Set(['optimizer', 'browser']);
const ALLOWED_EXTENSIONS = new Set(['.exe', '.msi', '.zip']);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

type AppId = 'optimizer' | 'browser';

interface InstallerRecord {
  appId: AppId;
  fileName: string;
  diskName: string;
  sizeBytes: number;
  sha256: string;
  version: string;
  uploadedAt: string;
}

interface InstallerManifest {
  optimizer?: InstallerRecord;
  browser?: InstallerRecord;
  ooklaEmbedUrl?: string;
}

function parseValidOoklaEmbedUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password || parsed.port) return null;
    const host = parsed.hostname.toLowerCase();
    const isOoklaCustomHost =
      host.endsWith('.speedtestcustom.com') && host.length > '.speedtestcustom.com'.length;
    if (!isOoklaCustomHost) return null;
    return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname);
  } catch {
    return null;
  }
}

interface AdminCredentialFile {
  salt: string;
  hash: string;
  claimedAt: string;
}

function ensureUploadDir(): void {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

function readManifest(): InstallerManifest {
  ensureUploadDir();
  if (!fs.existsSync(MANIFEST_PATH)) return {};
  try {
    const raw = fs.readFileSync(MANIFEST_PATH, 'utf8');
    const parsed = JSON.parse(raw) as InstallerManifest;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeManifest(manifest: InstallerManifest): void {
  ensureUploadDir();
  const tmpPath = path.resolve(UPLOAD_DIR, `manifest.${Date.now()}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(manifest, null, 2), 'utf8');
  fs.renameSync(tmpPath, MANIFEST_PATH);
}

function readAdminCredential(): AdminCredentialFile | null {
  ensureUploadDir();
  if (!fs.existsSync(ADMIN_AUTH_PATH)) return null;
  try {
    const raw = fs.readFileSync(ADMIN_AUTH_PATH, 'utf8');
    const parsed = JSON.parse(raw) as AdminCredentialFile;
    if (parsed?.salt && parsed?.hash) return parsed;
    return null;
  } catch {
    return null;
  }
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) return 'env';
  if (readAdminCredential()) return 'claimed';
  return 'unclaimed';
}

function verifyPassword(candidate: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const stored = readAdminCredential();
  if (!stored) return false;
  const derived = crypto.scryptSync(candidate, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function issueAdminToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    exp: Date.now() + TOKEN_TTL_MS,
    nonce: crypto.randomBytes(12).toString('hex'),
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice('Bearer '.length).trim();
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;
const loginFailures = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isLoginRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = loginFailures.get(key);
  if (!entry) return false;
  if (now > entry.resetAt) {
    loginFailures.delete(key);
    return false;
  }
  return entry.count >= MAX_LOGIN_ATTEMPTS;
}

function recordLoginFailure(key: string): void {
  const now = Date.now();
  const entry = loginFailures.get(key);
  if (!entry || now > entry.resetAt) {
    loginFailures.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearLoginFailures(key: string): void {
  loginFailures.delete(key);
}

function sanitizeFilename(rawName: string, appId: AppId): { fileName: string; ext: string } | null {
  const base = path.basename(rawName || '').replace(/[^a-zA-Z0-9._-]/g, '-');
  const ext = path.extname(base).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) return null;
  const stem = path.basename(base, ext).replace(/^-+|-+$/g, '') || `nexus-${appId}`;
  return { fileName: `${stem.slice(0, 80)}${ext}`, ext };
}

function formatSizeLabel(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function resolveConfinedPath(diskName: string): string | null {
  const resolved = path.resolve(UPLOAD_DIR, diskName);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

async function startServer() {
  ensureUploadDir();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const jsonParser = express.json({ limit: '32kb' });

  // ==========================
  // Speedtest by Ookla Config
  // ==========================
  app.get('/api/speedtest-config', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const envRaw = process.env.OOKLA_EMBED_URL?.trim();
    if (envRaw) {
      const validEnv = parseValidOoklaEmbedUrl(envRaw);
      if (validEnv) {
        res.json({ embedUrl: validEnv, source: 'env' });
        return;
      }
    }
    const manifest = readManifest();
    const validAdmin = manifest.ooklaEmbedUrl
      ? parseValidOoklaEmbedUrl(manifest.ooklaEmbedUrl)
      : null;
    if (validAdmin) {
      res.json({ embedUrl: validAdmin, source: 'admin' });
      return;
    }
    res.json({ embedUrl: null, source: 'none' });
  });

  // ==========================
  // Public Installer Endpoints
  // ==========================
  app.get('/api/installers', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const manifest = readManifest();
    const buildPublicEntry = (appId: AppId) => {
      const record = manifest[appId];
      if (!record) {
        return { uploaded: false };
      }
      const filePath = resolveConfinedPath(record.diskName);
      if (!filePath || !fs.existsSync(filePath)) {
        return { uploaded: false };
      }
      return {
        uploaded: true,
        fileName: record.fileName,
        sizeBytes: record.sizeBytes,
        sizeLabel: formatSizeLabel(record.sizeBytes),
        sha256: record.sha256,
        version: record.version,
        uploadedAt: record.uploadedAt,
        downloadUrl: `/api/download/${appId}`,
      };
    };

    res.json({
      optimizer: buildPublicEntry('optimizer'),
      browser: buildPublicEntry('browser'),
    });
  });

  app.get('/api/download/:appId', (req: Request, res: Response) => {
    const appId = String(req.params.appId);
    if (!ALLOWED_APP_IDS.has(appId)) {
      res.status(400).json({ error: 'Invalid installer identifier.' });
      return;
    }

    const manifest = readManifest();
    const record = manifest[appId as AppId];
    if (!record) {
      res.status(404).json({ error: 'Installer has not been uploaded yet.' });
      return;
    }

    const resolvedPath = resolveConfinedPath(record.diskName);
    if (!resolvedPath || !fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'Installer file is missing on server.' });
      return;
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${record.fileName}"`);
    res.setHeader('Content-Length', String(record.sizeBytes));
    res.setHeader('Cache-Control', 'no-store');

    const stream = fs.createReadStream(resolvedPath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to stream installer.' });
      }
    });
    stream.pipe(res);
  });

  // ==========================
  // Admin Auth & Upload Endpoints
  // ==========================
  app.get('/api/admin/status', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const mode = getAuthMode();
    const authenticated = verifyAdminToken(extractBearerToken(req));
    res.json({
      mode,
      configured: mode !== 'unclaimed',
      authenticated,
    });
  });

  app.post('/api/admin/claim', jsonParser, (req: Request, res: Response) => {
    if (getAuthMode() !== 'unclaimed') {
      res.status(403).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 8 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    const payload: AdminCredentialFile = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };

    try {
      ensureUploadDir();
      fs.writeFileSync(ADMIN_AUTH_PATH, JSON.stringify(payload, null, 2), {
        encoding: 'utf8',
        flag: 'wx',
      });
    } catch {
      res.status(409).json({ error: 'Admin passcode already claimed.' });
      return;
    }

    const token = issueAdminToken();
    res.json({ token, mode: 'claimed' });
  });

  app.post('/api/admin/login', jsonParser, (req: Request, res: Response) => {
    const mode = getAuthMode();
    if (mode === 'unclaimed') {
      res.status(400).json({ error: 'Admin passcode has not been set up yet.' });
      return;
    }
    const clientKey = getClientKey(req);
    if (isLoginRateLimited(clientKey)) {
      res.status(429).json({ error: 'Too many failed attempts. Try again in a few minutes.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password || !verifyPassword(password)) {
      recordLoginFailure(clientKey);
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    clearLoginFailures(clientKey);
    const token = issueAdminToken();
    res.json({ token, mode });
  });

  app.post('/api/admin/installers/:appId', requireAdminAuth, (req: Request, res: Response) => {
    const appId = String(req.params.appId);
    if (!ALLOWED_APP_IDS.has(appId)) {
      res.status(400).json({ error: 'Invalid installer slot.' });
      return;
    }
    const typedAppId = appId as AppId;

    const rawName = String(req.headers['x-installer-filename'] || '');
    const sanitized = sanitizeFilename(rawName, typedAppId);
    if (!sanitized) {
      res.status(400).json({
        error: 'Only .exe, .msi, or .zip Windows installer files are allowed.',
      });
      return;
    }

    const rawVersion = String(req.headers['x-installer-version'] || 'v1.0.0').trim();
    const version = /^[a-zA-Z0-9._-]{1,24}$/.test(rawVersion) ? rawVersion : 'v1.0.0';

    const diskName = `${typedAppId}-${Date.now()}${sanitized.ext}`;
    const finalPath = resolveConfinedPath(diskName);
    const tmpPath = resolveConfinedPath(`${diskName}.part`);
    if (!finalPath || !tmpPath) {
      res.status(400).json({ error: 'Invalid destination path.' });
      return;
    }

    const writeStream = fs.createWriteStream(tmpPath);
    const hasher = crypto.createHash('sha256');
    let totalBytes = 0;
    let failed = false;

    const cleanupTmp = () => {
      if (fs.existsSync(tmpPath)) {
        try {
          fs.unlinkSync(tmpPath);
        } catch {
          // ignore cleanup failure
        }
      }
    };

    writeStream.on('error', () => {
      if (failed) return;
      failed = true;
      writeStream.destroy();
      cleanupTmp();
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to write installer to disk.' });
      }
    });

    req.on('close', () => {
      if (!req.complete && !failed) {
        failed = true;
        writeStream.destroy();
        cleanupTmp();
      }
    });

    req.on('data', (chunk: Buffer) => {
      if (failed) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_INSTALLER_BYTES) {
        failed = true;
        writeStream.destroy();
        cleanupTmp();
        res.status(413).json({ error: 'Installer exceeds 250 MB upload limit.' });
        req.destroy();
        return;
      }
      hasher.update(chunk);
      if (!writeStream.write(chunk)) {
        req.pause();
        writeStream.once('drain', () => req.resume());
      }
    });

    req.on('end', () => {
      if (failed) return;
      if (totalBytes === 0) {
        failed = true;
        writeStream.destroy();
        cleanupTmp();
        res.status(400).json({ error: 'Uploaded file is empty.' });
        return;
      }
      writeStream.end(() => {
        if (failed) return;
        fs.renameSync(tmpPath, finalPath);
        const manifest = readManifest();
        const prev = manifest[typedAppId];
        if (prev && prev.diskName !== diskName) {
          const prevPath = resolveConfinedPath(prev.diskName);
          if (prevPath && fs.existsSync(prevPath)) {
            try {
              fs.unlinkSync(prevPath);
            } catch {
              // ignore old file removal failure
            }
          }
        }

        const record: InstallerRecord = {
          appId: typedAppId,
          fileName: sanitized.fileName,
          diskName,
          sizeBytes: totalBytes,
          sha256: hasher.digest('hex'),
          version,
          uploadedAt: new Date().toISOString(),
        };
        manifest[typedAppId] = record;
        writeManifest(manifest);

        res.json({
          uploaded: true,
          fileName: record.fileName,
          sizeBytes: record.sizeBytes,
          sizeLabel: formatSizeLabel(record.sizeBytes),
          sha256: record.sha256,
          version: record.version,
          uploadedAt: record.uploadedAt,
          downloadUrl: `/api/download/${typedAppId}`,
        });
      });
    });

    req.on('error', () => {
      if (failed) return;
      failed = true;
      writeStream.destroy();
      cleanupTmp();
      if (!res.headersSent) {
        res.status(500).json({ error: 'Upload stream failed.' });
      }
    });
  });

  app.delete('/api/admin/installers/:appId', requireAdminAuth, (req: Request, res: Response) => {
    const appId = String(req.params.appId);
    if (!ALLOWED_APP_IDS.has(appId)) {
      res.status(400).json({ error: 'Invalid installer slot.' });
      return;
    }
    const typedAppId = appId as AppId;
    const manifest = readManifest();
    const prev = manifest[typedAppId];
    if (prev) {
      const prevPath = resolveConfinedPath(prev.diskName);
      if (prevPath && fs.existsSync(prevPath)) {
        try {
          fs.unlinkSync(prevPath);
        } catch {
          // ignore
        }
      }
      delete manifest[typedAppId];
      writeManifest(manifest);
    }
    res.json({ uploaded: false });
  });

  app.put('/api/admin/speedtest-config', requireAdminAuth, jsonParser, (req: Request, res: Response) => {
    const raw = typeof req.body?.embedUrl === 'string' ? req.body.embedUrl.trim() : '';
    const manifest = readManifest();
    if (!raw) {
      delete manifest.ooklaEmbedUrl;
      writeManifest(manifest);
      res.json({ embedUrl: null, source: process.env.OOKLA_EMBED_URL ? 'env' : 'none' });
      return;
    }

    const validated = parseValidOoklaEmbedUrl(raw);
    if (!validated) {
      res.status(400).json({
        error: 'Enter a valid HTTPS Speedtest Custom URL (e.g. https://yourname.speedtestcustom.com).',
      });
      return;
    }

    manifest.ooklaEmbedUrl = validated;
    writeManifest(manifest);
    res.json({ embedUrl: validated, source: 'admin' });
  });

  // ==========================
  // Search Engine Crawlability
  // ==========================
  const resolveBaseUrl = (req: Request): string => {
    const envUrl = process.env.APP_URL?.trim();
    if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
      return envUrl.replace(/\/+$/, '');
    }
    const rawHost = req.get('host') || `localhost:${PORT}`;
    const safeHost = /^[a-zA-Z0-9.:-]+$/.test(rawHost) ? rawHost : `localhost:${PORT}`;
    const proto = req.protocol === 'https' ? 'https' : 'http';
    return `${proto}://${safeHost}`;
  };

  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/admin/',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const lastMod = new Date().toISOString().split('T')[0];
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`
    );
  });

  // Mount Vite middleware in development, or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nexus server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
