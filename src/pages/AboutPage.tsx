import type { PageRoute } from '../types';

interface AboutPageProps {
  municipalEmail: string;
  generalContactEmail: string;
  onNavigate: (page: PageRoute) => void;
}

export function AboutPage({
  municipalEmail,
  generalContactEmail,
  onNavigate,
}: AboutPageProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
      <section className="space-y-4 max-w-3xl">
        <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
          Community Engagement Project · Pune, Maharashtra, India
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1F16] dark:text-[#ECF3EE]">
          About CleanStreet
        </h1>
        <p className="text-base text-[#43564B] dark:text-[#A3B8AB] leading-relaxed">
          CleanStreet is a civic-technology platform developed as part of a college Community
          Engagement Project (CEP) focused on Waste Management and Public Cleanliness in Pune.
          Our goal is to remove friction between spotting uncollected garbage and notifying the
          Pune Municipal Corporation (PMC) with actionable, geo-tagged evidence.
        </p>
      </section>

      {/* Architecture & Municipal Coordination */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-3">
          <h2 className="font-display text-xl font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
            Automated Municipal Notification
          </h2>
          <p className="text-sm text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
            When a resident submits a verified waste photograph and confirms its location on the
            Pune map, the CleanStreet Express backend validates the submission, strips personal
            EXIF camera metadata, stores the record in SQLite, and automatically dispatches a
            structured email with the attached photograph and clickable Google Maps link—without
            requiring manual administrator forwarding.
          </p>
          <div className="pt-2 space-y-1 text-xs text-[#5E7266] dark:text-[#849B8D]">
            <p>
              Default Complaint Recipient:{' '}
              <span className="font-mono font-semibold text-[#0F1F16] dark:text-[#ECF3EE]">
                {municipalEmail}
              </span>
            </p>
            <p>
              General PMC Information:{' '}
              <span className="font-mono font-semibold text-[#0F1F16] dark:text-[#ECF3EE]">
                {generalContactEmail}
              </span>
            </p>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-3">
          <h2 className="font-display text-xl font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
            Honest Delivery & Verification Policy
          </h2>
          <p className="text-sm text-[#4A5D52] dark:text-[#9AB0A2] leading-relaxed">
            CleanStreet only marks a complaint as &ldquo;Forwarded to PMC&rdquo; after the SMTP
            mail provider explicitly accepts the email in Live Mode. In Demo Mode, complaints are
            stored locally and routed strictly to a test inbox or Demo Sandbox so demonstration
            entries never disturb municipal staff. Only authorized administrators may mark a
            complaint as &ldquo;In Progress&rdquo; or &ldquo;Resolved&rdquo; after verification.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Submit a Waste Report →
            </button>
          </div>
        </div>
      </section>

      {/* Privacy Policy */}
      <section
        id="privacy"
        className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-4"
      >
        <h2 className="font-display text-2xl font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
          Privacy Policy
        </h2>
        <div className="space-y-3 text-sm text-[#43564B] dark:text-[#A3B8AB] leading-relaxed">
          <p>
            <strong>1. Minimal Data Collection:</strong> Citizens can submit waste reports without
            creating an account. Providing a name or email address is completely optional and is
            never exposed on the public Live Waste Map or Complaint Tracker.
          </p>
          <p>
            <strong>2. Photograph Metadata Removal:</strong> All uploaded images are compressed in
            the browser and stripped of EXIF, GPS camera headers, and device metadata on the server
            prior to storage.
          </p>
          <p>
            <strong>3. Public Map Moderation:</strong> Uploaded photographs are reviewed by an
            administrator before becoming visible on public map popups or tracking pages to protect
            bystanders, vehicle license plates, and private property.
          </p>
          <p>
            <strong>4. Purpose Limitation:</strong> Submitted photographs, descriptions, and
            confirmed waste coordinates are used solely to document cleanliness issues and forward
            structured reports to Pune Municipal Corporation.
          </p>
        </div>
      </section>

      {/* Terms & Conditions */}
      <section
        id="terms"
        className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111D17] border border-[#DCE4DE] dark:border-[#23372C] space-y-4"
      >
        <h2 className="font-display text-2xl font-bold text-[#0F1F16] dark:text-[#ECF3EE]">
          Terms & Conditions
        </h2>
        <div className="space-y-3 text-sm text-[#43564B] dark:text-[#A3B8AB] leading-relaxed">
          <p>
            <strong>1. Accurate Civic Reporting:</strong> By submitting a complaint, you confirm
            that the photograph depicts an authentic waste or public cleanliness issue in Pune and
            that the map marker reflects the true location of the waste.
          </p>
          <p>
            <strong>2. Anti-Abuse Controls:</strong> CleanStreet enforces rate limiting, spam
            verification, and duplicate detection to prevent misuse of automated municipal email
            delivery. Deliberate false reports or offensive uploads will be rejected.
          </p>
          <p>
            <strong>3. Independent Civic Initiative:</strong> CleanStreet is an independent college
            Community Engagement Project and is not an official government portal of Pune Municipal
            Corporation. Forwarding an email does not guarantee immediate municipal clearance.
          </p>
        </div>
      </section>
    </div>
  );
}
