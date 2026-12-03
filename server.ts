import 'dotenv/config';
import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import {
  db,
  generateNextComplaintId,
  getAdminSummary,
  getImpactAnalytics,
  getMunicipalEmail,
  getPublicStats,
  getRecentEmailLogs,
  getSetting,
  initializeDatabase,
  isDemoMode,
  mapAdminComplaint,
  mapPublicComplaint,
  type RawComplaintRow,
  setSetting,
  UPLOADS_DIR,
} from './server/db';
import {
  dispatchComplaintEmail,
  getSafeSmtpConfigSummary,
  isSmtpConfigured,
  verifySmtpConnection,
} from './server/mailer';
import {
  detectImageFormat,
  escapeCsvCell,
  formatIstDateTime,
  generateCaptchaChallenge,
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  resolveSafeUploadPath,
  SlidingRateLimiter,
  stripImageMetadata,
  verifyCaptchaAnswer,
  verifyPassword,
  verifyPlaintextConstantTime,
} from './server/security';
import {
  WASTE_CATEGORIES,
  type ComplaintStatus,
  type TrackedComplaint,
  type WasteCategory,
} from './src/types';

initializeDatabase();

const app = express();
app.set('trust proxy', 1);

app.use(express.json({ limit: '1mb' }));

// Security headers (iframe-compatible for AI Studio preview)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const complaintLimiter = new SlidingRateLimiter(15 * 60 * 1000, 8);
const loginLimiter = new SlidingRateLimiter(15 * 60 * 1000, 12);
const geocodeLimiter = new SlidingRateLimiter(60 * 1000, 30);
const smtpTestLimiter = new SlidingRateLimiter(5 * 60 * 1000, 10);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 6 * 1024 * 1024, // 6MB max
    files: 1,
  },
});

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 180;
}

function extractAreaFromAddress(address: string): string {
  const knownPuneAreas = [
    'Kothrud',
    'Shivajinagar',
    'Baner',
    'Hadapsar',
    'Viman Nagar',
    'Wakad',
    'Deccan Gymkhana',
    'Deccan',
    'Swargate',
    'Koregaon Park',
    'Aundh',
    'Kondhwa',
    'Sinhagad Road',
    'Kalyani Nagar',
    'Hinjewadi',
    'Kharadi',
    'Yerwada',
    'Pashan',
    'Bavdhan',
    'Bibwewadi',
    'Katraj',
    'Camp',
    'Sadashiv Peth',
    'Narayan Peth',
    'Shaniwar Peth',
    'Warje',
    'Karve Nagar',
    'Magarpatta',
    'Wanowrie',
    'Pimpri',
    'Chinchwad',
  ];
  const lower = address.toLowerCase();
  for (const area of knownPuneAreas) {
    if (lower.includes(area.toLowerCase())) {
      return area === 'Deccan' ? 'Deccan Gymkhana' : area;
    }
  }
  const parts = address
    .split(',')
    .map((p) => p.trim())
    .filter(
      (p) =>
        p.length > 2 &&
        !/^pune$/i.test(p) &&
        !/^maharashtra$/i.test(p) &&
        !/^india$/i.test(p) &&
        !/^\d{6}$/.test(p)
    );
  return (parts[parts.length - 1] || parts[0] || 'Pune City').slice(0, 60);
}

// Admin authentication middleware (Bearer token verified against SQLite sessions)
function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken || rawToken.length < 32) {
    res.status(401).json({ error: 'Invalid session token.' });
    return;
  }
  const tokenHash = hashSessionToken(rawToken);
  const nowMs = Date.now();
  const session = db
    .prepare(`SELECT token_hash, expires_at FROM admin_sessions WHERE token_hash = ?`)
    .get(tokenHash) as { token_hash: string; expires_at: number } | undefined;

  if (!session || session.expires_at <= nowMs) {
    if (session) {
      db.prepare(`DELETE FROM admin_sessions WHERE token_hash = ?`).run(tokenHash);
    }
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  next();
}

// ---------------- PUBLIC ROUTES ----------------

app.get('/api/public/config', (_req, res) => {
  res.json({
    demoMode: isDemoMode(),
    municipalEmail: getMunicipalEmail(),
    generalContactEmail: getSetting('general_contact_email') || 'info@punecorporation.org',
    smtpConfigured: isSmtpConfigured(),
    testEmailConfigured: Boolean(process.env.TEST_EMAIL?.trim()),
  });
});

app.get('/api/public/stats', (_req, res) => {
  res.json(getPublicStats());
});

