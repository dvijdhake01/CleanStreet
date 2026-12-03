import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MailCheck,
  Send,
  Wrench,
} from 'lucide-react';
import type { ComplaintStatus, EmailStatus } from '../types';

export function ComplaintStatusLabel({ status }: { status: ComplaintStatus }) {
  switch (status) {
    case 'resolved':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Resolved
        </span>
      );
    case 'in_progress':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <Wrench className="w-3.5 h-3.5 shrink-0" />
          In Progress
        </span>
      );
    case 'forwarded':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
          <MailCheck className="w-3.5 h-3.5 shrink-0" />
          Forwarded to PMC
        </span>
      );
    case 'email_failed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          Email Failed
        </span>
      );
    case 'email_pending':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          Email Pending
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400 whitespace-nowrap">
          <Send className="w-3.5 h-3.5 shrink-0" />
          Submitted
        </span>
      );
  }
}

export function EmailStatusLabel({ status }: { status: EmailStatus }) {
  switch (status) {
    case 'sent':
      return (
        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          Delivered to PMC (SMTP)
        </span>
      );
    case 'demo_sent':
      return (
        <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
          Demo Sent (Test Inbox)
        </span>
      );
    case 'demo_sandbox':
      return (
        <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
          Recorded in Demo Sandbox
        </span>
      );
    case 'failed':
      return (
        <span className="text-xs font-semibold text-red-700 dark:text-red-400 whitespace-nowrap">
          Delivery Failed
        </span>
      );
    default:
      return (
        <span className="text-xs font-semibold text-[#4A5D52] dark:text-[#9AB0A2] whitespace-nowrap">
          Pending
        </span>
      );
  }
}
