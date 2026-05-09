
import React from 'react';

// Updated: These define the visual steps the user will see for the 3-round pipeline.
export const PIPELINE_STEPS = [
    { key: 'grammar_vocab', label: 'Phân tích Ngữ pháp & Từ vựng' },
    { key: 'tacc_tone', label: 'Phân tích TA, CC, Giọng văn & Độ phức tạp' },
    { key: 'scoring_suggestions', label: 'Tổng hợp điểm số & Gợi ý nâng cấp' },
];

export type PipelineStepStatus = 'pending' | 'running' | 'complete' | 'error';
export type PipelineStatus = Record<string, PipelineStepStatus>;

interface PipelineProgressTrackerProps {
    status: PipelineStatus;
}

const PipelineProgressTracker: React.FC<PipelineProgressTrackerProps> = ({ status }) => {
    const getStatusIcon = (stepStatus: PipelineStepStatus) => {
        switch (stepStatus) {
            case 'running':
                return <div className="spinner-small"></div>;
            case 'complete':
                return <i className="fas fa-check-circle" style={{ color: 'var(--success-color)' }}></i>;
            case 'error':
                return <i className="fas fa-times-circle" style={{ color: 'var(--danger-color)' }}></i>;
            case 'pending':
            default:
                return <i className="far fa-circle" style={{ color: 'var(--light-text-color)' }}></i>;
        }
    };

    return (
        <div className="pipeline-progress-tracker">
            <div className="pipeline-header">
                <div className="spinner-small"></div>
                <h4>Đang chấm điểm...</h4>
            </div>
            <p>Hệ thống AI đang phân tích bài viết của bạn. Quá trình này có thể mất khoảng 1-2 phút.</p>
            <ul>
                {PIPELINE_STEPS.map(step => (
                    <li key={step.key} className={`pipeline-step ${status[step.key] || 'pending'}`}>
                        {getStatusIcon(status[step.key] || 'pending')}
                        <span>{step.label}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default PipelineProgressTracker;