app.get('/api/public/impact', (_req, res) => {
  res.json(getImpactAnalytics());
});

app.get('/api/public/map', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const from = typeof req.query.from === 'string' ? req.query.from.trim() : '';
  const to = typeof req.query.to === 'string' ? req.query.to.trim() : '';

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (category && category !== 'all') {
    conditions.push('waste_category = ?');
    params.push(category);
  }
  if (status && status !== 'all') {
    if (status === 'reported') {
      conditions.push(`status IN ('submitted', 'email_pending', 'forwarded', 'email_failed')`);
    } else {
      conditions.push('status = ?');
      params.push(status);
    }
  }
  if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
    conditions.push('substr(created_at, 1, 10) >= ?');
    params.push(from);
  }
  if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    conditions.push('substr(created_at, 1, 10) <= ?');
    params.push(to);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM complaints ${whereClause} ORDER BY created_at DESC LIMIT 300`)
    .all(...params) as RawComplaintRow[];

  res.json({
    complaints: rows.map(mapPublicComplaint),
  });
});

app.get('/api/captcha', (_req, res) => {
  res.json(generateCaptchaChallenge());
});

app.get('/api/geocode/reverse', async (req, res) => {
  const ip = getClientIp(req);
  const limit = geocodeLimiter.check(ip);
  if (!limit.allowed) {
    res.status(429).json({ error: 'Too many location lookups. Please wait a moment.' });
    return;
  }

  const lat = Number.parseFloat(String(req.query.lat ?? ''));
  const lng = Number.parseFloat(String(req.query.lng ?? ''));

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    res.status(400).json({ error: 'Invalid latitude or longitude.' });
    return;
  }

  const fallbackAddress = `Near ${lat.toFixed(5)}, ${lng.toFixed(5)}, Pune, Maharashtra, India`;

  try {
    const url = new URL('https://nominatim.openstreetmap.org/reverse');
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('lat', lat.toFixed(6));
    url.searchParams.set('lon', lng.toFixed(6));
    url.searchParams.set('addressdetails', '1');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(url.toString(), {
      headers: {
        'User-Agent': 'CleanStreet-Pune-CEP/1.0 (Civic Waste Reporting Platform)',
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      res.json({ address: fallbackAddress, area: 'Pune City', source: 'fallback' });
      return;
    }

    const data = (await response.json()) as {
      display_name?: string;
      address?: Record<string, string>;
    };

    const address = data.display_name || fallbackAddress;
    const addrObj = data.address || {};
    const area =
      addrObj.suburb ||
      addrObj.neighbourhood ||
      addrObj.quarter ||
      addrObj.city_district ||
      addrObj.town ||
      extractAreaFromAddress(address);

    res.json({ address, area, source: 'openstreetmap' });
  } catch {
    res.json({ address: fallbackAddress, area: 'Pune City', source: 'fallback' });
  }
});

// Citizen Waste Complaint Submission + Automatic Email Dispatch
app.post('/api/complaints', (req, res) => {
  const ip = getClientIp(req);
  const rate = complaintLimiter.check(ip);
  if (!rate.allowed) {
    res.status(429).json({
      error: `Rate limit reached to prevent spam. Please try again in ${rate.retryAfterSec} seconds.`,
    });
    return;
  }

  upload.single('photo')(req, res, async (uploadErr) => {
    if (uploadErr) {
      if (uploadErr instanceof multer.MulterError && uploadErr.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'Photograph exceeds the 6 MB upload limit.' });
        return;
      }
      res.status(400).json({ error: 'Failed to process uploaded photograph.' });
      return;
    }

    try {
      const body = req.body as Record<string, string | undefined>;
      const captchaToken = body.captchaToken || '';
      const captchaAnswer = body.captchaAnswer || '';
      if (!verifyCaptchaAnswer(captchaToken, captchaAnswer)) {
        res.status(400).json({
          error: 'Security verification failed or expired. Please solve the new verification check.',
          code: 'INVALID_CAPTCHA',
        });
        return;
      }

      const consentGiven = body.consentGiven === 'true';
      const locationConfirmed = body.locationConfirmed === 'true';
      if (!consentGiven) {
        res.status(400).json({ error: 'Citizen consent is required before submitting a photograph and location.' });
        return;
      }
      if (!locationConfirmed) {
        res.status(400).json({ error: 'Please confirm that the selected map pin marks the actual waste location.' });
        return;
      }

      const wasteCategory = (body.wasteCategory || '').trim() as WasteCategory;
      if (!WASTE_CATEGORIES.includes(wasteCategory)) {
        res.status(400).json({ error: 'Please select a valid waste category.' });
        return;
      }

      const description = (body.description || '').trim();
      if (description.length < 10 || description.length > 1200) {
        res.status(400).json({ error: 'Please provide a clear description (10 to 1200 characters).' });
        return;
      }

      const address = (body.address || '').trim();
      if (address.length < 5 || address.length > 400) {
        res.status(400).json({ error: 'Please provide the full street address or landmark.' });
        return;
      }

      const latitude = Number.parseFloat(body.latitude || '');
      const longitude = Number.parseFloat(body.longitude || '');
      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        res.status(400).json({ error: 'Valid GPS coordinates are required.' });
        return;
      }

      const citizenName = (body.citizenName || '').trim().slice(0, 100) || null;
      const rawEmail = (body.citizenEmail || '').trim();
      if (rawEmail && !isValidEmail(rawEmail)) {
        res.status(400).json({ error: 'Please enter a valid citizen email address or leave it blank.' });
        return;
      }
      const citizenEmail = rawEmail || null;

      if (!req.file || !req.file.buffer) {
        res.status(400).json({ error: 'Please upload or capture a photograph of the waste.' });
        return;
      }

      const detected = detectImageFormat(req.file.buffer);
      if (!detected) {
        res.status(400).json({
          error: 'Unsupported file format. Only valid JPEG, PNG, or WebP photographs are accepted.',
        });
        return;
      }

      const cleanedBuffer = stripImageMetadata(req.file.buffer, detected.mime);
      const photoSha256 = crypto.createHash('sha256').update(cleanedBuffer).digest('hex');

      // Duplicate complaint prevention (same photo within 24h OR same category within ~50m in last 2h)
      const dupPhoto = db
        .prepare(
          `SELECT complaint_id FROM complaints
           WHERE photo_sha256 = ? AND datetime(created_at) >= datetime('now', '-24 hours')
           LIMIT 1`
        )
        .get(photoSha256) as { complaint_id: string } | undefined;

      if (dupPhoto) {
        res.status(409).json({
          error: `A complaint with this exact photograph was already submitted (${dupPhoto.complaint_id}). You can track its status instead.`,
          existingComplaintId: dupPhoto.complaint_id,
        });
        return;
      }

      const dupLocation = db
        .prepare(
          `SELECT complaint_id FROM complaints
           WHERE waste_category = ?
             AND abs(latitude - ?) < 0.00045
             AND abs(longitude - ?) < 0.00045
             AND datetime(created_at) >= datetime('now', '-2 hours')
           LIMIT 1`
        )
        .get(wasteCategory, latitude, longitude) as { complaint_id: string } | undefined;

      if (dupLocation) {
        res.status(409).json({
          error: `A similar ${wasteCategory.toLowerCase()} complaint was recently reported at this exact location (${dupLocation.complaint_id}).`,
          existingComplaintId: dupLocation.complaint_id,
        });
        return;
      }

      const complaintId = generateNextComplaintId();
      const safeFileName = `${complaintId.toLowerCase()}-${crypto.randomBytes(6).toString('hex')}.${detected.ext}`;
      const targetPath = resolveSafeUploadPath(UPLOADS_DIR, safeFileName);
      if (!targetPath) {
        res.status(500).json({ error: 'Failed to prepare secure storage path.' });
        return;
      }

      fs.writeFileSync(targetPath, cleanedBuffer);

      const now = new Date();
      const iso = now.toISOString();
      const { combined: reportedAtIst } = formatIstDateTime(now);
      const googleMapsUrl = `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
      const area = (body.area || '').trim().slice(0, 60) || extractAreaFromAddress(address);
      const demo = isDemoMode();

      db.prepare(`
        INSERT INTO complaints (
          complaint_id, citizen_name, citizen_email, waste_category, description,
          address, area, latitude, longitude, google_maps_url,
          photo_filename, photo_mime, photo_sha256, photo_approved,
          status, email_status, email_attempts, is_demo,
          consent_given, location_confirmed, reported_at_ist, created_at, updated_at
        ) VALUES (
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, 0,
          'email_pending', 'pending', 0, ?,
          1, 1, ?, ?, ?
        )
      `).run(
        complaintId,
        citizenName,
        citizenEmail,
        wasteCategory,
        description,
        address,
        area,
        latitude,
        longitude,
        googleMapsUrl,
        safeFileName,
        detected.mime,
        photoSha256,
        demo ? 1 : 0,
        reportedAtIst,
        iso,
        iso
      );

      // Automated email dispatch without manual admin intervention
      const emailResult = await dispatchComplaintEmail(complaintId);

      const updated = db
        .prepare(`SELECT * FROM complaints WHERE complaint_id = ?`)
        .get(complaintId) as RawComplaintRow;

      res.status(201).json({
        complaintId: updated.complaint_id,
        status: updated.status,
        emailStatus: updated.email_status,
        googleMapsUrl: updated.google_maps_url,
        reportedAtIst: updated.reported_at_ist,
        demoMode: demo,
        emailResult,
      });
    } catch (err) {
      console.error('Complaint submission error:', err);
      res.status(500).json({ error: 'An unexpected error occurred while submitting your complaint.' });
    }
  });
});

