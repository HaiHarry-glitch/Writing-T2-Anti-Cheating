import React from 'react';

interface ActivityContainerProps {
    title: string;
    description: string;
    children: React.ReactNode;
}

const ActivityContainer: React.FC<ActivityContainerProps> = ({ title, description, children }) => {
    return (
        <div className="activity-container">
            <div className="activity-header">
                <h2>{title}</h2>
                <p>{description}</p>
            </div>
            {children}
        </div>
    );
};

export default ActivityContainer;