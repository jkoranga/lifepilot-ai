import { formatISO, addDays, addMonths } from './recurrence';

const today = new Date();
const iso = (d) => formatISO(d);

export function getSeedData() {
  return {
    reminders: [
      {
        id: 'r1',
        title: 'LIC premium payment',
        module: 'bill',
        recurrenceType: 'yearly',
        anchorDate: iso(addDays(today, 12)),
        notes: 'Policy no. ending 4471',
      },
      {
        id: 'r2',
        title: 'Car insurance renewal',
        module: 'vehicle',
        recurrenceType: 'yearly',
        anchorDate: iso(addDays(today, 28)),
      },
      {
        id: 'r3',
        title: 'Driving license renewal',
        module: 'bill',
        recurrenceType: 'once',
        anchorDate: iso(addDays(today, 90)),
      },
      {
        id: 'r4',
        title: 'Passport renewal',
        module: 'bill',
        recurrenceType: 'once',
        anchorDate: iso(addDays(today, 200)),
      },
      {
        id: 'r5',
        title: 'Property tax payment',
        module: 'bill',
        recurrenceType: 'yearly',
        anchorDate: iso(addDays(today, 45)),
      },
      {
        id: 'r6',
        title: "Daughter's school fee",
        module: 'bill',
        recurrenceType: 'monthly',
        anchorDate: iso(addDays(today, -5)),
      },
      {
        id: 'r7',
        title: 'Mobile recharge',
        module: 'bill',
        recurrenceType: 'monthly',
        anchorDate: iso(addDays(today, 3)),
      },
    ],
    familyMembers: [
      {
        id: 'f1',
        name: 'Priya',
        relation: 'Wife',
        birthday: iso(addDays(today, 9)),
        anniversary: iso(addMonths(today, 4)),
      },
      {
        id: 'f2',
        name: 'Aarav',
        relation: 'Son',
        birthday: iso(addDays(today, 22)),
      },
      {
        id: 'f3',
        name: 'Rahul',
        relation: 'Friend',
        birthday: iso(addDays(today, 2)),
      },
      {
        id: 'f4',
        name: 'Mr. Sharma',
        relation: 'Client',
        birthday: iso(addDays(today, 60)),
      },
    ],
    maintenanceItems: [
      {
        id: 'm1',
        name: 'Inverter battery water refill',
        category: 'Inverter',
        recurrenceType: 'custom_days',
        intervalDays: 45,
        anchorDate: iso(addDays(today, -40)),
      },
      {
        id: 'm2',
        name: 'Water purifier (RO) service',
        category: 'RO',
        recurrenceType: 'custom_days',
        intervalDays: 182,
        anchorDate: iso(addDays(today, -160)),
      },
      {
        id: 'm3',
        name: 'AC service',
        category: 'AC',
        recurrenceType: 'custom_days',
        intervalDays: 365,
        anchorDate: iso(addDays(today, -200)),
      },
      {
        id: 'm4',
        name: 'Gas cylinder refill',
        category: 'Gas',
        recurrenceType: 'custom_days',
        intervalDays: 35,
        anchorDate: iso(addDays(today, -33)),
      },
      {
        id: 'm5',
        name: 'Water tank cleaning',
        category: 'Tank',
        recurrenceType: 'custom_days',
        intervalDays: 180,
        anchorDate: iso(addDays(today, -90)),
      },
    ],
    vehicles: [
      {
        id: 'v1',
        name: 'Honda City',
        regNumber: 'UK 07 AB 4521',
        insuranceDue: iso(addDays(today, 28)),
        pucDue: iso(addDays(today, 18)),
        serviceIntervalKm: 10000,
        lastServiceKm: 32000,
        currentOdometer: 38200,
        lastServiceDate: iso(addDays(today, -100)),
        serviceIntervalDays: 180,
      },
    ],
    healthRecords: [
      {
        id: 'h1',
        type: 'Full body checkup',
        recurrenceType: 'yearly',
        anchorDate: iso(addDays(today, 35)),
      },
      {
        id: 'h2',
        type: 'Dental visit',
        recurrenceType: 'custom_days',
        intervalDays: 180,
        anchorDate: iso(addDays(today, -150)),
      },
      {
        id: 'h3',
        type: 'Eye checkup',
        recurrenceType: 'yearly',
        anchorDate: iso(addDays(today, 70)),
      },
    ],
    subscriptions: [
      { id: 's1', name: 'Netflix', cost: 649, renewalDate: iso(addDays(today, 6)), autoRenew: true },
      { id: 's2', name: 'ChatGPT Plus', cost: 1999, renewalDate: iso(addDays(today, 14)), autoRenew: true },
      { id: 's3', name: 'Domain — coinsniper.app', cost: 1200, renewalDate: iso(addDays(today, 55)), autoRenew: false },
      { id: 's4', name: 'Vercel Pro', cost: 1700, renewalDate: iso(addDays(today, 21)), autoRenew: true },
      { id: 's5', name: 'Jio Fiber', cost: 999, renewalDate: iso(addDays(today, 4)), autoRenew: true },
    ],
    goals: [
      { id: 'g1', title: 'Run 5K under 25 min', category: 'Fitness', progress: 62, target: 100 },
      { id: 'g2', title: 'Save ₹2,00,000', category: 'Savings', progress: 45, target: 100 },
      { id: 'g3', title: 'Ship Coin Sniper v4', category: 'Business', progress: 78, target: 100 },
    ],
  };
}
