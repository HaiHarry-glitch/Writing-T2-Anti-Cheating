
// Fix: Export `questionBank`, `achievements`, and `learningResources` to make them available for import in other modules.
export const questionBank: Record<string, string[]> = {
    "Technology": [
        "Some people argue that modern technology is making people more isolated. To what extent do you agree or disagree?",
        "The internet has transformed the way we live and work. Discuss the advantages and disadvantages of this development."
    ],
    "Education": [
        "Some people believe that the main purpose of university education is to help graduates find better jobs, while others believe it has wider benefits for individuals and society. Discuss both views and give your own opinion.",
        "In some countries, young people are encouraged to work or travel for a year between finishing high school and starting university studies. Discuss the advantages and disadvantages for young people who decide to do this."
    ],
    "Environment": [
        "Some people think that environmental problems are too big for individuals to solve. Others believe that individuals can and should take action. Discuss both views and give your opinion.",
        "Explain some of the ways in which humans are damaging the environment. What can governments do to address these problems? What can individual people do?"
    ],
    "Society": [
        "In many countries, the proportion of older people is steadily increasing. Does this trend have more positive or negative effects on society?",
        "Some people believe that unpaid community service should be a compulsory part of high school programmes. To what extent do you agree or disagree?"
    ]
};

export const achievements: Record<string, { name: string; description: string; icon: string }> = {
    'first_essay': {
        name: "Bước Đầu Tiên",
        description: "Hoàn thành bài viết đầu tiên của bạn.",
        icon: "fa-pencil-alt"
    },
    'word_warrior': {
        name: "Chiến binh Ngôn từ",
        description: "Viết một bài luận dài hơn 300 từ.",
        icon: "fa-keyboard"
    },
    'high_flyer': {
        name: "Bay Cao",
        description: "Đạt band điểm tổng thể từ 7.0 trở lên.",
        icon: "fa-trophy"
    },
    'dedicated_writer': {
        name: "Người Viết Tận Tụy",
        description: "Hoàn thành 5 bài viết.",
        icon: "fa-book-reader"
    },
    'three_day_streak': {
        name: "Vào guồng",
        description: "Duy trì chuỗi viết bài 3 ngày liên tiếp.",
        icon: "fa-fire"
    },
    'perfectionist': {
        name: "Người Cầu Toàn",
        description: "Sử dụng checklist để rà soát bài viết trước khi nộp.",
        icon: "fa-clipboard-check"
    }
};

export const learningResources: Record<string, { text: string; link: string }> = {
    'Tense': { text: "Review verb tenses and their usage.", link: "https://www.grammarly.com/blog/verb-tenses/" },
    'Article': { text: "Practice using definite (the) and indefinite (a/an) articles.", link: "https://owl.purdue.edu/owl/general_writing/grammar/using_articles.html" },
    'Preposition': { text: "Focus on prepositions of time, place, and direction.", link: "https://www.englishclub.com/grammar/prepositions-list.htm" },
    'S-V Agreement': { text: "Ensure your subjects and verbs agree in number.", link: "https://www.scribbr.com/language-rules/subject-verb-agreement/" },
    'Word Form': { text: "Pay attention to using the correct form of a word (noun, verb, adjective).", link: "https://www.thoughtco.com/word-families-1211116" },
    'Sentence Structure': { text: "Practice writing complex sentences and avoiding run-ons or fragments.", link: "https://www.masterclass.com/articles/sentence-structure-guide" },
    'Vocabulary': { text: "Expand your vocabulary with academic word lists.", link: "https://www.eapfoundation.com/vocab/academic/" },
    'Spelling': { text: "Use a spell checker and keep a personal list of difficult words.", link: "#" },
    'Punctuation': { text: "Review the rules for commas, periods, and semicolons.", link: "https://www.thepunctuationguide.com/" },
    'Other Grammar': { text: "Refer to a comprehensive grammar guide for other issues.", link: "https://www.englishgrammar.org/" },
};

export const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz0d0qMfn5_9I19OiNJbm4rhaqxyDOQ0VfyiDjQ-f2K7drKvBWTW1xFQl5EYUi5rcSe/exec';

export const API_KEYS = [
    'AIzaSyCQesLcetapuc2bnOtFccyr_aO6COC3XPg',
    'AIzaSyBoMYgxyywvqYb2fQDaKZDUS_ywv6_ND20',
    'AIzaSyAzlaut68bAznLpLMlIngisgZ4m7an21T0',
    'AIzaSyBf69JwhRyU8BCN3oGTp3Skyh2BrBhNhCs',
    'AIzaSyCeOb-0BIaK7bouM0SJZL55JFyU_iMAhlQ',
    'AIzaSyDMG98NozRdcDI3jsqF4jG8xk29ocH-4Q4',
    'AIzaSyBYkcRL7LyeFgHF9Z3wAymV8GVfDKG0Gu4'
];

