import React from 'react';
import Modal from '../common/Modal';

interface ConfirmationModalProps {
    show: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: React.ReactNode;
    confirmText?: string;
    cancelText?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ 
    show, 
    onClose, 
    onConfirm, 
    title, 
    message, 
    confirmText = 'Xác nhận', 
    cancelText = 'Hủy' 
}) => {
    return (
        <Modal show={show} onClose={onClose} maxWidth="max-w-md">
            <div style={{ textAlign: 'center' }}>
                <i className="fas fa-question-circle fa-2x" style={{ color: 'var(--warning-color)', marginBottom: '15px' }}></i>
                <h3>{title}</h3>
                <p style={{ margin: '15px 0' }}>{message}</p>
                <div className="modal-actions" style={{ justifyContent: 'center' }}>
                    <button className="btn btn-secondary" onClick={onClose}>{cancelText}</button>
                    <button className="btn" onClick={onConfirm} style={{ backgroundColor: 'var(--hin-blue)' }}>{confirmText}</button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmationModal;
