import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { verifyApiKey } from '../../services/geminiService';

interface ApiKeyModalProps {
    onClose: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onClose }) => {
    const [apiKey, setApiKey] = useState('');
    const [activeTheme, setActiveTheme] = useState('light');
    const [isChecking, setIsChecking] = useState(false);

    useEffect(() => {
        const storedKey = localStorage.getItem('customApiKey');
        if (storedKey) {
            setApiKey(storedKey);
        }
        const storedTheme = localStorage.getItem('hin-theme') || 'light';
        setActiveTheme(storedTheme);
    }, []);

    const handleSave = async () => {
        if (!apiKey) {
            localStorage.removeItem('customApiKey');
            alert('API Key đã được xóa.');
            window.dispatchEvent(new Event('storage'));
            onClose();
            return;
        }

        if (apiKey === '24') {
            localStorage.setItem('customApiKey', '24');
            alert('Đã áp dụng mã đặc biệt 24. Lưu ý: Lần chấm này có thể bị chậm do có thao tác này có rất nhiều người sử dụng dùng!');
            window.dispatchEvent(new Event('storage'));
            onClose();
            return;
        }

        setIsChecking(true);
        try {
            const isValid = await verifyApiKey(apiKey);
            if (isValid) {
                localStorage.setItem('customApiKey', apiKey);
                alert('API Key hợp lệ và đã được lưu thành công!');
                window.dispatchEvent(new Event('storage'));
                onClose();
            } else {
                alert('API Key không hợp lệ. Vui lòng kiểm tra lại!');
            }
        } catch (err: any) {
             alert('Lỗi kiểm tra API Key: ' + err.message);
        } finally {
            setIsChecking(false);
        }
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
                <p>Hệ thống hiện tại đang tự động gọi các Models: <strong>gemini-3-flash-preview, gemini-2.5-flash, gemini-2.5-flash-preview, gemini-2.5-flash-lite</strong> và tự động xoay vòng <strong>7 API Keys</strong>. Tuy nhiên, nếu bị quá tải, bạn có thể tự nhập Key cá nhân để mở khóa quyền lợi tốt nhất!</p>
                <ul style={{listStyle: 'none', padding: 0, margin: '15px 0', fontSize: '0.9rem'}}>
                    <li style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px'}}><i className="fas fa-stopwatch" style={{color: 'var(--success-color)'}}></i><span><strong>Chấm bài siêu tốc</strong></span></li>
                    <li style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px'}}><i className="fas fa-medal" style={{color: 'var(--hin-gold-dark)'}}></i><span><strong>Luôn được ưu tiên</strong></span></li>
                    <li style={{display: 'flex', alignItems: 'center', gap: '10px'}}><i className="fas fa-brain" style={{color: 'var(--hin-blue)'}}></i><span><strong>Model AI tối ưu</strong></span></li>
                </ul>
                <p style={{fontSize: '0.95rem', marginBottom: '10px', color: 'var(--primary-color)', fontWeight: 'bold'}}>
                    <i className="fas fa-key"></i> Bạn chưa có Key? Hãy nhập mã <span>24</span> vào ô trống (lưu ý: mã này dùng chung nên có thể bị chậm).
                </p>
                <label htmlFor="custom-api-key" style={{fontWeight: 'bold'}}>Google AI Studio API Key hoặc Mã:</label>
                <input 
                    type="password" 
                    id="custom-api-key" 
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="blank-input"
                    style={{width: '100%', marginTop: '5px', fontSize: '1.1rem'}}
                    placeholder="Dán API Key hoặc mã đặc biệt vào đây"
                />
                <p style={{fontSize: '0.9rem', color: 'var(--light-text-color)', marginTop: '10px'}}>
                    <i className="fas fa-info-circle"></i> Key được lưu an toàn trên trình duyệt của bạn. 
                    <a href="https://www.youtube.com/watch?v=JZCjL3hrvcY" target="_blank" rel="noopener noreferrer">Xem hướng dẫn lấy key tại đây</a>.
                </p>
                <div className="modal-actions" style={{marginTop: '10px'}}>
                    <button className="btn" onClick={handleRemove} style={{backgroundColor: 'var(--danger-color)', marginRight: 'auto'}} disabled={isChecking}>Xóa Key</button>
                    <button className="btn" onClick={handleSave} disabled={isChecking}>
                        {isChecking ? <><i className="fas fa-spinner fa-spin"></i> Đang Check...</> : "Lưu Key"}
                    </button>
                </div>
            </div>
            
            <div className="modal-actions" style={{justifyContent: 'center'}}>
                 <button className="btn" onClick={onClose} style={{backgroundColor: 'var(--light-text-color)'}}>Đóng</button>
            </div>
        </Modal>
    );
};

export default ApiKeyModal;