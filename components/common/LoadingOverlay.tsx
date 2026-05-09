import React from 'react';

interface LoadingOverlayProps {
    text: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ text }) => {
    return (
        <div id="loading-overlay">
            <div className="spinner"></div>
            <p id="loading-text">{text}</p>
        </div>
    );
};

export default LoadingOverlay;