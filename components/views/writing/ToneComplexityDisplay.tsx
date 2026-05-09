import React from 'react';
import type { ToneComplexityAnalysis } from '../../../types';

interface ToneComplexityDisplayProps {
    analysis: ToneComplexityAnalysis | null;
}

const ToneComplexityDisplay: React.FC<ToneComplexityDisplayProps> = ({ analysis }) => {
    if (!analysis) {
        return (
             <div>
                <h3 className="mt-10 border-t pt-5"><i className="fas fa-chart-bar"></i> Phân tích Giọng văn & Độ phức tạp</h3>
                <div className="flex items-center gap-4 p-5 bg-active-bg rounded-lg">
                    <div className="spinner-small"></div>
                    <p>Đang thực hiện phân tích chuyên sâu...</p>
                </div>
            </div>
        );
    }
    
    const { sentenceStats, informalWords } = analysis;
    const totalSentences = sentenceStats.total || 1; // Avoid division by zero
    
    return (
        <div>
            <h3 className="mt-10 border-t pt-5"><i className="fas fa-chart-bar"></i> Phân tích Giọng văn & Độ phức tạp</h3>
            
            <h4>Độ phức tạp câu</h4>
            <div className="tone-analysis-grid">
                <div className="tone-analysis-card">
                    <div className="value">{((sentenceStats.simple / totalSentences) * 100).toFixed(0)}%</div>
                    <div className="label">Câu Đơn ({sentenceStats.simple})</div>
                </div>
                 <div className="tone-analysis-card">
                    <div className="value">{((sentenceStats.compound / totalSentences) * 100).toFixed(0)}%</div>
                    <div className="label">Câu Ghép ({sentenceStats.compound})</div>
                </div>
                 <div className="tone-analysis-card">
                    <div className="value">{((sentenceStats.complex / totalSentences) * 100).toFixed(0)}%</div>
                    <div className="label">Câu Phức ({sentenceStats.complex})</div>
                </div>
            </div>
            
            {informalWords.length > 0 && (
                <>
                    <h4 className="mt-6">Từ ngữ cần trang trọng hơn</h4>
                     <table className="improvement-table informal-words-table">
                        <thead>
                            <tr>
                                <th>Từ không trang trọng</th>
                                <th>Gợi ý thay thế</th>
                                <th>Ngữ cảnh</th>
                            </tr>
                        </thead>
                        <tbody>
                            {informalWords.map((item, index) => (
                                <tr key={index}>
                                    <td className="original-snippet">{item.word}</td>
                                    <td className="improved-version">{item.suggestion}</td>
                                    <td className="explanation">{item.context}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </>
            )}
        </div>
    );
};

export default ToneComplexityDisplay;
