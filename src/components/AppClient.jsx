'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Storage,
  formatDate,
  formatPKR,
  formatTime12h,
  todayISO,
  addDaysISO,
  daysBetween,
  uid
} from '@/lib/storage';
import { seedIfNeeded, resetToDemoData } from '@/lib/demo-data';
import { Icon, IconSprite } from './Icons';
import LoginScreen from './LoginScreen';
import DashboardScreen from './DashboardScreen';
import MembersScreen from './MembersScreen';
import MemberFormModal from './MemberFormModal';
import MemberDetailScreen from './MemberDetailScreen';
import PlansScreen from './PlansScreen';
import EditPlanModal from './EditPlanModal';
import PaymentModal from './PaymentModal';
import DueFeesScreen from './DueFeesScreen';
import AttendanceScreen from './AttendanceScreen';
import SettingsScreen from './SettingsScreen';
import ConfirmDialog from './ConfirmDialog';
import ToastStack from './ToastStack';

const NAV_ITEMS = [
  { route: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: 'dashboard' },
  { route: 'members', label: 'Members', shortLabel: 'Members', icon: 'users' },
  { route: 'plans', label: 'Plans', shortLabel: 'Plans', icon: 'plans' },
  { route: 'fees', label: 'Due Fees', shortLabel: 'Fees', icon: 'fees' },
  { route: 'attendance', label: 'Attendance', shortLabel: 'Attend', icon: 'attendance' },
  { route: 'settings', label: 'Settings', shortLabel: 'Settings', icon: 'settings' }
];

const VALID_ROUTES = NAV_ITEMS.map((n) => n.route);

