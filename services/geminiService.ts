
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
        // Prepare the list of keys to try: custom key first (if exists), then env key, then fallback keys
        const fallbackKeys = [...API_KEYS].sort(() => Math.random() - 0.5);
        let keysToTry = fallbackKeys;
        if (process.env.GEMINI_API_KEY) {
            keysToTry = [process.env.GEMINI_API_KEY, ...keysToTry];
        }
        if (customApiKey) {
            keysToTry = [customApiKey, ...keysToTry];
        }
        
        for (let i = 0; i < keysToTry.length; i++) {
            const apiKey = keysToTry[i];
            const ai = new GoogleGenAI({ apiKey });
            
            try {
                const config: any = {
                    responseMimeType: "application/json",
                };

                // Cấu hình Thinking Mode (đã bỏ vì các model Flash không hỗ trợ)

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
        if (process.env.GEMINI_API_KEY) {
            keysToTry = [process.env.GEMINI_API_KEY, ...keysToTry];
        }
        if (customApiKey) {
            keysToTry = [customApiKey, ...keysToTry];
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

export const gradingService = {
  async executeGradingPipeline(essayText: string, question: string, onProgress: (step: string) => void, apiKey?: string | null) {
    
    onProgress("analyzing_all");
    const prompt = `You are a Senior IELTS Examiner. Analyze the following essay based on the question provided.
    
    Question: "${question}"
    Essay: "${essayText}"
    
    CRITICAL STRUCTURE REQUIREMENT:
    You MUST evaluate if the essay strictly follows this structure and penalize if it doesn't (especially off-topic):
    1. Mở bài (Introduction):
       - Câu 1: Dẫn dắt vấn đề (Paraphrase lại đề bài).
       - Câu 2: Câu luận đề (Thesis statement) - Nêu rõ quan điểm của người viết hoặc tóm tắt ngắn gọn 2 hướng giải quyết sẽ được bàn luận trong bài.
    2. Thân bài 1 (Body Paragraph 1) - Chứa 2 ý tưởng đầu tiên:
       - Câu chủ đề (Topic sentence): Khái quát nội dung chính của toàn bộ đoạn văn.
       - Phát triển Ý tưởng 1: Câu dẫn vào luận điểm 1 -> Câu giải thích -> Câu hệ quả/lợi ích -> Câu ví dụ.
       - Phát triển Ý tưởng 2: Câu dẫn vào luận điểm 2 -> Câu giải thích -> Câu hệ quả/lợi ích -> Câu ví dụ.
       - Câu chốt (Tùy chọn).
    3. Thân bài 2 (Body Paragraph 2) - Chứa 2 ý tưởng còn lại:
       - Câu chủ đề (Topic sentence): Khái quát nội dung chính của đoạn văn thứ 2.
       - Phát triển Ý tưởng 3: Câu dẫn -> Giải thích -> Hệ quả -> Ví dụ.
       - Phát triển Ý tưởng 4: Câu dẫn -> Giải thích -> Hệ quả -> Ví dụ.
    4. Kết bài (Conclusion):
       - Câu 1: Tóm tắt lại các luận điểm chính đã trình bày ở 2 thân bài.
       - Câu 2: Khẳng định lại quan điểm cá nhân hoặc đưa ra một lời khuyên/dự đoán cho tương lai.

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
            { "paragraphType": "Mở bài", "feedback": "Nhận xét chi tiết bằng tiếng Việt về việc tuân thủ cấu trúc mở bài (Paraphrase, Thesis)." },
            { "paragraphType": "Thân bài 1", "feedback": "Nhận xét chi tiết bằng tiếng Việt về việc tuân thủ cấu trúc thân bài 1 (Topic sentence, 2 ideas với giải thích, hệ quả, ví dụ)." },
            { "paragraphType": "Thân bài 2", "feedback": "Nhận xét chi tiết bằng tiếng Việt về việc tuân thủ cấu trúc thân bài 2 (Topic sentence, 2 ideas với giải thích, hệ quả, ví dụ)." },
            { "paragraphType": "Kết bài", "feedback": "Nhận xét chi tiết bằng tiếng Việt về việc tuân thủ cấu trúc kết bài (Tóm tắt, Khẳng định)." }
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
