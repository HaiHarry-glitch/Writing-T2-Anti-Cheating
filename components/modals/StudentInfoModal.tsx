import React, { useState } from 'react';
import type { StudentInfo, WritingConfig, TaskInfo } from '../../types';
import { questionBank as defaultQuestionBank } from '../../constants';
import { sendTestSubmission } from '../../services/sheetService';

interface StudentInfoModalProps {
    questionBank: Record<string, string[]>;
    onStart: (studentInfo: StudentInfo, writingConfig: WritingConfig, taskInfo: TaskInfo) => void;
    onViewHistory: () => void;
}

const StudentInfoModal: React.FC<StudentInfoModalProps> = ({ questionBank, onStart, onViewHistory }) => {
    const [email, setEmail] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [question, setQuestion] = useState('');
    const [topic, setTopic] = useState('');
    const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
    const [passwordInput, setPasswordInput] = useState('');
    
    // We can keep default configurations hidden
    const targetGrammar = 8;
    const targetVocab = 10;
    const targetBand = '6.5';
    
    // Status state for explicit feedback
    const [testStatus, setTestStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error', message: string }>({ type: 'idle', message: '' });

    const handleGetRandomQuestion = () => {
        let questions: string[] = [];
        if (topic && questionBank[topic]) {
            questions = questionBank[topic];
        } else {
            questions = Object.values(defaultQuestionBank).reduce<string[]>((acc, val) => acc.concat(val), []);
        }
        if (questions.length > 0) {
            const randomIndex = Math.floor(Math.random() * questions.length);
            setQuestion(questions[randomIndex]);
            const randomBtnUsage = JSON.parse(localStorage.getItem('randomBtnUsage') || '0');
            localStorage.setItem('randomBtnUsage', JSON.stringify(randomBtnUsage + 1));
        }
    };
    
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

        let studentName = email.split('@')[0];
        let className = '';

        try {
            const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxm2CtanQQaPi64qGs4S1VnuArqBhxaujzH8XvkzNX_2iZNmM0Ve3cYjJfNEKD1Uh-pBA/exec';
            const response = await fetch(`${SCRIPT_URL}?action=lookupEmail&email=${encodeURIComponent(email)}`);
            if (response.ok) {
                const data = await response.json();
                if (data && data.name) {
                    studentName = data.name;
                    className = data.class || '';
                }
            }
        } catch (err) {
            console.warn("Lookup failed. Falling back to email prefix.", err);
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
        onStart(studentInfo, writingConfig, { question, assignmentId: null });
    };

    const dispatchToast = (message: string, type: 'success' | 'info' = 'info') => {
        window.dispatchEvent(new CustomEvent('show-toast', { detail: { message, type } }));
    };

    const handleTestSubmit = async () => {
        if (testStatus.type === 'loading') return;
        
        setTestStatus({ type: 'loading', message: 'Đang gửi...' });
        // Also show toast for consistency
        dispatchToast('Đang gửi tín hiệu kiểm tra tới Server...', 'info');
        
        try {
            await sendTestSubmission();
            setTestStatus({ type: 'success', message: 'Đã gửi thành công!' });
            dispatchToast('Đã gửi xong! Hãy kiểm tra Google Sheet của bạn.', 'success');
        } catch (error: any) {
            console.error("Test submission failed:", error);
            const errorMsg = error.message === 'Failed to fetch' 
                ? 'Lỗi mạng hoặc bị chặn (CORS/AdBlock).' 
                : 'Không gửi được dữ liệu.';
            setTestStatus({ type: 'error', message: errorMsg });
            dispatchToast('Lỗi kết nối mạng. Không gửi được.', 'info');
        }
    };


    return (
        <div className="modal-overlay" style={{background: 'rgba(0,0,0,0.8)'}}>
            <div className="modal-content">
                <h3>Luyện tập IELTS Writing Task 2</h3>
                <p>Vui lòng nhập email và đề bài để bắt đầu.</p>

                <div className="modal-grid" style={{marginTop: '20px'}}>
                    <div data-tour-id="step-1" style={{gridColumn: '1 / span 2'}}>
                        <label htmlFor="student-email">Email (Bắt buộc):</label>
                        <input type="email" id="student-email" value={email} onChange={e => setEmail(e.target.value)} className="blank-input" placeholder="nguyenvana@gmail.com" style={{width: '100%', marginBottom: '15px'}}/>

                        <label htmlFor="student-api-key">API Key (Tùy chọn cho tính năng chấm điểm AI):</label>
                        <input type="password" id="student-api-key" value={apiKey} onChange={e => setApiKey(e.target.value)} className="blank-input" placeholder="Nhập Gemini API Key của bạn (không bắt buộc)" style={{width: '100%', marginBottom: '15px'}}/>

                        <label htmlFor="task2-question" data-tour-id="step-2">Câu hỏi (Đề bài) Task 2:</label>
                        <div>
                            <select id="topic-select" value={topic} onChange={e => setTopic(e.target.value)} style={{width: '100%', padding: '8px', fontSize: '1rem', borderRadius: '4px', border: '1px solid var(--border-color)'}}>
                                <option value="">-- Chọn chủ đề (hoặc để trống để lấy ngẫu nhiên) --</option>
                                {Object.keys(questionBank).map(topicName => (
                                    <option key={topicName} value={topicName}>{topicName}</option>
                                ))}
                            </select>
                            <button onClick={handleGetRandomQuestion} style={{width: '100%', padding: '10px', marginTop: '10px', backgroundColor: 'var(--hin-gold-dark)', border: 'none', color: '#333', fontWeight: 'bold', borderRadius: '4px', cursor: 'pointer'}}>Lấy một đề bài ngẫu nhiên</button>
                        </div>
                        <textarea id="task2-question" value={question} onChange={e => setQuestion(e.target.value)} placeholder="Nhập đề bài của bạn ở đây..."></textarea>
                    </div>
                </div>

                <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#ffeeba', color: '#856404', borderRadius: '8px', border: '1px solid #ffeeba' }}>
                    <strong>Quy chế thi & Cảnh báo gian lận:</strong>
                    <ul style={{ paddingLeft: '20px', marginTop: '10px' }}>
                        <li>Thời gian làm bài: <strong>60 phút</strong>. Hết thời gian bài sẽ tự động nộp.</li>
                        <li><strong>Cấm copy/paste (Ctrl+V)</strong> nội dung từ bên ngoài.</li>
                        <li><strong>Tính năng Chống gian lận:</strong> Hệ thống cảnh báo nếu chuyển tab / trượt chuột ra màn hình ngoài. Vi phạm <strong>3 lần</strong> sẽ tự hủy bài.</li>
                        <li><strong>Chế độ Toàn màn hình:</strong> Trình duyệt sẽ bật chế độ toàn màn hình. <strong>NẾU THOÁT TOÀN MÀN HÌNH, BÀI THI SẼ TỰ HỦY NGAY.</strong></li>
                        <li><strong>Điều kiện nộp bài & Chấm điểm:</strong>
                            <ul style={{ paddingLeft: '15px', listStyleType: 'circle', marginTop: '5px'}}>
                                <li>Phải làm đủ <strong>ít nhất 4 đoạn văn</strong>.</li>
                                <li><strong>Mỗi đoạn thân bài</strong> (đoạn 2 & 3) phải dài <strong>từ 100 từ trở lên</strong>.</li>
                                <li>Bài làm sẽ bị TỪ CHỐI nếu sai <strong>quá 11 lỗi</strong> (Ngữ pháp + Từ vựng gộp lại phải dưới 12).</li>
                            </ul>
                        </li>
                    </ul>
                </div>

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