import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import type {
  AdminComplaint,
  AdminSummary,
  ComplaintStatus,
  EmailLogEntry,
  EmailStatus,
  ImpactAnalytics,
  PublicMapComplaint,
  PublicStats,
  WasteCategory,
} from '../src/types';

export const DATA_DIR = path.resolve(
  process.cwd(),
  process.env.DB_PATH ? path.dirname(process.env.DB_PATH) : 'data'
);
export const DB_PATH = path.resolve(
  process.cwd(),
  process.env.DB_PATH || path.join('data', 'cleanstreet.db')
);
export const UPLOADS_DIR = path.resolve(
  process.cwd(),
  process.env.UPLOADS_DIR || path.join('data', 'uploads')
);

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id TEXT UNIQUE NOT NULL,
      citizen_name TEXT,
      citizen_email TEXT,
      waste_category TEXT NOT NULL,
      description TEXT NOT NULL,
      address TEXT NOT NULL,
      area TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      google_maps_url TEXT NOT NULL,
      photo_filename TEXT,
      photo_mime TEXT,
      photo_sha256 TEXT,
      photo_approved INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'submitted',
      email_status TEXT NOT NULL DEFAULT 'pending',
      email_error TEXT,
      email_message_id TEXT,
      email_attempts INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 0,
      consent_given INTEGER NOT NULL DEFAULT 1,
      location_confirmed INTEGER NOT NULL DEFAULT 1,
      admin_notes TEXT,
      reported_at_ist TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_complaints_complaint_id ON complaints(complaint_id);
    CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
    CREATE INDEX IF NOT EXISTS idx_complaints_category ON complaints(waste_category);
    CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON complaints(created_at);

    CREATE TABLE IF NOT EXISTS email_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id TEXT NOT NULL,
      recipient TEXT NOT NULL,
      subject TEXT NOT NULL,
      body_preview TEXT NOT NULL,
      has_attachment INTEGER NOT NULL DEFAULT 0,
      delivery_mode TEXT NOT NULL,
      status TEXT NOT NULL,
      provider_message_id TEXT,
      error_message TEXT,
      attempt_number INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_email_logs_complaint_id ON email_logs(complaint_id);

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();
  const upsertDefaultSetting = db.prepare(
    `INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)`
  );
  upsertDefaultSetting.run(
    'municipal_email',
    process.env.MUNICIPAL_EMAIL || 'feedback@punecorporation.org',
    now
  );
  upsertDefaultSetting.run(
    'general_contact_email',
    'info@punecorporation.org',
    now
  );

  seedInitialPuneRecords();
}