app.get('/api/complaints/track/:complaintId', (req, res) => {
  const id = String(req.params.complaintId || '').trim().toUpperCase();
  if (!/^CS-PUNE-\d{4}-\d{4,6}$/.test(id)) {
    res.status(400).json({ error: 'Please enter a valid Complaint ID (e.g., CS-PUNE-2026-0001).' });
    return;
  }

  const row = db
    .prepare(`SELECT * FROM complaints WHERE complaint_id = ?`)
    .get(id) as RawComplaintRow | undefined;

  if (!row) {
    res.status(404).json({ error: `No complaint found matching ID ${id}.` });
    return;
  }

  const tracked: TrackedComplaint = {
    ...mapPublicComplaint(row),
    adminNotes: row.admin_notes,
    emailAttempts: row.email_attempts,
    updatedAt: row.updated_at,
    photoApproved: row.photo_approved === 1,
    hasPhoto: Boolean(row.photo_filename),
  };

  res.json(tracked);
});

// Serve ONLY moderator-approved photographs publicly
app.get('/api/uploads/:filename', (req, res) => {
  const filename = String(req.params.filename || '');
  const resolved = resolveSafeUploadPath(UPLOADS_DIR, filename);
  if (!resolved) {
    res.status(400).json({ error: 'Invalid file request.' });
    return;
  }

  const row = db
    .prepare(
      `SELECT photo_mime, photo_approved FROM complaints WHERE photo_filename = ? LIMIT 1`
    )
    .get(filename) as { photo_mime: string | null; photo_approved: number } | undefined;

  if (!row || row.photo_approved !== 1) {
    res.status(403).json({ error: 'Photograph is awaiting moderation approval.' });
    return;
  }

  if (!fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Photograph not found.' });
    return;
  }

  res.setHeader('Content-Type', row.photo_mime || 'image/jpeg');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.sendFile(resolved);
});

