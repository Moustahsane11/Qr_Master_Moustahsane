import React from 'react';
import { AlertCircle, Check } from 'lucide-react';

const ToastStack = ({ toasts = [], onDismiss }) => (
  <div className="toast-stack" role="status">
    {toasts.map((toast) => (
      <div key={toast.id} className={`toast ${toast.type}`}>
        {toast.type === 'error' ? (
          <AlertCircle size={18} color="#f87171" />
        ) : (
          <Check size={18} color="#34d399" />
        )}
        <div style={{ flex: 1 }}>{toast.message}</div>
        <button
          aria-label="Dismiss notification"
          className="btn ghost"
          style={{ padding: '6px 8px', minWidth: 0, boxShadow: 'none' }}
          onClick={() => onDismiss(toast.id)}
        >
          ×
        </button>
      </div>
    ))}
  </div>
);

export default ToastStack;
