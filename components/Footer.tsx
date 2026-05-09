import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="main-footer">
            <div className="footer-container">
                <div className="footer-info">
                    <h3>Harry IELTS Navigator</h3>
                    <p>✨ Người kể chuyện IELTS.</p>
                    <p>🧭 Cùng Harry vẽ bản đồ chinh phục band điểm mục tiêu!</p>
                    <p>▶️ Tất cả bí kíp mình chia sẻ miễn phí trên 
                        <a href="https://www.youtube.com/@HarryIeltsNavigator2606" target="_blank" rel="noopener noreferrer">YouTube</a>.
                    </p>
                </div>
                <div className="footer-social">
                    <h4>Kết nối với Harry</h4>
                    <ul>
                        <li><a href="https://www.youtube.com/@HarryIeltsNavigator2606" target="_blank" rel="noopener noreferrer" title="YouTube"><i className="fab fa-youtube"></i></a></li>
                        <li><a href="https://www.facebook.com/harry.workk/" target="_blank" rel="noopener noreferrer" title="Facebook"><i className="fab fa-facebook-f"></i></a></li>
                        <li><a href="https://www.instagram.com/harryiah42/" target="_blank" rel="noopener noreferrer" title="Instagram"><i className="fab fa-instagram"></i></a></li>
                    </ul>
                    <div className="footer-contact">
                        <p><i className="fas fa-phone-alt"></i> Zalo/Hotline: 0387749191</p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;