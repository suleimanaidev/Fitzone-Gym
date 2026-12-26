'use client';

import { getMemberStatus, formatPKR, todayISO } from '@/lib/storage';
import { Icon } from './Icons';

export default function DashboardScreen({
  gymName,
  members,
  payments,
  attendance,
  onNavigate,
  onAddMemberShortcut,
  onRecordPaymentShortcut
}) {
  const today = todayISO();
  const monthPrefix = today.slice(0, 7);

  let active = 0, expiring = 0, expired = 0;
  members.forEach((m) => {
    const code = getMemberStatus(m, today).code;
    if (code === 'active') active += 1;
    else if (code === 'expiring') expiring += 1;
    else expired += 1;
  });

  const todayCheckIns = attendance.filter((a) => a.date === today).length;
  const monthFees = payments.reduce((sum, p) => {
    return p.date && p.date.slice(0, 7) === monthPrefix ? sum + Number(p.amount || 0) : sum;
  }, 0);

  const stats = [
    { key: 'total', value: String(members.length), label: 'Total Members', icon: 'users', iconClass: 'stat-icon--charcoal', cls: 'stat-value', targetRoute: 'members' },
    { key: 'active', value: String(active), label: 'Active', icon: 'check', iconClass: 'stat-icon--green', cls: 'stat-value', targetRoute: 'members' },
    { key: 'expiring', value: String(expiring), label: 'Expiring Soon', icon: 'clock', iconClass: 'stat-icon--orange', cls: 'stat-value', targetRoute: 'fees' },
    { key: 'expired', value: String(expired), label: 'Expired', icon: 'alert', iconClass: 'stat-icon--red', cls: 'stat-value', targetRoute: 'fees' },
    { key: 'checkins', value: String(todayCheckIns), label: 'Today’s Check-Ins', icon: 'attendance', iconClass: 'stat-icon--lime', cls: 'stat-value', targetRoute: 'attendance' },
    { key: 'fees', value: formatPKR(monthFees), label: 'Fees This Month', icon: 'rupee', iconClass: 'stat-icon--dark-lime', cls: 'stat-value stat-value--pkr', targetRoute: 'fees' }
  ];

  return (
    <section className="screen" data-screen="dashboard" aria-labelledby="dashboard-heading">
      <div className="gym-banner">
        <img
          className="gym-banner-img"
          src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1800&q=80"
          alt=""
          onError={(e) => e.currentTarget.classList.add('is-hidden')}
        />
        <div className="gym-banner-overlay" />
        <div className="gym-banner-content">
          <span className="banner-badge"><span className="pulse-dot" /> Admin Console</span>
          <h1 id="dashboard-heading">{gymName}</h1>
          <p>Every member, rupee and check-in &mdash; right where you left off.</p>
          <div className="banner-quick-actions">
            <button type="button" className="btn btn--primary" id="dashboard-quick-add" onClick={onAddMemberShortcut}>
              <Icon name="plus" /><span>Add Member</span>
            </button>
            <button type="button" className="btn btn--glass" id="dashboard-quick-payment" onClick={onRecordPaymentShortcut}>
              <Icon name="rupee" /><span>Record Payment</span>
            </button>
            <button type="button" className="btn btn--glass" onClick={() => onNavigate('attendance')}>
              <Icon name="attendance" /><span>Check In</span>
            </button>
          </div>
        </div>
      </div>

      <div className="stats-grid" id="dashboard-stats">
        {stats.map((s) => (
          <button
            type="button"
            className="stat-card stat-card--link"
            key={s.key}
            id={`stat-card-${s.key}`}
            onClick={() => onNavigate(s.targetRoute)}
            aria-label={`${s.label}: ${s.value}`}
          >
            <div className={`stat-icon ${s.iconClass}`}><Icon name={s.icon} /></div>
            <div className="stat-body">
              <p className={s.cls} id={`stat-${s.key}`}>{s.value}</p>
              <p className="stat-label">{s.label}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <h3>Membership Status Breakdown</h3>
            <p className="muted-text">Statuses are calculated automatically from each member&rsquo;s end date and today&rsquo;s date.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <span className="dashboard-live-note" id="dashboard-live-note">
              <span className="pulse-dot" /> Auto-updates on every change
            </span>
            <button type="button" className="btn btn--outline btn--sm" onClick={() => onNavigate('members')}>
              <span>Manage Members</span>
              <Icon name="arrow-right" />
            </button>
          </div>
        </div>
        <div className="storage-grid" style={{ marginBottom: 0 }}>
          <div className="storage-pill">
            <span style={{ fontSize: 13, fontWeight: 700, color: '#166534' }}>Active</span>
            <strong style={{ fontSize: 22 }}>{active}</strong>
            <span>More than 7 days remaining</span>
          </div>
          <div className="storage-pill">
            <span style={{ fontSize: 13, fontWeight: 700, color: '#9a3412' }}>Expiring Soon</span>
            <strong style={{ fontSize: 22 }}>{expiring}</strong>
            <span>7 days or less remaining</span>
          </div>
          <div className="storage-pill">
            <span style={{ fontSize: 13, fontWeight: 700, color: '#991b1b' }}>Expired</span>
            <strong style={{ fontSize: 22 }}>{expired}</strong>
            <span>Past their end date</span>
          </div>
        </div>
      </div>
    </section>
  );
}
