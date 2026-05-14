import React, { useState, useEffect } from 'react';
import type { StudentInfo, WritingConfig, TaskInfo, QuestionBankItem } from '../../types';
import { SCRIPT_URL } from '../../constants';

interface StudentInfoModalProps {
    onStart: (studentInfo: StudentInfo, writingConfig: WritingConfig, taskInfo: TaskInfo) => void;
    onViewHistory: () => void;
}

const StudentInfoModal: React.FC<StudentInfoModalProps> = ({ onStart, onViewHistory }) => {
    const [email, setEmail] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [question, setQuestion] = useState('');
    const [topic, setTopic] = useState('');
    const [taskType, setTaskType] = useState('Task 2'); // 'Task 1' | 'Task 2'
    const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
    const [passwordInput, setPasswordInput] = useState('');
    
    const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
    const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);

    // Fetch questions from Google Sheet
    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const response = await fetch(`${SCRIPT_URL}?action=getQuestions`);
                if (response.ok) {
                    const data = await response.json();
                    if (data && data.questions) {
                        setQuestions(data.questions);
                    }
                }
            } catch (err) {
                console.error('Failed to fetch questions:', err);
            } finally {
                setIsLoadingQuestions(false);
            }
        };
        fetchQuestions();
    }, []);

    // We can keep default configurations hidden
    const targetGrammar = 8;
    const targetVocab = 10;
    const targetBand = '6.5';
    
    // Status state for explicit feedback
    const [testStatus, setTestStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error', message: string }>({ type: 'idle', message: '' });

    const topics = Array.from(new Set(questions.map(q => q.topic))).sort();

    const handleGetRandomQuestion = () => {
        const filtered = questions.filter(q => (topic ? q.topic === topic : true) && q.type === taskType);
        if (filtered.length > 0) {
            const randomIndex = Math.floor(Math.random() * filtered.length);
            setQuestion(filtered[randomIndex].content);
            const randomBtnUsage = JSON.parse(localStorage.getItem('randomBtnUsage') || '0');
            localStorage.setItem('randomBtnUsage', JSON.stringify(randomBtnUsage + 1));
        } else {
             dispatchToast("Không tìm thấy đề bài phù hợp trong ngân hàng dữ liệu.", "error");
        }
    };
    
    const handleSelectQuestion = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setQuestion(e.target.value);
    };

    const currentSelectedQuestionItem = questions.find(q => q.content === question);

    const [isAntiCheatDisabled, setIsAntiCheatDisabled] = useState(false);

    const handleUnlockAntiCheat = () => {
        setShowPasswordPrompt(true);
    };

    const submitPassword = () => {
        if (passwordInput === "nguyenvanhai") {
            setIsAntiCheatDisabled(true);
            sessionStorage.setItem('disableAntiCheat', 'true');
            dispatchToast("Đã TẮT tính năng chống gian lận! Bạn có thể dán (paste) và chuyển tab.", "success");
            setShowPasswordPrompt(false);
            setPasswordInput('');
        } else {
            dispatchToast("Sai mật khẩu!", "error");
        }
    };

    const cancelPassword = () => {
        setShowPasswordPrompt(false);
        setPasswordInput('');
    };

    const handleSubmit = async () => {
        if (!email) {
            alert('Vui lòng nhập email.');
            return;
        }
        if (!question) {
            alert('Vui lòng nhập hoặc chọn một Đề bài.');
            return;
        }

        try {
            if (document.documentElement.requestFullscreen) {
                await document.documentElement.requestFullscreen();
            }
        } catch (e) {
            console.log("Trình duyệt từ chối hoặc không hỗ trợ toàn màn hình:", e);
        }

        if (!isAntiCheatDisabled) {
            sessionStorage.removeItem('disableAntiCheat');
        }

        setTestStatus({ type: 'loading', message: 'Đang kiểm tra thông tin...' });

        let studentName = '';
        let className = '';

        try {
            const response = await fetch(`${SCRIPT_URL}?action=lookupEmail&email=${encodeURIComponent(email)}`);
            if (response.ok) {
                const data = await response.json();
                if (data && data.name) {
                    studentName = data.name;
                    className = data.class || '';
                } else {
                    setTestStatus({ type: 'error', message: 'Email chưa được đăng ký trong hệ thống!' });
                    dispatchToast("Email chưa được đăng ký. Vui lòng kiểm tra lại!", "error");
                    return;
                }
            } else {
                setTestStatus({ type: 'error', message: 'Lỗi phản hồi từ máy chủ.' });
                dispatchToast("Lỗi máy chủ khi xác thực email.", "error");
                return;
            }
        } catch (err) {
            console.warn("Lookup failed.", err);
            setTestStatus({ type: 'error', message: 'Lỗi kết nối. Vui lòng thử lại.' });
            dispatchToast("Lỗi kết nối tra cứu email.", "error");
            return;
        }
        
        setTestStatus({ type: 'idle', message: '' });

        const studentInfo: StudentInfo = { 
            name: studentName, 
            className: className, 
            apiKey: apiKey || null, 
            useSharedKeys: !apiKey 
        };
        
        const writingConfig: WritingConfig = {
            targetGrammarErrors: targetGrammar,
            targetVocabErrors: targetVocab,
            targetBandScore: targetBand,
        };
        
        const selectedQuestionData = questions.find(q => q.content === question);
        
        onStart(studentInfo, writingConfig, { 
            question, 
            assignmentId: null,
            taskType: selectedQuestionData?.type || taskType,
            imageUrl: selectedQuestionData?.imageUrl || null
        });
    };

    const dispatchToast = (message: string, type: 'error' | 'success' | 'info' = 'info') => {
        window.dispatchEvent(new CustomEvent('show-toast', { detail: { message, type } }));
    };

    return (
        <div className="modal-overlay" style={{background: 'rgba(0,0,0,0.8)'}}>
            <div className="modal-content" style={{maxWidth: '800px'}}>
                <h3>Luyện tập IELTS Writing Task 2</h3>
                <p>Vui lòng nhập email và đề bài để bắt đầu.</p>

                <div className="modal-grid" style={{marginTop: '20px'}}>
                    <div data-tour-id="step-1" style={{gridColumn: '1 / span 2'}}>
                        <label htmlFor="student-email">Email (Bắt buộc):</label>
                        <input type="email" id="student-email" value={email} onChange={e => setEmail(e.target.value)} className="blank-input" placeholder="nguyenvana@gmail.com" style={{width: '100%', marginBottom: '15px'}}/>

                        <label htmlFor="student-api-key">API Key (Tùy chọn cho tính năng chấm điểm AI):</label>
                        <p style={{fontSize: '0.85rem', color: 'var(--primary-color)', margin: '0 0 5px 0', fontStyle: 'italic'}}>
                            * Nếu bạn không có API Key, có thể điền mã <strong>24</strong> (Hệ thống có thể duyệt chậm do dùng chung).
                        </p>
                        <input type="password" id="student-api-key" value={apiKey} onChange={e => setApiKey(e.target.value)} className="blank-input" placeholder="Nhập Gemini API Key hoặc mã 24 (không bắt buộc)" style={{width: '100%', marginBottom: '15px'}}/>
                        
                        <div style={{display: 'flex', gap: '15px', marginBottom: '15px'}}>
                            <div style={{flex: 1}}>
                                <label>Loại Task:</label>
                                <select value={taskType} onChange={e => setTaskType(e.target.value)} style={{width: '100%', padding: '8px', fontSize: '1rem', borderRadius: '4px', border: '1px solid var(--border-color)'}}>
                                    <option value="Task 1">Task 1 (Có biểu đồ)</option>
                                    <option value="Task 2">Task 2 (Viết luận)</option>
                                </select>
                            </div>
                            <div style={{flex: 1}}>
                                <label>Chủ đề:</label>
                                <select id="topic-select" value={topic} onChange={e => setTopic(e.target.value)} disabled={isLoadingQuestions} style={{width: '100%', padding: '8px', fontSize: '1rem', borderRadius: '4px', border: '1px solid var(--border-color)'}}>
                                    <option value="">-- Tất cả chủ đề --</option>
                                    {topics.map(topicName => (
                                        <option key={topicName} value={topicName}>{topicName}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <label htmlFor="task2-question" data-tour-id="step-2">Câu hỏi (Đề bài):</label>
                        <div style={{display: 'flex', gap: '10px', marginBottom: '10px'}}>
                            <select 
                                value={question} 
                                onChange={handleSelectQuestion}
                                style={{flex: 2, padding: '8px', fontSize: '1rem', borderRadius: '4px', border: '1px solid var(--border-color)'}}
                                disabled={isLoadingQuestions}
                            >
                                <option value="">-- Chọn đề từ ngân hàng --</option>
                                {questions.filter(q => (topic ? q.topic === topic : true) && q.type === taskType).map((q, idx) => (
                                    <option key={idx} value={q.content}>{String(q.content).length > 80 ? String(q.content).substring(0, 80) + '...' : q.content}</option>
                                ))}
                            </select>
                            <button onClick={handleGetRandomQuestion} disabled={isLoadingQuestions} style={{flex: 1, padding: '10px', backgroundColor: 'var(--hin-gold-dark)', border: 'none', color: '#333', fontWeight: 'bold', borderRadius: '4px', cursor: 'pointer'}}>
                                Lấy ngẫu nhiên
                            </button>
                        </div>
                        <textarea id="task2-question" value={question} onChange={e => setQuestion(e.target.value)} placeholder="Nhập đề bài của bạn ở đây..."></textarea>
                        
                        {taskType === 'Task 1' && currentSelectedQuestionItem?.imageUrl && (
                            <div style={{marginTop: '15px'}}>
                                <label>Hình ảnh đính kèm:</label>
                                <img src={currentSelectedQuestionItem.imageUrl} alt="Biểu đồ Task 1" style={{maxWidth: '100%', maxHeight: '400px', display: 'block', marginTop: '10px', border: '1px solid #ddd', borderRadius: '8px'}} />
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#ffeeba', color: '#856404', borderRadius: '8px', border: '1px solid #ffeeba' }}>
                    <strong>Quy chế thi & Cảnh báo gian lận:</strong>
                    <ul style={{ paddingLeft: '20px', marginTop: '10px' }}>
                        <li>Thời gian làm bài: <strong>60 phút</strong>. Hết thời gian bài sẽ tự động nộp.</li>
                        <li><strong>Cấm copy/paste (Ctrl+V)</strong> nội dung từ bên ngoài.</li>
                        <li><strong>Tính năng Chống gian lận:</strong> Hệ thống cảnh báo nếu chuyển tab / trượt chuột ra màn hình ngoài. Vi phạm <strong>3 lần</strong> sẽ tự hủy bài.</li>
                        <li><strong>Chế độ Toàn màn hình:</strong> Trình duyệt sẽ bật chế độ toàn màn hình. <strong>NẾU THOÁT TOÀN MÀN HÌNH, BÀI THI SẼ TỰ HỦY NGAY.</strong></li>
                    </ul>
                </div>

                {testStatus.type !== 'idle' && (
                    <div style={{marginTop: '15px', fontWeight: 'bold', textAlign: 'center', color: testStatus.type === 'error' ? 'red' : 'var(--hin-blue)'}}>
                        {testStatus.type === 'loading' ? <i className="fas fa-spinner fa-spin mr-2"></i> : <i className="fas fa-exclamation-circle mr-2"></i>}
                        {' '}{testStatus.message}
                    </div>
                )}

                <div className="modal-actions grid-col-span-2" data-tour-id="step-4" style={{ alignItems: 'center', marginTop: '25px', display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        {showPasswordPrompt ? (
                            <div style={{ display: 'flex', gap: '5px' }}>
                                <input 
                                    type="password" 
                                    value={passwordInput} 
                                    onChange={(e) => setPasswordInput(e.target.value)} 
                                    placeholder="Nhập mật khẩu..." 
                                    style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                                    onKeyDown={(e) => { if (e.key === 'Enter') submitPassword() }}
                                    autoFocus
                                />
                                <button onClick={submitPassword} className="btn btn-secondary" style={{ padding: '8px 15px' }}>OK</button>
                                <button onClick={cancelPassword} className="btn" style={{ padding: '8px 15px', backgroundColor: '#e2e3e5', color: '#333' }}>Hủy</button>
                            </div>
                        ) : (
                            <button id="gv-unlock-btn" onClick={handleUnlockAntiCheat} className="btn btn-secondary" style={{ backgroundColor: isAntiCheatDisabled ? 'var(--highlight-grammar)' : '#e2e3e5' }}>
                                <i className={isAntiCheatDisabled ? "fas fa-lock-open mr-1" : "fas fa-lock mr-1"}></i> {isAntiCheatDisabled ? "Đã tắt chống GL" : "GV: Mở khóa"}
                            </button>
                        )}
                        <button onClick={onViewHistory} className="btn" style={{ backgroundColor: 'var(--hin-blue)'}}>
                            <i className="fas fa-history mr-2"></i> Lịch sử làm bài
                        </button>
                    </div>
                    <button id="start-exam-btn" onClick={handleSubmit} className="btn" style={{ fontSize: '1.1rem', padding: '12px 30px' }}>
                        Vào Làm Bài
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StudentInfoModal;