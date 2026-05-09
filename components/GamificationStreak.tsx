import React, { useState, useEffect } from 'react';

const GamificationStreak: React.FC = () => {
    const [streak, setStreak] = useState(0);

    useEffect(() => {
        const updateUI = () => {
            const data = JSON.parse(localStorage.getItem('gamificationData') || '{"streak":0}');
            setStreak(data.streak || 0);
        };
        
        updateUI();
        
        window.addEventListener('gamificationUpdate', updateUI);
        return () => window.removeEventListener('gamificationUpdate', updateUI);
    }, []);


    return (
        <div id="gamification-streak" className={streak > 0 ? '' : 'hidden'}>
            🔥 <span>{streak}</span>
        </div>
    );
};

export default GamificationStreak;