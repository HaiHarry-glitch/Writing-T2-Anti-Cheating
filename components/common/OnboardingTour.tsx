import React, { useState, useEffect, useMemo } from 'react';
import ReactDOM from 'react-dom';

interface TourStep {
    selector: string;
    title: string;
    content: string;
    position: 'top' | 'bottom' | 'left' | 'right';
}

const tourSteps: TourStep[] = [
    {
        selector: '[data-tour-id="step-1"]',
        title: "Bước 1: Thông tin của bạn",
        content: "Hãy nhập Họ và Tên cùng với Lớp của bạn ở đây nhé.",
        position: 'right',
    },
    {
        selector: '[data-tour-id="step-2"]',
        title: "Bước 2: Chọn Đề bài",
        content: "Bạn có thể chọn một chủ đề, lấy đề ngẫu nhiên, hoặc tự dán đề bài của mình vào ô bên dưới.",
        position: 'right',
    },
    {
        selector: '[data-tour-id="step-4"]',
        title: "Bước 3: Bắt đầu!",
        content: "Khi đã sẵn sàng, hãy bấm vào đây để bắt đầu làm bài.",
        position: 'top',
    }
];

interface OnboardingTourProps {
    isActive: boolean;
    onClose: () => void;
}

const OnboardingTour: React.FC<OnboardingTourProps> = ({ isActive, onClose }) => {
    const [stepIndex, setStepIndex] = useState(0);
    const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

    const currentStep = useMemo(() => tourSteps[stepIndex], [stepIndex]);

    useEffect(() => {
        if (isActive && currentStep) {
            const targetElement = document.querySelector(currentStep.selector);
            if (targetElement) {
                const rect = targetElement.getBoundingClientRect();
                setTargetRect(rect);
                targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                // If element not found, skip to next or close
                handleNext();
            }
        }
    }, [isActive, currentStep]);

    const handleNext = () => {
        if (stepIndex < tourSteps.length - 1) {
            setStepIndex(stepIndex + 1);
        } else {
            onClose();
        }
    };
    
    const handlePrev = () => {
        if(stepIndex > 0) {
            setStepIndex(stepIndex - 1);
        }
    }

    if (!isActive || !targetRect) return null;

    const tooltipStyle: React.CSSProperties = {
        top: targetRect.bottom + 15,
        left: targetRect.left,
    };

    if (currentStep.position === 'top') {
        tooltipStyle.top = targetRect.top - 15;
        tooltipStyle.transform = 'translateY(-100%)';
    } else if (currentStep.position === 'left') {
        tooltipStyle.left = targetRect.left - 15;
        tooltipStyle.top = targetRect.top;
        tooltipStyle.transform = 'translateX(-100%)';
    } else if (currentStep.position === 'right') {
        tooltipStyle.left = targetRect.right + 15;
        tooltipStyle.top = targetRect.top;
    }


    const portalElement = document.body;
    return ReactDOM.createPortal(
        <div className="onboarding-overlay">
            <div 
                className="onboarding-highlight"
                style={{
                    width: targetRect.width + 10,
                    height: targetRect.height + 10,
                    top: targetRect.top - 5,
                    left: targetRect.left - 5,
                }}
            />
            <div className="onboarding-tooltip" style={tooltipStyle}>
                <h4>{currentStep.title}</h4>
                <p>{currentStep.content}</p>
                <div className="onboarding-tooltip-nav">
                    <div className="onboarding-dots">
                        {tourSteps.map((_, index) => (
                            <span key={index} className={index === stepIndex ? 'active' : ''}></span>
                        ))}
                    </div>
                    <div>
                        {stepIndex > 0 && <button className="btn-secondary" onClick={handlePrev}>Trước</button>}
                        <button className="btn" onClick={handleNext}>
                            {stepIndex === tourSteps.length - 1 ? 'Hoàn thành' : 'Tiếp'}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        portalElement
    );
};

export default OnboardingTour;