function seedInitialPuneRecords(): void {
  const row = db.prepare(`SELECT COUNT(*) AS count FROM complaints`).get() as {
    count: number;
  };
  if (row.count > 0) return;

  const sampleComplaints = [
    {
      complaint_id: 'CS-PUNE-2026-0001',
      citizen_name: 'Aarav Kulkarni',
      citizen_email: null,
      waste_category: 'Overflowing dustbins',
      description: 'Municipal green and blue bins near Karve Statue bus stop have been overflowing for two days, attracting stray animals.',
      address: 'Karve Road, Near Karve Statue, Kothrud, Pune, Maharashtra 411038',
      area: 'Kothrud',
      latitude: 18.5018,
      longitude: 73.8165,
      status: 'resolved',
      email_status: 'demo_sandbox',
      admin_notes: 'Cleared by Kothrud Ward Sanitation team during morning collection round.',
      daysAgo: 132,
    },
    {
      complaint_id: 'CS-PUNE-2026-0002',
      citizen_name: 'Sneha Deshmukh',
      citizen_email: null,
      waste_category: 'Plastic waste',
      description: 'Accumulated single-use plastic wrappers and bottles along the footpath adjacent to JM Road park entrance.',
      address: 'Jangli Maharaj Road, Shivajinagar, Pune, Maharashtra 411005',
      area: 'Shivajinagar',
      latitude: 18.5236,
      longitude: 73.8478,
      status: 'resolved',
      email_status: 'demo_sandbox',
      admin_notes: 'Footpath swept and dry waste dispatched to sorting center.',
      daysAgo: 110,
    },
    {
      complaint_id: 'CS-PUNE-2026-0003',
      citizen_name: null,
      citizen_email: null,
      waste_category: 'Illegal dumping',
      description: 'Unmarked sacks of mixed domestic garbage dumped beside the vacant plot along Baner Pashan Link Road.',
      address: 'Baner Pashan Link Road, Baner, Pune, Maharashtra 411045',
      area: 'Baner',
      latitude: 18.5562,
      longitude: 73.7885,
      status: 'resolved',
      email_status: 'demo_sandbox',
      admin_notes: 'Area cleaned and warning notice placed by ward inspector.',
      daysAgo: 94,
    },
    {
      complaint_id: 'CS-PUNE-2026-0004',
      citizen_name: 'Rohan Joshi',
      citizen_email: null,
      waste_category: 'Construction waste',
      description: 'Broken bricks, concrete rubble, and sand bags blocking half of the pedestrian lane near Magarpatta main gate.',
      address: 'Magarpatta Road, Hadapsar, Pune, Maharashtra 411028',
      area: 'Hadapsar',
      latitude: 18.5122,
      longitude: 73.9278,
      status: 'resolved',
      email_status: 'demo_sandbox',
      admin_notes: 'Debris removed via PMC C&D waste collection vehicle.',
      daysAgo: 78,
    },
    {
      complaint_id: 'CS-PUNE-2026-0005',
      citizen_name: 'Meera Patil',
      citizen_email: null,
      waste_category: 'Drainage waste',
      description: 'Plastic bags and leaf litter clogging the roadside stormwater grate near Datta Mandir Chowk.',
      address: 'Datta Mandir Chowk, Viman Nagar, Pune, Maharashtra 411014',
      area: 'Viman Nagar',
      latitude: 18.5679,
      longitude: 73.9143,
      status: 'in_progress',
      email_status: 'demo_sandbox',
      admin_notes: 'Desilting crew scheduled for ward inspection.',
      daysAgo: 46,
    },
    {
      complaint_id: 'CS-PUNE-2026-0006',
      citizen_name: 'Pratiksha Naik',
      citizen_email: null,
      waste_category: 'Garbage on roads',
      description: 'Scattered household waste bags along the service road near Paud Phata flyover pillar.',
      address: 'Paud Road, Near Paud Phata, Kothrud, Pune, Maharashtra 411038',
      area: 'Kothrud',
      latitude: 18.5092,
      longitude: 73.8292,
      status: 'resolved',
      email_status: 'demo_sandbox',
      admin_notes: 'Resolved after morning sweep.',
      daysAgo: 35,
    },
    {
      complaint_id: 'CS-PUNE-2026-0007',
      citizen_name: null,
      citizen_email: null,
      waste_category: 'Food waste',
      description: 'Discarded vegetable and food waste behind the evening market lane causing foul odour.',
      address: 'FC Road Side Lane, Deccan Gymkhana, Pune, Maharashtra 411004',
      area: 'Deccan Gymkhana',
      latitude: 18.5196,
      longitude: 73.8415,
      status: 'in_progress',
      email_status: 'demo_sandbox',
      admin_notes: 'Wet waste collection van assigned for evening shift.',
      daysAgo: 21,
    },
    {
      complaint_id: 'CS-PUNE-2026-0008',
      citizen_name: 'Siddharth Pawar',
      citizen_email: null,
      waste_category: 'Overflowing dustbins',
      description: 'Public community bin outside Swargate ST Stand east exit is full and spilling onto the footpath.',
      address: 'Shankar Sheth Road, Swargate, Pune, Maharashtra 411042',
      area: 'Swargate',
      latitude: 18.5011,
      longitude: 73.8636,
      status: 'submitted',
      email_status: 'demo_sandbox',
      admin_notes: null,
      daysAgo: 14,
    },
    {
      complaint_id: 'CS-PUNE-2026-0009',
      citizen_name: 'Ananya Gokhale',
      citizen_email: null,
      waste_category: 'Plastic waste',
      description: 'Heavy accumulation of plastic carry bags and thermocol packaging near the corner of Lane 6.',
      address: 'Lane 6, Koregaon Park, Pune, Maharashtra 411001',
      area: 'Koregaon Park',
      latitude: 18.5362,
      longitude: 73.8939,
      status: 'resolved',
      email_status: 'demo_sandbox',
      admin_notes: 'Cleared by ward sanitation staff.',
      daysAgo: 11,
    },
    {
      complaint_id: 'CS-PUNE-2026-0010',
      citizen_name: 'Vikram Shinde',
      citizen_email: null,
      waste_category: 'Garbage on footpaths',
      description: 'Piles of dry leaves mixed with plastic bottles obstructing senior citizens walking on ITI Road footpath.',
      address: 'ITI Road, Near Parihar Chowk, Aundh, Pune, Maharashtra 411007',
      area: 'Aundh',
      latitude: 18.5602,
      longitude: 73.8069,
      status: 'in_progress',
      email_status: 'demo_sandbox',
      admin_notes: 'Assigned to Aundh Ward field team.',
      daysAgo: 7,
    },
    {
      complaint_id: 'CS-PUNE-2026-0011',
      citizen_name: null,
      citizen_email: null,
      waste_category: 'Illegal dumping',
      description: 'Repeated nocturnal dumping of mixed commercial waste near Baner High Street turn.',
      address: 'Balewadi High Street Approach, Baner, Pune, Maharashtra 411045',
      area: 'Baner',
      latitude: 18.5648,
      longitude: 73.7769,
      status: 'submitted',
      email_status: 'demo_sandbox',
      admin_notes: null,
      daysAgo: 3,
    },
    {
      complaint_id: 'CS-PUNE-2026-0012',
      citizen_name: 'Tanvi Bhosale',
      citizen_email: null,
      waste_category: 'Garbage on roads',
      description: 'Roadside waste pile near Kothrud Depot junction narrowing morning commuter lane.',
      address: 'Paud Road, Near Kothrud Bus Depot, Kothrud, Pune, Maharashtra 411038',
      area: 'Kothrud',
      latitude: 18.5074,
      longitude: 73.7924,
      status: 'submitted',
      email_status: 'demo_sandbox',
      admin_notes: null,
      daysAgo: 1,
    },
  ];

  const insertComplaint = db.prepare(`
    INSERT INTO complaints (
      complaint_id, citizen_name, citizen_email, waste_category, description,
      address, area, latitude, longitude, google_maps_url,
      photo_filename, photo_mime, photo_sha256, photo_approved,
      status, email_status, email_error, email_message_id, email_attempts,
      is_demo, consent_given, location_confirmed, admin_notes,
      reported_at_ist, created_at, updated_at
    ) VALUES (
      @complaint_id, @citizen_name, @citizen_email, @waste_category, @description,
      @address, @area, @latitude, @longitude, @google_maps_url,
      NULL, NULL, NULL, 1,
      @status, @email_status, NULL, NULL, 1,
      1, 1, 1, @admin_notes,
      @reported_at_ist, @created_at, @updated_at
    )
  `);

  const insertLog = db.prepare(`
    INSERT INTO email_logs (
      complaint_id, recipient, subject, body_preview, has_attachment,
      delivery_mode, status, provider_message_id, error_message, attempt_number, created_at
    ) VALUES (
      @complaint_id, @recipient, @subject, @body_preview, 0,
      'demo_sandbox', 'demo_sandbox', NULL, NULL, 1, @created_at
    )
  `);

  const seedTx = db.transaction(() => {
    for (const item of sampleComplaints) {
      const dt = new Date(Date.now() - item.daysAgo * 24 * 60 * 60 * 1000);
      const iso = dt.toISOString();
      const dateStr = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(dt);
      const timeStr = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(dt);

      const googleMapsUrl = `https://www.google.com/maps?q=${item.latitude.toFixed(6)},${item.longitude.toFixed(6)}`;

      insertComplaint.run({
        complaint_id: item.complaint_id,
        citizen_name: item.citizen_name,
        citizen_email: item.citizen_email,
        waste_category: item.waste_category,
        description: item.description,
        address: item.address,
        area: item.area,
        latitude: item.latitude,
        longitude: item.longitude,
        google_maps_url: googleMapsUrl,
        status: item.status,
        email_status: item.email_status,
        admin_notes: item.admin_notes,
        reported_at_ist: `${dateStr}, ${timeStr} IST`,
        created_at: iso,
        updated_at: iso,
      });

      insertLog.run({
        complaint_id: item.complaint_id,
        recipient: 'demo-sandbox@cleanstreet.local',
        subject: `Waste Management Complaint – ${item.complaint_id} – ${item.area}, Pune`,
        body_preview: `Demo Mode record for ${item.waste_category} at ${item.address}. Google Maps: ${googleMapsUrl}`,
        created_at: iso,
      });
    }
  });

  seedTx();
}

