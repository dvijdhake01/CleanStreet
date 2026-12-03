import fs from 'fs';
import nodemailer from 'nodemailer';
import {
  db,
  getMunicipalEmail,
  isDemoMode,
  type RawComplaintRow,
  UPLOADS_DIR,
} from './db';
import { formatIstDateTime, resolveSafeUploadPath } from './security';

export interface EmailDispatchResult {
  deliveryMode: 'live_smtp' | 'demo_smtp' | 'demo_sandbox';
  status: 'sent' | 'failed' | 'demo_sandbox' | 'demo_sent';
  recipient: string;
  subject: string;
  messageId: string | null;
  error: string | null;
}

export interface SmtpVerifyResult {
  ok: boolean;
  host: string;
  port: number;
  secure: boolean;
  starttls: boolean;
  message: string;
  varsToCheck?: string[];
}

interface ResolvedSmtpSettings {
  host: string;
  port: number;
  secure: boolean;
  requireTLS: boolean;
  user: string;
  pass: string;
  from: string;
}

function cleanEnvValue(val: string | undefined): string {
  return (val || '').trim().replace(/^["']|["']$/g, '').trim();
}

function resolveSmtpSettings(): ResolvedSmtpSettings {
  const host = cleanEnvValue(process.env.SMTP_HOST) || 'smtp.gmail.com';
  const parsedPort = Number.parseInt(cleanEnvValue(process.env.SMTP_PORT) || '587', 10);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 587;
  // Enforce secure=false with STARTTLS on port 587 (Gmail standard)
  const secure = port === 465 ? true : false;
  const requireTLS = !secure;

  const user = cleanEnvValue(process.env.SMTP_USER);
  // Automatically remove all whitespace (spaces/tabs/newlines) from Google App Password
  const pass = cleanEnvValue(process.env.SMTP_PASS).replace(/\s+/g, '');
  const from = cleanEnvValue(process.env.SMTP_FROM) || user;

  return { host, port, secure, requireTLS, user, pass, from };
}

export function getSafeSmtpConfigSummary(): {
  host: string;
  port: number;
  secure: boolean;
  starttls: boolean;
  configured: boolean;
} {
  const s = resolveSmtpSettings();
  return {
    host: s.host,
    port: s.port,
    secure: s.secure,
    starttls: s.requireTLS,
    configured: isSmtpConfigured(),
  };
}

export function isSmtpConfigured(): boolean {
  const { user, pass } = resolveSmtpSettings();
  if (!user || !pass) return false;
  if (
    user.toLowerCase() === 'your_email@gmail.com' ||
    pass.toLowerCase() === 'your_app_password'
  ) {
    return false;
  }
  return true;
}

function createSmtpTransporter(settings: ResolvedSmtpSettings) {
  return nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.secure,
    requireTLS: settings.requireTLS,
    auth: {
      user: settings.user,
      pass: settings.pass,
    },
    tls: {
      minVersion: 'TLSv1.2',
    },
    connectionTimeout: 12000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

function isAuthError(err: unknown): boolean {
  const e = err as { code?: string; responseCode?: number; message?: string } | null;
  const msg = (e?.message || String(err || '')).toLowerCase();
  return (
    e?.code === 'EAUTH' ||
    e?.responseCode === 535 ||
    msg.includes('535') ||
    msg.includes('badcredentials') ||
    msg.includes('username and password not accepted') ||
    msg.includes('invalid login')
  );
}

function sanitizeSmtpError(
  err: unknown,
  settings: ResolvedSmtpSettings
): { message: string; varsToCheck: string[] } {
  const raw = err instanceof Error ? err.message : String(err || 'Unknown SMTP error');
  // Scrub any accidental credential leakage before logging or returning to UI
  let cleaned = raw;
  if (settings.pass) {
    cleaned = cleaned.split(settings.pass).join('[REDACTED]');
  }
  if (settings.user) {
    cleaned = cleaned.split(settings.user).join('[SMTP_USER]');
  }

  if (isAuthError(err)) {
    return {
      message:
        'Gmail rejected the SMTP login (535-5.7.8 BadCredentials). Update SMTP_USER to your full Gmail address and SMTP_PASS to a valid 16-character Google App Password generated after enabling 2-Step Verification (do not use your regular Gmail password).',
      varsToCheck: ['SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'],
    };
  }

  const lower = cleaned.toLowerCase();
  if (
    lower.includes('econnrefused') ||
    lower.includes('etimedout') ||
    lower.includes('enotfound') ||
    lower.includes('esocket') ||
    lower.includes('tls')
  ) {
    return {
      message: `Unable to establish a STARTTLS connection to ${settings.host}:${settings.port}. Verify SMTP_HOST=smtp.gmail.com, SMTP_PORT=587, and SMTP_SECURE=false.`,
      varsToCheck: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE'],
    };
  }

  return {
    message: `SMTP error: ${cleaned.slice(0, 220)}`,
    varsToCheck: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'],
  };
}

export async function verifySmtpConnection(): Promise<SmtpVerifyResult> {
  const settings = resolveSmtpSettings();

  if (!isSmtpConfigured()) {
    return {
      ok: false,
      host: settings.host,
      port: settings.port,
      secure: settings.secure,
      starttls: settings.requireTLS,
      message:
        'SMTP credentials are missing or still set to placeholder values. Configure SMTP_USER and SMTP_PASS (16-character Google App Password) in server environment variables.',
      varsToCheck: ['SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'],
    };
  }

  const transporter = createSmtpTransporter(settings);
  try {
    await transporter.verify();
    return {
      ok: true,
      host: settings.host,
      port: settings.port,
      secure: settings.secure,
      starttls: settings.requireTLS,
      message: `SMTP connection verified successfully via ${settings.host}:${settings.port} (STARTTLS). Ready to send emails.`,
    };
  } catch (err) {
    const diag = sanitizeSmtpError(err, settings);
    return {
      ok: false,
      host: settings.host,
      port: settings.port,
      secure: settings.secure,
      starttls: settings.requireTLS,
      message: diag.message,
      varsToCheck: diag.varsToCheck,
    };
  }
}

function buildComplaintEmail(complaint: RawComplaintRow, isDemo: boolean): {
  subject: string;
  text: string;
  html: string;
} {
  const created = new Date(complaint.created_at);
  const { dateStr, timeStr } = formatIstDateTime(created);
  const locationShort = complaint.area || complaint.address.slice(0, 60);
  const subjectPrefix = isDemo ? '[DEMO] ' : '';
  const subject = `${subjectPrefix}Waste Management Complaint – ${complaint.complaint_id} – ${locationShort}`;

  const text = `Dear Pune Municipal Corporation Team,

A citizen has reported a waste management and cleanliness issue through CleanStreet, a community engagement platform dedicated to improving cleanliness in Pune.

Complaint Details:

Complaint ID: ${complaint.complaint_id}

Waste Category: ${complaint.waste_category}

Description: ${complaint.description}

Location: ${complaint.address}

Latitude: ${complaint.latitude.toFixed(6)}

Longitude: ${complaint.longitude.toFixed(6)}

Google Maps Location: ${complaint.google_maps_url}

Reported Date: ${dateStr}

Reported Time: ${timeStr}

The photograph of the reported waste is attached to this email for your reference.

We kindly request the concerned department to investigate this issue and take appropriate action to maintain cleanliness and public hygiene.

Thank you for your cooperation.

Regards,
CleanStreet
Community Engagement Project
Waste Management and Cleanliness Initiative
Pune, Maharashtra, India`;

  const escapeHtml = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const html = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 640px; margin: 0 auto; color: #0F1F16; line-height: 1.6;">
    ${
      isDemo
        ? `<div style="background: #FEF3C7; border: 1px solid #F59E0B; color: #92400E; padding: 10px 14px; border-radius: 6px; margin-bottom: 16px; font-size: 13px;"><strong>DEMO MODE TEST EMAIL:</strong> This message was routed to the test address and was NOT sent to Pune Municipal Corporation.</div>`
        : ''
    }
    <p>Dear Pune Municipal Corporation Team,</p>
    <p>A citizen has reported a waste management and cleanliness issue through <strong>CleanStreet</strong>, a community engagement platform dedicated to improving cleanliness in Pune.</p>
    <h3 style="color: #15803D; margin-top: 20px; margin-bottom: 10px;">Complaint Details</h3>
    <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
      <tr><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-weight: 600; width: 170px;">Complaint ID</td><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-family: monospace;">${escapeHtml(complaint.complaint_id)}</td></tr>
      <tr><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-weight: 600;">Waste Category</td><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4;">${escapeHtml(complaint.waste_category)}</td></tr>
      <tr><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-weight: 600;">Description</td><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4;">${escapeHtml(complaint.description)}</td></tr>
      <tr><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-weight: 600;">Location</td><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4;">${escapeHtml(complaint.address)}</td></tr>
      <tr><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-weight: 600;">Latitude</td><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-family: monospace;">${complaint.latitude.toFixed(6)}</td></tr>
      <tr><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-weight: 600;">Longitude</td><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-family: monospace;">${complaint.longitude.toFixed(6)}</td></tr>
      <tr><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-weight: 600;">Google Maps Location</td><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4;"><a href="${escapeHtml(complaint.google_maps_url)}" style="color: #15803D;">${escapeHtml(complaint.google_maps_url)}</a></td></tr>
      <tr><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-weight: 600;">Reported Date</td><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4;">${escapeHtml(dateStr)}</td></tr>
      <tr><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4; font-weight: 600;">Reported Time</td><td style="padding: 6px 8px; border-bottom: 1px solid #E2E8E4;">${escapeHtml(timeStr)}</td></tr>
    </table>
    <p style="margin-top: 16px;">The photograph of the reported waste is attached to this email for your reference.</p>
    <p>We kindly request the concerned department to investigate this issue and take appropriate action to maintain cleanliness and public hygiene.</p>
    <p>Thank you for your cooperation.</p>
    <p style="margin-top: 20px;">
      Regards,<br />
      <strong>CleanStreet</strong><br />
      Community Engagement Project<br />
      Waste Management and Cleanliness Initiative<br />
      Pune, Maharashtra, India
    </p>
  </div>`;

  return { subject, text, html };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function dispatchComplaintEmail(
  complaintId: string,
  options?: { allowRetry?: boolean }
): Promise<EmailDispatchResult> {
  const complaint = db
    .prepare(`SELECT * FROM complaints WHERE complaint_id = ?`)
    .get(complaintId) as RawComplaintRow | undefined;

  if (!complaint) {
    throw new Error(`Complaint ${complaintId} not found`);
  }

  // Duplicate email prevention: never re-send an already accepted live PMC email
  if (complaint.email_status === 'sent' && !options?.allowRetry) {
    return {
      deliveryMode: 'live_smtp',
      status: 'sent',
      recipient: getMunicipalEmail(),
      subject: `Already forwarded (${complaint.complaint_id})`,
      messageId: complaint.email_message_id,
      error: null,
    };
  }

  const demo = isDemoMode();
  const smtpSettings = resolveSmtpSettings();
  const smtpReady = isSmtpConfigured();
  const rawTestEmail = cleanEnvValue(process.env.TEST_EMAIL);
  const municipalEmail = getMunicipalEmail();
  // Extra safeguard: in Demo Mode, never allow routing to PMC even if TEST_EMAIL was misconfigured
  const safeTestEmail =
    rawTestEmail &&
    rawTestEmail.toLowerCase() !== municipalEmail.toLowerCase() &&
    rawTestEmail.toLowerCase() !== 'feedback@punecorporation.org'
      ? rawTestEmail
      : '';
  const { subject, text, html } = buildComplaintEmail(complaint, demo);

  const attachmentPath = complaint.photo_filename
    ? resolveSafeUploadPath(UPLOADS_DIR, complaint.photo_filename)
    : null;
  const hasAttachment = Boolean(attachmentPath && fs.existsSync(attachmentPath));

  const recordLog = db.prepare(`
    INSERT INTO email_logs (
      complaint_id, recipient, subject, body_preview, has_attachment,
      delivery_mode, status, provider_message_id, error_message, attempt_number, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const now = new Date().toISOString();

  // CASE 1: DEMO MODE without SMTP or safe TEST_EMAIL -> Demo Sandbox (honest recording, zero fake PMC claim)
  if (demo && (!smtpReady || !safeTestEmail)) {
    const sandboxRecipient = safeTestEmail || 'demo-sandbox@cleanstreet.local';
    const attemptNumber = complaint.email_attempts + 1;

    db.prepare(
      `UPDATE complaints
       SET email_status = 'demo_sandbox',
           email_error = NULL,
           email_attempts = ?,
           status = CASE WHEN status IN ('email_pending', 'email_failed') THEN 'submitted' ELSE status END,
           updated_at = ?
       WHERE complaint_id = ?`
    ).run(attemptNumber, now, complaintId);

    recordLog.run(
      complaintId,
      sandboxRecipient,
      subject,
      text.slice(0, 1200),
      hasAttachment ? 1 : 0,
      'demo_sandbox',
      'demo_sandbox',
      null,
      null,
      attemptNumber,
      now
    );

    return {
      deliveryMode: 'demo_sandbox',
      status: 'demo_sandbox',
      recipient: sandboxRecipient,
      subject,
      messageId: null,
      error: null,
    };
  }

  // Determine real SMTP recipient (strictly safeTestEmail in demo mode, municipalEmail in live mode)
  const recipient = demo ? safeTestEmail : municipalEmail;
  const deliveryMode: 'live_smtp' | 'demo_smtp' = demo ? 'demo_smtp' : 'live_smtp';

  // CASE 2: Live Mode but SMTP is not configured -> honest failure (never simulate success!)
  if (!smtpReady) {
    const errMsg =
      'SMTP credentials are not configured on the server. Set SMTP_HOST=smtp.gmail.com, SMTP_PORT=587, SMTP_SECURE=false, SMTP_USER, and SMTP_PASS (16-character Google App Password) in server environment variables.';
    const attemptNumber = complaint.email_attempts + 1;

    db.prepare(
      `UPDATE complaints
       SET email_status = 'failed',
           email_error = ?,
           email_attempts = ?,
           status = 'email_failed',
           updated_at = ?
       WHERE complaint_id = ?`
    ).run(errMsg, attemptNumber, now, complaintId);

    recordLog.run(
      complaintId,
      recipient,
      subject,
      text.slice(0, 1200),
      hasAttachment ? 1 : 0,
      deliveryMode,
      'failed',
      null,
      errMsg,
      attemptNumber,
      now
    );

    return {
      deliveryMode,
      status: 'failed',
      recipient,
      subject,
      messageId: null,
      error: errMsg,
    };
  }

  // CASE 3: Real SMTP delivery via Nodemailer (smtp.gmail.com:587, secure=false, STARTTLS)
  const transporter = createSmtpTransporter(smtpSettings);

  const attachments =
    hasAttachment && attachmentPath
      ? [
          {
            filename: `${complaint.complaint_id}.${complaint.photo_filename?.split('.').pop() || 'jpg'}`,
            path: attachmentPath,
            contentType: complaint.photo_mime || 'image/jpeg',
          },
        ]
      : [];

  let lastError = 'Unknown SMTP error';
  const maxRetries = 3;
  let attemptsExecuted = 0;

  for (let retry = 1; retry <= maxRetries; retry++) {
    attemptsExecuted = retry;
    const attemptNumber = complaint.email_attempts + retry;
    try {
      const info = await transporter.sendMail({
        from: smtpSettings.from,
        to: recipient,
        subject,
        text,
        html,
        attachments,
      });

      const accepted = Array.isArray(info.accepted) && info.accepted.length > 0;
      if (!accepted || !info.messageId) {
        throw new Error('SMTP provider did not confirm recipient acceptance.');
      }

      const doneAt = new Date().toISOString();
      const nextEmailStatus = demo ? 'demo_sent' : 'sent';
      const nextComplaintStatus = demo
        ? complaint.status === 'email_pending' || complaint.status === 'email_failed'
          ? 'submitted'
          : complaint.status
        : complaint.status === 'in_progress' || complaint.status === 'resolved'
          ? complaint.status
          : 'forwarded';

      db.prepare(
        `UPDATE complaints
         SET email_status = ?,
             email_error = NULL,
             email_message_id = ?,
             email_attempts = ?,
             status = ?,
             updated_at = ?
         WHERE complaint_id = ?`
      ).run(
        nextEmailStatus,
        info.messageId,
        attemptNumber,
        nextComplaintStatus,
        doneAt,
        complaintId
      );

      recordLog.run(
        complaintId,
        recipient,
        subject,
        text.slice(0, 1200),
        hasAttachment ? 1 : 0,
        deliveryMode,
        nextEmailStatus,
        info.messageId,
        null,
        attemptNumber,
        doneAt
      );

      return {
        deliveryMode,
        status: nextEmailStatus,
        recipient,
        subject,
        messageId: info.messageId,
        error: null,
      };
    } catch (err) {
      const diag = sanitizeSmtpError(err, smtpSettings);
      lastError = diag.message;
      const failTime = new Date().toISOString();

      recordLog.run(
        complaintId,
        recipient,
        subject,
        text.slice(0, 1200),
        hasAttachment ? 1 : 0,
        deliveryMode,
        'failed',
        null,
        lastError,
        attemptNumber,
        failTime
      );

      // Do not loop retries on permanent 535 BadCredentials authentication errors
      if (isAuthError(err)) {
        break;
      }

      if (retry < maxRetries) {
        await sleep(retry * 1200);
      }
    }
  }

  const finalFailTime = new Date().toISOString();
  db.prepare(
    `UPDATE complaints
     SET email_status = 'failed',
         email_error = ?,
         email_attempts = ?,
         status = CASE WHEN status IN ('submitted', 'email_pending') THEN 'email_failed' ELSE status END,
         updated_at = ?
     WHERE complaint_id = ?`
  ).run(lastError, complaint.email_attempts + attemptsExecuted, finalFailTime, complaintId);

  return {
    deliveryMode,
    status: 'failed',
    recipient,
    subject,
    messageId: null,
    error: lastError,
  };
}
