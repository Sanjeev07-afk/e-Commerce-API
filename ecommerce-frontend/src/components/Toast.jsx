import React from 'react';
import { useAuth } from '../context/AuthContext';

const Toast = () => {
  const { toasts } = useAuth();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-8 right-8 z-[9999] flex flex-col gap-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-xl transition-all duration-300 border bg-[#141520] text-[#f3f4f6] animate-slide-in-right ${
            toast.type === 'success' 
              ? 'border-l-4 border-l-emerald-500 border-emerald-950' 
              : 'border-l-4 border-l-red-500 border-red-950'
          }`}
          style={{
            animation: 'slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards'
          }}
        >
          <i
            className={`fa-solid ${
              toast.type === 'success' ? 'fa-circle-check text-emerald-500' : 'fa-circle-exclamation text-red-500'
            } text-lg`}
          ></i>
          <span className="font-medium text-sm">{toast.message}</span>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Toast;
