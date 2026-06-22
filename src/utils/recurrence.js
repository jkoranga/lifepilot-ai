// Recurrence engine: computes next due dates for every kind of recurring
// obligation in LifePilot — birthdays, bills, maintenance, vehicle service.
//
// A "schedule" object looks like:
// {
//   type: 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom_days' | 'odometer',
//   anchorDate: 'YYYY-MM-DD',       // last done / start date
//   intervalDays: 45,                // used when type === 'custom_days'
//   intervalKm: 10000,               // used when type === 'odometer'
//   currentOdometer: 23000,          // used when type === 'odometer'
// }

const DAY_MS = 24 * 60 * 60 * 1000;

export function toDate(d) {
  if (d instanceof Date) return new Date(d.getTime());
  if (typeof d === 'string') return new Date(d + 'T00:00:00');
  if (d?.seconds) return new Date(d.seconds * 1000); // Firestore Timestamp
  return new Date(d);
}

export function formatISO(date) {
  const d = toDate(date);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(a, b) {
  const da = toDate(a);
  const db_ = toDate(b);
  return Math.round((db_.setHours(0, 0, 0, 0) - da.setHours(0, 0, 0, 0)) / DAY_MS);
}

export function addDays(date, n) {
  const d = toDate(date);
  d.setDate(d.getDate() + n);
  return d;
}

export function addMonths(date, n) {
  const d = toDate(date);
  d.setMonth(d.getMonth() + n);
  return d;
}

export function addYears(date, n) {
  const d = toDate(date);
  d.setFullYear(d.getFullYear() + n);
  return d;
}

// Given a schedule and "today", compute the next due date.
// For yearly (birthdays/anniversaries), always rolls forward to the next
// occurrence regardless of original year.
export function computeNextDue(schedule, today = new Date()) {
  const { type, anchorDate, intervalDays } = schedule;
  if (!anchorDate) return null;
  const anchor = toDate(anchorDate);

  switch (type) {
    case 'once':
      return anchor;

    case 'daily': {
      if (anchor >= today) return anchor;
      const diff = daysBetween(anchor, today);
      return addDays(anchor, diff);
    }

    case 'weekly': {
      let next = new Date(anchor);
      while (next < today) next = addDays(next, 7);
      return next;
    }

    case 'monthly': {
      let next = new Date(anchor);
      while (next < today) next = addMonths(next, 1);
      return next;
    }

    case 'yearly': {
      let next = new Date(anchor);
      next.setFullYear(today.getFullYear());
      if (next < today) next.setFullYear(today.getFullYear() + 1);
      return next;
    }

    case 'custom_days': {
      const interval = intervalDays || 30;
      let next = new Date(anchor);
      if (next >= today) return next;
      const elapsed = daysBetween(anchor, today);
      const cycles = Math.ceil(elapsed / interval);
      return addDays(anchor, cycles * interval);
    }

    default:
      return anchor;
  }
}

// Odometer-based due (vehicle service): returns km remaining, not a date.
export function computeOdometerDue(schedule) {
  const { intervalKm, lastServiceKm, currentOdometer } = schedule;
  if (!intervalKm || lastServiceKm == null || currentOdometer == null) return null;
  const nextDueKm = lastServiceKm + intervalKm;
  const kmRemaining = nextDueKm - currentOdometer;
  return { nextDueKm, kmRemaining };
}

// Status bucket used everywhere for color-coding (gauge rings, badges, lists).
export function getUrgencyStatus(dueDate, today = new Date()) {
  if (!dueDate) return 'none';
  const diff = daysBetween(today, dueDate);
  if (diff < 0) return 'overdue';
  if (diff === 0) return 'today';
  if (diff <= 7) return 'soon';
  if (diff <= 30) return 'upcoming';
  return 'scheduled';
}

export const URGENCY_COLORS = {
  overdue: '#F2545B',
  today: '#F2545B',
  soon: '#F0A93C',
  upcoming: '#4FD1C5',
  scheduled: '#4FD1C5',
  none: '#8B98AA',
};

export const URGENCY_LABELS = {
  overdue: 'Overdue',
  today: 'Due today',
  soon: 'Due soon',
  upcoming: 'Upcoming',
  scheduled: 'Scheduled',
  none: 'No date',
};

// Given last-done date + interval, compute fraction elapsed for gauge rings (0-1).
export function computeGaugeProgress(schedule, today = new Date()) {
  const { type, anchorDate, intervalDays } = schedule;
  if (!anchorDate) return 0;
  const anchor = toDate(anchorDate);
  const due = computeNextDue(schedule, today);
  if (!due) return 0;

  let cycleLength;
  if (type === 'custom_days') cycleLength = intervalDays || 30;
  else if (type === 'weekly') cycleLength = 7;
  else if (type === 'monthly') cycleLength = 30;
  else if (type === 'yearly') cycleLength = 365;
  else if (type === 'daily') cycleLength = 1;
  else cycleLength = Math.max(daysBetween(anchor, due), 1);

  const cycleStart = addDays(due, -cycleLength);
  const elapsed = daysBetween(cycleStart, today);
  return Math.min(Math.max(elapsed / cycleLength, 0), 1);
}

// Notification offsets (days before due) per spec: 30/15/7/1/0
export const NOTIFICATION_OFFSETS = [30, 15, 7, 1, 0];

export function getUpcomingNotifications(dueDate, today = new Date()) {
  const diff = daysBetween(today, dueDate);
  return NOTIFICATION_OFFSETS.filter((offset) => offset === diff);
}

export const RECURRENCE_TYPE_LABELS = {
  once: 'One-time',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  yearly: 'Yearly',
  custom_days: 'Custom interval',
  odometer: 'Mileage-based',
};
