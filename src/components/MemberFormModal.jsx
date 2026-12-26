'use client';

import { useEffect, useRef, useState } from 'react';
import { todayISO, addDaysISO, parseISODate, isValidPhone, uid } from '@/lib/storage';
import { Icon } from './Icons';

function durationForPlan(plans, planId) {
  const plan = plans.find((p) => p.id === planId);
  return plan ? Number(plan.durationDays) || 30 : 30;
}

function computeEndDate(plans, startDate, planId) {
  if (!parseISODate(startDate)) return '';
  return addDaysISO(startDate, durationForPlan(plans, planId));
}

/**
 * Add / Edit Member modal (Spec 3.3)
 * Mount conditionally (`modal && <MemberFormModal ... />`) so form state
 * always initializes fresh from the selected member or defaults.
 * End date = start date + plan durationDays, auto-recalculated on plan/start
 * change and also directly editable (Edit supports name, phone, plan, dates).
 */
export default function MemberFormModal({ member, plans, onSave, onClose }) {
  const isEdit = Boolean(member);
  const initialPlanId = member?.planId || plans[0]?.id || 'monthly';
  const initialStart = member?.startDate || todayISO();

  const [form, setForm] = useState({
    name: member?.name || '',
    phone: member?.phone || '',
    planId: initialPlanId,
    startDate: initialStart,
    endDate: member?.endDate || computeEndDate(plans, initialStart, initialPlanId)
  });
  const [errors, setErrors] = useState({});
  const nameInputRef = useRef(null);

  useEffect(() => {
    nameInputRef.current?.focus();
    document.body.style.overflow = 'hidden';

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  function updateField(key, value) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      // Auto-calculate end date from plan duration when plan or start date changes
      if (key === 'planId' || key === 'startDate') {
        next.endDate = computeEndDate(plans, next.startDate, next.planId);
      }
      return next;
    });
    if (errors[key] || errors.endDate) {
      setErrors((prev) => ({ ...prev, [key]: undefined, ...(key !== 'endDate' ? { endDate: undefined } : {}) }));
    }
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    if (!form.phone.trim()) {
      next.phone = 'Phone number is required.';
    } else if (!isValidPhone(form.phone)) {
      next.phone = 'Enter a valid phone number (10–13 digits, e.g. 0301-2345678).';
    }
    if (!plans.some((p) => p.id === form.planId)) next.planId = 'Please select a valid plan.';
    if (!form.startDate || !parseISODate(form.startDate)) next.startDate = 'Start date is required.';
    if (!form.endDate || !parseISODate(form.endDate)) {
      next.endDate = 'End date is required.';
    } else if (parseISODate(form.startDate) && form.endDate < form.startDate) {
      next.endDate = 'End date cannot be before the start date.';
    }
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    onSave({
      id: isEdit ? member.id : uid('m'),
      name: form.name.trim(),
      phone: form.phone.trim(),
      planId: form.planId,
      startDate: form.startDate,
      endDate: form.endDate
      // status is NEVER saved (spec 3.4 / section 5) — always derived from endDate
    });
  }

  return (
    <div
      className="modal-root"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-card modal-card--form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-form-title"
        id="member-form-modal"
      >
        <div className="modal-header">
          <div>
            <h3 id="member-form-title">{isEdit ? 'Edit Member' : 'Add Member'}</h3>
            <p>{isEdit ? 'Update member details and membership dates.' : 'Membership end date is calculated automatically from the plan.'}</p>
          </div>
          <button type="button" className="modal-close" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <form id="member-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="member-name">Full Name<span className="required-star">*</span></label>
            <input
              ref={nameInputRef}
              type="text"
              id="member-name"
              className={`input ${errors.name ? 'input--invalid' : ''}`}
              placeholder="e.g. Ali Raza"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && <span className="field-error" id="error-name">{errors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="member-phone">Phone Number<span className="required-star">*</span></label>
            <input
              type="tel"
              id="member-phone"
              className={`input ${errors.phone ? 'input--invalid' : ''}`}
              placeholder="e.g. 0301-2345678"
              inputMode="tel"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <span className="field-error" id="error-phone">{errors.phone}</span>}
          </div>

          <div className="field">
            <label htmlFor="member-plan">Membership Plan</label>
            <select
              id="member-plan"
              className={`input ${errors.planId ? 'input--invalid' : ''}`}
              value={form.planId}
              onChange={(e) => updateField('planId', e.target.value)}
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.durationDays} days)
                </option>
              ))}
            </select>
            {errors.planId && <span className="field-error" id="error-plan">{errors.planId}</span>}
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="member-start">Start Date</label>
              <input
                type="date"
                id="member-start"
                className={`input ${errors.startDate ? 'input--invalid' : ''}`}
                value={form.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
              />
              {errors.startDate && <span className="field-error" id="error-start">{errors.startDate}</span>}
            </div>

            <div className="field">
              <label htmlFor="member-end">End Date</label>
              <input
                type="date"
                id="member-end"
                className={`input ${errors.endDate ? 'input--invalid' : ''}`}
                value={form.endDate}
                onChange={(e) => updateField('endDate', e.target.value)}
              />
              {errors.endDate && <span className="field-error" id="error-end">{errors.endDate}</span>}
            </div>
          </div>
          {!errors.endDate && <span className="field-hint">End date auto-calculated from plan duration; editable if needed.</span>}

          <div className="form-actions">
            <button type="button" className="btn btn--outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" id="member-save-btn" className="btn btn--primary">
              <Icon name={isEdit ? 'check' : 'plus'} />
              {isEdit ? 'Save Changes' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
