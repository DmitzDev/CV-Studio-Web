import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import './Toast.css';

function Toast({ toasts, onDismiss }) {
    if (!toasts || toasts.length === 0) return null;

    return (
        <div className="toast-container" role="status" aria-live="polite">
            {toasts.map((toast) => {
                const Icon =
                    toast.type === 'error'
                        ? AlertCircle
                        : toast.type === 'info'
                        ? Info
                        : CheckCircle2;

                return (
                    <div key={toast.id} className={`toast toast-${toast.type || 'success'}`}>
                        <Icon size={16} className="toast-icon" />
                        <span className="toast-message">{toast.message}</span>
                        <button
                            type="button"
                            className="toast-close"
                            onClick={() => onDismiss(toast.id)}
                            aria-label="Dismiss notification"
                        >
                            <X size={14} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}

export default Toast;