export const PRIMARY_MODEL = 'gemini-3-flash-preview';
export const BACKUP_MODELS = [
    'gemini-3.1-flash-lite-preview',
    'gemini-2.5-pro',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite'
];

export const ESSAY_STRUCTURE_TEMPLATE = `(Mở bài: Giới thiệu chủ đề và đưa ra quan điểm của bạn)

(Thân bài 1: Trình bày luận điểm đầu tiên)
- Câu chủ đề:
- Giải thích/Làm rõ:
- Ví dụ minh họa:

(Thân bài 2: Trình bày luận điểm thứ hai)
- Câu chủ đề:
- Giải thích/Làm rõ:
- Ví dụ minh họa:

(Kết bài: Tóm tắt lại các luận điểm và khẳng định lại quan điểm)`;

export const DETAILED_CHECKLIST_DATA = [
    {
        category: "Giai đoạn 1: Trước Khi Viết (Phân tích đề)",
        icon: "fas fa-lightbulb",
        items: [
            { id: "pre_1", text: "Đã đọc kỹ và gạch chân tất cả các từ khóa (keywords) trong câu hỏi chưa?" },
            { id: "pre_2", text: "Đã xác định đúng YÊU CẦU CỤ THỂ của đề chưa (e.g., discuss both views AND give your opinion)?" },
            { id: "pre_3", text: "Đã xác định đúng dạng bài chưa (Agree/Disagree, Discussion, Problem/Solution, Two-part question)?" },
            { id: "pre_4", text: "Đã brainstorm ít nhất 2 ý tưởng chính cho mỗi phần/quan điểm cần thảo luận chưa?" },
            { id: "pre_5", text: "Đã lên dàn ý (outline) chi tiết cho từng đoạn (Topic Sentence, Explanation, Example) chưa?" },
        ]
    },
    {
        category: "Giai đoạn 2: Cấu Trúc & Lập Luận (TA & CC)",
        icon: "fas fa-sitemap",
        items: [
            { id: "struct_1", text: "Mở bài đã paraphrase (diễn đạt lại) đề bài bằng từ ngữ của mình, TRÁNH chép lại nguyên văn chưa?" },
            { id: "struct_2", text: "Mở bài đã có một câu trả lời trực tiếp, rõ ràng cho câu hỏi (thesis statement) chưa?" },
            { id: "struct_3", text: "Mỗi đoạn thân bài có MỘT câu chủ đề (topic sentence) duy nhất, nêu rõ ý chính của đoạn đó không?" },
            { id: "struct_4", text: "Mỗi đoạn thân bài có được phát triển cân đối không (không có đoạn quá dài, đoạn quá ngắn)?" },
            { id: "struct_5", text: "Các luận điểm có được giải thích sâu, rõ ràng và có ví dụ CỤ THỂ, liên quan để hỗ trợ không?" },
            { id: "struct_6", text: "Đã dùng đa dạng và chính xác các từ/cụm từ nối (linking words) để chuyển ý mượt mà chưa (e.g., 'Furthermore', 'In contrast', 'As a result')?" },
            { id: "struct_7", text: "Kết bài chỉ tóm tắt lại các ý chính và khẳng định lại quan điểm, KHÔNG đưa thêm ý tưởng mới?" },
        ]
    }
];

export const ACADEMIC_PHRASES = {
    "Introduction": {
        "General Statements": ["It is often argued that...", "In recent years, it has become increasingly common for...", "Many people contend that..."],
        "Thesis Statements": ["This essay will argue that...", "This essay will first discuss... and then analyze...", "In my opinion, the advantages of... far outweigh the disadvantages."]
    },
    "Linking Points & Paragraphs": {
        "Adding Ideas": ["Furthermore...", "Moreover...", "In addition to this, another compelling point is...", "Additionally..."],
        "Contrasting Ideas": ["On the other hand...", "In contrast...", "However, it is also important to consider...", "Despite this..."],
        "Showing Results": ["As a result...", "Consequently...", "Therefore...", "For this reason..."]
    },
    "Giving Examples": {
        "Phrases": ["For instance...", "A case in point is...", "To illustrate this point...", "For example..."]
    },
    "Expressing Opinions": {
        "Phrases": ["From my perspective...", "I firmly believe that...", "It seems to me that...", "I would argue that..."]
    },
    "Conclusion": {
        "Phrases": ["In conclusion...", "To summarize...", "In summary, while there are valid arguments on both sides, I hold the view that...", "Overall, it is clear that..."]
    }
};
