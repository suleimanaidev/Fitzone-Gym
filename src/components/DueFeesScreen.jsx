'use client';

import { useEffect, useMemo, useState } from 'react';
import { getMemberStatus, formatDate, formatPKR, initials } from '@/lib/storage';
import { Icon } from './Icons';

function badgeClass(code) {
  if (code === 'expiring') return 'badge--expiring';
  return 'badge--expired';
}

function dueDaysLabel(st) {
  const d = st.daysRemaining;
  if (d < 0) return `${Math.abs(d)} ${Math.abs(d) === 1 ? 'day' : 'days'} overdue`;
  if (d === 0) return 'Expires today';
  return `${d} ${d === 1 ? 'day' : 'days'} remaining`;
}

/**
 * Due Fees screen (Spec 2 screen 6 & Spec 3.7)
 * - Lists ALL Expired + Expiring Soon members only (Active members excluded).
 * - Sorted ascending by endDate -> Expired members first (most overdue first),
 *   followed by Expiring Soon members (soonest expiry first).
 * - Each row/card has a direct "Record Payment" action (opens payment & renewal
 *   preselected for that member).
 */
export default function DueFeesScreen({ members, plans, onPayClick, onViewMember }) {
  // Recalculate statuses when tab regains focus (7-day rule is date-driven)
  const [, setStatusTick] = useState(0);

  useEffect(() => {
    function refreshStatuses() { setStatusTick((t) => t + 1); }
    window.addEventListener('focus', refreshStatuses);
    document.addEventListener('visibilitychange', refreshStatuses);
    return () => {
      window.removeEventListener('focus', refreshStatuses);
      document.removeEventListener('visibilitychange', refreshStatuses);
    };
  }, []);

  const planMap = useMemo(() => {
    const map = {};
    plans.forEach((p) => { map[p.id] = p; });
    return map;
  }, [plans]);

  // Computed fresh on every render (and focus tick above) so date changes are never cached
  const dueMembers = members
    .map((m) => ({ member: m, st: getMemberStatus(m) }))
    .filter(({ st }) => st.code === 'expired' || st.code === 'expiring')
    .sort((a, b) => {
      if (a.member.endDate !== b.member.endDate) return a.member.endDate < b.member.endDate ? -1 : 1;
      return a.member.name.localeCompare(b.member.name);
    });

  const expiredCount = dueMembers.filter(({ st }) => st.code === 'expired').length;
  const expiringCount = dueMembers.filter(({ st }) => st.code === 'expiring').length;
  const expectedRecovery = dueMembers.reduce((sum, { member }) => {
    const plan = planMap[member.planId];
    return sum + (plan ? Number(plan.price) || 0 : 0);
  }, 0);

  return (
    <section className="screen" data-screen="fees" aria-labelledby="due-fees-heading">
      <div className="page-head">
        <div>
          <h1 id="due-fees-heading">Due Fees</h1>
          <p>Members whose membership has expired or expires within the next 7 days.</p>
        </div>
      </div>

      <div className="due-summary-grid">
        <div className="due-summary-card">
          <div className="due-summary-icon due-summary-icon--dark"><Icon name="fees" /></div>
          <div>
            <p className="due-summary-value" id="due-total-count">{dueMembers.length}</p>
            <p className="due-summary-label">Total Members Due</p>
          </div>
        </div>
        <div className="due-summary-card">
          <div className="due-summary-icon due-summary-icon--red"><Icon name="alert" /></div>
          <div>
            <p className="due-summary-value" id="due-expired-count">{expiredCount}</p>
            <p className="due-summary-label">Expired</p>
          </div>
        </div>
        <div className="due-summary-card">
          <div className="due-summary-icon due-summary-icon--orange"><Icon name="clock" /></div>
          <div>
            <p className="due-summary-value" id="due-expiring-count">{expiringCount}</p>
            <p className="due-summary-label">Expiring Soon</p>
          </div>
        </div>
      </div>

      <div className="card members-card due-card">
        <div className="due-list-header">
          <div>
            <h3>Pending Renewals</h3>
            <p className="muted-text">Sorted overdue-first, then soonest expiry. Expected plan value: <strong>{formatPKR(expectedRecovery)}</strong></p>
          </div>
          <span className="result-count" id="due-result-count">
            Showing <strong>{dueMembers.length}</strong> of <strong>{members.length}</strong> members
          </span>
        </div>

        {dueMembers.length === 0 ? (
          <div className="empty-wrap" id="due-empty-state">
            <div className="placeholder-icon" style={{ background: 'var(--green-bg)', color: 'var(--green-dot)' }}>
              <Icon name="check" />
            </div>
            <h3 className="empty-title">All memberships are up to date</h3>
            <p className="empty-sub">No members are expired or expiring soon right now. Due fees will appear here automatically.</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="due-desktop-table">
              <div className="table-wrap due-table-wrap">
                <table className="table due-table" id="due-fees-table">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Phone</th>
                      <th>Plan</th>
                      <th>End Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dueMembers.map(({ member: m, st }) => {
                      const plan = planMap[m.planId];
                      return (
                        <tr key={m.id} data-member-id={m.id} data-status-code={st.code}>
                          <td>
                            <button type="button" className="member-cell member-name-btn" onClick={() => onViewMember(m)} title="View member details">
                              <span className="avatar avatar--member">{initials(m.name)}</span>
                              <span className="member-name-text">{m.name}</span>
                            </button>
                          </td>
                          <td>{m.phone}</td>
                          <td>{plan ? plan.name : m.planId}</td>
                          <td>
                            <div>{formatDate(m.endDate)}</div>
                            <div className={`days-subtext ${st.code === 'expired' ? 'days-subtext--overdue' : 'days-subtext--soon'}`}>
                              {dueDaysLabel(st)}
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${badgeClass(st.code)}`} data-status-code={st.code}>{st.label}</span>
                          </td>
                          <td>
                            <div className="row-actions">
                              <button
                                type="button"
                                className="btn btn--primary btn--sm due-pay-btn"
                                data-pay-member={m.id}
                                onClick={() => onPayClick(m)}
                              >
                                <Icon name="rupee" />
                                Record Payment
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile cards */}
            <div className="due-mobile-list" id="due-mobile-cards">
              {dueMembers.map(({ member: m, st }) => {
                const plan = planMap[m.planId];
                return (
                  <article className="due-member-card" key={m.id} data-member-id={m.id} data-status-code={st.code}>
                    <div className="member-card-top">
                      <button type="button" className="member-cell member-name-btn" onClick={() => onViewMember(m)}>
                        <span className="avatar avatar--member">{initials(m.name)}</span>
                        <span>
                          <span className="member-card-name member-name-text">{m.name}</span>
                          <span className="member-card-phone">{m.phone}</span>
                        </span>
                      </button>
                      <span className={`badge ${badgeClass(st.code)}`}>{st.label}</span>
                    </div>
                    <div className="member-card-meta">
                      <span>Plan: <strong>{plan ? plan.name : m.planId}</strong></span>
                      <span>End: <strong>{formatDate(m.endDate)}</strong></span>
                      <span className={st.code === 'expired' ? 'days-subtext--overdue' : 'days-subtext--soon'} style={{ fontWeight: 600 }}>
                        {dueDaysLabel(st)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn--primary btn--block due-pay-btn"
                      onClick={() => onPayClick(m)}
                    >
                      <Icon name="rupee" />
                      Record Payment
                    </button>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
