import React, { useState } from 'react';
import WritingArea from './writing/WritingArea';
import ResultsDisplay from './writing/ResultsDisplay';
import PipelineProgressTracker, { PipelineStatus } from '../common/PipelineProgressTracker';
import { gradingService } from '../../services/geminiService';
import { submitResultsToSheet } from '../../services/sheetService';
import { saveResultToHistory, updateStreak, addXp } from '../../services/gamificationService';
import { questionBank } from '../../constants';
import { StudentInfo, WritingConfig, TaskInfo, IeltsResult, ToneComplexityAnalysis, HinResultPayload } from '../../types';

interface Props {
    studentInfo: StudentInfo;
    writingConfig: WritingConfig;
    taskInfo: TaskInfo;
    onStartNewEssay: () => void;
    savedSessionState: any;
    onResultsDisplayed: () => void;
    onSendToOpener?: (payload: HinResultPayload) => void;
}

const WritingView: React.FC<Props> = ({ studentInfo, taskInfo, writingConfig, onStartNewEssay, onSendToOpener, savedSessionState }) => {
    const [isGrading, setIsGrading] = useState(false);
    const [pipelineStatus, setPipelineStatus] = useState<PipelineStatus>({});
    const [results, setResults] = useState<any>(null);
    const [submittedText, setSubmittedText] = useState("");
    const [duration, setDuration] = useState(0);
    const [submissionStatus, setSubmissionStatus] = useState<{ sheet: string; hin: string } | null>(null);

    const handleGrading = async (essayText: string) => {
        setIsGrading(true);
        setSubmittedText(essayText);
        
        // Tính toán duration từ lúc bắt đầu (xấp xỉ)
        const startTime = new Date().getTime();
        
        try {
            const data = await gradingService.executeGradingPipeline(
                essayText, 
                taskInfo.question,
                (step) => setPipelineStatus(prev => ({ ...prev, [step]: 'running' })),
                studentInfo.apiKey
            );
            
            const endTime = new Date().getTime();
            const sessionDuration = Math.floor((endTime - startTime) / 1000);
            setDuration(sessionDuration);

            // Cập nhật trạng thái pipeline
            setPipelineStatus(prev => {
                const updated = { ...prev };
                Object.keys(updated).forEach(k => updated[k] = 'complete');
                return updated;
            });

            // 1. Lưu vào Lịch sử Local
            saveResultToHistory(
                data.finalScore,
                data.allErrors,
                essayText,
                taskInfo.question,
                sessionDuration,
                questionBank
            );

            // 2. Cập nhật Gamification
            updateStreak();
            addXp(100);

            let hinSuccess = 'skipped';
            
            // 3. Gửi về HIN System (Opener) nếu có callback
            if (onSendToOpener) {
                const hinPayload: HinResultPayload = {
                    type: 'HIN_EXERCISE_RESULT',
                    status: 'completed',
                    assignmentId: taskInfo.assignmentId,
                    studentName: studentInfo.name,
                    score: {
                        overall: data.finalScore.overallBand,
                        tr: data.finalScore.scores.taskResponse.band,
                        cc: data.finalScore.scores.coherenceAndCohesion.band,
                        lr: data.finalScore.scores.lexicalResource.band,
                        gra: data.finalScore.scores.grammaticalRangeAndAccuracy.band
                    },
                    essayContent: essayText,
                    durationSeconds: sessionDuration,
                    feedback: {
                        tr: data.finalScore.scores.taskResponse.feedback,
                        cc: data.finalScore.scores.coherenceAndCohesion.feedback,
                        lr: data.finalScore.scores.lexicalResource.feedback,
                        gra: data.finalScore.scores.grammaticalRangeAndAccuracy.feedback
                    }
                };
                
                // Gọi callback đã được định nghĩa ở App.tsx
                onSendToOpener(hinPayload);
                hinSuccess = 'success';
            }

            setSubmissionStatus({ 
                sheet: 'pending', 
                hin: hinSuccess 
            });

            setResults({ ...data, sessionDuration });
        } catch (error) {
            console.error(error);
            alert("Có lỗi xảy ra khi chấm bài. Vui lòng thử lại.");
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
                savedSessionState={savedSessionState}
            />
        </div>
    );
};

export default WritingView;