// ---------------- ADMIN AUTH & MANAGEMENT ROUTES ----------------

app.get('/api/admin/status', (_req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim());
  const dbHashExists = Boolean(getSetting('admin_password_hash'));
  res.json({
    needsSetup: !envConfigured && !dbHashExists,
    configuredViaEnv: envConfigured,
  });
});

// First-run one-time admin password claim (locked permanently once claimed or when ADMIN_PASSWORD env is set)
app.post('/api/admin/bootstrap', (req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim());
  const dbHashExists = Boolean(getSetting('admin_password_hash'));

  if (envConfigured || dbHashExists) {
    res.status(403).json({ error: 'Administrator password is already configured.' });
    return;
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Choose an administrator password between 8 and 128 characters.' });
    return;
  }

  const hashed = hashPassword(password);
  const nowIso = new Date().toISOString();
  const inserted = db
    .prepare(`INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES ('admin_password_hash', ?, ?)`)
    .run(hashed, nowIso);

  if (inserted.changes === 0) {
    res.status(403).json({ error: 'Administrator password was already claimed.' });
    return;
  }

  const rawToken = generateSessionToken();
  const expiresAt = Date.now() + 12 * 60 * 60 * 1000;
  db.prepare(
    `INSERT INTO admin_sessions (token_hash, expires_at, created_at) VALUES (?, ?, ?)`
  ).run(hashSessionToken(rawToken), expiresAt, nowIso);

  res.status(201).json({ token: rawToken, expiresAt });
});

