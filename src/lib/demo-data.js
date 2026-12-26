// ==========================================================================
// FitZone Gym — Demo Data & First-Run Seeding (Spec section 3.10)
// Loads 10 demo members with mixed plans & statuses, default plans,
// sample payments and some of today's check-ins — ONLY on first run
// (when `gym_initialized` is absent). Never overwrites real data.
// Identical dataset to Phase 1 so earlier behavior is unchanged.
// ==========================================================================
import { Storage, Utils } from './storage';

export function buildDefaultPlans() {
  return [
    { id: 'monthly', name: 'Monthly', price: 3000, durationDays: 30 },
    { id: 'quarterly', name: 'Quarterly', price: 8000, durationDays: 90 },
    { id: 'yearly', name: 'Yearly', price: 28000, durationDays: 365 }
  ];
}

export function buildDemoDataset() {
  const U = Utils;
  const today = U.todayISO();
  const now = new Date();
  const year = now.getFullYear();
  const monthIndex = now.getMonth(); // 0-based
  const todayDay = now.getDate();

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function thisMonthDay(offset) {
    const day = Math.max(1, todayDay - offset);
    return year + '-' + pad2(monthIndex + 1) + '-' + pad2(day);
  }

  function lastMonthDate(dayOfMonth) {
    return U.toISODate(new Date(year, monthIndex - 1, dayOfMonth, 12, 0, 0));
  }

  const members = [
    { id: 'm_001', name: 'Ahmed Raza',     phone: '0301-2345671', planId: 'monthly',   startDate: U.addDaysISO(today, -25), endDate: U.addDaysISO(today, 5) },
    { id: 'm_002', name: 'Bilal Hussain',  phone: '0322-3456782', planId: 'quarterly', startDate: U.addDaysISO(today, -20), endDate: U.addDaysISO(today, 70) },
    { id: 'm_003', name: 'Usman Tariq',    phone: '0333-4567893', planId: 'monthly',   startDate: U.addDaysISO(today, -38), endDate: U.addDaysISO(today, -8) },
    { id: 'm_004', name: 'Ali Hammad',     phone: '0345-5678904', planId: 'yearly',    startDate: U.addDaysISO(today, -60), endDate: U.addDaysISO(today, 305) },
    { id: 'm_005', name: 'Hamza Sheikh',   phone: '0300-6789015', planId: 'monthly',   startDate: U.addDaysISO(today, -24), endDate: U.addDaysISO(today, 6) },
    { id: 'm_006', name: 'Zeeshan Khan',   phone: '0311-7890126', planId: 'quarterly', startDate: U.addDaysISO(today, -95), endDate: U.addDaysISO(today, -5) },
    { id: 'm_007', name: 'Fahad Malik',    phone: '0321-8901237', planId: 'monthly',   startDate: U.addDaysISO(today, -26), endDate: U.addDaysISO(today, 4) },
    { id: 'm_008', name: 'Saad Rehman',    phone: '0332-9012348', planId: 'yearly',    startDate: U.addDaysISO(today, -10), endDate: U.addDaysISO(today, 355) },
    { id: 'm_009', name: 'Imran Butt',     phone: '0344-0123459', planId: 'monthly',   startDate: U.addDaysISO(today, -45), endDate: U.addDaysISO(today, -15) },
    { id: 'm_010', name: 'Danish Ali',     phone: '0302-1234560', planId: 'quarterly', startDate: U.addDaysISO(today, -12), endDate: U.addDaysISO(today, 78) }
  ];

  const payments = [
    { id: 'pay_001', memberId: 'm_003', planId: 'monthly',   amount: 3000,  date: lastMonthDate(10) },
    { id: 'pay_002', memberId: 'm_006', planId: 'quarterly', amount: 8000,  date: lastMonthDate(16) },
    { id: 'pay_003', memberId: 'm_009', planId: 'monthly',   amount: 3000,  date: lastMonthDate(21) },
    { id: 'pay_004', memberId: 'm_001', planId: 'monthly',   amount: 3000,  date: thisMonthDay(1) },
    { id: 'pay_005', memberId: 'm_002', planId: 'quarterly', amount: 8000,  date: thisMonthDay(3) },
    { id: 'pay_006', memberId: 'm_005', planId: 'monthly',   amount: 2800,  date: thisMonthDay(5) },
    { id: 'pay_007', memberId: 'm_007', planId: 'monthly',   amount: 3000,  date: thisMonthDay(6) },
    { id: 'pay_008', memberId: 'm_010', planId: 'quarterly', amount: 8000,  date: thisMonthDay(8) },
    { id: 'pay_009', memberId: 'm_008', planId: 'yearly',    amount: 28000, date: thisMonthDay(10) },
    { id: 'pay_010', memberId: 'm_004', planId: 'yearly',    amount: 28000, date: thisMonthDay(14) },
    { id: 'pay_011', memberId: 'm_006', planId: 'quarterly', amount: 8000,  date: thisMonthDay(18) }
  ];

  const minutesNow = now.getHours() * 60 + now.getMinutes();
  function timeAgo(minutesAgo) {
    const total = Math.max(0, minutesNow - minutesAgo);
    const hh = Math.floor(total / 60);
    const mm = total % 60;
    return pad2(hh) + ':' + pad2(mm);
  }

  const attendance = [
    { id: 'att_001', memberId: 'm_002', date: today, time: timeAgo(110) },
    { id: 'att_002', memberId: 'm_004', date: today, time: timeAgo(75) },
    { id: 'att_003', memberId: 'm_008', date: today, time: timeAgo(40) },
    { id: 'att_004', memberId: 'm_010', date: today, time: timeAgo(12) }
  ];

  return {
    settings: { gymName: 'FitZone Gym' },
    plans: buildDefaultPlans(),
    members,
    payments,
    attendance
  };
}

function writeDataset(ds) {
  const S = Storage;
  const ok =
    S.saveSettings(ds.settings) &&
    S.savePlans(ds.plans) &&
    S.saveMembers(ds.members) &&
    S.savePayments(ds.payments) &&
    S.saveAttendance(ds.attendance);
  if (ok) S.setInitialized();
  return ok;
}

export function seedIfNeeded() {
  if (Storage.isInitialized()) {
    return { seeded: false, reason: 'already-initialized' };
  }
  if (Storage.getMembers().length > 0) {
    Storage.setInitialized();
    return { seeded: false, reason: 'existing-data-preserved' };
  }
  const ok = writeDataset(buildDemoDataset());
  return { seeded: ok, reason: ok ? 'first-run' : 'storage-error' };
}

export function resetToDemoData() {
  const ok = writeDataset(buildDemoDataset());
  return { seeded: ok, reason: ok ? 'reset' : 'storage-error' };
}

export const DemoData = { buildDemoDataset, buildDefaultPlans, seedIfNeeded, resetToDemoData };