// Parse "#members", "#plans", or "#member/<id>" (Member Detail screen)
function parseHashRoute(hashStr) {
  const raw = String(hashStr || '').replace(/^#/, '');
  if (raw.startsWith('member/')) {
    const id = decodeURIComponent(raw.slice(7));
    if (id) return { route: 'member-detail', memberId: id };
    return { route: 'members', memberId: null };
  }
  if (VALID_ROUTES.includes(raw)) return { route: raw, memberId: null };
  return { route: 'dashboard', memberId: null };
}

export default function AppClient() {
  const [booted, setBooted] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [route, setRoute] = useState('dashboard');
  const [detailMemberId, setDetailMemberId] = useState(null);

  const [gymName, setGymName] = useState('FitZone Gym');
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const [toasts, setToasts] = useState([]);
  // memberModal: null | { mode: 'add' } | { mode: 'edit', member }
  const [memberModal, setMemberModal] = useState(null);
  // deleteTarget: member object or null (confirmation always required)
  const [deleteTarget, setDeleteTarget] = useState(null);
  // planEditTarget: plan object or null (Phase 3 — Spec 3.5)
  const [planEditTarget, setPlanEditTarget] = useState(null);
  // paymentModal: null | { defaultMemberId: string } (Phase 3 — Spec 3.6)
  const [paymentModal, setPaymentModal] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const reloadFromStorage = useCallback(() => {
    setGymName(Storage.getGymName());
    setMembers(Storage.getMembers());
    setPlans(Storage.getPlans());
    setPayments(Storage.getPayments());
    setAttendance(Storage.getAttendance());
  }, []);

  // Boot on client only (never touch localStorage/sessionStorage during SSR)
  useEffect(() => {
    seedIfNeeded();
    reloadFromStorage();
    setLoggedIn(Storage.isLoggedIn());

    const parsed = parseHashRoute(window.location.hash);
    setRoute(parsed.route);
    setDetailMemberId(parsed.memberId);

    setBooted(true);
  }, [reloadFromStorage]);

  // Sync gym name to document title
  useEffect(() => {
    if (booted) document.title = `${gymName} — Membership Manager`;
  }, [gymName, booted]);

  // Keep reactive state in sync with hash changes and cross-tab localStorage edits
  useEffect(() => {
    function onHashChange() {
      if (!Storage.isLoggedIn()) return;
      const parsed = parseHashRoute(window.location.hash);
      setRoute(parsed.route);
      setDetailMemberId(parsed.memberId);
      window.scrollTo(0, 0);
    }

    function onStorage(e) {
      if (!e.key || Object.values(Storage.KEYS).includes(e.key)) {
        reloadFromStorage();
      }
    }

    function onFocusOrVisible() {
      if (!Storage.isLoggedIn()) return;
      reloadFromStorage();
    }

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [reloadFromStorage]);

  function navigate(nextRoute) {
    if (!Storage.isLoggedIn()) return;
    const target = VALID_ROUTES.includes(nextRoute) ? nextRoute : 'dashboard';
    if (window.location.hash !== `#${target}`) {
      window.location.hash = target;
    }
    setRoute(target);
    setDetailMemberId(null);
    window.scrollTo(0, 0);
  }

  function openMemberDetail(memberId) {
    if (!Storage.isLoggedIn()) return;
    const targetHash = `#member/${encodeURIComponent(memberId)}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute('member-detail');
    setDetailMemberId(memberId);
    window.scrollTo(0, 0);
  }

  function handleLoginSuccess() {
    reloadFromStorage();
    setLoggedIn(true);
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#dashboard`);
    setRoute('dashboard');
    setDetailMemberId(null);
    notify('Welcome back, Admin!', 'success');
  }

  function handleLogout() {
    Storage.logout();
    setLoggedIn(false);
    setMemberModal(null);
    setDeleteTarget(null);
    setPlanEditTarget(null);
    setPaymentModal(null);
    setDetailMemberId(null);
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#login`);
    notify('You have been logged out.', 'info');
  }

  // --- Phase 2: Members CRUD (persisted in localStorage under gym_members) ---
  function handleSaveMember(data) {
    const isEdit = memberModal?.mode === 'edit';
    const next = isEdit
      ? members.map((m) => (m.id === data.id ? data : m))
      : [data, ...members];

    const saved = Storage.saveMembers(next);
    if (!saved) {
      notify('Could not save to browser storage. Please check browser storage settings.', 'error');
      return;
    }

    setMembers(next);
    setMemberModal(null);
    notify(isEdit ? `${data.name}'s details updated.` : `${data.name} added to members.`, 'success');
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const name = deleteTarget.name;
    const next = members.filter((m) => m.id !== targetId);
    const saved = Storage.saveMembers(next);
    if (!saved) {
      notify('Could not update browser storage.', 'error');
      setDeleteTarget(null);
      return;
    }
    setMembers(next);
    setDeleteTarget(null);
    if (route === 'member-detail' && detailMemberId === targetId) {
      navigate('members');
    }
    notify(`${name} deleted.`, 'info');
  }

  // --- Phase 3: Edit Membership Plan (Spec 3.5) ---
  // Updates gym_plans only; existing member records/end dates are never touched.
  function handleSavePlan(updatedPlan) {
    const next = plans.map((p) => (p.id === updatedPlan.id ? updatedPlan : p));
    const saved = Storage.savePlans(next);
    if (!saved) {
      notify('Could not save plan changes to browser storage.', 'error');
      return;
    }
    setPlans(next);
    setPlanEditTarget(null);
    notify(`${updatedPlan.name} plan updated — applies to new members and future renewals.`, 'success');
  }

  // --- Phase 3: Record Payment & Renew (Spec 3.6) ---
  function handleRecordPayment({ memberId, planId, amount, date }) {
    // Read fresh from localStorage so rapid consecutive renewals never use stale dates
    const currentMembers = Storage.getMembers();
    const currentPlans = Storage.getPlans();
    const currentPayments = Storage.getPayments();

    const targetMember = currentMembers.find((m) => m.id === memberId);
    const selectedPlan = currentPlans.find((p) => p.id === planId);
    if (!targetMember || !selectedPlan) {
      notify('Selected member or plan could not be found.', 'error');
      return false;
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      notify('Payment amount must be greater than 0.', 'error');
      return false;
    }

    const today = todayISO();
    // Spec 3.6: extend from current end date if active (not expired), from today if expired
    const isExpired = daysBetween(today, targetMember.endDate) < 0;
    const baseDate = isExpired ? today : targetMember.endDate;
    const newEndDate = addDaysISO(baseDate, Number(selectedPlan.durationDays) || 0);

    const updatedMember = {
      ...targetMember,
      planId,
      endDate: newEndDate
    };
    const payment = {
      id: uid('pay'),
      memberId,
      planId,
      amount: numericAmount,
      date
    };

    const nextMembers = currentMembers.map((m) => (m.id === memberId ? updatedMember : m));
    const nextPayments = [payment, ...currentPayments];

    const membersSaved = Storage.saveMembers(nextMembers);
    const paymentsSaved = membersSaved && Storage.savePayments(nextPayments);
    if (!membersSaved || !paymentsSaved) {
      if (membersSaved) Storage.saveMembers(currentMembers);
      notify('Could not save payment to browser storage.', 'error');
      return false;
    }

    setMembers(nextMembers);
    setPayments(nextPayments);
    setPaymentModal(null);
    notify(
      `Payment of ${formatPKR(numericAmount)} recorded for ${updatedMember.name}. New end date: ${formatDate(newEndDate)}.`,
      'success'
    );
    return true;
  }

  // --- Phase 4: Daily Check-In (Spec 3.8) ---
  // Returns 'checked-in' | 'already' | 'failed'. Stored as {id, memberId, date, time}
  // in gym_attendance (array of dated records — schema from spec section 5).
  function handleCheckIn(memberId) {
    const currentMembers = Storage.getMembers();
    const currentAttendance = Storage.getAttendance();
    const today = todayISO();
    const target = currentMembers.find((m) => m.id === memberId);

    if (!target) {
      notify('Member could not be found.', 'error');
      return 'failed';
    }

    const existing = currentAttendance.find((a) => a.memberId === memberId && a.date === today);
    if (existing) {
      notify('Already checked in today.', 'info');
      return 'already';
    }

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const record = { id: uid('att'), memberId, date: today, time };
    const next = [record, ...currentAttendance];

    if (!Storage.saveAttendance(next)) {
      notify('Could not save check-in to browser storage.', 'error');
      return 'failed';
    }

    setAttendance(next); // Dashboard Today's Check-Ins count updates immediately
    notify(`${target.name} checked in at ${formatTime12h(time)}.`, 'success');
    return 'checked-in';
  }

  // --- Phase 5: Settings (Spec 3.9) & Dashboard live sync (Spec 3.2) ---
  function handleSaveGymName(rawName) {
    const clean = String(rawName || '').trim();
    if (!clean) {
      notify('Gym name cannot be empty.', 'error');
      return false;
    }
    if (!Storage.saveSettings({ gymName: clean })) {
      notify('Could not save gym name to browser storage.', 'error');
      return false;
    }
    setGymName(clean);
    notify(`Gym name updated to "${clean}".`, 'success');
    return true;
  }

  function handleExportBackup() {
    // Read fresh from localStorage so the backup contains every saved record
    const backup = {
      app: 'fitzone-gym-membership-manager',
      version: 1,
      exportedAt: new Date().toISOString(),
      gym_settings: { gymName: Storage.getGymName() },
      gym_plans: Storage.getPlans(),
      gym_members: Storage.getMembers(),
      gym_payments: Storage.getPayments(),
      gym_attendance: Storage.getAttendance()
    };

    try {
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fitzone-backup-${todayISO()}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      notify('Backup exported — JSON file downloaded.', 'success');
      return true;
    } catch (err) {
      notify('Could not create the backup file in this browser.', 'error');
      return false;
    }
  }

  // `data` is pre-validated and normalized by SettingsScreen:
  // { settings: { gymName }, plans, members, payments, attendance }
  function handleImportBackup(data) {
    const previous = {
      settings: Storage.getSettings(),
      plans: Storage.getPlans(),
      members: Storage.getMembers(),
      payments: Storage.getPayments(),
      attendance: Storage.getAttendance()
    };

    const written =
      Storage.saveSettings({ gymName: data.settings.gymName }) &&
      Storage.savePlans(data.plans) &&
      Storage.saveMembers(data.members) &&
      Storage.savePayments(data.payments) &&
      Storage.saveAttendance(data.attendance);

    if (!written) {
      // Roll back so current data stays unchanged even on storage write failure
      Storage.saveSettings(previous.settings);
      Storage.savePlans(previous.plans);
      Storage.saveMembers(previous.members);
      Storage.savePayments(previous.payments);
      Storage.saveAttendance(previous.attendance);
      reloadFromStorage();
      notify('Import failed to write to browser storage — previous data was restored.', 'error');
      return false;
    }

    // Ensure demo data never auto-seeds over imported records
    Storage.setInitialized();
    reloadFromStorage();
    notify(`Backup imported — ${data.members.length} members restored.`, 'success');
    return true;
  }

  function handleResetDemo() {
    Storage.clearAllData();
    const result = resetToDemoData();
    reloadFromStorage();
    if (!result.seeded) {
      notify('Could not reset to demo data. Please check browser storage settings.', 'error');
      return false;
    }
    notify('Demo data restored — 10 demo members and default plans loaded.', 'success');
    return true;
  }

  const todayLabel = (() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const d = new Date();
    return `${days[d.getDay()]}, ${formatDate(todayISO())}`;
  })();

  const activeNavRoute = route === 'member-detail' ? 'members' : route;
  const currentNav = NAV_ITEMS.find((n) => n.route === activeNavRoute) || NAV_ITEMS[0];
  const topbarTitle = route === 'member-detail' ? 'Member Detail' : currentNav.label;
  const detailMember = route === 'member-detail' ? members.find((m) => m.id === detailMemberId) : null;

  return (
    <>
      <IconSprite />

      {/* Until client mount completes, render a neutral dark splash to avoid hydration mismatch */}
      {!booted && <div className="boot-splash" aria-label="Loading application" />}

      {booted && !loggedIn && (
        <LoginScreen gymName={gymName} onLoginSuccess={handleLoginSuccess} notify={notify} />
      )}

      {booted && loggedIn && (
        <div className="app-shell" id="app-shell">
          <aside className="sidebar" aria-label="Main navigation">
            <div className="sidebar-brand">
              <div className="brand-mark"><Icon name="dumbbell" /></div>
              <div className="sidebar-brand-text">
                <span className="brand-name">{gymName}</span>
                <span className="brand-sub">Admin Panel</span>
              </div>
            </div>

            <nav className="sidebar-nav" aria-label="Primary">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  data-route={item.route}
                  className={`nav-item ${activeNavRoute === item.route ? 'active' : ''}`}
                  aria-current={activeNavRoute === item.route ? 'page' : undefined}
                  onClick={() => navigate(item.route)}
                >
                  <Icon name={item.icon} /><span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="sidebar-footer">
              <div className="admin-chip">
                <div className="avatar">A</div>
                <div className="admin-chip-text">
                  <span className="admin-chip-name">Admin</span>
                  <span className="admin-chip-role">Gym Owner</span>
                </div>
              </div>
              <button type="button" className="btn btn--ghost-dark btn--block logout-btn" data-action="logout" onClick={handleLogout}>
                <Icon name="logout" /><span>Logout</span>
              </button>
            </div>
          </aside>

          <div className="app-main">
            <header className="topbar">
              <div className="topbar-left">
                <div className="brand-mark brand-mark--sm topbar-mobile-logo"><Icon name="dumbbell" /></div>
                <div>
                  <p className="topbar-eyebrow">{gymName}</p>
                  <h2 className="topbar-title" id="topbar-title">{topbarTitle}</h2>
                </div>
              </div>
              <div className="topbar-right">
                <span className="topbar-date">{todayLabel}</span>
                <div className="admin-pill"><span className="avatar avatar--sm">A</span><span className="admin-pill-label">Admin</span></div>
                <button type="button" className="btn btn--outline btn--sm logout-btn" data-action="logout" title="Logout" onClick={handleLogout}>
                  <Icon name="logout" /><span className="logout-label">Logout</span>
                </button>
              </div>
            </header>

            <main className="content" id="main-content">
              {route === 'dashboard' && (
                <DashboardScreen
                  gymName={gymName}
                  members={members}
                  payments={payments}
                  attendance={attendance}
                  onNavigate={navigate}
                  onAddMemberShortcut={() => {
                    navigate('members');
                    setMemberModal({ mode: 'add' });
                  }}
                  onRecordPaymentShortcut={() => setPaymentModal({ defaultMemberId: '' })}
                />
              )}

              {route === 'members' && (
                <MembersScreen
                  members={members}
                  plans={plans}
                  onAddClick={() => setMemberModal({ mode: 'add' })}
                  onEditClick={(m) => setMemberModal({ mode: 'edit', member: m })}
                  onDeleteClick={(m) => setDeleteTarget(m)}
                  onViewMember={(m) => openMemberDetail(m.id)}
                  onPayMember={(m) => setPaymentModal({ defaultMemberId: m.id })}
                />
              )}

              {route === 'plans' && (
                <PlansScreen
                  plans={plans}
                  members={members}
                  onEditClick={(plan) => setPlanEditTarget(plan)}
                />
              )}

              {route === 'fees' && (
                <DueFeesScreen
                  members={members}
                  plans={plans}
                  onPayClick={(m) => setPaymentModal({ defaultMemberId: m.id })}
                  onViewMember={(m) => openMemberDetail(m.id)}
                />
              )}

              {route === 'attendance' && (
                <AttendanceScreen
                  members={members}
                  plans={plans}
                  attendance={attendance}
                  onCheckIn={handleCheckIn}
                  onViewMember={(m) => openMemberDetail(m.id)}
                  onRenewMember={(m) => setPaymentModal({ defaultMemberId: m.id })}
                />
              )}

              {route === 'member-detail' && detailMember && (
                <MemberDetailScreen
                  member={detailMember}
                  plans={plans}
                  payments={payments}
                  onBack={() => navigate('members')}
                  onEditClick={(m) => setMemberModal({ mode: 'edit', member: m })}
                  onPayment={handleRecordPayment}
                />
              )}

              {route === 'member-detail' && !detailMember && (
                <div className="card placeholder-card" id="member-not-found">
                  <div className="placeholder-icon placeholder-icon--blue">
                    <Icon name="users" />
                  </div>
                  <h1>Member not found</h1>
                  <p>This member may have been deleted or the link is incorrect.</p>
                  <button type="button" className="btn btn--primary" onClick={() => navigate('members')}>
                    Back to Members
                  </button>
                </div>
              )}

              {route === 'settings' && (
                <SettingsScreen
                  gymName={gymName}
                  members={members}
                  plans={plans}
                  payments={payments}
                  attendance={attendance}
                  onSaveGymName={handleSaveGymName}
                  onExportBackup={handleExportBackup}
                  onImportBackup={handleImportBackup}
                  onResetDemo={handleResetDemo}
                  notify={notify}
                />
              )}
            </main>
          </div>

          <nav className="bottom-nav" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.route}
                type="button"
                data-route={item.route}
                className={`bottom-nav-item ${activeNavRoute === item.route ? 'active' : ''}`}
                style={{ background: 'transparent', border: 0, cursor: 'pointer' }}
                onClick={() => navigate(item.route)}
              >
                <Icon name={item.icon} /><span>{item.shortLabel}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {memberModal && (
        <MemberFormModal
          member={memberModal.mode === 'edit' ? memberModal.member : null}
          plans={plans}
          onSave={handleSaveMember}
          onClose={() => setMemberModal(null)}
        />
      )}

      {planEditTarget && (
        <EditPlanModal
          plan={planEditTarget}
          onSave={handleSavePlan}
          onClose={() => setPlanEditTarget(null)}
        />
      )}

      {paymentModal && (
        <PaymentModal
          key={paymentModal.defaultMemberId || 'general'}
          defaultMemberId={paymentModal.defaultMemberId}
          members={members}
          plans={plans}
          onPayment={handleRecordPayment}
          onClose={() => setPaymentModal(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this member?"
        message={deleteTarget ? `${deleteTarget.name} (${deleteTarget.phone}) will be removed from your members list. This action cannot be undone.` : ''}
        confirmText="Delete Member"
        cancelText="Cancel"
        danger={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
