import React, { useState } from 'react';
import Modal from '../common/Modal';

interface AntiCheatModalProps {
    show: boolean;
    onClose: () => void;
    onSubmit: (password: string) => void;
}

const AntiCheatModal: React.FC<AntiCheatModalProps> = ({ show, onClose, onSubmit }) => {
    const [password, setPassword] = useState('');

    const handleSubmit = () => {
        onSubmit(password);
        setPassword('');
        onClose();
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="max-w-sm">
            <div className="text-center">
                <h3><i className="fas fa-shield-alt"></i> Chế độ Chống Gian Lận</h3>
                <p className="my-4">
                    Nhập mật khẩu để tắt hoặc bật lại chế độ chống gian lận (chặn dán và cảnh báo chuyển tab).
                </p>
                <input
                    id="anticheat-password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyPress={(e) => { if (e.key === 'Enter') handleSubmit(); }}
                    placeholder="Nhập mật khẩu..."
                    className="blank-input"
                />
                <div className="modal-actions justify-center mt-6">
                    <button onClick={onClose} className="btn btn-secondary">
                        Hủy
                    </button>
                    <button onClick={handleSubmit} className="btn">
                        Xác nhận
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default AntiCheatModal;