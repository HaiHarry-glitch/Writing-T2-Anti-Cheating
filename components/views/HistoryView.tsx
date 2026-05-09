import React, { useState, useEffect } from 'react';
import type { HistoryEntry, StudentInfo, WritingConfig } from '../../types';
import ActivityContainer from '../common/ActivityContainer';
import ResultsDisplay from './writing/ResultsDisplay';

interface HistoryViewProps {
    onViewDetail: (entry: HistoryEntry) => void;
    studentInfo: StudentInfo;
    onBack?: () => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ onViewDetail, studentInfo, onBack }) => {
    const [history, setHistory] = useState<HistoryEntry[]>([]);
    const [selectedEntry, setSelectedEntry] = useState<HistoryEntry | null>(null);

    useEffect(() => {
        const storedHistory = JSON.parse(localStorage.getItem('writingHistory') || '[]');
        setHistory(storedHistory.filter((e: any) => e && e.date && e.question && e.fullResult));
    }, []);

    const handleViewDetail = (entry: HistoryEntry) => {
        if (!entry.fullResult || !entry.allErrors) {
            alert('Dữ liệu của bài làm này đã cũ hoặc bị lỗi, không thể xem chi tiết.');
            return;
        }
        setSelectedEntry(entry);
        onViewDetail(entry);
    };
    
    // This component will be re-rendered by App.tsx when view changes,
    // so we only need to render the list here. The results display is handled by App.tsx.
    if (selectedEntry) {
        // This is a fallback in case the App component doesn't switch the view fast enough.
        // The main logic is in App.tsx to switch to WritingView with the history data.
        return <p>Loading detailed view...</p>;
    }


    return (
        <ActivityContainer title="Lịch sử làm bài" description="Xem lại các bài viết trước đây và kết quả chi tiết.">
            {onBack && (
                <button onClick={onBack} className="btn btn-secondary" style={{ marginBottom: '20px' }}>
                    <i className="fas fa-arrow-left mr-2"></i> Quay lại
                </button>
            )}
            {history.length === 0 ? (
                <p>Chưa có bài làm nào được lưu.</p>
            ) : (
                <div className="space-y-4">
                    {history.map((entry, index) => {
                        const durationMinutes = Math.floor(entry.duration / 60);
                        const durationSeconds = entry.duration % 60;
                        return (
                            <div key={entry.id} className="history-item">
                                <div className="history-item-header">
                                    <span>Bài làm #{history.length - index} - {new Date(entry.date).toLocaleString('vi-VN')}</span>
                                    <span style={{float: 'right', fontWeight: 'bold', color: 'var(--hin-blue)'}}>
                                       Overall: {entry.fullResult.overallBand.toFixed(1)}
                                    </span>
                                </div>
                                <p className="history-question"><strong>Đề bài:</strong> {entry.question}</p>
                                <div className="history-stats">
                                    <span><i className="fas fa-file-word"></i> {entry.wordCount} từ</span> |
                                    <span><i className="fas fa-clock"></i> {durationMinutes} phút {durationSeconds} giây</span> |
                                    <span><i className="fas fa-times-circle"></i> {entry.allErrors?.length || 0} lỗi</span>
                                </div>
                                <button onClick={() => handleViewDetail(entry)} className="view-history-detail-btn">
                                    Xem chi tiết
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </ActivityContainer>
    );
};

export default HistoryView;