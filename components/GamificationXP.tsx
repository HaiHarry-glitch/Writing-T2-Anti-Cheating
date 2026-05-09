import React, { useState, useEffect } from 'react';

const GamificationXP: React.FC = () => {
    const [xpInfo, setXpInfo] = useState('Cấp 1 (0 / 500 XP)');
    const [xpPercentage, setXpPercentage] = useState(0);

    useEffect(() => {
        const updateUI = () => {
            const data = JSON.parse(localStorage.getItem('gamificationData') || '{"xp":0,"level":1}');
            const getXpForNextLevel = (level: number) => 500 + (level - 1) * 250;
            
            const xpForNext = getXpForNextLevel(data.level);
            const xpForCurrentLevel = data.level > 1 ? getXpForNextLevel(data.level - 1) : 0;
            const currentLevelProgress = data.xp - xpForCurrentLevel;
            const requiredForThisLevel = xpForNext - xpForCurrentLevel;

            setXpInfo(`Cấp ${data.level} (${currentLevelProgress} / ${requiredForThisLevel} XP)`);
            setXpPercentage(Math.min(100, (currentLevelProgress / requiredForThisLevel) * 100));
        };
        
        updateUI();
        
        // Listen for custom event when XP updates elsewhere
        window.addEventListener('gamificationUpdate', updateUI);
        return () => window.removeEventListener('gamificationUpdate', updateUI);

    }, []);

    return (
        <div className="gamification-xp-container">
            <h4>Cấp độ của bạn</h4>
            <div className="xp-bar-wrapper">
                <div 
                    id="xp-bar-fill"
                    style={{ width: `${xpPercentage}%` }}
                ></div>
            </div>
            <div id="xp-level-info">{xpInfo}</div>
        </div>
    );
};

export default GamificationXP;