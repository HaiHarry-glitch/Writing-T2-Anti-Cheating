import React from 'react';

interface LoadingStatusProps {
  active: boolean;
  step: number;
  totalSteps: number;
  message: string;
}

const LoadingStatus: React.FC<LoadingStatusProps> = ({ active, step, totalSteps, message }) => {
  if (!active) return null;

  return (
    <div className="loading-status">
      <div className="spinner-small"></div>
      <div className="loading-status-text">
        <p><strong>Step {step}/{totalSteps}</strong></p>
        <p>{message}</p>
      </div>
    </div>
  );
};

export default LoadingStatus;
