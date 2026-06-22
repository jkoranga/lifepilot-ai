// Server-side recurrence engine (CommonJS-compatible, no JSX deps)
// Mirrors src/utils/recurrence.js but runs in Node/Vercel serverless.

const DAY_MS = 24 * 60 * 60 * 1000;

function toDate(d) {
  if (d instanceof Date) return new Date(d.getTime());
  if (typeof d === 'string') return new Date(d + 'T00:00:00');
  if (d && d._seconds) return new Date(d._seconds * 1000); // Firestore Timestamp
  if (d && d.seconds) return new Date(d.seconds * 1000);
  return new Date(d);
}

function daysBetween(a, b) {
  const da = toDate(a);
  const db = toDate(b);
  da.setHours(0, 0, 0, 0);
  db.setHours(0, 0, 0, 0);
  return Math.round((db - da) / DAY_MS);
}

function addDays(date, n) {
  const d = toDate(date);
  d.setDate(d.getDate() + n);
  return d;
}

function addMonths(date, n) {
  const d = toDate(date);
  d.setMonth(d.getMonth() + n);
  return d;
}

function computeNextDue(schedule, today) {
  const { type, anchorDate, intervalDays } = schedule;
  if (!anchorDate) return null;
  const anchor = toDate(anchorDate);

  switch (type) {
    case 'once':
      return anchor;
    case 'daily': {
      if (anchor >= today) return anchor;
      return toDate(today);
    }
    case 'weekly': {
      let next = toDate(anchor);
      while (next < today) next = addDays(next, 7);
      return next;
    }
    case 'monthly': {
      let next = toDate(anchor);
      while (next < today) next = addMonths(next, 1);
      return next;
    }
    case 'yearly': {
      let next = toDate(anchor);
      next.setFullYear(today.getFullYear());
      if (next < today) next.setFullYear(today.getFullYear() + 1);
      return next;
    }
    case 'custom_days': {
      const interval = intervalDays || 30;
      const next = toDate(anchor);
      if (next >= today) return next;
      const elapsed = daysBetween(anchor, today);
      const cycles = Math.ceil(elapsed / interval);
      return addDays(anchor, cycles * interval);
    }
    default:
      return anchor;
  }
}

// Notification trigger offsets in days before due
const NOTIFY_OFFSETS = [30, 15, 7, 1, 0];

function shouldNotifyToday(dueDate, today) {
  const diff = daysBetween(today, dueDate);
  return NOTIFY_OFFSETS.includes(diff);
}

function daysLabel(diff) {
  if (diff < 0) return `${Math.abs(diff)} days OVERDUE`;
  if (diff === 0) return 'TODAY';
  if (diff === 1) return 'tomorrow';
  return `in ${diff} days`;
}

module.exports = { computeNextDue, daysBetween, shouldNotifyToday, daysLabel, toDate };
