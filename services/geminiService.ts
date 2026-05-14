
import { GoogleGenAI } from "@google/genai";
import { API_KEYS, PRIMARY_MODEL, BACKUP_MODELS } from "../constants";
import { 
    SentenceDeconstruction, 
    ToneComplexityAnalysis 
} from "../types";

/**
 * Hàm gọi AI cực kỳ bền bỉ (Robust).
 * Logic: Duyệt qua danh sách Model. Với mỗi Model, thử lần lượt TẤT CẢ 76 Keys.
 */
const robustGenerate = async (prompt: string, options: { useThinking?: boolean, apiKey?: string | null } = {}) => {
    const modelsToTry = [PRIMARY_MODEL, ...BACKUP_MODELS];
    const { useThinking = false, apiKey: customApiKey } = options;

    for (const modelName of modelsToTry) {
        // Prepare the list of keys to try: env key first (if exists), then custom key, then fallback keys
        const fallbackKeys = [...API_KEYS].sort(() => Math.random() - 0.5);
        let keysToTry = fallbackKeys;
        if (customApiKey && customApiKey !== '24') {
            keysToTry = [customApiKey, ...keysToTry];
        }
        if (process.env.GEMINI_API_KEY) {
            keysToTry = [process.env.GEMINI_API_KEY, ...keysToTry];
        }
        
        for (let i = 0; i < keysToTry.length; i++) {
            const apiKey = keysToTry[i];
            const ai = new GoogleGenAI({ apiKey });
            
            try {
                const config: any = {
                    responseMimeType: "application/json",
                };

                // Kích hoạt Thinking Mode cho các Model hỗ trợ
                if (useThinking) {
                    config.thinkingConfig = { thinkingBudget: 24576 };
                }

                const response = await ai.models.generateContent({
                    model: modelName,
                    contents: prompt,
                    config: config
                });

                if (response.text) {
                    return response.text;
                }
            } catch (error: any) {
                console.warn(`[GeminiService] Model ${modelName} failed with key index ${i} (isEnvKey: ${i === 0 && !!process.env.GEMINI_API_KEY}). Error: ${error.message}`);
                // Nếu là lỗi 429 (Too many requests) hoặc 500/503, tiếp tục thử key khác
                continue;
            }
        }
    }
    throw new Error("Tất cả các model và API keys đều đang bận hoặc quá tải. Vui lòng đợi 1 phút và thử lại.");
};

export const getModelEssay = async (question: string, apiKey?: string | null) => {
    const prompt = `Write a high-quality IELTS Band 8.0+ model essay for this task: "${question}". Ensure the essay is in English. At the end, provide a detailed advice section IN VIETNAMESE about why this essay achieves a high score. Return as JSON: { "essay": "content" }`;
    const text = await robustGenerate(prompt, { useThinking: true, apiKey });
    return JSON.parse(text);
};

export const getSentenceDeconstruction = async (sentence: string, apiKey?: string | null) => {
    const prompt = `Analyze the grammatical components of this sentence: "${sentence}". Return the analysis as a JSON object with 'originalSentence' and 'components' (array of {part, function}). Translation of functions should be in Vietnamese.`;
    const text = await robustGenerate(prompt, { apiKey });
    return JSON.parse(text) as SentenceDeconstruction;
};

export const generateAudioFeedback = async (text: string, customApiKey?: string | null): Promise<string> => {
    const modelsToTry = ['gemini-2.5-flash-preview-tts'];
    
    for (const modelName of modelsToTry) {
        const fallbackKeys = [...API_KEYS].sort(() => Math.random() - 0.5);
        let keysToTry = fallbackKeys;
        if (customApiKey && customApiKey !== '24') {
            keysToTry = [customApiKey, ...keysToTry];
        }
        if (process.env.GEMINI_API_KEY) {
            keysToTry = [process.env.GEMINI_API_KEY, ...keysToTry];
        }
        
        for (let i = 0; i < keysToTry.length; i++) {
            const apiKey = keysToTry[i];
            const ai = new GoogleGenAI({ apiKey });
            
            try {
                const response = await ai.models.generateContent({
                    model: modelName,
                    contents: [{ parts: [{ text: text }] }],
                    config: {
                        responseModalities: ['AUDIO'],
                        speechConfig: {
                            voiceConfig: {
                                prebuiltVoiceConfig: { voiceName: 'Kore' },
                            },
                        },
                    },
                });

                const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
                if (base64Audio) {
                    return `data:audio/mp3;base64,${base64Audio}`;
                }
            } catch (error: any) {
                console.warn(`[GeminiService] TTS failed with key index ${i}. Error: ${error.message}`);
                continue;
            }
        }
    }
    throw new Error("Không thể tạo audio lúc này.");
};

