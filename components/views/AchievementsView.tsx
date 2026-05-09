import React, { useState, useEffect } from 'react';
import { achievements } from '../../constants';
import ActivityContainer from '../common/ActivityContainer';

const AchievementsView: React.FC = () => {
    const [unlockedAchievements, setUnlockedAchievements] = useState<Record<string, boolean>>({});

    useEffect(() => {
        const data = JSON.parse(localStorage.getItem('achievementsData') || '{}');
        setUnlockedAchievements(data);
    }, []);

    return (
        <ActivityContainer title="Thành tích của bạn" description="Mở khóa các huy hiệu khi đạt được những cột mốc quan trọng!">
            <div className="achievement-grid">
                {Object.entries(achievements).map(([key, achievement]) => {
                    const isUnlocked = unlockedAchievements[key];
                    return (
                        <div 
                            key={key} 
                            className={`achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`}
                        >
                            <i className={`fas ${achievement.icon}`}></i>
                            <h4>{achievement.name}</h4>
                            <p>{achievement.description}</p>
                        </div>
                    );
                })}
            </div>
        </ActivityContainer>
    );
};

export default AchievementsView;