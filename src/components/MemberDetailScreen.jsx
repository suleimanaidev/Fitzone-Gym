'use client';

import { getMemberStatus, formatDate, formatPKR, initials } from '@/lib/storage';
import { Icon } from './Icons';
import RecordPaymentForm from './RecordPaymentForm';

function badgeClass(code) {
  if (code === 'active') return 'badge--active';
  if (code === 'expiring') return 'badge--expiring';
  return 'badge--expired';
}

function daysLabel(st) {
  const d = st.daysRemaining;
  if (d < 0) return `${Math.abs(d)} ${Math.abs(d) === 1 ? 'day' : 'days'} overdue`;
  if (d === 0) return 'Expires today';
  return `${d} ${d === 1 ? 'day' : 'days'} remaining`;
}

/**
 * Member Detail / Payment screen (Spec section 2 — screen 4)
 * Profile header, live status, plan and dates, inline Record Payment & Renew
 * form, and the member's payment history list.
 */
export default function MemberDetailScreen({
  member,
  plans,
  payments,
  onBack,
  onEditClick,
  onPayment
}) {
  const st = getMemberStatus(member);
  const planMap = Object.fromEntries(plans.map((p) => [p.id, p]));
  const currentPlan = planMap[member.planId];

  const memberPayments = payments
    .map((p, idx) => ({ ...p, _idx: idx }))
    .filter((p) => p.memberId === member.id)
    .sort((a, b) => (a.date === b.date ? a._idx - b._idx : a.date < b.date ? 1 : -1))
    .map(({ _idx, ...rest }) => rest);

  const totalPaid = memberPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <section className="screen member-detail-screen" data-screen="member-detail" data-member-id={member.id} aria-labelledby="detail-member-name">
      <div className="detail-topbar">
        <button type="button" className="btn btn--outline btn--sm back-to-members-btn" onClick={onBack}>
          <Icon name="arrow-left" />
          Back to Members
        </button>
        <button type="button" className="btn btn--outline btn--sm detail-edit-btn" onClick={() => onEditClick(member)}>
          <Icon name="edit" />
          Edit Member
        </button>
      </div>

      {/* Profile header card */}
      <div className="card detail-profile-card" id="member-profile-header">
        <div className="detail-profile-main">
          <div className="detail-profile-left">
            <span className="avatar detail-avatar">{initials(member.name)}</span>
            <div className="detail-identity">
              <div className="detail-name-row">
                <h1 id="detail-member-name">{member.name}</h1>
                <span className={`badge ${badgeClass(st.code)}`} data-status-code={st.code}>{st.label}</span>
              </div>
              <p className="detail-phone">{member.phone}</p>
              <p className={`detail-days-line ${st.code === 'expired' ? 'detail-days--overdue' : st.code === 'expiring' ? 'detail-days--soon' : ''}`}>
                {daysLabel(st)}
              </p>
            </div>
          </div>
        </div>

        <div className="detail-info-grid">
          <div className="detail-info-tile">
            <span className="detail-info-label">Current Plan</span>
            <strong id="detail-plan-name">{currentPlan ? currentPlan.name : member.planId}</strong>
            <span className="detail-info-sub">{currentPlan ? `${formatPKR(currentPlan.price)} / ${currentPlan.durationDays} days` : '—'}</span>
          </div>
          <div className="detail-info-tile">
            <span className="detail-info-label">Start Date</span>
            <strong id="detail-start-date">{formatDate(member.startDate)}</strong>
            <span className="detail-info-sub">Original join date</span>
          </div>
          <div className="detail-info-tile">
            <span className="detail-info-label">End Date</span>
            <strong id="detail-end-date">{formatDate(member.endDate)}</strong>
            <span className="detail-info-sub">Extends on payment</span>
          </div>
          <div className="detail-info-tile detail-info-tile--accent">
            <span className="detail-info-label">Total Paid</span>
            <strong id="detail-total-paid">{formatPKR(totalPaid)}</strong>
            <span className="detail-info-sub">{memberPayments.length} {memberPayments.length === 1 ? 'payment' : 'payments'} recorded</span>
          </div>
        </div>
      </div>

      {/* Payment form + payment history */}
      <div className="detail-grid">
        <div className="card detail-payment-card">
          <div className="card-header">
            <div>
              <h3>Record Payment &amp; Renew</h3>
              <p className="muted-text">Amount defaults to plan price; edit for discounts.</p>
            </div>
          </div>
          <RecordPaymentForm
            key={member.id}
            member={member}
            members={[member]}
            plans={plans}
            onPayment={onPayment}
            idPrefix="detail-pay"
            submitLabel="Record Payment & Renew"
          />
        </div>

        <div className="card detail-history-card" id="payment-history-card">
          <div className="card-header">
            <div>
              <h3>Payment History</h3>
              <p className="muted-text">Newest payments appear first.</p>
            </div>
            <span className="history-count-chip" id="payment-history-count">{memberPayments.length}</span>
          </div>

          {memberPayments.length === 0 ? (
            <div className="empty-wrap history-empty" id="payment-history-empty">
              <div className="placeholder-icon placeholder-icon--amber">
                <Icon name="fees" />
              </div>
              <h3 className="empty-title">No payments yet</h3>
              <p className="empty-sub">Use the Record Payment &amp; Renew form to record this member&rsquo;s first payment.</p>
            </div>
          ) : (
            <ul className="payment-history-list" id="payment-history-list">
              {memberPayments.map((p) => {
                const plan = planMap[p.planId];
                return (
                  <li className="payment-history-item" key={p.id} data-payment-id={p.id}>
                    <div className="payment-item-left">
                      <span className="payment-item-icon"><Icon name="rupee" /></span>
                      <div>
                        <div className="payment-item-plan">{plan ? plan.name : p.planId}</div>
                        <div className="payment-item-date">{formatDate(p.date)}</div>
                      </div>
                    </div>
                    <strong className="payment-item-amount">{formatPKR(p.amount)}</strong>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