app.post('/api/admin/login', (req, res) => {
  const ip = getClientIp(req);
  const limit = loginLimiter.check(ip);
  if (!limit.allowed) {
    res.status(429).json({
      error: `Too many login attempts. Try again in ${limit.retryAfterSec} seconds.`,
    });
    return;
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }

  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  const dbHash = getSetting('admin_password_hash');

  let authenticated = false;
  if (envPassword) {
    authenticated = verifyPlaintextConstantTime(password, envPassword);
  } else if (dbHash) {
    authenticated = verifyPassword(password, dbHash);
  } else {
    res.status(400).json({
      error: 'Administrator password has not been set up yet. Complete first-run setup.',
      needsSetup: true,
    });
    return;
  }

  if (!authenticated) {
    res.status(401).json({ error: 'Incorrect administrator password.' });
    return;
  }

  // Cleanup expired sessions
  db.prepare(`DELETE FROM admin_sessions WHERE expires_at <= ?`).run(Date.now());

  const rawToken = generateSessionToken();
  const expiresAt = Date.now() + 12 * 60 * 60 * 1000;
  db.prepare(
    `INSERT INTO admin_sessions (token_hash, expires_at, created_at) VALUES (?, ?, ?)`
  ).run(hashSessionToken(rawToken), expiresAt, new Date().toISOString());

  res.json({ token: rawToken, expiresAt });
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  const rawToken = (req.headers.authorization || '').slice(7).trim();
  db.prepare(`DELETE FROM admin_sessions WHERE token_hash = ?`).run(
    hashSessionToken(rawToken)
  );
  res.json({ ok: true });
});

app.get('/api/admin/me', requireAdmin, (_req, res) => {
  res.json({ authenticated: true });
});

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const smtp = getSafeSmtpConfigSummary();
  res.json({
    summary: getAdminSummary(),
    impact: getImpactAnalytics(),
    config: {
      demoMode: isDemoMode(),
      municipalEmail: getMunicipalEmail(),
      generalContactEmail: getSetting('general_contact_email') || 'info@punecorporation.org',
      smtpConfigured: smtp.configured,
      smtpHost: smtp.host,
      smtpPort: String(smtp.port),
      smtpSecure: smtp.secure,
      starttls: smtp.starttls,
      testEmail: process.env.TEST_EMAIL?.trim() || '',
    },
  });
});

app.post('/api/admin/test-smtp', requireAdmin, async (req, res) => {
  const ip = getClientIp(req);
  const limit = smtpTestLimiter.check(ip);
  if (!limit.allowed) {
    res.status(429).json({
      ok: false,
      message: `Too many SMTP verification requests. Try again in ${limit.retryAfterSec} seconds.`,
    });
    return;
  }

  const result = await verifySmtpConnection();
  res.json(result);
});

