import React from 'react';
import type { ToastInfo } from '../../types';

interface ToastProps {
    toast: ToastInfo;
}

const Toast: React.FC<ToastProps> = ({ toast }) => {
    const icon = toast.type === 'success' ? 'fa-check-circle' : 'fa-info-circle';
    return (
        <div className={`toast ${toast.type}`}>
            <i className={`fas ${icon}`}></i>
            <span>{toast.message}</span>
        </div>
    );
};


interface ToastContainerProps {
    toasts: ToastInfo[];
}

const ToastContainer: React.FC<ToastContainerProps> = ({ toasts }) => {
    return (
        <div className="toast-container">
            {toasts.map(toast => (
                <Toast key={toast.id} toast={toast} />
            ))}
        </div>
    );
};

export default ToastContainer;