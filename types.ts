
export enum View {
    Writing = 'activity-writing-task2',
    History = 'activity-history',
    ErrorProfile = 'activity-error-profile',
}

export interface StudentInfo {
    name: string;
    className: string;
    apiKey: string | null;
    useSharedKeys: boolean;
}

export interface WritingConfig {
    targetGrammarErrors: number;
    targetVocabErrors: number;
    targetBandScore: string;
}

export interface TaskInfo {
    question: string;
    assignmentId: string | null;
    taskType?: string; // 'Task 1' | 'Task 2'
    imageUrl?: string | null;
}

export interface SessionState extends StudentInfo, WritingConfig, TaskInfo {
    essayText: string;
    startTime: string; // ISO string
}

export interface QuestionBankItem {
    topic: string;
    type: string;
    content: string;
    imageUrl: string | null;
}

// Payload nhận từ HIN System (window.opener)
export interface HinInitPayload {
    studentName: string;
    className: string;
    prompt: string; // Task 2 Question
    assignmentId: string;
    taskType?: string; // Mới thêm
    writingConfig?: {
        maxGrammarErrors: number;
        maxVocabErrors: number;
        targetBand: string;
    };
    apiKey?: string;
    // Task 2 thường không có ảnh, nhưng giữ để tương thích nếu hệ thống gửi dư
    imageUrl?: string; 
}

// Payload gửi trả về HIN System
export interface HinResultPayload {
    type: 'HIN_EXERCISE_RESULT';
    status: 'completed' | 'failed';
    isPassed: boolean; // Mới thêm
    assignmentId: string | null;
    studentName: string;
    score: {
        overall: number;
        tr: number;
        cc: number;
        lr: number;
        gra: number;
    };
    essayContent: string;
    durationSeconds: number;
    feedback: {
        tr: string;
        cc: string;
        lr: string;
        gra: string;
    };
    detailedErrors?: any[]; // Mới thêm
    rewrittenEssay?: string; // Mới thêm
    comparisonTable?: any[]; // Mới thêm
    suggestedVocab?: any[]; // Mới thêm
}

export interface ErrorAnalysisItem {
    incorrect_phrase: string;
    suggested_correction: string;
    error_type: 'Grammar' | 'Vocabulary' | 'Spelling' | 'Punctuation';
    sub_type: string; // 'Tense', 'Article', etc. or 'N/A'
    explanation: string;
    improved_sentence: string;
}

export interface ScoreDetail {
    band: number;
    feedback: string;
    strengths: string[];
    weaknesses: string[];
}

export interface ParagraphFeedback {
    paragraphType: string;
    feedback: string;
    audioUrl?: string;
}

export interface IeltsResult {
    overallBand: number;
    scores: {
        taskResponse: ScoreDetail;
        coherenceAndCohesion: ScoreDetail;
        lexicalResource: ScoreDetail;
        grammaticalRangeAndAccuracy: ScoreDetail;
    };
    paragraphFeedback?: ParagraphFeedback[];
}

export interface ImprovementSuggestion {
    original_snippet: string;
    improved_version: string;
    explanation_vi: string;
}

export interface HistoryEntry {
    id: number;
    date: string;
    question: string;
    topic: string;
    essay: string;
    fullResult: IeltsResult;
    allErrors: ErrorAnalysisItem[];
    duration: number;
    wordCount: number;
}

export interface GrammarResult {
    errorAnalysis: ErrorAnalysisItem[];
}

export interface VocabResult {
    lexicalAnalysis: ErrorAnalysisItem[];
}

export interface TaCcResult {
    taskResponse: Omit<ScoreDetail, 'band' | 'strengths' | 'weaknesses'>;
    coherenceAndCohesion: Omit<ScoreDetail, 'band' | 'strengths' | 'weaknesses'>;
}

export interface DetailedTaCcResult {
    taskResponse: Omit<ScoreDetail, 'band'>;
    coherenceAndCohesion: Omit<ScoreDetail, 'band'>;
}

export interface ToastInfo {
    id: number;
    message: string;
    type: 'success' | 'info';
}

export interface ToneComplexityAnalysis {
    sentenceStats: {
        simple: number;
        compound: number;
        complex: number;
        total: number;
    };
    informalWords: {
        word: string;
        suggestion: string;
        context: string;
    }[];
}

export interface SentenceDeconstruction {
    originalSentence: string;
    components: {
        part: string;
        function: string;
    }[];
}
