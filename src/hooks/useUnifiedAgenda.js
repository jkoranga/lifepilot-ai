import { useMemo } from 'react';
import { useAppData } from '../contexts/AppDataContext';
import { computeNextDue, computeGaugeProgress, getUrgencyStatus, daysBetween, toDate, addDays } from '../utils/recurrence';

// For items where we only know the due date (not when the cycle last
// started, e.g. insurance/PUC where we don't track the previous renewal),
// estimate progress by assuming a standard cycle length working backward
// from the due date.
function estimateCycleProgress(dueDate, assumedCycleDays, today) {
  const cycleStart = addDays(dueDate, -assumedCycleDays);
  const elapsed = daysBetween(cycleStart, today);
  return Math.min(Math.max(elapsed / assumedCycleDays, 0), 1);
}

// Normalizes every module's records into a single shape for dashboard
// widgets: { id, title, subtitle, module, dueDate, status, progress, raw }
export function useUnifiedAgenda() {
  const { reminders, familyMembers, maintenanceItems, vehicles, healthRecords, subscriptions } = useAppData();
  const today = new Date();

  return useMemo(() => {
    const out = [];

    reminders.items.forEach((r) => {
      const due = computeNextDue({ type: r.recurrenceType, anchorDate: r.anchorDate, intervalDays: r.intervalDays }, today);
      if (!due) return;
      out.push({
        id: r.id,
        title: r.title,
        subtitle: r.module === 'bill' ? 'Bill / payment' : 'Reminder',
        module: 'reminders',
        dueDate: due,
        status: getUrgencyStatus(due, today),
        progress: computeGaugeProgress({ type: r.recurrenceType, anchorDate: r.anchorDate, intervalDays: r.intervalDays }, today),
        raw: r,
      });
    });

    familyMembers.items.forEach((f) => {
      if (f.birthday) {
        const due = computeNextDue({ type: 'yearly', anchorDate: f.birthday }, today);
        out.push({
          id: `${f.id}-bday`,
          title: `${f.name}'s birthday`,
          subtitle: f.relation,
          module: 'family',
          dueDate: due,
          status: getUrgencyStatus(due, today),
          progress: computeGaugeProgress({ type: 'yearly', anchorDate: f.birthday }, today),
          raw: f,
        });
      }
      if (f.anniversary) {
        const due = computeNextDue({ type: 'yearly', anchorDate: f.anniversary }, today);
        out.push({
          id: `${f.id}-anniv`,
          title: `${f.name} — anniversary`,
          subtitle: f.relation,
          module: 'family',
          dueDate: due,
          status: getUrgencyStatus(due, today),
          progress: computeGaugeProgress({ type: 'yearly', anchorDate: f.anniversary }, today),
          raw: f,
        });
      }
    });

    maintenanceItems.items.forEach((m) => {
      const due = computeNextDue({ type: m.recurrenceType, anchorDate: m.anchorDate, intervalDays: m.intervalDays }, today);
      if (!due) return;
      out.push({
        id: m.id,
        title: m.name,
        subtitle: m.category || 'Home maintenance',
        module: 'maintenance',
        dueDate: due,
        status: getUrgencyStatus(due, today),
        progress: computeGaugeProgress({ type: m.recurrenceType, anchorDate: m.anchorDate, intervalDays: m.intervalDays }, today),
        raw: m,
      });
    });

    vehicles.items.forEach((v) => {
      if (v.insuranceDue) {
        out.push({
          id: `${v.id}-ins`,
          title: `${v.name} — insurance`,
          subtitle: v.regNumber,
          module: 'vehicles',
          dueDate: toDate(v.insuranceDue),
          status: getUrgencyStatus(toDate(v.insuranceDue), today),
          progress: estimateCycleProgress(toDate(v.insuranceDue), 365, today),
          raw: v,
        });
      }
      if (v.pucDue) {
        out.push({
          id: `${v.id}-puc`,
          title: `${v.name} — PUC renewal`,
          subtitle: v.regNumber,
          module: 'vehicles',
          dueDate: toDate(v.pucDue),
          status: getUrgencyStatus(toDate(v.pucDue), today),
          progress: estimateCycleProgress(toDate(v.pucDue), 180, today),
          raw: v,
        });
      }
      if (v.lastServiceDate && v.serviceIntervalDays) {
        const due = computeNextDue({ type: 'custom_days', anchorDate: v.lastServiceDate, intervalDays: v.serviceIntervalDays }, today);
        out.push({
          id: `${v.id}-service`,
          title: `${v.name} — service due`,
          subtitle: v.regNumber,
          module: 'vehicles',
          dueDate: due,
          status: getUrgencyStatus(due, today),
          progress: computeGaugeProgress({ type: 'custom_days', anchorDate: v.lastServiceDate, intervalDays: v.serviceIntervalDays }, today),
          raw: v,
        });
      }
    });

    healthRecords.items.forEach((h) => {
      const due = computeNextDue({ type: h.recurrenceType, anchorDate: h.anchorDate, intervalDays: h.intervalDays }, today);
      if (!due) return;
      out.push({
        id: h.id,
        title: h.type,
        subtitle: 'Health',
        module: 'health',
        dueDate: due,
        status: getUrgencyStatus(due, today),
        progress: computeGaugeProgress({ type: h.recurrenceType, anchorDate: h.anchorDate, intervalDays: h.intervalDays }, today),
        raw: h,
      });
    });

    subscriptions.items.forEach((s) => {
      const due = toDate(s.renewalDate);
      out.push({
        id: s.id,
        title: s.name,
        subtitle: `₹${s.cost}/mo${s.autoRenew ? ' · auto-renew' : ''}`,
        module: 'subscriptions',
        dueDate: due,
        status: getUrgencyStatus(due, today),
        progress: computeGaugeProgress({ type: 'monthly', anchorDate: s.renewalDate }, today),
        raw: s,
      });
    });

    out.sort((a, b) => daysBetween(today, a.dueDate) - daysBetween(today, b.dueDate));
    return out;
  }, [reminders.items, familyMembers.items, maintenanceItems.items, vehicles.items, healthRecords.items, subscriptions.items]);
}