export const verifyApiKey = async (apiKey: string): Promise<boolean> => {
    try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: "hi",
        });
        if (response.text) return true;
        return false;
    } catch (e) {
        return false;
    }
};

export const gradingService = {
  async analyzeGrammarAndLexical(essayText: string, apiKey?: string | null, onProgress?: (step: string) => void) {
      if (onProgress) onProgress("grammar_lexical_pass");
      const prompt = `You are a Strict IELTS Grammar & Lexical Resource Examiner.
Nhiệm vụ: Tìm MỌI lỗi liên quan đến Ngữ pháp (Grammar) và Từ vựng (Lexical Resource) dựa trên tiêu chí chính thức của IELTS.
Checklist: 
1. Thì (Verb Tenses), Sự hòa hợp C-V, Mạo từ, Giới từ.
2. Cấu trúc câu (Run-ons, Fragments).
3. Dấu câu & Cấu trúc phức tạp.
4. Cách dùng từ, chính tả, cách thành lập từ.
Yêu cầu ngôn ngữ: Tất cả phần lý giải (explanation), nhận xét (feedback, strengths, weaknesses) đều PHẢI bằng Tiếng Việt.

Essay to analyze: "${essayText}"

Return a JSON object strictly following this structure:
{
    "grammaticalErrors": [
        { "incorrect_phrase": "...", "suggested_correction": "...", "error_type": "Grammar", "sub_type": "...", "explanation": "..." }
    ],
    "grammarFeedback": { "feedback": "...", "strengths": ["..."], "weaknesses": ["..."], "estimatedBand": 6.0 },
    "lexicalErrors": [
        { "incorrect_phrase": "...", "suggested_correction": "...", "error_type": "Vocabulary", "sub_type": "...", "explanation": "..." }
    ],
    "lexicalFeedback": { "feedback": "...", "strengths": ["..."], "weaknesses": ["..."], "estimatedBand": 6.0 }
}`;
      const text = await robustGenerate(prompt, { useThinking: true, apiKey });
      return JSON.parse(text);
  },

  async getFinalScoresAndImprovement(essayText: string, questionText: string, imageUrl: string | null | undefined, previousAnalysis: any, targetBandScore: string, apiKey?: string | null, onProgress?: (step: string) => void) {
      if (onProgress) onProgress("ta_cc_pass");
      
      const previousAnalysisStr = JSON.stringify(previousAnalysis);
      const prompt = `You are a Head IELTS Examiner & Expert Tutor.
Nhiệm vụ:
1. Đưa ra band điểm (0-9) cho Task Achievement (TA) và Coherence & Cohesion (CC) dựa vào đề bài, hình ảnh (nếu có mô tả) và bài viết.
2. Dựa vào kết quả Ngữ pháp & Từ vựng (PREVIOUS_EVIDENCE) và TA/CC để đưa ra Band Score tổng quát và từng tiêu chí.
3. Viết lại bài (Rewrite) sao cho điểm cao hơn +0.5 Band so với mức hiện tại của học sinh (đảm bảo mục tiêu có thể đạt được).
4. Trích xuất 8 collocations học thuật hoặc cấu trúc ăn điểm từ bài viết lại.

Ràng buộc nghiêm ngặt: Nếu bài viết (Task 1) thiếu phần Overview (Tổng quan) hoặc sai lệch so với đề bài, Task Achievement không được vượt quá 5.5.
Yêu cầu ngôn ngữ: Mọi giải thích, lời khuyên, bảng so sánh đều bằng Tiếng Việt. Điểm band score làm tròn 0.5.

Question: "${questionText}"
Image URL context: "${imageUrl ? "co hinh anh" : "khong co hinh anh"}"
Target Band Score expected by student: ${targetBandScore}
Essay: "${essayText}"

PREVIOUS_EVIDENCE (Grammar & Lexical):
${previousAnalysisStr}

Return JSON with this structure:
{
    "fullIeltsResult": {
        "overallBand": number,
        "scores": {
            "taskResponse": { "band": number, "feedback": "Tiếng Việt", "strengths": ["Tiếng Việt"], "weaknesses": ["Tiếng Việt"] },
            "coherenceAndCohesion": { "band": number, "feedback": "Tiếng Việt", "strengths": ["Tiếng Việt"], "weaknesses": ["Tiếng Việt"] },
            "lexicalResource": { "band": number, "feedback": "Tiếng Việt", "strengths": ["Tiếng Việt"], "weaknesses": ["Tiếng Việt"] },
            "grammaticalRangeAndAccuracy": { "band": number, "feedback": "Tiếng Việt", "strengths": ["Tiếng Việt"], "weaknesses": ["Tiếng Việt"] }
        },
        "paragraphFeedback": [
            { "paragraphType": "Mở đoạn/Mở bài", "feedback": "..." },
            { "paragraphType": "Tổng quan/Overview", "feedback": "..." },
            { "paragraphType": "Thân bài", "feedback": "..." }
        ]
    },
    "improvementResult": {
        "rewrittenEssay": "...",
        "comparisons": [
            { "original_snippet": "...", "improved_version": "...", "explanation_vi": "..." }
        ]
    },
    "suggestedVocab": [
        { "word": "...", "meaning": "...", "example": "..." }
    ]
}`;
      const text = await robustGenerate(prompt, { useThinking: true, apiKey });
      return JSON.parse(text);
  },

  async executeGradingPipeline(essayText: string, question: string, onProgress: (step: string) => void, apiKey?: string | null, taskType: string = 'Task 2', targetBandScore: string = '6.5', imageUrl?: string | null) {
    if (taskType === 'Task 1') {
        const step1 = await this.analyzeGrammarAndLexical(essayText, apiKey, onProgress);
        const step2 = await this.getFinalScoresAndImprovement(essayText, question, imageUrl, step1, targetBandScore, apiKey, onProgress);
        
        const fs = step2.fullIeltsResult;
        if (fs && fs.scores) {
            const trBand = fs.scores.taskResponse.band;
            const ccBand = fs.scores.coherenceAndCohesion.band;
            const lrBand = fs.scores.lexicalResource.band;
            const graBand = fs.scores.grammaticalRangeAndAccuracy.band;
            const avg = (trBand + ccBand + lrBand + graBand) / 4;
            fs.overallBand = Math.round(avg * 2) / 2;
        }

        const allErrors = [...(step1.grammaticalErrors || []), ...(step1.lexicalErrors || [])].map((err: any) => ({
            incorrect_phrase: err.incorrect_phrase,
            suggested_correction: err.suggested_correction,
            error_type: err.error_type,
            sub_type: err.sub_type || 'N/A',
            explanation: err.explanation,
            improved_sentence: err.improved_sentence || ''
        }));

        return { 
            finalScore: fs, 
            grammar1: { errorAnalysis: step1.grammaticalErrors || [] }, 
            vocab: { lexicalAnalysis: step1.lexicalErrors || [] }, 
            taCc: { 
                taskResponse: fs?.scores?.taskResponse || {}, 
                coherenceAndCohesion: fs?.scores?.coherenceAndCohesion || {} 
            },
            suggestions: { suggestions: step2.improvementResult?.comparisons || [] },
            toneData: { sentenceStats: { simple: 0, compound: 0, complex: 0, total: 0 }, informalWords: [] },
            allErrors: allErrors,
            // Thêm dữ liệu extra cho UI nếu cần
            rewrittenEssay: step2.improvementResult?.rewrittenEssay,
            suggestedVocab: step2.suggestedVocab
        };
    }

    onProgress("analyzing_all");
    
    // Fallback to old behavior for Task 2
    const task2Structure = `
    CRITICAL STRUCTURE REQUIREMENT FOR TASK 2 (ESSAY):
    1. Mở bài (Introduction):
       - Câu 1: Dẫn dắt vấn đề (Paraphrase lại đề bài).
       - Câu 2: Câu luận đề (Thesis statement) - Nêu rõ quan điểm của người viết hoặc tóm tắt ngắn gọn 2 hướng giải quyết.
    2. Thân bài (Body Paragraphs):
       - Topic sentence: Khái quát nội dung đoạn.
       - Phát triển ý tưởng: Giải thích -> Hệ quả -> Ví dụ.
    3. Kết bài (Conclusion):
       - Tóm tắt lại các luận điểm chính và khẳng định lại quan điểm cá nhân.
    `;

    const prompt = `You are a Senior IELTS Examiner. Analyze the following essay based on the question provided.
    
    Task Type: ${taskType}
    Question: "${question}"
    Essay: "${essayText}"
    
    ${task2Structure}

    REQUIREMENTS:
    1. All feedback, strengths, weaknesses, and explanations MUST BE IN VIETNAMESE.
    2. Band scores MUST BE INTEGERS (e.g., 6, 7).
    3. Overall Band Score MUST BE ROUNDED DOWN to the nearest 0.5.
    
    Return a single JSON object with the following structure:
    {
        "errorAnalysis": [ { "incorrect_phrase", "suggested_correction", "error_type" (Grammar/Spelling/Punctuation), "explanation", "sub_type", "improved_sentence" } ],
        "lexicalAnalysis": [ { "incorrect_phrase", "suggested_correction", "error_type": "Vocabulary", "explanation", "improved_sentence" } ],
        "finalScore": { 
            "overallBand": number, 
            "scores": { 
                "taskResponse": { "band": number, "feedback": "Tiếng Việt", "strengths": ["Tiếng Việt"], "weaknesses": ["Tiếng Việt"] },
                "coherenceAndCohesion": { "band": number, "feedback": "Tiếng Việt", "strengths": ["Tiếng Việt"], "weaknesses": ["Tiếng Việt"] },
                "lexicalResource": { "band": number, "feedback": "Tiếng Việt", "strengths": ["Tiếng Việt"], "weaknesses": ["Tiếng Việt"] },
                "grammaticalRangeAndAccuracy": { "band": number, "feedback": "Tiếng Việt", "strengths": ["Tiếng Việt"], "weaknesses": ["Tiếng Việt"] }
            }
        },
        "suggestions": { "suggestions": [{ "original_snippet", "improved_version", "explanation_vi" }] },
        "toneData": { "sentenceStats": { "simple": number, "compound": number, "complex": number, "total": number }, "informalWords": [{ "word", "suggestion", "context" }] },
        "paragraphFeedback": [
            { "paragraphType": "Mở đoạn/Mở bài", "feedback": "Nhận xét chi tiết bằng tiếng Việt về việc tuân thủ cấu trúc của đoạn này." },
            { "paragraphType": "Đoạn tiếp theo", "feedback": "Nhận xét chi tiết bằng tiếng Việt về việc tuân thủ cấu trúc đoạn này." }
        ]
    }`;
    
    const text = await robustGenerate(prompt, { useThinking: true, apiKey });
    const data = JSON.parse(text);

    const fs = data.finalScore;
    if (fs && fs.scores) {
        fs.scores.taskResponse.band = Math.floor(fs.scores.taskResponse.band);
        fs.scores.coherenceAndCohesion.band = Math.floor(fs.scores.coherenceAndCohesion.band);
        fs.scores.lexicalResource.band = Math.floor(fs.scores.lexicalResource.band);
        fs.scores.grammaticalRangeAndAccuracy.band = Math.floor(fs.scores.grammaticalRangeAndAccuracy.band);
        
        const avg = (fs.scores.taskResponse.band + fs.scores.coherenceAndCohesion.band + fs.scores.lexicalResource.band + fs.scores.grammaticalRangeAndAccuracy.band) / 4;
        fs.overallBand = Math.floor(avg * 2) / 2;
        
        // Add paragraph feedback to finalScore
        fs.paragraphFeedback = data.paragraphFeedback || [];
    }

    const allErrors = [...(data.errorAnalysis || []), ...(data.lexicalAnalysis || [])];

    return { 
      finalScore: fs, 
      grammar1: { errorAnalysis: data.errorAnalysis || [] }, 
      vocab: { lexicalAnalysis: data.lexicalAnalysis || [] }, 
      taCc: { 
        taskResponse: fs?.scores?.taskResponse || {}, 
        coherenceAndCohesion: fs?.scores?.coherenceAndCohesion || {} 
      },
      suggestions: data.suggestions || { suggestions: [] },
      toneData: data.toneData || { sentenceStats: { simple: 0, compound: 0, complex: 0, total: 0 }, informalWords: [] },
      allErrors: allErrors
    };
  }
};
