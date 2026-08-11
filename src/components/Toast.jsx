import { useState, useEffect } from 'react';
import { Check, X, Info } from 'lucide-react';

let toastId = 0;

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  return { toasts, addToast };
}

export default function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {t.type === 'success' && <Check size={16} />}
          {t.type === 'error' && <X size={16} />}
          {t.type === 'info' && <Info size={16} />}
          {t.message}
        </div>
      ))}
    </div>
  );
}
