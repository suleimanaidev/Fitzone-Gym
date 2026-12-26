// ==========================================================================
// FitZone Gym — Storage Layer & Shared Utilities (Next.js ES module port)
// - App data persists in localStorage under the exact keys in spec section 5.
// - Login session flag lives ONLY in sessionStorage (survives refresh,
//   cleared when the browser tab is closed).
// - Safe to import during Next.js SSR (all window access is guarded).
// ==========================================================================

export const KEYS = {
  SETTINGS: 'gym_settings',
  PLANS: 'gym_plans',
  MEMBERS: 'gym_members',
  PAYMENTS: 'gym_payments',
  ATTENDANCE: 'gym_attendance',
  INITIALIZED: 'gym_initialized'
};

export const SESSION_KEY = 'gym_admin_session';

export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123'
};

/* ------------------------------------------------------------------------
   Low-level safe storage helpers
   ------------------------------------------------------------------------ */
function lsGet(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`[FZ.Storage] Failed reading localStorage key "${key}":`, err);
    return fallback;
  }
}

function lsSet(key, value) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error(`[FZ.Storage] Failed writing localStorage key "${key}":`, err);
    return false;
  }
}

function lsRemove(key) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.error(`[FZ.Storage] Failed removing localStorage key "${key}":`, err);
  }
}

/* ------------------------------------------------------------------------
   Domain helpers: dates, status rule, currency, formatting
   Dates are local calendar days ("YYYY-MM-DD") — never UTC-shifted.
   ------------------------------------------------------------------------ */
function pad2(n) {
  return n < 10 ? '0' + n : String(n);
}

export function toISODate(date) {
  return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
}

export function parseISODate(iso) {
  const parts = String(iso || '').split('-');
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function todayISO() {
  return toISODate(new Date());
}

export function addDaysISO(iso, days) {
  const dt = parseISODate(iso);
  if (!dt) return iso;
  dt.setDate(dt.getDate() + Number(days || 0));
  return toISODate(dt);
}

// Whole calendar days from `fromISO` to `toISO` (positive = future)
export function daysBetween(fromISO, toISO) {
  const from = parseISODate(fromISO);
  const to = parseISODate(toISO);
  if (!from || !to) return 0;
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}

/**
 * Automatic member status (spec 3.4 — calculated, never stored):
 *  - Expired:        end date has passed (daysRemaining < 0)
 *  - Expiring Soon:  end date 7 days or less away, including today (0 <= daysRemaining <= 7)
 *  - Active:         end date more than 7 days away (daysRemaining > 7)
 */
export function getMemberStatus(member, refISO) {
  const today = refISO || todayISO();
  const diff = daysBetween(today, member && member.endDate);
  if (diff < 0) {
    return { code: 'expired', label: 'Expired', daysRemaining: diff };
  }
  if (diff <= 7) {
    return { code: 'expiring', label: 'Expiring Soon', daysRemaining: diff };
  }
  return { code: 'active', label: 'Active', daysRemaining: diff };
}

export function formatPKR(amount) {
  const n = Number(amount);
  return 'Rs ' + (isFinite(n) ? Math.round(n) : 0).toLocaleString('en-US');
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(iso) {
  const dt = parseISODate(iso);
  if (!dt) return iso || '—';
  return dt.getDate() + ' ' + MONTHS_SHORT[dt.getMonth()] + ' ' + dt.getFullYear();
}

export function formatTime12h(hhmm) {
  if (!hhmm) return '';
  const parts = String(hhmm).split(':');
  const h = Number(parts[0]);
  const m = Number(parts[1] || 0);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return h12 + ':' + pad2(m) + ' ' + suffix;
}

export function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function initials(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function uid(prefix) {
  return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}

// Light Pakistani mobile validation (spec section 2 forms + section 7 assumption 4)
export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

export const Utils = {
  toISODate,
  parseISODate,
  todayISO,
  addDaysISO,
  daysBetween,
  getMemberStatus,
  formatPKR,
  formatDate,
  formatTime12h,
  escapeHtml,
  initials,
  uid,
  isValidPhone
};

export const Storage = {
  KEYS,
  SESSION_KEY,
  ADMIN_CREDENTIALS,

  readRaw: lsGet,
  writeRaw: lsSet,
  removeRaw: lsRemove,

  // --- Authentication / session (sessionStorage only) ---
  login(username, password) {
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      try {
        window.sessionStorage.setItem(
          SESSION_KEY,
          JSON.stringify({ user: ADMIN_CREDENTIALS.username, loginAt: Date.now() })
        );
      } catch (err) {
        console.error('[FZ.Storage] sessionStorage unavailable:', err);
        return false;
      }
      return true;
    }
    return false;
  },

  logout() {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch (err) {
      console.error('[FZ.Storage] sessionStorage remove failed:', err);
    }
  },

  isLoggedIn() {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== null;
    } catch (err) {
      return false;
    }
  },

  // --- Initialization flag (demo data loads only once) ---
  isInitialized() {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem(KEYS.INITIALIZED) !== null;
    } catch (err) {
      return lsGet(KEYS.INITIALIZED, false) !== false;
    }
  },

  setInitialized() {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(KEYS.INITIALIZED, JSON.stringify(true));
    } catch (err) {
      console.error('[FZ.Storage] Could not set gym_initialized:', err);
    }
  },

  clearAllData() {
    lsRemove(KEYS.SETTINGS);
    lsRemove(KEYS.PLANS);
    lsRemove(KEYS.MEMBERS);
    lsRemove(KEYS.PAYMENTS);
    lsRemove(KEYS.ATTENDANCE);
    lsRemove(KEYS.INITIALIZED);
  },

  // --- Settings (gym name) ---
  getSettings() {
    const defaults = { gymName: 'FitZone Gym' };
    const saved = lsGet(KEYS.SETTINGS, null);
    if (!saved || typeof saved !== 'object') return defaults;
    return {
      gymName: typeof saved.gymName === 'string' && saved.gymName.trim() ? saved.gymName : defaults.gymName
    };
  },

  saveSettings(settings) {
    return lsSet(KEYS.SETTINGS, settings);
  },

  getGymName() {
    return this.getSettings().gymName;
  },

  // --- Plans ---
  getPlans() {
    const plans = lsGet(KEYS.PLANS, []);
    return Array.isArray(plans) ? plans : [];
  },

  savePlans(plans) {
    return lsSet(KEYS.PLANS, plans);
  },

  // --- Members (status intentionally NOT stored — spec 3.4 & 5) ---
  getMembers() {
    const members = lsGet(KEYS.MEMBERS, []);
    return Array.isArray(members) ? members : [];
  },

  saveMembers(members) {
    return lsSet(KEYS.MEMBERS, members);
  },

  // --- Payments ---
  getPayments() {
    const payments = lsGet(KEYS.PAYMENTS, []);
    return Array.isArray(payments) ? payments : [];
  },

  savePayments(payments) {
    return lsSet(KEYS.PAYMENTS, payments);
  },

  // --- Attendance ---
  getAttendance() {
    const attendance = lsGet(KEYS.ATTENDANCE, []);
    return Array.isArray(attendance) ? attendance : [];
  },

  saveAttendance(attendance) {
    return lsSet(KEYS.ATTENDANCE, attendance);
  }
};
