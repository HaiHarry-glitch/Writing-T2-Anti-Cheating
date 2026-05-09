import React from 'react';
import { View } from '../types';

interface SidebarProps {
    activeView: View;
    setActiveView: (view: View) => void;
}

interface MenuItemProps {
    label: string;
    icon: string;
    target: View;
    activeView: View;
    onClick: (target: View) => void;
}

const MenuItem: React.FC<MenuItemProps> = ({ label, icon, target, activeView, onClick }) => {
    const isActive = activeView === target;
    return (
        <li>
            <a
                href="#"
                onClick={(e) => {
                    e.preventDefault();
                    onClick(target);
                }}
                className={`menu-item ${isActive ? 'active' : ''}`}
            >
                <i className={icon}></i>
                <span>{label}</span>
            </a>
        </li>
    );
};

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
    
    return (
        <aside className="sidebar-menu hidden lg:block">
            <h3>Bài luyện tập</h3>
            <ul>
                <MenuItem label="Writing Task 2" icon="fas fa-pen-alt" target={View.Writing} activeView={activeView} onClick={setActiveView} />
                <MenuItem label="Lịch sử làm bài" icon="fas fa-history" target={View.History} activeView={activeView} onClick={setActiveView} />
            </ul>
        </aside>
    );
};

export default Sidebar;