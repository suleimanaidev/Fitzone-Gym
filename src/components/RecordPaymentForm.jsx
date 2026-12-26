'use client';

import { useMemo, useState } from 'react';
import {
  todayISO,
  addDaysISO,
  daysBetween,
  parseISODate,
  getMemberStatus,
  formatPKR,
  formatDate
} from '@/lib/storage';
import { Icon } from './Icons';

function badgeClass(code) {
  if (code === 'active') return 'badge--active';
  if (code === 'expiring') return 'badge--expiring';
  return 'badge--expired';
}

/**
 * Shared Record Payment & Renew form (Spec 3.6).
 * - Used inline on Member Detail (fixed `member` prop) and inside PaymentModal
 *   (member selector when `member` is null).
 * - Amount defaults to plan price and is editable (discount allowed, > 0).
 * - Renewal base date: current end date if membership has not expired
 *   (Active or Expiring Soon), otherwise today.
 */
export default function RecordPaymentForm({
  member = null,
  members,
  plans,
  defaultMemberId = '',
  onPayment,
  onCancel = null,
  idPrefix = 'pay',
  submitLabel = 'Record Payment & Renew'
}) {
  const initialMemberId = member?.id || defaultMemberId || '';
  const initialMember = member || members.find((m) => m.id === initialMemberId) || null;
  const initialPlanId =
    (initialMember?.planId && plans.some((p) => p.id === initialMember.planId) && initialMember.planId) ||
    plans[0]?.id ||
    '';
  const initialPlan = plans.find((p) => p.id === initialPlanId);

  const [form, setForm] = useState({
    memberId: initialMemberId,
    planId: initialPlanId,
    amount: initialPlan ? String(initialPlan.price) : '',
    date: todayISO()
  });
  const [errors, setErrors] = useState({});

  const activeMember = member || members.find((m) => m.id === form.memberId) || null;
  const selectedPlan = plans.find((p) => p.id === form.planId) || null;

  const preview = useMemo(() => {
    if (!activeMember || !selectedPlan) return null;
    const today = todayISO();
    const st = getMemberStatus(activeMember, today);
    const isExpired = daysBetween(today, activeMember.endDate) < 0;
    const baseDate = isExpired ? today : activeMember.endDate;
    const duration = Number(selectedPlan.durationDays) || 0;
    const newEnd = addDaysISO(baseDate, duration);
    return { st, isExpired, baseDate, newEnd, duration };
  }, [activeMember, selectedPlan]);

  const numericAmount = Number(form.amount);
  const discount =
    selectedPlan && form.amount !== '' && Number.isFinite(numericAmount) && numericAmount > 0 && numericAmount < Number(selectedPlan.price)
      ? Number(selectedPlan.price) - numericAmount
      : 0;

  function handleMemberChange(memberId) {
    const m = members.find((item) => item.id === memberId);
    const nextPlanId =
      m && plans.some((p) => p.id === m.planId) ? m.planId : form.planId || plans[0]?.id || '';
    const nextPlan = plans.find((p) => p.id === nextPlanId);
    setForm((prev) => ({
      ...prev,
      memberId,
      planId: nextPlanId,
      amount: nextPlan ? String(nextPlan.price) : prev.amount
    }));
    setErrors({});
  }

  function handlePlanChange(planId) {
    const plan = plans.find((p) => p.id === planId);
    setForm((prev) => ({
      ...prev,
      planId,
      amount: plan ? String(plan.price) : prev.amount
    }));
    setErrors((prev) => ({ ...prev, planId: undefined, amount: undefined }));
  }

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate() {
    const next = {};
    if (!activeMember) next.memberId = 'Please select a member.';
    if (!selectedPlan) next.planId = 'Please select a valid plan.';
    const amount = Number(form.amount);
    if (form.amount === '' || form.amount == null || !Number.isFinite(amount) || amount <= 0) {
      next.amount = 'Amount must be a positive number greater than 0.';
    }
    if (!form.date || !parseISODate(form.date)) {
      next.date = 'Payment date is required.';
    }
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    onPayment({
      memberId: activeMember.id,
      planId: selectedPlan.id,
      amount: Number(form.amount),
      date: form.date
    });
  }

  return (
    <form className="payment-form" id={`${idPrefix}-form`} onSubmit={handleSubmit} noValidate>
      {!member ? (
        <div className="field">
          <label htmlFor={`${idPrefix}-member`}>Member<span className="required-star">*</span></label>
          <select
            id={`${idPrefix}-member`}
            className={`input ${errors.memberId ? 'input--invalid' : ''}`}
            value={form.memberId}
            onChange={(e) => handleMemberChange(e.target.value)}
          >
            <option value="">Select a member...</option>
            {members.map((m) => {
              const st = getMemberStatus(m);
              return (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.phone}) — {st.label}
                </option>
              );
            })}
          </select>
          {errors.memberId && <span className="field-error" id={`${idPrefix}-error-member`}>{errors.memberId}</span>}
        </div>
      ) : (
        <div className="payment-member-mini">
          <span className="label-muted">Paying for</span>
          <strong>{activeMember.name}</strong>
          <span className="payment-member-mini-phone">{activeMember.phone}</span>
        </div>
      )}

      <div className="field">
        <label htmlFor={`${idPrefix}-plan`}>Membership Plan<span className="required-star">*</span></label>
        <select
          id={`${idPrefix}-plan`}
          className={`input ${errors.planId ? 'input--invalid' : ''}`}
          value={form.planId}
          onChange={(e) => handlePlanChange(e.target.value)}
        >
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — {formatPKR(p.price)} ({p.durationDays} days)
            </option>
          ))}
        </select>
        {errors.planId && <span className="field-error" id={`${idPrefix}-error-plan`}>{errors.planId}</span>}
      </div>

      <div className="form-grid-2 payment-amount-date-grid">
        <div className="field">
          <label htmlFor={`${idPrefix}-amount`}>Amount (PKR)<span className="required-star">*</span></label>
          <input
            type="number"
            id={`${idPrefix}-amount`}
            className={`input ${errors.amount ? 'input--invalid' : ''}`}
            min="1"
            step="any"
            inputMode="decimal"
            placeholder="3000"
            value={form.amount}
            onChange={(e) => updateField('amount', e.target.value)}
          />
          {errors.amount && <span className="field-error" id={`${idPrefix}-error-amount`}>{errors.amount}</span>}
          {!errors.amount && discount > 0 && (
            <span className="field-hint discount-hint">Discount: {formatPKR(discount)}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor={`${idPrefix}-date`}>Payment Date<span className="required-star">*</span></label>
          <input
            type="date"
            id={`${idPrefix}-date`}
            className={`input ${errors.date ? 'input--invalid' : ''}`}
            value={form.date}
            onChange={(e) => updateField('date', e.target.value)}
          />
          {errors.date && <span className="field-error" id={`${idPrefix}-error-date`}>{errors.date}</span>}
        </div>
      </div>

      {preview ? (
        <div className={`renewal-preview ${preview.isExpired ? 'renewal-preview--expired' : ''}`} id={`${idPrefix}-preview`}>
          <div className="renewal-preview-top">
            <span className="renewal-preview-label">Renewal Preview</span>
            <span className={`badge ${badgeClass(preview.st.code)}`}>{preview.st.label}</span>
          </div>
          <div className="renewal-preview-dates">
            <div>
              <span className="renewal-date-caption">Current End</span>
              <strong>{formatDate(activeMember.endDate)}</strong>
            </div>
            <Icon name="arrow-right" />
            <div>
              <span className="renewal-date-caption">New End Date</span>
              <strong className="new-end-highlight" data-testid={`${idPrefix}-new-end`}>{formatDate(preview.newEnd)}</strong>
            </div>
          </div>
          <p className="renewal-preview-note">
            {preview.isExpired
              ? `Membership expired — ${preview.duration} days added from today (${formatDate(todayISO())}).`
              : `${preview.st.label} — ${preview.duration} days added from current end date.`}
          </p>
        </div>
      ) : (
        <p className="field-hint renewal-select-hint">Select a member and plan to preview the new end date.</p>
      )}

      <div className={`payment-form-actions ${onCancel ? 'payment-form-actions--split' : ''}`}>
        {onCancel && (
          <button type="button" className="btn btn--outline" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button
          type="submit"
          id={`${idPrefix}-submit`}
          className="btn btn--primary btn--lg payment-submit-btn"
        >
          <Icon name="rupee" />
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
