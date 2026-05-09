
import React, { useState } from 'react';
import WritingArea from './writing/WritingArea';
import ResultsDisplay from './writing/ResultsDisplay';
import PipelineProgressTracker, { PipelineStatus } from '../common/PipelineProgressTracker';
import { gradingService } from '../../services/geminiService';
import { submitResultsToSheet } from '../../services/sheetService';
import { saveResultToHistory, updateStreak, addXp } from '../../services/gamificationService';
import { questionBank } from '../../constants';
import { StudentInfo, WritingConfig, TaskInfo } from '../../types';

interface Props {
    studentInfo: StudentInfo;
    writingConfig: WritingConfig;
    taskInfo: TaskInfo;
    onStartNewEssay: () => void;
    savedSessionState: any;
    onResultsDisplayed: () => void;
}

const WritingView: React.FC<Props> = ({ studentInfo, taskInfo, writingConfig, onStartNewEssay }) => {
    const [isGrading, setIsGrading] = useState(false);
    const [pipelineStatus, setPipelineStatus] = useState<PipelineStatus>({});
    const [results, setResults] = useState<any>(null);
    const [submittedText, setSubmittedText] = useState("");
    const [duration, setDuration] = useState(0);
    const [submissionStatus, setSubmissionStatus] = useState<{ sheet: string; hin: string } | null>(null);

    const handleGrading = async (essayText: string) => {
        setIsGrading(true);
        setSubmittedText(essayText);
        const startTime = new Date().getTime();
        
        try {
            const data = await gradingService.executeGradingPipeline(
                essayText, 
                taskInfo.question,
                (step) => setPipelineStatus(prev => ({ ...prev, [step]: 'running' }))
            );
            
            const endTime = new Date().getTime();
            const sessionDuration = Math.floor((endTime - startTime) / 1000);
            setDuration(sessionDuration);

            setPipelineStatus(prev => {
                const updated = { ...prev };
                Object.keys(updated).forEach(k => updated[k] = 'complete');
                return updated;
            });

            // Calculate exact total errors strictly (Grammar + Vocab)
            const totalErrors = data.allErrors.length;
            
            saveResultToHistory(data.finalScore, data.allErrors, essayText, taskInfo.question, sessionDuration, questionBank);
            
            if (totalErrors >= 12) {
                alert(`BÀI LÀM KHÔNG ĐẠT.\nTổng số lỗi Ngữ pháp và Từ vựng của bạn là: ${totalErrors} lỗi.\nBạn phải sai DƯỚI 12 lỗi mới đủ điều kiện gửi bài. Hệ thống yêu cầu bạn làm lại từ đầu!`);
                localStorage.removeItem('hin_writing_task2_progress');
                window.location.reload();
                return; // Stop execution here, do NOT send to Google Sheets
            }

            const sheetSuccess = await submitResultsToSheet(studentInfo, taskInfo, essayText, data.finalScore, data.allErrors, sessionDuration);
            setSubmissionStatus({ sheet: sheetSuccess ? 'success' : 'error', hin: 'success' });
            setResults(data);
        } catch (error) {
            console.error(error);
            alert("Có lỗi xảy ra khi chấm bài. Hệ thống AI đang bận, vui lòng thử lại sau giây lát.");
        } finally {
            setIsGrading(false);
        }
    };

    if (results) {
        return (
            <ResultsDisplay 
                essayText={submittedText}
                partialResults={results}
                studentInfo={studentInfo}
                taskInfo={taskInfo}
                writingConfig={writingConfig}
                onStartNewEssay={onStartNewEssay}
                toneAnalysis={results.toneData}
                submissionStatus={submissionStatus}
            />
        );
    }

    return (
        <div className="writing-view-container">
            {isGrading && <PipelineProgressTracker status={pipelineStatus} />}
            <WritingArea 
                taskQuestion={taskInfo.question}
                onSubmit={handleGrading}
                studentInfo={studentInfo}
                writingConfig={writingConfig}
                taskInfo={taskInfo}
                isSubmitting={isGrading}
                startTimeRef={{ current: new Date() } as any}
                savedSessionState={null}
            />
        </div>
    );
};

export default WritingView;