app.get('/api/admin/complaints', requireAdmin, (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (q) {
    conditions.push(
      `(complaint_id LIKE ? OR address LIKE ? OR area LIKE ? OR description LIKE ? OR citizen_name LIKE ?)`
    );
    const pattern = `%${q}%`;
    params.push(pattern, pattern, pattern, pattern, pattern);
  }
  if (status && status !== 'all') {
    conditions.push('status = ?');
    params.push(status);
  }
  if (category && category !== 'all') {
    conditions.push('waste_category = ?');
    params.push(category);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM complaints ${whereClause} ORDER BY created_at DESC LIMIT 500`)
    .all(...params) as RawComplaintRow[];

  res.json({ complaints: rows.map(mapAdminComplaint) });
});

app.get('/api/admin/complaints/:complaintId/photo', requireAdmin, (req, res) => {
  const id = String(req.params.complaintId || '').trim().toUpperCase();
  const row = db
    .prepare(`SELECT photo_filename, photo_mime FROM complaints WHERE complaint_id = ?`)
    .get(id) as { photo_filename: string | null; photo_mime: string | null } | undefined;

  if (!row?.photo_filename) {
    res.status(404).json({ error: 'No photograph attached to this complaint.' });
    return;
  }

  const resolved = resolveSafeUploadPath(UPLOADS_DIR, row.photo_filename);
  if (!resolved || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Photograph file not found on disk.' });
    return;
  }

  res.setHeader('Content-Type', row.photo_mime || 'image/jpeg');
  res.setHeader('Cache-Control', 'private, max-age=300');
  res.sendFile(resolved);
});

app.patch('/api/admin/complaints/:complaintId', requireAdmin, (req, res) => {
  const id = String(req.params.complaintId || '').trim().toUpperCase();
  const existing = db
    .prepare(`SELECT * FROM complaints WHERE complaint_id = ?`)
    .get(id) as RawComplaintRow | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Complaint not found.' });
    return;
  }

  const allowedStatuses: ComplaintStatus[] = [
    'submitted',
    'forwarded',
    'in_progress',
    'resolved',
    'email_failed',
  ];

  const nextStatus =
    typeof req.body?.status === 'string' &&
    allowedStatuses.includes(req.body.status as ComplaintStatus)
      ? (req.body.status as ComplaintStatus)
      : existing.status;

  // Enforce truthful status: cannot manually fake 'forwarded' if live SMTP never accepted it
  if (nextStatus === 'forwarded' && existing.email_status !== 'sent') {
    res.status(400).json({
      error: 'Status "Forwarded to PMC" is set automatically only when the SMTP provider accepts the live email.',
    });
    return;
  }

  const nextPhotoApproved =
    typeof req.body?.photoApproved === 'boolean'
      ? req.body.photoApproved
        ? 1
        : 0
      : existing.photo_approved;

  const nextNotes =
    typeof req.body?.adminNotes === 'string'
      ? req.body.adminNotes.trim().slice(0, 600) || null
      : existing.admin_notes;

  const updatedAt = new Date().toISOString();
  db.prepare(
    `UPDATE complaints
     SET status = ?, photo_approved = ?, admin_notes = ?, updated_at = ?
     WHERE complaint_id = ?`
  ).run(nextStatus, nextPhotoApproved, nextNotes, updatedAt, id);

  const updated = db
    .prepare(`SELECT * FROM complaints WHERE complaint_id = ?`)
    .get(id) as RawComplaintRow;

  res.json({ complaint: mapAdminComplaint(updated) });
});

app.post('/api/admin/complaints/:complaintId/retry-email', requireAdmin, async (req, res) => {
  const id = String(req.params.complaintId || '').trim().toUpperCase();
  try {
    const result = await dispatchComplaintEmail(id, { allowRetry: true });
    const updated = db
      .prepare(`SELECT * FROM complaints WHERE complaint_id = ?`)
      .get(id) as RawComplaintRow;
    res.json({
      result,
      complaint: mapAdminComplaint(updated),
    });
  } catch (err) {
    res.status(404).json({
      error: err instanceof Error ? err.message : 'Unable to retry email delivery.',
    });
  }
});

app.get('/api/admin/email-logs', requireAdmin, (_req, res) => {
  res.json({ logs: getRecentEmailLogs(150) });
});

app.get('/api/admin/export-csv', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`SELECT * FROM complaints ORDER BY created_at DESC`)
    .all() as RawComplaintRow[];

  const headers = [
    'Complaint ID',
    'Waste Category',
    'Status',
    'Email Status',
    'Area',
    'Full Address',
    'Latitude',
    'Longitude',
    'Google Maps Link',
    'Citizen Name',
    'Citizen Email',
    'Description',
    'Reported Time (IST)',
    'Demo Record',
    'Photo Approved',
    'Admin Notes',
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.complaint_id,
        r.waste_category,
        r.status,
        r.email_status,
        r.area,
        r.address,
        r.latitude,
        r.longitude,
        r.google_maps_url,
        r.citizen_name || '',
        r.citizen_email || '',
        r.description,
        r.reported_at_ist,
        r.is_demo ? 'Yes' : 'No',
        r.photo_approved ? 'Yes' : 'No',
        r.admin_notes || '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="cleanstreet-pune-complaints-${new Date().toISOString().slice(0, 10)}.csv"`
  );
  res.send(lines.join('\r\n'));
});

app.put('/api/admin/config', requireAdmin, (req, res) => {
  const municipalEmail =
    typeof req.body?.municipalEmail === 'string' ? req.body.municipalEmail.trim() : '';
  const demoMode = typeof req.body?.demoMode === 'boolean' ? req.body.demoMode : undefined;

  if (municipalEmail) {
    if (!isValidEmail(municipalEmail)) {
      res.status(400).json({ error: 'Please provide a valid municipal email address.' });
      return;
    }
    setSetting('municipal_email', municipalEmail);
  }

  if (typeof demoMode === 'boolean') {
    setSetting('demo_mode', demoMode ? 'true' : 'false');
  }

  res.json({
    demoMode: isDemoMode(),
    municipalEmail: getMunicipalEmail(),
    smtpConfigured: isSmtpConfigured(),
  });
});

// ---------------- FRONTEND SERVING (VITE DEV / PROD DIST) ----------------

async function startServer() {
  const PORT = Number.parseInt(process.env.PORT || '3000', 10);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `CleanStreet server listening on http://localhost:${PORT} (DEMO_MODE=${isDemoMode()})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start CleanStreet server:', err);
  process.exit(1);
});