export function getSetting(key: string): string | null {
  const row = db
    .prepare(`SELECT value FROM settings WHERE key = ?`)
    .get(key) as { value: string } | undefined;
  return row ? row.value : null;
}

export function setSetting(key: string, value: string): void {
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run(key, value, now);
}

export function getMunicipalEmail(): string {
  const envEmail = process.env.MUNICIPAL_EMAIL?.trim();
  const dbEmail = getSetting('municipal_email')?.trim();
  return dbEmail || envEmail || 'feedback@punecorporation.org';
}

export function isDemoMode(): boolean {
  const dbDemo = getSetting('demo_mode');
  if (dbDemo === 'false') return false;
  if (dbDemo === 'true') return true;
  return process.env.DEMO_MODE !== 'false';
}

export function generateNextComplaintId(): string {
  const year = new Date().getFullYear();
  const prefix = `CS-PUNE-${year}-`;
  const row = db
    .prepare(
      `SELECT complaint_id FROM complaints WHERE complaint_id LIKE ? ORDER BY id DESC LIMIT 1`
    )
    .get(`${prefix}%`) as { complaint_id: string } | undefined;

  let nextNum = 1;
  if (row?.complaint_id) {
    const tail = row.complaint_id.slice(prefix.length);
    const parsed = Number.parseInt(tail, 10);
    if (!Number.isNaN(parsed)) nextNum = parsed + 1;
  }
  return `${prefix}${String(nextNum).padStart(4, '0')}`;
}

