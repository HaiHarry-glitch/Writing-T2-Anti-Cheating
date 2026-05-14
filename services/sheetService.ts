
import { SCRIPT_URL } from '../constants';
import type { StudentInfo, IeltsResult, ErrorAnalysisItem, TaskInfo } from '../types';

// Cờ để tránh gửi kết quả nhiều lần do re-render
let resultsSubmitted = false;

/**
 * Gửi dữ liệu chi tiết về bài làm thành công đến Google Sheets.
 * Cơ chế: fetch mode 'no-cors'.
 * Định dạng: JSON body với field 'data' chứa chuỗi nối bằng |||.
 */
export const submitResultsToSheet = async (
    studentInfo: StudentInfo,
    taskInfo: TaskInfo,
    essayText: string,
    fullResult: IeltsResult,
    allErrors: ErrorAnalysisItem[],
    duration: number
): Promise<boolean> => {
    if (resultsSubmitted) return Promise.resolve(true);

    const submissionId = `${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const timestamp = new Date().toISOString();

    const wordCount = essayText.trim().split(/\s+/).filter(Boolean).length;
    const grammarErrorsCount = allErrors.filter(e => e.error_type === 'Grammar').length;
    const vocabErrorsCount = allErrors.filter(e => e.error_type === 'Vocabulary').length;
    const otherErrorsCount = allErrors.length - grammarErrorsCount - vocabErrorsCount;
    
    // Payload dạng JSON rõ ràng (không dùng chuỗi nối |||)
    const payloadObject = {
        source: 'writing_task_2_json',
        data: {
            submissionId,
            timestamp,
            studentDetails: {
                name: studentInfo.name,
                className: studentInfo.className,
                apiKey: studentInfo.apiKey || "N/A"
            },
            taskDetails: {
                assignmentId: taskInfo.assignmentId || "N/A",
                question: taskInfo.question,
                durationSeconds: duration,
                wordCount
            },
            scores: {
                overallBand: fullResult.overallBand,
                taskResponse: fullResult.scores.taskResponse.band,
                coherenceAndCohesion: fullResult.scores.coherenceAndCohesion.band,
                lexicalResource: fullResult.scores.lexicalResource.band,
                grammaticalRangeAndAccuracy: fullResult.scores.grammaticalRangeAndAccuracy.band
            },
            feedback: {
                taskResponse: fullResult.scores.taskResponse.feedback,
                coherenceAndCohesion: fullResult.scores.coherenceAndCohesion.feedback,
                lexicalResource: fullResult.scores.lexicalResource.feedback,
                grammaticalRangeAndAccuracy: fullResult.scores.grammaticalRangeAndAccuracy.feedback
            },
            errorSummary: {
                totalErrors: allErrors.length,
                grammarErrors: grammarErrorsCount,
                vocabErrors: vocabErrorsCount,
                otherErrors: otherErrorsCount
            },
            detailedErrors: allErrors.map(e => ({
                type: e.error_type,
                subType: e.sub_type || 'N/A',
                incorrectPhrase: e.incorrect_phrase,
                suggestedCorrection: e.suggested_correction,
                explanation: e.explanation
            })),
            essayText: essayText
        }
    };

    console.log("🚀 [SheetService] Sending WRITING TASK 2 JSON payload:", payloadObject);

    try {
        await fetch(SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // QUAN TRỌNG: Cho phép gửi cross-origin
            headers: {
                'Content-Type': 'text/plain;charset=utf-8', 
            },
            body: JSON.stringify(payloadObject)
        });
        
        resultsSubmitted = true;
        console.log("✅ [SheetService] Request sent (no-cors).");
        return true;
    } catch (error) {
        console.error('❌ [SheetService] Fetch error:', error);
        return false;
    }
};

/**
 * Gửi thông tin về một lần chấm bài thất bại.
 */
export const submitFailureToSheet = (
    studentInfo: StudentInfo,
    taskInfo: TaskInfo,
    essayText: string,
    errorMessage: string,
    duration: number
) => {
    const submissionId = `${Date.now()}-FAIL-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const timestamp = new Date().toISOString();
    const wordCount = essayText.trim().split(/\s+/).filter(Boolean).length;

    const dataFields = [
        submissionId,
        timestamp,
        studentInfo.name,
        studentInfo.className,
        taskInfo.assignmentId || "N/A",
        taskInfo.question,
        duration,
        wordCount,
        'FAIL', 'FAIL', 'FAIL', 'FAIL', 'FAIL',
        -1, -1, -1, -1,
        `GRADING_FAILED: ${errorMessage.replace(/(\r\n|\n|\r)/gm, " ")}`,
        '', '', '',
        'CHẤM TAY',
        essayText.replace(/(\r\n|\n|\r)/gm, " <br> ")
    ];
    
    const dataString = dataFields.join('|||');

    const payloadObject = {
        source: 'writing_task_2',
        data: dataString
    };

    console.log("🚀 [SheetService] Sending FAILURE report:", payloadObject);

    fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payloadObject)
    }).catch(console.error);
};

export const sendTestSubmission = async () => {
    // Không thay đổi logic test
    return Promise.resolve();
};
