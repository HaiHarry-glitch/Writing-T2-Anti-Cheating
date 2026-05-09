import React, { useMemo } from 'react';
import type { ErrorAnalysisItem } from '../../../types';

interface ErrorHeatmapDisplayProps {
    essayText: string;
    errors: ErrorAnalysisItem[];
}

const ErrorHeatmapDisplay: React.FC<ErrorHeatmapDisplayProps> = ({ essayText, errors }) => {
    
    const paragraphsWithErrors = useMemo(() => {
        const paragraphs = essayText.split(/\n+/).filter(p => p.trim() !== '');
        return paragraphs.map(p => {
            const errorCount = errors.filter(e => p.includes(e.incorrect_phrase)).length;
            let errorLevel = 0;
            if (errorCount > 0 && errorCount <= 1) errorLevel = 1;
            else if (errorCount === 2) errorLevel = 2;
            else if (errorCount === 3) errorLevel = 3;
            else if (errorCount === 4) errorLevel = 4;
            else if (errorCount >= 5) errorLevel = 5;

            return { text: p, errorCount, errorLevel };
        });
    }, [essayText, errors]);

    if (errors.length === 0) return null;

    return (
        <div>
            <h3 className="mt-10 border-t pt-5"><i className="fas fa-fire"></i> Bản đồ Nhiệt Lỗi sai</h3>
            <p className="mb-4 text-light-text-color">Các đoạn văn được tô màu dựa trên mật độ lỗi. Màu càng đậm, càng có nhiều lỗi cần chú ý.</p>
            <div className="p-4 border border-border-color rounded-lg space-y-4">
                {paragraphsWithErrors.map((p, index) => (
                    <p 
                        key={index} 
                        className="heatmap-paragraph"
                        data-errors={p.errorLevel}
                    >
                        {p.text}
                    </p>
                ))}
            </div>
        </div>
    );
};

export default ErrorHeatmapDisplay;
