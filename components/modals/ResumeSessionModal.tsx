import React from 'react';
import Modal from '../common/Modal';

interface ResumeSessionModalProps {
    onResume: () => void;
    onStartAfresh: () => void;
}

const ResumeSessionModal: React.FC<ResumeSessionModalProps> = ({ onResume, onStartAfresh }) => {
    return (
        <Modal show={true} maxWidth="max-w-md">
            <div style={{textAlign: 'center'}}>
                <i className="fas fa-history fa-2x" style={{color: 'var(--hin-blue)', marginBottom: '15px'}}></i>
                <h3>Khôi phục phiên làm việc?</h3>
                <p style={{margin: '15px 0'}}>
                    Chúng tôi tìm thấy một bài viết đang dang dở của bạn. Bạn có muốn tiếp tục làm bài không?
                </p>
                <div className="modal-actions" style={{justifyContent: 'center'}}>
                    <button className="btn" onClick={onStartAfresh} style={{backgroundColor: 'var(--danger-color)'}}>Bắt đầu lại</button>
                    <button className="btn" onClick={onResume} style={{backgroundColor: 'var(--success-color)'}}>Tiếp tục bài cũ</button>
                </div>
            </div>
        </Modal>
    );
};

export default ResumeSessionModal;