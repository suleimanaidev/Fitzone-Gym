'use client';

import { useEffect } from 'react';
import { Icon } from './Icons';
import RecordPaymentForm from './RecordPaymentForm';

/**
 * Modal wrapper around RecordPaymentForm so Record Payment can be triggered
 * from the Dashboard banner (or member list quick "Pay" action) with a
 * preselected member or a free member selector.
 */
export default function PaymentModal({ defaultMemberId = '', members, plans, onPayment, onClose }) {
  useEffect(() => {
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
        aria-labelledby="payment-modal-title"
        id="payment-modal"
      >
        <div className="modal-header">
          <div>
            <h3 id="payment-modal-title">Record Payment &amp; Renew</h3>
            <p>Collect membership fee and extend the member&rsquo;s expiry date.</p>
          </div>
          <button type="button" className="modal-close" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <RecordPaymentForm
          members={members}
          plans={plans}
          defaultMemberId={defaultMemberId}
          onPayment={onPayment}
          onCancel={onClose}
          idPrefix="modal-pay"
        />
      </div>
    </div>
  );
}
