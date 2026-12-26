'use client';

import { Icon } from './Icons';

export default function ToastStack({ toasts, onDismiss }) {
  return (
    <div className="toast-root" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => {
        const iconName = t.type === 'error' ? 'alert' : t.type === 'info' ? 'info' : 'check';
        return (
          <div
            key={t.id}
            className={`toast toast--${t.type}`}
            role={t.type === 'error' ? 'alert' : 'status'}
          >
            <span className="toast-icon">
              <Icon name={iconName} />
            </span>
            <span className="toast-msg">{t.message}</span>
            <button
              type="button"
              className="toast-close"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(t.id)}
            >
              <Icon name="close" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
