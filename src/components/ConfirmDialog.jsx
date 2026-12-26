'use client';

import { useEffect, useRef } from 'react';
import { Icon } from './Icons';

export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Delete',
  cancelText = 'Cancel',
  danger = true,
  onConfirm,
  onCancel
}) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    cancelRef.current?.focus();

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      } else if (e.key === 'Enter' && document.activeElement !== cancelRef.current) {
        e.preventDefault();
        onConfirm();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onCancel, onConfirm]);

  if (!open) return null;

  return (
    <div
      className="modal-root"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-desc">
        <div className={`modal-icon ${danger ? 'modal-icon--danger' : ''}`}>
          <Icon name="alert" />
        </div>
        <h3 className="modal-title" id="confirm-dialog-title">{title}</h3>
        <p className="modal-message" id="confirm-dialog-desc">{message}</p>
        <div className="modal-actions">
          <button ref={cancelRef} type="button" className="btn btn--outline" onClick={onCancel}>
            {cancelText}
          </button>
          <button type="button" className={`btn ${danger ? 'btn--danger' : 'btn--primary'}`} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
