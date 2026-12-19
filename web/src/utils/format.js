export const MOOD_LABELS = {
  good: 'Good',
  okay: 'Okay',
  not_well: 'Not Well',
};

export const ROUTINE_LABELS = {
  done: 'Yes',
  partly: 'Partially',
  not_done: 'Not Yet',
  not_applicable: 'Not Applicable',
};

export const HELP_LABELS = {
  no: "No, I'm fine",
  yes: 'Yes, please check on me',
  urgent: 'I need urgent help',
};

export const HELP_SHORT_LABELS = {
  no: 'No help needed',
  yes: 'Help requested',
  urgent: 'Urgent help requested',
};

export const REMINDER_KIND_LABELS = {
  medicine: 'Medicine',
  appointment: 'Appointment',
  task: 'Task',
};

export const STATUS_LABELS = {
  checked_in: 'Checked in',
  awaiting_update: 'Awaiting update',
  missed_checkin: 'Missed check-in',
};

export const ALERT_KIND_LABELS = {
  missed_checkin: 'Missed check-in',
  reported_concern: 'Reported concern',
  urgent_concern: 'Urgent concern',
};

export const TIMEZONE_OPTIONS = [
  { value: 'Asia/Kolkata', label: 'IST — Asia/Kolkata (UTC+5:30)' },
  { value: 'Asia/Dubai', label: 'GST — Asia/Dubai (UTC+4:00)' },
  { value: 'Europe/London', label: 'GMT/BST — Europe/London' },
  { value: 'Europe/Berlin', label: 'CET — Europe/Berlin' },
  { value: 'America/New_York', label: 'ET — America/New_York' },
  { value: 'America/Chicago', label: 'CT — America/Chicago' },
  { value: 'America/Los_Angeles', label: 'PT — America/Los_Angeles' },
  { value: 'Asia/Singapore', label: 'SGT — Asia/Singapore (UTC+8:00)' },
  { value: 'Australia/Sydney', label: 'AET — Australia/Sydney' },
  { value: 'UTC', label: 'UTC' },
];

export function formatTime24To12(hhmm) {
  if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) return hhmm || '';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatDayLong(yyyyMmDd) {
  if (!yyyyMmDd) return '';
  const [y, m, d] = yyyyMmDd.split('-').map(Number);
  if (!y || !m || !d) return yyyyMmDd;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(date);
}

export function formatDayWithYear(yyyyMmDd) {
  if (!yyyyMmDd) return '';
  const [y, m, d] = yyyyMmDd.split('-').map(Number);
  if (!y || !m || !d) return yyyyMmDd;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatDayShort(yyyyMmDd) {
  if (!yyyyMmDd) return '';
  const [y, m, d] = yyyyMmDd.split('-').map(Number);
  if (!y || !m || !d) return yyyyMmDd;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(date);
}

export function formatTimestampTime(isoString, timeZone = 'Asia/Kolkata') {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).format(date);
}

export function formatTimestampDateTime(isoString, timeZone = 'Asia/Kolkata') {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const timePart = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).format(date);
  const datePart = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone,
  }).format(date);
  return `${timePart} · ${datePart}`;
}

export function greetingForTime(hhmm, name) {
  const hour = hhmm ? Number(hhmm.split(':')[0]) : new Date().getHours();
  const part = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = (name || '').trim().split(/\s+/)[0] || 'there';
  return `${part}, ${firstName}.`;
}

export function firstName(fullName) {
  return (fullName || '').trim().split(/\s+/)[0] || 'Friend';
}

export function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatExpiry(isoString, timeZone = 'Asia/Kolkata') {
  if (!isoString) return 'Expires in 24 hours';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Expires in 24 hours';
  return `Expires ${formatTimestampDateTime(isoString, timeZone)}`;
}
