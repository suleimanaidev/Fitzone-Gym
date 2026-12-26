'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';

/**
 * Edit Plan modal (Spec 3.5)
 * Edits plan name, price (PKR) and duration in days.
 * Plan `id` is never changed so existing member planId links stay intact.
 */
export default function EditPlanModal({ plan, onSave, onClose }) {
  const [form, setForm] = useState({
    name: plan.name || '',
    price: plan.price != null ? String(plan.price) : '',
    durationDays: plan.durationDays != null ? String(plan.durationDays) : ''
  });
  const [errors, setErrors] = useState({});
  const nameRef = useRef(null);

  useEffect(() => {
    nameRef.current?.focus();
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
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Plan name is required.';

    const price = Number(form.price);
    if (form.price === '' || form.price == null || !Number.isFinite(price) || price <= 0) {
      next.price = 'Price must be a positive amount greater than 0.';
    }

    const duration = Number(form.durationDays);
    if (
      form.durationDays === '' ||
      form.durationDays == null ||
      !Number.isFinite(duration) ||
      !Number.isInteger(duration) ||
      duration <= 0
    ) {
      next.durationDays = 'Duration must be a whole number of days greater than 0.';
    }
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    onSave({
      id: plan.id,
      name: form.name.trim(),
      price: Number(form.price),
      durationDays: Number(form.durationDays)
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
        aria-labelledby="plan-form-title"
        id="plan-form-modal"
      >
        <div className="modal-header">
          <div>
            <h3 id="plan-form-title">Edit Plan</h3>
            <p>Changes apply to new members and future renewals only.</p>
          </div>
          <button type="button" className="modal-close" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <form id="plan-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="plan-name">Plan Name<span className="required-star">*</span></label>
            <input
              ref={nameRef}
              type="text"
              id="plan-name"
              className={`input ${errors.name ? 'input--invalid' : ''}`}
              placeholder="e.g. Monthly"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && <span className="field-error" id="error-plan-name">{errors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="plan-price">Price (PKR)<span className="required-star">*</span></label>
            <input
              type="number"
              id="plan-price"
              className={`input ${errors.price ? 'input--invalid' : ''}`}
              placeholder="e.g. 3000"
              min="1"
              step="any"
              inputMode="decimal"
              value={form.price}
              onChange={(e) => updateField('price', e.target.value)}
              aria-invalid={Boolean(errors.price)}
            />
            {errors.price && <span className="field-error" id="error-plan-price">{errors.price}</span>}
          </div>

          <div className="field">
            <label htmlFor="plan-duration">Duration (days)<span className="required-star">*</span></label>
            <input
              type="number"
              id="plan-duration"
              className={`input ${errors.durationDays ? 'input--invalid' : ''}`}
              placeholder="e.g. 30"
              min="1"
              step="1"
              inputMode="numeric"
              value={form.durationDays}
              onChange={(e) => updateField('durationDays', e.target.value)}
              aria-invalid={Boolean(errors.durationDays)}
            />
            {errors.durationDays && <span className="field-error" id="error-plan-duration">{errors.durationDays}</span>}
            {!errors.durationDays && (
              <span className="field-hint">Plan ID stays <code>{plan.id}</code>; existing members&rsquo; end dates are not modified.</span>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn--outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" id="plan-save-btn" className="btn btn--primary">
              <Icon name="check" />
              Save Plan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
