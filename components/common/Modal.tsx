import React, { ReactNode } from 'react';

interface ModalProps {
    children: ReactNode;
    onClose?: () => void;
    show: boolean;
    maxWidth?: string;
}

const Modal: React.FC<ModalProps> = ({ children, onClose, show, maxWidth = 'max-w-3xl' }) => {
    if (!show) {
        return null;
    }

    const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget && onClose) {
            onClose();
        }
    };

    return (
        <div 
            className="modal-overlay"
            onClick={handleOverlayClick}
        >
            <div className={`modal-content ${maxWidth}`}>
                {children}
            </div>
        </div>
    );
};

export default Modal;