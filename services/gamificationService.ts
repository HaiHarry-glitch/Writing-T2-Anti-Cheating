import type { IeltsResult, ErrorAnalysisItem, HistoryEntry } from '../types';

interface GamificationData {
    xp: number;
    level: number;
    streak: number;
    lastSubmissionDate: string | null;
}

const getGamificationData = (): GamificationData => {
    return JSON.parse(localStorage.getItem('gamificationData') || '{"xp":0,"level":1,"streak":0,"lastSubmissionDate":null}');
};

const saveGamificationData = (data: GamificationData) => {
    localStorage.setItem('gamificationData', JSON.stringify(data));
    window.dispatchEvent(new CustomEvent('gamificationUpdate'));
};

const getXpForNextLevel = (level: number) => 500 + (level - 1) * 250;

export const addXp = (amount: number) => {
    const data = getGamificationData();
    data.xp += amount;

    let xpForNextLevel = getXpForNextLevel(data.level);
    while (data.xp >= xpForNextLevel) {
        data.level++;
        // Level up notification removed to prevent any UI interruption.
        xpForNextLevel = getXpForNextLevel(data.level);
    }
    saveGamificationData(data);
};

export const updateStreak = () => {
    const data = getGamificationData();
    const today = new Date().setHours(0, 0, 0, 0);
    const lastDay = data.lastSubmissionDate ? new Date(data.lastSubmissionDate).setHours(0, 0, 0, 0) : null;
    
    if (!lastDay || lastDay !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStart = yesterday.setHours(0, 0, 0, 0);

        if (lastDay === yesterdayStart) {
            data.streak++;
        } else {
            data.streak = 1;
        }
    }
    data.lastSubmissionDate = new Date().toISOString();
    saveGamificationData(data);
};

export const saveResultToHistory = (
    fullResult: IeltsResult, 
    allErrors: ErrorAnalysisItem[], 
    essayText: string, 
    questionText: string, 
    duration: number,
    questionBank: Record<string, string[]>
) => {
    const history: HistoryEntry[] = JSON.parse(localStorage.getItem('writingHistory') || '[]');
    const topic = Object.keys(questionBank).find(key => 
        questionBank[key].includes(questionText)
    ) || "Custom";
    
    const newEntry: HistoryEntry = {
        id: Date.now(),
        date: new Date().toISOString(),
        question: questionText,
        topic: topic,
        essay: essayText,
        fullResult: fullResult,
        allErrors: allErrors,
        duration: duration,
        wordCount: essayText.trim().split(/\s+/).filter(Boolean).length
    };
    history.unshift(newEntry);
    if (history.length > 100) history.pop();
    localStorage.setItem('writingHistory', JSON.stringify(history));
};

// The entire achievement checking system is now disabled.
export const checkAllAchievements = () => {
    return;
};