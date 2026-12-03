import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LeafletMap, PUNE_CENTER } from '../components/LeafletMap';
import { EmailStatusLabel } from '../components/StatusText';
import type { TranslationStrings } from '../i18n/translations';
import {
  WASTE_CATEGORIES,
  type EmailStatus,
  type PageRoute,
  type WasteCategory,
} from '../types';
import { validateAndCompressImage } from '../utils/imageCompress';

interface ReportWastePageProps {
  demoMode: boolean;
  municipalEmail: string;
  onComplaintCreated: (complaintId: string) => void;
  onNavigate: (page: PageRoute) => void;
  t: TranslationStrings;
}

interface SubmissionReceipt {
  complaintId: string;
  status: string;
  emailStatus: EmailStatus;
  googleMapsUrl: string;
  reportedAtIst: string;
  demoMode: boolean;
  emailResult: {
    deliveryMode: 'live_smtp' | 'demo_smtp' | 'demo_sandbox';
    status: string;
    recipient: string;
    subject: string;
    messageId: string | null;
    error: string | null;
  };
}

export function ReportWastePage({
  demoMode,
  municipalEmail,
  onComplaintCreated,
  onNavigate,
  t,
}: ReportWastePageProps) {
  const [citizenName, setCitizenName] = useState('');
  const [citizenEmail, setCitizenEmail] = useState('');
  const [wasteCategory, setWasteCategory] = useState<WasteCategory>('Garbage on roads');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('Pune');
  const [latitude, setLatitude] = useState<number>(PUNE_CENTER[0]);
  const [longitude, setLongitude] = useState<number>(PUNE_CENTER[1]);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);

  // Photo state
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoStats, setPhotoStats] = useState<{ before: number; after: number } | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  // GPS / reverse geocode state
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatusMsg, setGpsStatusMsg] = useState<string | null>(null);
  const [geocoding, setGeocoding] = useState(false);

  // Captcha state
  const [captchaQuestion, setCaptchaQuestion] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');

  // Form submission state
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [duplicateId, setDuplicateId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [currentIst, setCurrentIst] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const loadCaptcha = useCallback(async () => {
    try {
      const res = await fetch('/api/captcha');
      if (res.ok) {
        const data = (await res.json()) as { question: string; token: string };
        setCaptchaQuestion(data.question);
        setCaptchaToken(data.token);
        setCaptchaAnswer('');
      }
    } catch {
      // handled on submit if unavailable
    }
  }, []);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  useEffect(() => {
    const updateClock = () => {
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
      setCurrentIst(`${formatted} IST`);
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    setGeocoding(true);
    try {
      const res = await fetch(
        `/api/geocode/reverse?lat=${encodeURIComponent(lat.toFixed(6))}&lng=${encodeURIComponent(lng.toFixed(6))}`
      );
      if (res.ok) {
        const data = (await res.json()) as { address: string; area: string };
        setAddress(data.address);
        setArea(data.area || 'Pune');
      }
    } catch {
      setAddress(`Near ${lat.toFixed(5)}, ${lng.toFixed(5)}, Pune, Maharashtra`);
    } finally {
      setGeocoding(false);
    }
  }, []);

  const handleMapLocationChange = useCallback(
    (lat: number, lng: number) => {
      setLatitude(lat);
      setLongitude(lng);
      setGpsStatusMsg('Pin updated on map. Please verify the address below.');
      reverseGeocode(lat, lng);
    },
    [reverseGeocode]
  );

  const handleDetectGps = () => {
    setErrorMsg(null);
    if (!navigator.geolocation) {
      setGpsStatusMsg(
        'Browser GPS is unavailable on this device. Please click or drag the pin on the Pune map to select the location manually.'
      );
      return;
    }

    setGpsLoading(true);
    setGpsStatusMsg('Requesting browser location permission...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setLatitude(lat);
        setLongitude(lng);
        setGpsLoading(false);
        setGpsStatusMsg(
          `GPS location detected (±${Math.round(position.coords.accuracy)}m). Drag the pin if needed to mark the exact waste spot.`
        );
        reverseGeocode(lat, lng);
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatusMsg(
            'Location permission was denied. No problem—click directly on the Pune map or drag the marker to set the exact waste location manually.'
          );
        } else {
          setGpsStatusMsg(
            'Could not acquire GPS signal right now. Please select the exact waste spot manually on the map.'
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  const handlePhotoSelected = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setPhotoBusy(true);
    try {
      const result = await validateAndCompressImage(file);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoFile(result.file);
      setPhotoPreview(result.previewUrl);
      setPhotoStats({
        before: result.originalSizeKb,
        after: result.compressedSizeKb,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process photograph.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview(null);
    setPhotoStats(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setDuplicateId(null);

    if (!photoFile) {
      setErrorMsg('Please upload or capture a photograph of the waste before submitting.');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg('Please describe the waste issue in at least 10 characters.');
      return;
    }
    if (address.trim().length < 5) {
      setErrorMsg('Please detect your location or enter the full street address.');
      return;
    }
    if (!locationConfirmed) {
      setErrorMsg('Please confirm that the selected map pin marks the actual waste location.');
      return;
    }
    if (!consentGiven) {
      setErrorMsg('Please provide consent to store and forward this report to PMC.');
      return;
    }
    if (!captchaAnswer.trim()) {
      setErrorMsg('Please enter the spam verification answer.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('photo', photoFile);
      formData.append('citizenName', citizenName.trim());
      formData.append('citizenEmail', citizenEmail.trim());
      formData.append('wasteCategory', wasteCategory);
      formData.append('description', description.trim());
      formData.append('address', address.trim());
      formData.append('area', area.trim());
      formData.append('latitude', latitude.toFixed(6));
      formData.append('longitude', longitude.toFixed(6));
      formData.append('locationConfirmed', String(locationConfirmed));
      formData.append('consentGiven', String(consentGiven));
      formData.append('captchaToken', captchaToken);
      formData.append('captchaAnswer', captchaAnswer.trim());

      const res = await fetch('/api/complaints', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to submit complaint.');
        if (data.existingComplaintId) {
          setDuplicateId(data.existingComplaintId);
        }
        if (data.code === 'INVALID_CAPTCHA') {
          loadCaptcha();
        }
        return;
      }

      setReceipt(data as SubmissionReceipt);
      onComplaintCreated(data.complaintId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMsg('Network error while submitting complaint. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForNewReport = () => {
    setReceipt(null);
    setDescription('');
    handleRemovePhoto();
    setLocationConfirmed(false);
    setConsentGiven(false);
    setErrorMsg(null);
    setDuplicateId(null);
    loadCaptcha();
  };

  const googleMapsLink = `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;

  // Submission confirmation view
  if (receipt) {
    const isLiveSent = receipt.emailStatus === 'sent';
    const isFailed = receipt.emailStatus === 'failed';
    const isDemo = receipt.demoMode || receipt.emailStatus === 'demo_sandbox' || receipt.emailStatus === 'demo_sent';

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
                {t.report.successTitle}
              </h1>
              <p className="text-sm text-[#4A5D52] dark:text-[#9AB0A2]">
                Save your unique Complaint ID below to track status updates at any time.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#F4F8F5] dark:bg-[#15241C] border border-[#DCE4DE] dark:border-[#23372C] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">Complaint ID</p>
              <p className="font-mono text-xl font-bold text-emerald-800 dark:text-emerald-400 tabular-nums mt-0.5">
                {receipt.complaintId}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">Email Delivery Status</p>
              <div className="mt-1.5">
                <EmailStatusLabel status={receipt.emailStatus} />
              </div>
            </div>
            <div>
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">Recorded Time (IST)</p>
              <p className="font-mono text-xs text-[#0F1F16] dark:text-[#ECF3EE] mt-1">
                {receipt.reportedAtIst}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">Google Maps Location</p>
              <a
                href={receipt.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline mt-1"
              >
                Open Pin in Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Honest Email Delivery Explanation */}
          {isLiveSent && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm text-emerald-950 dark:text-emerald-200 space-y-1">
              <p className="font-semibold">Complaint Forwarded to PMC</p>
              <p className="text-xs leading-relaxed">
                Our SMTP server confirmed acceptance by{' '}
                <span className="font-mono">{receipt.emailResult.recipient}</span> (Message ID:{' '}
                <span className="font-mono">{receipt.emailResult.messageId}</span>). Please note that
                this confirms email forwarding—official PMC registration and field clearance are
                tracked independently.
              </p>
            </div>
          )}

          {isDemo && !isLiveSent && !isFailed && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-sm text-amber-950 dark:text-amber-200 space-y-1">
              <p className="font-semibold">
                {receipt.emailStatus === 'demo_sent'
                  ? 'Demo Email Sent to Test Inbox (Not Sent to PMC)'
                  : 'Demo Mode Active — Captured in Demo Sandbox (Not Sent to PMC)'}
              </p>
              <p className="text-xs leading-relaxed">
                Because Demo Mode is enabled for project presentation, this complaint was saved in
                SQLite and logged to{' '}
                <span className="font-mono">{receipt.emailResult.recipient}</span> without emailing{' '}
                <span className="font-mono">{municipalEmail}</span>. Administrators can inspect the
                exact generated email inside the Admin Dashboard.
              </p>
            </div>
          )}

          {isFailed && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-950 dark:text-red-200 space-y-1">
              <p className="font-semibold">Complaint Saved — Automatic Email Delivery Failed</p>
              <p className="text-xs leading-relaxed">
                Your complaint is safely stored in our database, but the email provider returned an
                error: <span className="font-mono">{receipt.emailResult.error}</span>. An
                administrator can retry delivery once SMTP credentials are verified.
              </p>
            </div>
          )}

          <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">
            Privacy safeguard: Camera EXIF metadata has been stripped. Your uploaded photograph will
            appear on the public waste map only after moderator review.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('track')}
              className="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {t.report.trackNow}
            </button>
            <button
              type="button"
              onClick={resetForNewReport}
              className="px-5 py-2.5 rounded-lg border border-[#D4DFD7] dark:border-[#24382D] text-sm font-semibold text-[#0F1F16] dark:text-[#ECF3EE] hover:bg-[#F1F5F2] dark:hover:bg-[#17261E] transition-colors cursor-pointer"
            >
              {t.report.reportAnother}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="max-w-2xl space-y-2 mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE]">
          {t.report.title}
        </h1>
        <p className="text-sm sm:text-base text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
          {t.report.subtitle}
        </p>
        <p className="text-xs text-emerald-800 dark:text-emerald-400 font-medium">
          {t.report.noAccountNote}
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-900 dark:text-red-200 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
          <div className="space-y-1.5">
            <p>{errorMsg}</p>
            {duplicateId && (
              <button
                type="button"
                onClick={() => {
                  onComplaintCreated(duplicateId);
                  onNavigate('track');
                }}
                className="text-xs font-semibold underline underline-offset-2 cursor-pointer"
              >
                Track existing complaint {duplicateId} →
              </button>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Photograph Upload */}
        <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
                1. {t.report.photoLabel} *
              </h2>
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D] mt-0.5">
                JPEG, PNG, or WebP. Automatically compressed and stripped of EXIF camera metadata.
              </p>
            </div>
            {currentIst && (
              <span className="font-mono text-xs text-[#5E7266] dark:text-[#849B8D] tabular-nums">
                {currentIst}
              </span>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handlePhotoSelected(e.target.files?.[0])}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => handlePhotoSelected(e.target.files?.[0])}
            className="hidden"
          />

          {!photoPreview ? (
            <div className="border-2 border-dashed border-[#CBD7CE] dark:border-[#294033] rounded-xl p-8 text-center space-y-4 bg-[#F8FAF8] dark:bg-[#0D1712]">
              {photoBusy ? (
                <div className="flex flex-col items-center gap-2 py-4">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-700 dark:text-emerald-400" />
                  <p className="text-sm text-[#4A5D52] dark:text-[#9AB0A2]">
                    Validating and compressing photograph...
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-[#3A4D42] dark:text-[#B4C8BC]">
                    Take a clear photo of the waste location so municipal teams can assess it quickly.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      {t.report.uploadPhoto}
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white dark:bg-[#15241C] border border-[#D4DFD7] dark:border-[#24382D] text-[#0F1F16] dark:text-[#ECF3EE] hover:bg-[#F1F5F2] dark:hover:bg-[#1C2F24] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Camera className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                      {t.report.openCamera}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-xl overflow-hidden border border-[#DCE4DE] dark:border-[#23372C] bg-black/5">
                <img
                  src={photoPreview}
                  alt="Uploaded waste report preview"
                  className="w-full max-h-80 object-contain bg-[#0F1F16]/5 dark:bg-black/40"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#4A5D52] dark:text-[#9AB0A2] font-mono tabular-nums">
                  {photoFile?.name}
                  {photoStats &&
                    ` · Compressed ${photoStats.before} KB → ${photoStats.after} KB · EXIF stripped`}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4DFD7] dark:border-[#24382D] text-xs font-semibold text-[#0F1F16] dark:text-[#ECF3EE] hover:bg-[#F1F5F2] dark:hover:bg-[#17261E] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {t.report.replacePhoto}
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/70 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t.report.removePhoto}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Section 2: GPS & Interactive Map */}
        <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
                2. {t.report.locationSection} *
              </h2>
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D] mt-0.5">
                {t.report.manualHint}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDetectGps}
              disabled={gpsLoading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {gpsLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MapPin className="w-4 h-4" />
              )}
              {gpsLoading ? t.report.detectingGps : t.report.detectGps}
            </button>
          </div>

          {gpsStatusMsg && (
            <p className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/70 rounded-lg px-3.5 py-2">
              {gpsStatusMsg}
            </p>
          )}

          <LeafletMap
            mode="picker"
            latitude={latitude}
            longitude={longitude}
            onChangeLocation={handleMapLocationChange}
            heightClass="h-[340px]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#E2E8E4] dark:border-[#1E3127]">
              <span className="text-[#5E7266] dark:text-[#849B8D]">Latitude</span>
              <p className="font-mono font-semibold text-[#0F1F16] dark:text-[#ECF3EE] tabular-nums mt-0.5">
                {latitude.toFixed(6)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#E2E8E4] dark:border-[#1E3127]">
              <span className="text-[#5E7266] dark:text-[#849B8D]">Longitude</span>
              <p className="font-mono font-semibold text-[#0F1F16] dark:text-[#ECF3EE] tabular-nums mt-0.5">
                {longitude.toFixed(6)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#E2E8E4] dark:border-[#1E3127] flex flex-col justify-center">
              <span className="text-[#5E7266] dark:text-[#849B8D]">Google Maps Link</span>
              <a
                href={googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline mt-0.5 truncate"
              >
                Verify in Google Maps
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="waste-address"
                className="block text-sm font-medium text-[#0F1F16] dark:text-[#ECF3EE] mb-1.5"
              >
                {t.report.fullAddress} *{' '}
                {geocoding && (
                  <span className="text-xs font-normal text-emerald-700 dark:text-emerald-400">
                    (Fetching street address...)
                  </span>
                )}
              </label>
              <input
                id="waste-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t.report.addressPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label
                htmlFor="waste-area"
                className="block text-sm font-medium text-[#0F1F16] dark:text-[#ECF3EE] mb-1.5"
              >
                Pune Locality / Ward
              </label>
              <input
                id="waste-area"
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Kothrud, Baner"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 text-sm text-[#2D3E34] dark:text-[#C0D2C7] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={locationConfirmed}
              onChange={(e) => setLocationConfirmed(e.target.checked)}
              className="mt-1 w-4 h-4 rounded accent-emerald-700 shrink-0"
            />
            <span>{t.report.confirmLocation}</span>
          </label>
        </section>

        {/* Section 3: Complaint Details & Optional Citizen Info */}
        <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-5">
          <h2 className="font-display text-lg font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
            3. Waste Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="waste-category"
                className="block text-sm font-medium text-[#0F1F16] dark:text-[#ECF3EE] mb-1.5"
              >
                {t.report.category} *
              </label>
              <select
                id="waste-category"
                value={wasteCategory}
                onChange={(e) => setWasteCategory(e.target.value as WasteCategory)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {WASTE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#E2E8E4] dark:border-[#1E3127]">
              <p className="text-xs text-[#5E7266] dark:text-[#849B8D]">
                Automated Municipal Recipient (Backend Managed)
              </p>
              <p className="font-mono text-xs font-semibold text-[#0F1F16] dark:text-[#ECF3EE] mt-1">
                {demoMode ? `Demo Mode (${municipalEmail} paused)` : municipalEmail}
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="waste-desc"
              className="block text-sm font-medium text-[#0F1F16] dark:text-[#ECF3EE] mb-1.5"
            >
              {t.report.description} *
            </label>
            <textarea
              id="waste-desc"
              rows={4}
              required
              minLength={10}
              maxLength={1200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.report.descriptionPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#E2E8E4] dark:border-[#1E3127]">
            <div>
              <label
                htmlFor="citizen-name"
                className="block text-sm font-medium text-[#0F1F16] dark:text-[#ECF3EE] mb-1.5"
              >
                {t.report.citizenName}{' '}
                <span className="text-xs font-normal text-[#5E7266] dark:text-[#849B8D]">
                  ({t.report.optional})
                </span>
              </label>
              <input
                id="citizen-name"
                type="text"
                maxLength={100}
                value={citizenName}
                onChange={(e) => setCitizenName(e.target.value)}
                placeholder="Your name (kept private)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="citizen-email"
                className="block text-sm font-medium text-[#0F1F16] dark:text-[#ECF3EE] mb-1.5"
              >
                {t.report.citizenEmail}{' '}
                <span className="text-xs font-normal text-[#5E7266] dark:text-[#849B8D]">
                  ({t.report.optional})
                </span>
              </label>
              <input
                id="citizen-email"
                type="email"
                maxLength={180}
                value={citizenEmail}
                onChange={(e) => setCitizenEmail(e.target.value)}
                placeholder="you@example.com (never shown publicly)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#D4DFD7] dark:border-[#24382D] text-sm text-[#0F1F16] dark:text-[#ECF3EE] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Consent & Spam CAPTCHA */}
          <div className="space-y-4 pt-3 border-t border-[#E2E8E4] dark:border-[#1E3127]">
            <label className="flex items-start gap-3 text-sm text-[#2D3E34] dark:text-[#C0D2C7] cursor-pointer">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-1 w-4 h-4 rounded accent-emerald-700 shrink-0"
              />
              <span>{t.report.consentLabel}</span>
            </label>

            <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#0D1712] border border-[#E2E8E4] dark:border-[#1E3127]">
              <span className="text-sm font-medium text-[#0F1F16] dark:text-[#ECF3EE]">
                {t.report.captchaLabel}: What is{' '}
                <span className="font-mono font-bold text-emerald-800 dark:text-emerald-400">
                  {captchaQuestion || '...'}
                </span>
                ?
              </span>
              <input
                type="text"
                inputMode="numeric"
                required
                aria-label="Spam verification answer"
                value={captchaAnswer}
                onChange={(e) => setCaptchaAnswer(e.target.value)}
                placeholder="Answer"
                className="w-24 px-3 py-1.5 rounded-lg bg-white dark:bg-[#111D17] border border-[#D4DFD7] dark:border-[#24382D] font-mono text-sm text-[#0F1F16] dark:text-[#ECF3EE] focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="button"
                onClick={loadCaptcha}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5D52] dark:text-[#9AB0A2] hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-base transition-colors cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? t.report.submittingBtn : t.report.submitBtn}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
