import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';

interface ApiKeyModalProps {
    onClose: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onClose }) => {
    const [apiKey, setApiKey] = useState('');
    const [activeTheme, setActiveTheme] = useState('light');

    useEffect(() => {
        const storedKey = localStorage.getItem('customApiKey');
        if (storedKey) {
            setApiKey(storedKey);
        }
        const storedTheme = localStorage.getItem('hin-theme') || 'light';
        setActiveTheme(storedTheme);
    }, []);

    const handleSave = () => {
        if (apiKey) {
            localStorage.setItem('customApiKey', apiKey);
            alert('API Key đã được lưu thành công!');
        } else {
            localStorage.removeItem('customApiKey');
            alert('API Key đã được xóa.');
        }
        // Dispatch a storage event to notify the header to update the icon status
        window.dispatchEvent(new Event('storage'));
        onClose();
    };

    const handleRemove = () => {
        localStorage.removeItem('customApiKey');
        setApiKey('');
        alert('API Key đã được xóa.');
        window.dispatchEvent(new Event('storage'));
        onClose();
    };
    
    const handleThemeChange = (theme: string) => {
        setActiveTheme(theme);
        localStorage.setItem('hin-theme', theme);
        document.body.className = `theme-${theme}`;
    }

    return (
        <Modal show={true} onClose={onClose} maxWidth="max-w-lg">
            <div style={{textAlign: 'center'}}>
                <h3 style={{fontFamily: 'var(--font-heading)', color: 'var(--hin-blue)', fontSize: '1.5rem'}}>
                    🚀 Cài đặt & Tùy chỉnh
                </h3>
            </div>
            
            <div className="setting-section">
                <h4>Giao diện</h4>
                <div className="theme-selector">
                    <button className={activeTheme === 'light' ? 'active' : ''} onClick={() => handleThemeChange('light')}><i className="fas fa-sun"></i> Sáng</button>
                    <button className={activeTheme === 'dark' ? 'active' : ''} onClick={() => handleThemeChange('dark')}><i className="fas fa-moon"></i> Tối</button>
                    <button className={activeTheme === 'focus' ? 'active' : ''} onClick={() => handleThemeChange('focus')}><i className="fas fa-eye"></i> Tập trung</button>
                </div>
            </div>

            <div className="setting-section">
                 <h4>Kích hoạt Làn Ưu Tiên (VIP)</h4>
                <p>Sử dụng API Key cá nhân của bạn để mở khóa những quyền lợi tốt nhất!</p>
                <ul style={{listStyle: 'none', padding: 0, margin: '15px 0', fontSize: '0.9rem'}}>
                    <li style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px'}}><i className="fas fa-stopwatch" style={{color: 'var(--success-color)'}}></i><span><strong>Chấm bài siêu tốc</strong></span></li>
                    <li style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px'}}><i className="fas fa-medal" style={{color: 'var(--hin-gold-dark)'}}></i><span><strong>Luôn được ưu tiên</strong></span></li>
                    <li style={{display: 'flex', alignItems: 'center', gap: '10px'}}><i className="fas fa-brain" style={{color: 'var(--hin-blue)'}}></i><span><strong>Model AI tối ưu</strong></span></li>
                </ul>
                <label htmlFor="custom-api-key" style={{fontWeight: 'bold'}}>Google AI Studio API Key:</label>
                <input 
                    type="password" 
                    id="custom-api-key" 
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="blank-input"
                    style={{width: '100%', marginTop: '5px', fontSize: '1.1rem'}}
                    placeholder="Dán API Key của bạn vào đây"
                />
                <p style={{fontSize: '0.9rem', color: 'var(--light-text-color)', marginTop: '10px'}}>
                    <i className="fas fa-info-circle"></i> Key được lưu an toàn trên trình duyệt của bạn. 
                    <a href="https://www.youtube.com/watch?v=JZCjL3hrvcY" target="_blank" rel="noopener noreferrer">Xem hướng dẫn lấy key tại đây</a>.
                </p>
                <div className="modal-actions" style={{marginTop: '10px'}}>
                    <button className="btn" onClick={handleRemove} style={{backgroundColor: 'var(--danger-color)', marginRight: 'auto'}}>Xóa Key</button>
                    <button className="btn" onClick={handleSave}>Lưu Key</button>
                </div>
            </div>
            
            <div className="modal-actions" style={{justifyContent: 'center'}}>
                 <button className="btn" onClick={onClose} style={{backgroundColor: 'var(--light-text-color)'}}>Đóng</button>
            </div>
        </Modal>
    );
};

export default ApiKeyModal;