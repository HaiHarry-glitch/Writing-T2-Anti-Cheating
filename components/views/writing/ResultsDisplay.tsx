
import React, { useEffect, useRef, useState } from 'react';
import type { IeltsResult, ErrorAnalysisItem, ImprovementSuggestion, StudentInfo, TaskInfo, WritingConfig, ToneComplexityAnalysis, ParagraphFeedback } from '../../../types';
import InteractiveFeedback from './InteractiveFeedback';
import Chart from 'chart.js/auto';
import ModelEssayModal from '../../modals/ModelEssayModal';
import DeconstructionModal from '../../modals/DeconstructionModal';
import ToneComplexityDisplay from './ToneComplexityDisplay';
import { generateAudioFeedback } from '../../../services/geminiService';

interface ResultsDisplayProps {
    essayText: string;
    partialResults: any;
    studentInfo: StudentInfo;
    taskInfo: TaskInfo;
    writingConfig: WritingConfig;
    onStartNewEssay: () => void;
    toneAnalysis: ToneComplexityAnalysis | null;
    submissionStatus: { sheet: string; hin: string } | null;
}

const ParagraphFeedbackCard: React.FC<{ feedback: ParagraphFeedback }> = ({ feedback }) => {
    const [audioUrl, setAudioUrl] = useState<string | null>(feedback.audioUrl || null);
    const [isLoadingAudio, setIsLoadingAudio] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handlePlayAudio = async () => {
        if (audioUrl) {
            const audio = new Audio(audioUrl);
            audio.play();
            return;
        }

        setIsLoadingAudio(true);
        setError(null);
        try {
            const url = await generateAudioFeedback(feedback.feedback);
            setAudioUrl(url);
            const audio = new Audio(url);
            audio.play();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoadingAudio(false);
        }
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-4">
            <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold text-hin-blue text-lg">{feedback.paragraphType}</h4>
                <button 
                    onClick={handlePlayAudio} 
                    disabled={isLoadingAudio}
                    className="flex items-center gap-2 px-3 py-1.5 bg-hin-gold-dark text-white rounded hover:bg-hin-gold transition-colors disabled:opacity-50"
                >
                    {isLoadingAudio ? (
                        <i className="fas fa-spinner fa-spin"></i>
                    ) : (
                        <i className="fas fa-volume-up"></i>
                    )}
                    <span className="text-sm font-medium">Nghe nhận xét</span>
                </button>
            </div>
            <p className="text-gray-700 whitespace-pre-wrap">{feedback.feedback}</p>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>
    );
};

const CriteriaCard: React.FC<{ title: string; band?: number; feedback?: string; strengths?: string[]; weaknesses?: string[] }> = 
({ title, band, feedback, strengths, weaknesses }) => (
    <div className="criteria-card">
        <div className="criteria-card-header">
            <h4>{title}</h4>
            {band !== undefined ? <span className="band-score">{band.toFixed(0)}</span> : <div className="spinner-small"></div>}
        </div>
        <div className="feedback-section">
            {feedback && <p className="mb-4">{feedback}</p>}
            {strengths && strengths.length > 0 && (
                <div className="mb-3">
                    <h5 className="text-success-color flex items-center gap-2 font-bold">
                        <i className="fas fa-check-circle"></i> Điểm mạnh
                    </h5>
                    <ul className="strengths pl-5">
                        {strengths.map((s, i) => <li key={i} className="text-sm">{s}</li>)}
                    </ul>
                </div>
            )}
            {weaknesses && weaknesses.length > 0 && (
                <div>
                    <h5 className="text-danger-color flex items-center gap-2 font-bold">
                        <i className="fas fa-exclamation-circle"></i> Cần cải thiện
                    </h5>
                    <ul className="weaknesses pl-5">
                        {weaknesses.map((w, i) => <li key={i} className="text-sm">{w}</li>)}
                    </ul>
                </div>
            )}
        </div>
    </div>
);

