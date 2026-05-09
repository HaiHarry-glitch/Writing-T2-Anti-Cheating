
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

export const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxm2CtanQQaPi64qGs4S1VnuArqBhxaujzH8XvkzNX_2iZNmM0Ve3cYjJfNEKD1Uh-pBA/exec';

export const API_KEYS = [
    'AIzaSyCZ-s4v-WIsiY6mYrhR2s9jB0oxLGWhevY', 'AIzaSyD09e_JvAy9275XejrQyE3D-bYnLR1q-QI',
    'AIzaSyCcUOyfkfEGwaJOfbcD4MskV_Qh3ya34Og', 'AIzaSyDawXXwyoi8Omb4mGwMiPFjIg8URc434lE',
    'AIzaSyB4qKc9R9ukXueWWaHP1cpbozSDOxfU8eE', 'AIzaSyAeNu9FQ8nHWrvyHrcGwE0fll8MhevSk5o',
    'AIzaSyBSOUpvb9nbEtM1shIuPdFz24PUotm7dZg', 'AIzaSyBasFRU8FwuUlgvUZOkWuvGFEoy2vhk9X8',
    'AIzaSyDats8MLukrHEXoD7_9q3jYrMfGlQynycQ', 'AIzaSyDfX4bGu3fgmygbZTyJ6Lb7va4m1_xgbk8',
    'AIzaSyBhDnDn2BrdB9m9r2pHfvyif2U_0xGoWBk', 'AIzaSyC2LJHnKc3y2CBXVhNM-5zcCrv__Zat2A4',
    'AIzaSyCWb9yydazVl98ktHhHwvgOvxVoMkUrHmo', 'AIzaSyCmY7aNoMwg2gZTo9ZMdgX29bpCPd0DjNE',
    'AIzaSyAQBgBafbTmV5vx-x1WI83qk3aB6hgH4qg', 'AIzaSyCLek90qtSac-Kw8wKmS9csnkHJ7UZoQ6M',
    'AIzaSyBrdY3Qcm_tTgGJxGFaebyC7WQjbUVyUWk', 'AIzaSyAT1-Z8aO6-Xa6pF1KUa2X95DH5kRjprso',
    'AIzaSyA9NkZ5gH9ICFtU8uqOA991FmJ0aXecMYI', 'AIzaSyALzPxGRPC4wH_v66IPH2qHQhnMKXJc5xg',
    'AIzaSyCntBUvoG07y4uNB94tycDTJ5ufJo1CM_Y', 'AIzaSyCg3SGAx2UvFPOVpcS21y8r4VZFh0qUb-Q',
    'AIzaSyDKYdMSymfZCUPb_G9YJKKghVhgvCiWYXo', 'AIzaSyB-NRdsYPb1ApNUWIIZgq0Q8OhkFT6s01c',
    'AIzaSyC_8pIrGOXdC_Rt29E7XoTP5MSABilY6AI', 'AIzaSyCKOOY2OcPHN4PXmK4Fc0avobR2SzOCoDM',
    'AIzaSyDddm7L24GZao-TpSEJH1vtSRcOhfu-PBo', 'AIzaSyAZDA03Wmt2hknSXoiIWCl-sUKIVo33pgI',
    'AIzaSyApbKS-pyoCuyYJyu4O5qnvZ81k_B0mqA4', 'AIzaSyDgdynmxWgxALwz_f0Uffzz9UfI5cPI5CE',
    'AIzaSyCWapPn2MWfv36TPJEviBmI0hE-NUQJax8', 'AIzaSyB-BvMPmGKJltQIn4INFelyKTWIFfl-SLU',
    'AIzaSyBcTFhAAFQ-apD3B-8ues7VqGUEFtJeNNI', 'AIzaSyATOhEm_SOy8-whFE16btpIZhA_zK8j1J4',
    'AIzaSyA-PFL6zdwqeVEr6lK91gBQYpaeV2K3R7U', 'AIzaSyAnQaPRgBHvc_MaFIu5pFYb8obmpRCAWNY',
    'AIzaSyDrRSd6M2YjWBOAyglugRPFZltikBYli9k', 'AIzaSyA7qyVsBufteehbqGcRVx0lumiun-GLdY4',
    'AIzaSyDQHFAb_FeGa93hQ0N1XLturs2A4luKxgw', 'AIzaSyBH0QS05BQWYSFozQ3Q7wwcn6DL7iHbfWc',
    'AIzaSyDydg4WjuxPVDRb5iW9ZPvWI7zNayqdDmo', 'AIzaSyCIDH1nH-EBss5lc-EwcSWn4QRQmJypwLw',
    'AIzaSyC8iDZIqRi3F9TfAUbgr2aJCOLQDdhs3jo', 'AIzaSyA8ZeazLhNh3BN4OXMExxjgvwELVd7Fw6Q',
    'AIzaSyBtonuwpu3DoV9BjRBLyGpF9f5aZwHRIOQ', 'AIzaSyAQB--JXxShHj3JB9NqJKjbdq2pF1kg2Qg',
    'AIzaSyADiRtqbtDNM-_-XbNo8lr6hPvZ3Ga3AXg', 'AIzaSyBCNFwL9dUWYe7z066QXi3o9WpcKHiYJSE',
    'AIzaSyBCfaBQiHEY1oZ3GCBOu_EjidZGiNXJHys', 'AIzaSyBKqh99Pf0cyOlHBhXMqEPVQ8J57zwX8as',
    'AIzaSyAOdQDPo2Ng5PmavjBjnYeUE2VeTADrpjg', 'AIzaSyBQuIgYryREzml0PModL17Kt9--ydQXg84',
    'AIzaSyBYaX9Qn3gmCUF6Ej-1LvU2L4AjyDemtoU', 'AIzaSyAHY-RimDfMBThPbvjSlw3g3MD0ZpCiZds',
    'AIzaSyBtr-QHhKBWhunJxIZlej4aTlwS40KQiNc', 'AIzaSyBq7Nqq_8DTxlMptC1yx2Nl4DQXHvz6yos',
    'AIzaSyAGBOZf4Fm4a7IzXHyQBqzncZFFveJNloA', 'AIzaSyBO_TzNv6ps0qdhJhAjRB2izkojrhhuokc',
    'AIzaSyBSyI0aX9wU1iPm6Jv78ZwXOgf1SoD8coY', 'AIzaSyC2EeB-MPIu2Llds3jvEDpwjIYOqt00I14',
    'AIzaSyCgSHsoZRzu8M1-ifgdYfw3hEVV5zjPzq8', 'AIzaSyD9cS8BMN0z75AFH5TqN6fB3-OJhNgB3NY',
    'AIzaSyCNVEUhtuuSvr6tOswKolhxjR1p11TdydQ', 'AIzaSyC4CXc3SN7ZCh1KqxkEEGA5f4RupcZ9RwQ',
    'AIzaSyAPqvq6yl3mSkfQQxvDCVMHNCOHivcJ92I', 'AIzaSyAiq9PpQs-M9FxGa5l7mXcixkYrD97kDT0',
    'AIzaSyDLFigacsBqjZcWkEMS9M8YZGim9kzbbD8', 'AIzaSyB1M92ro9G188SBFmU7figWLY27kKTXdto',
    'AIzaSyCRNLYTw3l1Em4uzd7XksLyTF88Hg6YWxU', 'AIzaSyARyMTbPZ2g-CZpBNGwtZhqP75hHxHVy4I',
    'AIzaSyC6KapDA5BmqeNlaOFW20a7U8_HBEakHTM', 'AIzaSyCX6J-c1XY34QlkXNDSrA_2JhMD_k4xKPI',
    'AIzaSyDMJPcHpASQpydwxFjm9Q0_2f0Fzr4g7nU', 'AIzaSyDFSrPA1nJTZn3oYSeZINRFaaNd5cM0C4A',
    'AIzaSyDr8qL4TQqrGOOvzpJUNuYc3_HcRZnuSo0', 'AIzaSyC0glfsURZ7e4jaf3AN7FOyBKhTGj_qoCI'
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