export function getPublicStats(): PublicStats {
  const row = db
    .prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN email_status = 'sent' OR status = 'forwarded' THEN 1 ELSE 0 END) AS forwarded,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
        SUM(CASE WHEN status != 'resolved' THEN 1 ELSE 0 END) AS active
      FROM complaints`
    )
    .get() as {
    total: number;
    forwarded: number | null;
    resolved: number | null;
    active: number | null;
  };

  return {
    totalComplaints: row.total ?? 0,
    forwardedToPmc: row.forwarded ?? 0,
    resolvedComplaints: row.resolved ?? 0,
    activeLocations: row.active ?? 0,
    demoMode: isDemoMode(),
  };
}

export function getAdminSummary(): AdminSummary {
  const todayIso = new Date().toISOString().slice(0, 10);
  const row = db
    .prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN substr(created_at, 1, 10) = ? THEN 1 ELSE 0 END) AS today,
        SUM(CASE WHEN email_status = 'sent' THEN 1 ELSE 0 END) AS forwarded,
        SUM(CASE WHEN email_status = 'failed' OR status = 'email_failed' THEN 1 ELSE 0 END) AS failed_emails,
        SUM(CASE WHEN status IN ('submitted', 'email_pending', 'forwarded', 'email_failed') THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress,
        SUM(CASE WHEN email_status IN ('demo_sandbox', 'demo_sent') THEN 1 ELSE 0 END) AS demo_recorded
      FROM complaints`
    )
    .get(todayIso) as Record<string, number | null>;

  return {
    total: row.total ?? 0,
    today: row.today ?? 0,
    forwarded: row.forwarded ?? 0,
    failedEmails: row.failed_emails ?? 0,
    pending: row.pending ?? 0,
    resolved: row.resolved ?? 0,
    inProgress: row.in_progress ?? 0,
    demoRecorded: row.demo_recorded ?? 0,
  };
}

export function getImpactAnalytics(): ImpactAnalytics {
  const stats = getPublicStats();

  const extra = db
    .prepare(
      `SELECT
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress,
        COUNT(DISTINCT area) AS unique_areas,
        SUM(CASE WHEN citizen_name IS NOT NULL AND trim(citizen_name) != '' THEN 1 ELSE 0 END) AS named_citizens
      FROM complaints`
    )
    .get() as {
    in_progress: number | null;
    unique_areas: number | null;
    named_citizens: number | null;
  };

  const byCategory = db
    .prepare(
      `SELECT waste_category AS category, COUNT(*) AS count
       FROM complaints
       GROUP BY waste_category
       ORDER BY count DESC`
    )
    .all() as Array<{ category: string; count: number }>;

  const byArea = db
    .prepare(
      `SELECT
         area,
         COUNT(*) AS count,
         SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
         AVG(latitude) AS latitude,
         AVG(longitude) AS longitude
       FROM complaints
       GROUP BY area
       ORDER BY count DESC
       LIMIT 10`
    )
    .all() as Array<{
    area: string;
    count: number;
    resolved: number;
    latitude: number;
    longitude: number;
  }>;

  const monthlyRaw = db
    .prepare(
      `SELECT
         substr(created_at, 1, 7) AS ym,
         COUNT(*) AS reported,
         SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved
       FROM complaints
       GROUP BY ym
       ORDER BY ym ASC
       LIMIT 12`
    )
    .all() as Array<{ ym: string; reported: number; resolved: number }>;

  const monthlyProgress = monthlyRaw.map((m) => {
    const [year, month] = m.ym.split('-');
    const dt = new Date(Number(year), Number(month) - 1, 1);
    const label = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: '2-digit',
    }).format(dt);
    return {
      month: label,
      reported: m.reported,
      resolved: m.resolved,
    };
  });

  const resolutionRate =
    stats.totalComplaints > 0
      ? Math.round((stats.resolvedComplaints / stats.totalComplaints) * 100)
      : 0;

  return {
    totalComplaints: stats.totalComplaints,
    resolvedComplaints: stats.resolvedComplaints,
    inProgressComplaints: extra.in_progress ?? 0,
    forwardedToPmc: stats.forwardedToPmc,
    activeLocations: stats.activeLocations,
    resolutionRate,
    uniqueAreasCovered: extra.unique_areas ?? 0,
    namedCitizensCount: extra.named_citizens ?? 0,
    byCategory,
    byArea,
    monthlyProgress,
  };
}