const ImprovementTable: React.FC<{ suggestions?: ImprovementSuggestion[], onDeconstruct: (sentence: string) => void }> = ({ suggestions, onDeconstruct }) => {
    if (!suggestions || suggestions.length === 0) return <p className="p-4 bg-gray-50 rounded italic">Đang phân tích gợi ý cải thiện...</p>;
    
    return (
        <div className="overflow-x-auto">
            <table className="improvement-table">
                <thead>
                    <tr>
                        <th>Bản gốc</th>
                        <th>Bản cải tiến (Band 8.0+)</th>
                        <th>Giải thích</th>
                    </tr>
                </thead>
                <tbody>
                    {suggestions.map((item, i) => (
                        <tr key={i}>
                            <td className="original-snippet">{item.original_snippet}</td>
                            <td className="improved-version" onClick={() => onDeconstruct(item.improved_version)} title="Bấm để xem giải phẫu câu">
                                {item.improved_version}
                            </td>
                            <td className="explanation">{item.explanation_vi}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ essayText, partialResults, studentInfo, taskInfo, writingConfig, onStartNewEssay, toneAnalysis, submissionStatus }) => {
    const chartRef = useRef<HTMLCanvasElement | null>(null);
    const chartInstanceRef = useRef<Chart | null>(null);
    const [isModelEssayModalOpen, setIsModelEssayModalOpen] = useState(false);
    const [isDeconstructionModalOpen, setIsDeconstructionModalOpen] = useState(false);
    const [sentenceToDeconstruct, setSentenceToDeconstruct] = useState('');
    
    const [isSubmittingSheet, setIsSubmittingSheet] = useState(false);
    const [sheetSubmitStatus, setSheetSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

    const { grammar1, vocab, finalScore, suggestions, sessionDuration } = partialResults;

    const allErrors = [
        ...(grammar1?.errorAnalysis || []),
        ...(vocab?.lexicalAnalysis || [])
    ];
    
    const totalErrorsCount = allErrors.length;
    const canSubmitToSheet = totalErrorsCount < 12;

    const handleSendToAppScript = async () => {
        setIsSubmittingSheet(true);
        setSheetSubmitStatus('idle');
        
        // Dynamically import submitResultsToSheet to avoid circular dependency issues at top level
        const { submitResultsToSheet } = await import('../../../services/sheetService');
        
        const success = await submitResultsToSheet(
            studentInfo,
            taskInfo,
            essayText,
            finalScore,
            allErrors,
            sessionDuration || 0
        );
        setIsSubmittingSheet(false);
        setSheetSubmitStatus(success ? 'success' : 'error');
    };

    useEffect(() => {
        if (chartRef.current && finalScore && finalScore.scores) {
            if (chartInstanceRef.current) chartInstanceRef.current.destroy();
            const ctx = chartRef.current.getContext('2d');
            if (ctx) {
                chartInstanceRef.current = new Chart(ctx, {
                    type: 'radar',
                    data: {
                        labels: ['TR', 'CC', 'LR', 'GRA'],
                        datasets: [{
                            label: 'Band Score',
                            data: [
                                finalScore.scores.taskResponse?.band || 0,
                                finalScore.scores.coherenceAndCohesion?.band || 0,
                                finalScore.scores.lexicalResource?.band || 0,
                                finalScore.scores.grammaticalRangeAndAccuracy?.band || 0
                            ],
                            backgroundColor: 'rgba(10, 36, 99, 0.2)',
                            borderColor: 'rgba(10, 36, 99, 1)',
                            pointBackgroundColor: 'rgba(253, 184, 19, 1)',
                        }]
                    },
                    options: { 
                        maintainAspectRatio: false, 
                        scales: { r: { suggestedMin: 0, suggestedMax: 9, ticks: { stepSize: 1 } } },
                        plugins: { legend: { display: false } }
                    }
                });
            }
        }
    }, [finalScore]);

    return (
        <div id="results-display" className="activity-container">
            <div className="flex justify-between items-center mb-8 border-b pb-4">
                <h2 className="text-2xl font-bold text-hin-blue">Kết quả phân tích</h2>
                <div className="flex gap-2 items-center">
                    {canSubmitToSheet ? (
                        <div className="flex items-center gap-2">
                             <span className="text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded"><i className="fas fa-check"></i> Đủ điều kiện ({totalErrorsCount} lỗi)</span>
                             <button onClick={handleSendToAppScript} disabled={isSubmittingSheet || sheetSubmitStatus === 'success'} className="btn text-sm" style={{backgroundColor: sheetSubmitStatus === 'success' ? '#28a745' : 'var(--hin-blue)'}}>
                                {sheetSubmitStatus === 'success' ? <><i className="fas fa-check mr-2"></i>Đã Nộp</> : isSubmittingSheet ? "Đang gửi..." : <><i className="fas fa-paper-plane mr-2"></i>Nộp bài (AppScript)</>}
                             </button>
                        </div>
                    ) : (
                        <span className="text-xs text-red-600 font-bold bg-red-50 px-2 py-1 rounded mx-2"><i className="fas fa-exclamation-circle"></i> Quá số lỗi cho phép ({totalErrorsCount}/11 lỗi). Hãy sửa và chấm lại.</span>
                    )}

                    <button onClick={() => setIsModelEssayModalOpen(true)} className="btn btn-secondary text-sm">
                        <i className="fas fa-graduation-cap mr-2"></i>Bài mẫu
                    </button>
                    <button onClick={onStartNewEssay} className="btn text-sm" style={{backgroundColor: 'var(--success-color)'}}>
                        <i className="fas fa-redo mr-2"></i>Làm đề khác
                    </button>
                </div>
            </div>

            <ModelEssayModal show={isModelEssayModalOpen} onClose={() => setIsModelEssayModalOpen(false)} question={taskInfo.question} studentInfo={studentInfo} />
            <DeconstructionModal show={isDeconstructionModalOpen} onClose={() => setIsDeconstructionModalOpen(false)} sentence={sentenceToDeconstruct} studentInfo={studentInfo} />

            <div className="results-summary mb-10">
                <div className="overall-score-container">
                    <h3>Overall Band Score</h3>
                    <div className="overall-score-circle">
                        {finalScore ? <>
                            <span>{(finalScore.overallBand || 0).toFixed(1)}</span>
                            <span className="text-xs uppercase tracking-widest font-bold">Writing Task 2</span>
                        </> : <div className="spinner"></div>}
                    </div>
                    <p className="mt-4 text-sm italic text-gray-500">*Điểm Overall được làm tròn xuống mức 0.5 gần nhất.</p>
                </div>
                <div className="score-chart-container">
                    <canvas ref={chartRef}></canvas>
                </div>
            </div>

            <div className="criteria-feedback-grid mb-10">
                <CriteriaCard title="Task Response" {...(finalScore?.scores?.taskResponse)} />
                <CriteriaCard title="Coherence & Cohesion" {...(finalScore?.scores?.coherenceAndCohesion)} />
                <CriteriaCard title="Lexical Resource" {...(finalScore?.scores?.lexicalResource)} />
                <CriteriaCard title="Grammar Range & Accuracy" {...(finalScore?.scores?.grammaticalRangeAndAccuracy)} />
            </div>

            {finalScore?.paragraphFeedback && finalScore.paragraphFeedback.length > 0 && (
                <div className="mt-10 border-t pt-8">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <i className="fas fa-align-left text-hin-blue"></i> Nhận xét cấu trúc từng đoạn
                    </h3>
                    <div className="flex flex-col gap-4">
                        {finalScore.paragraphFeedback.map((feedback: ParagraphFeedback, index: number) => (
                            <ParagraphFeedbackCard key={index} feedback={feedback} />
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-10 border-t pt-8">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <i className="fas fa-pen-nib text-hin-blue"></i> Phân tích bài viết & Sửa lỗi
                </h3>
                <div className="feedback-legend mb-4">
                    <span className="legend-item"><span className="highlight-box grammar"></span> Ngữ pháp</span>
                    <span className="legend-item"><span className="highlight-box vocab"></span> Từ vựng</span>
                    <span className="legend-item"><span className="highlight-box other"></span> Chính tả/Khác</span>
                </div>
                <InteractiveFeedback 
                    essayText={essayText} 
                    errors={allErrors} 
                    paragraphFeedback={finalScore?.paragraphFeedback}
                />
            </div>
            
            <ToneComplexityDisplay analysis={toneAnalysis} />

            <div className="mt-10 border-t pt-8">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <i className="fas fa-rocket text-hin-gold-dark"></i> Gợi ý nâng cấp (Target +1.0 Band)
                </h3>
                <p className="text-sm text-gray-600 mb-4 italic">Bấm vào câu cải tiến để xem phân tích cấu trúc ngữ pháp chi tiết.</p>
                <ImprovementTable 
                    suggestions={suggestions?.suggestions} 
                    onDeconstruct={(s) => {setSentenceToDeconstruct(s); setIsDeconstructionModalOpen(true);}} 
                />
            </div>
        </div>
    );
};

export default React.memo(ResultsDisplay);
