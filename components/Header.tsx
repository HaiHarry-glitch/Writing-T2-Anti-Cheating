import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="main-header">
            <div className="logo">HIN<span>.</span></div>
            <div className="page-title hidden md:block">Harry IELTS Navigator | Writing Practice</div>
            <div className="header-actions">
            </div>
        </header>
    );
};

export default Header;