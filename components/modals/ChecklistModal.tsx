import React, { useMemo } from 'react';
import Modal from '../common/Modal';
import { DETAILED_CHECKLIST_DATA } from '../../constants';

interface ChecklistModalProps {
    show: boolean;
    onClose: () => void;
    checkedItems: Record<string, boolean>;
    onToggleItem: (id: string) => void;
    onReset: () => void;
}

const ChecklistModal: React.FC<ChecklistModalProps> = ({ show, onClose, checkedItems, onToggleItem, onReset }) => {
    
    const { totalItems, checkedCount } = useMemo(() => {
        const allItems = DETAILED_CHECKLIST_DATA.flatMap(category => category.items);
        const total = allItems.length;
        const checked = allItems.filter(item => checkedItems[item.id]).length;
        return { totalItems: total, checkedCount: checked };
    }, [checkedItems]);

    const progressPercentage = totalItems > 0 ? (checkedCount / totalItems) * 100 : 0;

    return (
        <Modal show={show} onClose={onClose} maxWidth="max-w-2xl">
            <div id="checklist-container">
                <div className="checklist-header">
                    <h3><i className="fas fa-clipboard-check"></i> Checklist Rà Soát Chi Tiết</h3>
                    <p>Tự kiểm tra bài viết của bạn trước khi nộp để đạt kết quả tốt nhất!</p>
                </div>

                <div className="checklist-progress-container">
                    <div className="checklist-progress-bar">
                        <div 
                            className="checklist-progress-fill" 
                            style={{ width: `${progressPercentage}%` }}
                        ></div>
                    </div>
                    <span>Đã hoàn thành: {checkedCount} / {totalItems}</span>
                </div>

                {DETAILED_CHECKLIST_DATA.map(category => (
                    <div className="checklist-category" key={category.category}>
                        <h4><i className={category.icon}></i> {category.category}</h4>
                        {category.items.map(item => (
                            <div className={`interactive-checklist-item ${checkedItems[item.id] ? 'checked' : ''}`} key={item.id}>
                                <input 
                                    type="checkbox" 
                                    id={`checklist-item-${item.id}`} 
                                    checked={!!checkedItems[item.id]}
                                    onChange={() => onToggleItem(item.id)}
                                />
                                <label htmlFor={`checklist-item-${item.id}`}>
                                    {item.text}
                                </label>
                            </div>
                        ))}
                    </div>
                ))}

            </div>
            <div className="modal-actions">
                <button className="btn btn-secondary" onClick={onReset} style={{marginRight: 'auto'}}>Làm mới</button>
                <button className="btn" onClick={onClose}>Đóng</button>
            </div>
        </Modal>
    );
};

export default ChecklistModal;