export interface RawComplaintRow {
  id: number;
  complaint_id: string;
  citizen_name: string | null;
  citizen_email: string | null;
  waste_category: WasteCategory;
  description: string;
  address: string;
  area: string;
  latitude: number;
  longitude: number;
  google_maps_url: string;
  photo_filename: string | null;
  photo_mime: string | null;
  photo_sha256: string | null;
  photo_approved: number;
  status: ComplaintStatus;
  email_status: EmailStatus;
  email_error: string | null;
  email_message_id: string | null;
  email_attempts: number;
  is_demo: number;
  admin_notes: string | null;
  reported_at_ist: string;
  created_at: string;
  updated_at: string;
}

export function mapPublicComplaint(row: RawComplaintRow): PublicMapComplaint {
  return {
    complaintId: row.complaint_id,
    wasteCategory: row.waste_category,
    description: row.description,
    address: row.address,
    area: row.area,
    latitude: row.latitude,
    longitude: row.longitude,
    googleMapsUrl: row.google_maps_url,
    status: row.status,
    emailStatus: row.email_status,
    photoUrl:
      row.photo_filename && row.photo_approved === 1
        ? `/api/uploads/${encodeURIComponent(row.photo_filename)}`
        : null,
    isDemo: row.is_demo === 1,
    reportedAtIst: row.reported_at_ist,
    createdAt: row.created_at,
  };
}

export function mapAdminComplaint(row: RawComplaintRow): AdminComplaint {
  return {
    id: row.id,
    complaintId: row.complaint_id,
    citizenName: row.citizen_name,
    citizenEmail: row.citizen_email,
    wasteCategory: row.waste_category,
    description: row.description,
    address: row.address,
    area: row.area,
    latitude: row.latitude,
    longitude: row.longitude,
    googleMapsUrl: row.google_maps_url,
    photoFilename: row.photo_filename,
    photoApproved: row.photo_approved === 1,
    status: row.status,
    emailStatus: row.email_status,
    emailError: row.email_error,
    emailMessageId: row.email_message_id,
    emailAttempts: row.email_attempts,
    isDemo: row.is_demo === 1,
    adminNotes: row.admin_notes,
    reportedAtIst: row.reported_at_ist,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getRecentEmailLogs(limit = 100): EmailLogEntry[] {
  const rows = db
    .prepare(`SELECT * FROM email_logs ORDER BY id DESC LIMIT ?`)
    .all(limit) as Array<{
    id: number;
    complaint_id: string;
    recipient: string;
    subject: string;
    body_preview: string;
    has_attachment: number;
    delivery_mode: 'live_smtp' | 'demo_smtp' | 'demo_sandbox';
    status: 'sent' | 'failed' | 'demo_sandbox' | 'demo_sent';
    provider_message_id: string | null;
    error_message: string | null;
    attempt_number: number;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    complaintId: r.complaint_id,
    recipient: r.recipient,
    subject: r.subject,
    bodyPreview: r.body_preview,
    hasAttachment: r.has_attachment === 1,
    deliveryMode: r.delivery_mode,
    status: r.status,
    providerMessageId: r.provider_message_id,
    errorMessage: r.error_message,
    attemptNumber: r.attempt_number,
    createdAt: r.created_at,
  }));
}
