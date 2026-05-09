import React from 'react';
import Modal from '../common/Modal';
import { ESSAY_STRUCTURE_TEMPLATE } from '../../constants';

interface EssayStructureModalProps {
    show: boolean;
    onClose: () => void;
}

const EssayStructureModal: React.FC<EssayStructureModalProps> = ({ show, onClose }) => {
    return (
        <Modal show={show} onClose={onClose} maxWidth="max-w-lg">
            <h3><i className="fas fa-sitemap"></i> Dàn bài Gợi ý</h3>
            <p className="my-4 text-light-text-color">
                Đây là cấu trúc gợi ý cho một bài luận Task 2. Bạn có thể tham khảo để sắp xếp ý tưởng của mình.
            </p>
            <div style={{ 
                whiteSpace: 'pre-wrap', 
                background: 'var(--active-bg)', 
                padding: '15px', 
                borderRadius: '8px',
                fontFamily: 'monospace, monospace',
                lineHeight: '1.6',
                fontSize: '0.9rem'
            }}>
                {ESSAY_STRUCTURE_TEMPLATE}
            </div>
            <div className="modal-actions justify-center mt-6">
                <button onClick={onClose} className="btn">
                    Đã hiểu
                </button>
            </div>
        </Modal>
    );
};

export default EssayStructureModal;
