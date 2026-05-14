import React, { useState } from 'react';
import WritingArea from './writing/WritingArea';
import ResultsDisplay from './writing/ResultsDisplay';
import PipelineProgressTracker, { PipelineStatus } from '../common/PipelineProgressTracker';
import { gradingService } from '../../services/geminiService';
import { submitResultsToSheet, submitFailureToSheet } from '../../services/sheetService';
import { saveResultToHistory, updateStreak, addXp } from '../../services/gamificationService';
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

    const handleGrading = async (essayText: string, isAutoSubmit?: boolean) => {
        setIsGrading(true);
        setSubmittedText(essayText);
        
        // Tính toán duration từ lúc bắt đầu (xấp xỉ)
        const startTime = new Date().getTime();
        
        const totalWords = essayText.trim().split(/\s+/).filter(Boolean).length;
        const isTask1 = taskInfo.taskType === 'Task 1';
        const minWords = isTask1 ? 141 : 250;
        
        if (totalWords < minWords) {
            const sessionDuration = Math.floor((new Date().getTime() - startTime) / 1000);
            setDuration(sessionDuration);
            setPipelineStatus({ grading: 'complete' } as any);
            
            const fakeData = {
                finalScore: {
                    overallBand: 0,
                    scores: {
                        taskResponse: { band: 0, feedback: `Không đạt: Bài viết chỉ có ${totalWords} từ (yêu cầu tối thiểu ${isTask1 ? 'trên 140' : '250'} từ).`, strengths: [], weaknesses: ["Không đủ từ"] },
                        coherenceAndCohesion: { band: 0, feedback: "Bài viết không đủ số từ yêu cầu tối thiểu.", strengths: [], weaknesses: ["Không đủ từ"] },
                        lexicalResource: { band: 0, feedback: "Bài viết không đủ số từ yêu cầu tối thiểu.", strengths: [], weaknesses: ["Không đủ từ"] },
                        grammaticalRangeAndAccuracy: { band: 0, feedback: "Bài viết không đủ số từ yêu cầu tối thiểu.", strengths: [], weaknesses: ["Không đủ từ"] },
                    }
                },
                allErrors: [],
                rewrittenEssay: essayText,
                suggestions: { suggestions: [] },
                suggestedVocab: []
            };

            saveResultToHistory(fakeData.finalScore, fakeData.allErrors, essayText, taskInfo.question, sessionDuration);

            let sheetStatus = 'pending';
            try {
                await submitResultsToSheet(studentInfo, taskInfo, essayText, fakeData.finalScore as any, fakeData.allErrors, sessionDuration);
                sheetStatus = 'success';
            } catch (sheetError) {
                console.error("Sheet submit error:", sheetError);
                sheetStatus = 'failed';
            }

            let hinSuccess = 'skipped';
            if (onSendToOpener) {
                const hinPayload: HinResultPayload = {
                    type: 'HIN_EXERCISE_RESULT',
                    status: 'completed',
                    isPassed: false,
                    assignmentId: taskInfo.assignmentId,
                    studentName: studentInfo.name,
                    score: { overall: 0, tr: 0, cc: 0, lr: 0, gra: 0 },
                    essayContent: essayText,
                    durationSeconds: sessionDuration,
                    feedback: {
                        tr: `Không đạt: Bài viết chỉ có ${totalWords} từ (yêu cầu tối thiểu ${isTask1 ? 'trên 140' : '250'} từ).`,
                        cc: "Bài viết không đủ số từ yêu cầu tối thiểu.",
                        lr: "Bài viết không đủ số từ yêu cầu tối thiểu.",
                        gra: "Bài viết không đủ số từ yêu cầu tối thiểu."
                    },
                    detailedErrors: [],
                    rewrittenEssay: essayText,
                    comparisonTable: [],
                    suggestedVocab: []
                };
                onSendToOpener(hinPayload);
                hinSuccess = 'success';
            }

            setSubmissionStatus({ sheet: sheetStatus, hin: hinSuccess });
            setResults({ ...fakeData, sessionDuration });
            setIsGrading(false);
            return;
        }

        try {
            const data = await gradingService.executeGradingPipeline(
                essayText, 
                taskInfo.question,
                (step) => setPipelineStatus(prev => ({ ...prev, [step]: 'running' })),
                studentInfo.apiKey,
                taskInfo.taskType,
                writingConfig.targetBandScore,
                taskInfo.imageUrl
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
                sessionDuration
            );

            // 2. Cập nhật Gamification
            updateStreak();
            addXp(100);

            let sheetStatus = 'pending';
            try {
                // Submit to sheet
                await submitResultsToSheet(
                    studentInfo,
                    taskInfo,
                    essayText,
                    data.finalScore,
                    data.allErrors,
                    sessionDuration
                );
                sheetStatus = 'success';
            } catch (sheetError) {
                console.error("Sheet submit error:", sheetError);
                sheetStatus = 'failed';
            }

            let hinSuccess = 'skipped';
            
            // 3. Gửi về HIN System (Opener) nếu có callback
            if (onSendToOpener) {
                const grammarErrorsCount = data.allErrors.filter((e: any) => e.error_type === 'Grammar').length;
                const vocabErrorsCount = data.allErrors.filter((e: any) => e.error_type === 'Vocabulary').length;
                
                const isPassed = (
                    data.finalScore.overallBand >= parseFloat(writingConfig.targetBandScore) &&
                    grammarErrorsCount <= writingConfig.targetGrammarErrors &&
                    vocabErrorsCount <= writingConfig.targetVocabErrors
                );

                const hinPayload: HinResultPayload = {
                    type: 'HIN_EXERCISE_RESULT',
                    status: 'completed',
                    isPassed,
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
                    },
                    detailedErrors: data.allErrors,
                    rewrittenEssay: data.rewrittenEssay,
                    comparisonTable: data.suggestions?.suggestions,
                    suggestedVocab: data.suggestedVocab
                };
                
                // Gọi callback đã được định nghĩa ở App.tsx
                onSendToOpener(hinPayload);
                hinSuccess = 'success';
            }

            setSubmissionStatus({ 
                sheet: sheetStatus, 
                hin: hinSuccess 
            });

            setResults({ ...data, sessionDuration });
        } catch (error: any) {
            console.error(error);
            // Submit failure to sheet
            submitFailureToSheet(
                studentInfo,
                taskInfo,
                essayText,
                error.message || "Unknown error",
                Math.floor((new Date().getTime() - startTime) / 1000)
            );
            
            if (onSendToOpener) {
                const hinPayload: HinResultPayload = {
                    type: 'HIN_EXERCISE_RESULT',
                    status: 'failed',
                    isPassed: false,
                    assignmentId: taskInfo.assignmentId,
                    studentName: studentInfo.name,
                    score: { overall: 0, tr: 0, cc: 0, lr: 0, gra: 0 },
                    essayContent: essayText,
                    durationSeconds: Math.floor((new Date().getTime() - startTime) / 1000),
                    feedback: {
                        tr: error.message || "Grading failed",
                        cc: "Grading failed",
                        lr: "Grading failed",
                        gra: "Grading failed"
                    }
                };
                onSendToOpener(hinPayload);
            }

            alert("Bài viết đã được nộp nhưng hệ thống hiện tại chưa thể chấm điểm tự động. Vui lòng nhắn tin cho giáo viên để nhận phản hồi tiếp.");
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