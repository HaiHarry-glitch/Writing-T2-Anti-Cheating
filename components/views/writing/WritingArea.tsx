import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { StudentInfo, WritingConfig, TaskInfo, SessionState } from '../../../types';
import ConfirmationModal from '../../modals/ConfirmationModal';

interface WritingAreaProps {
    taskQuestion: string;
    onSubmit: (essayText: string, isAutoSubmit?: boolean) => void;
    startTimeRef: React.MutableRefObject<Date | null>;
    savedSessionState: SessionState | null;
    studentInfo: StudentInfo;
    writingConfig: WritingConfig;
    taskInfo: TaskInfo;
    isSubmitting: boolean;
}

const LOCAL_STORAGE_KEY = 'hin_writing_task2_progress';

const WritingArea: React.FC<WritingAreaProps> = ({ taskQuestion, onSubmit, startTimeRef, savedSessionState, studentInfo, writingConfig, taskInfo, isSubmitting }) => {
    const [essayText, setEssayText] = useState('');
    const [wordCount, setWordCount] = useState(0);
    const [timer, setTimer] = useState('60:00');
    const [timerColor, setTimerColor] = useState('var(--hin-blue)');
    const [isConfirmModalVisible, setIsConfirmModalVisible] = useState(false);
    const [antiCheatOverlay, setAntiCheatOverlay] = useState<{message: string, count: number} | null>(null);
    const [submissionError, setSubmissionError] = useState<string | null>(null);
    
    const timerIntervalRef = useRef<number | null>(null);
    const cheatCountRef = useRef(0);
    const milestonesRef = useRef({ w100: false, w250: false, t20: false });
    const essayTextRef = useRef(essayText);
    
    useEffect(() => {
        essayTextRef.current = essayText;
    }, [essayText]);

    const dispatchToast = (message: string, type: 'success' | 'info' = 'info') => {
        window.dispatchEvent(new CustomEvent('show-toast', { detail: { message, type } }));
    };

    const startTimer = useCallback((durationInSeconds: number) => {
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

        let remaining = durationInSeconds;
        timerIntervalRef.current = window.setInterval(() => {
            const minutes = Math.floor(remaining / 60);
            const seconds = remaining % 60;
            
            setTimer(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);

            if (remaining < 300) setTimerColor('var(--danger-color)');
            else if (remaining < 600) setTimerColor('var(--warning-color)');
            else setTimerColor('var(--hin-blue)');

            if (remaining === (taskInfo.taskType === 'Task 1' ? 10 * 60 : 20 * 60) && !milestonesRef.current.t20) {
                dispatchToast("Bạn đã đi được nửa chặng đường! Tiếp tục tập trung nào.");
                milestonesRef.current.t20 = true;
            }

            if (--remaining < 0) {
                if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
                dispatchToast("Đã hết giờ! Bài làm của bạn sẽ được nộp tự động.", "info");
                if (!isSubmitting) onSubmit(essayTextRef.current, true);
            }
        }, 1000);
    }, [onSubmit, isSubmitting, taskInfo.taskType]);

    const saveProgress = useCallback(() => {
        if (!studentInfo || !startTimeRef.current || isSubmitting) return;
        const stateToSave: SessionState = {
            ...studentInfo,
            ...writingConfig,
            ...taskInfo,
            essayText: essayText,
            startTime: startTimeRef.current.toISOString(),
        };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stateToSave));
    }, [essayText, studentInfo, writingConfig, taskInfo, startTimeRef, isSubmitting]);
    
    useEffect(() => {
        if (savedSessionState) {
            setEssayText(savedSessionState.essayText);
            startTimeRef.current = new Date(savedSessionState.startTime);
            const elapsedTime = Math.round((new Date().getTime() - startTimeRef.current.getTime()) / 1000);
            const timeLimitInSeconds = taskInfo.taskType === 'Task 1' ? 20 * 60 : 60 * 60;
            const remainingTime = timeLimitInSeconds - elapsedTime;
            startTimer(remainingTime > 0 ? remainingTime : 0);
        } else {
            startTimeRef.current = new Date();
            const timeLimitInSeconds = taskInfo.taskType === 'Task 1' ? 20 * 60 : 60 * 60;
            startTimer(timeLimitInSeconds);
        }

        return () => {
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        };
    }, [startTimer, savedSessionState, startTimeRef]);

    useEffect(() => {
        const words = essayText.trim() === '' ? 0 : essayText.trim().split(/\s+/).length;
        setWordCount(words);

        const saveTimeout = setTimeout(saveProgress, 500); // Debounce saving
        return () => clearTimeout(saveTimeout);
    }, [essayText, saveProgress]);
    
    useEffect(() => {
        const isAntiCheatDisabled = sessionStorage.getItem('disableAntiCheat') === 'true';

        const onPaste = (e: ClipboardEvent) => {
            if (!isAntiCheatDisabled) {
                dispatchToast("CẢNH BÁO: CHỨC NĂNG DÁN (PASTE) ĐÃ BỊ KHOÁ TRONG QUY CHẾ THI!", "info");
                e.preventDefault();
            }
        };
        
        const onKeyDown = (e: KeyboardEvent) => {
            if (!isAntiCheatDisabled && (e.ctrlKey || e.metaKey) && (e.key === 'v' || e.key === 'V')) {
                dispatchToast("CẢNH BÁO: CHỨC NĂNG DÁN (PASTE) ĐÃ BỊ KHOÁ TRONG QUY CHẾ THI!", "info");
                e.preventDefault();
            }
        };

    // ... inside useEffect, update cheat detection
        const triggerCheatWarning = (reason: string, fatal: boolean = false) => {
            const newCount = fatal ? 3 : cheatCountRef.current + 1;
            cheatCountRef.current = newCount;
            if (newCount >= 3) {
                setAntiCheatOverlay({ message: `CẢNH BÁO VI PHẠM: ${reason}. BÀI THI BỊ HỦY!`, count: newCount });
                localStorage.removeItem(LOCAL_STORAGE_KEY);
                setTimeout(() => window.location.reload(), 5000);
            } else {
                setAntiCheatOverlay({ message: `CẢNH BÁO VI PHẠM: ${reason} (Lần ${newCount}/3)`, count: newCount });
            }
        };

        const onVisibilityChange = () => {
            if (!isAntiCheatDisabled && document.hidden) {
                triggerCheatWarning('BẠN VỪA RỜI KHỎI TAB/ỨNG DỤNG LÀM BÀI');
            }
        };

        const onMouseLeave = (e: MouseEvent) => {
            if (isAntiCheatDisabled) return;
            // Ignore if mouse leaves onto tooltips, only trigger if it exits viewport
            if (e.clientY <= 0 || e.clientX <= 0 || (e.clientX >= window.innerWidth || e.clientY >= window.innerHeight)) {
                triggerCheatWarning('BẠN VỪA DI CHUỘT RA KHỎI KHUNG HÌNH LÀM BÀI');
            }
        };

        const onFullscreenChange = () => {
            if (!isAntiCheatDisabled && !document.fullscreenElement) {
                triggerCheatWarning('BẠN VỪA THOÁT CHẾ ĐỘ TOÀN MÀN HÌNH', true);
            }
        };

        const textarea = document.getElementById('essay-input');
        if (textarea) {
            textarea.addEventListener('paste', onPaste as EventListener);
            textarea.addEventListener('keydown', onKeyDown as EventListener);
        }
        document.addEventListener('visibilitychange', onVisibilityChange);
        document.addEventListener('mouseleave', onMouseLeave);
        document.addEventListener('fullscreenchange', onFullscreenChange);

        return () => {
            if (textarea) {
                textarea.removeEventListener('paste', onPaste as EventListener);
                textarea.removeEventListener('keydown', onKeyDown as EventListener);
            }
            document.removeEventListener('visibilitychange', onVisibilityChange);
            document.removeEventListener('mouseleave', onMouseLeave);
            document.removeEventListener('fullscreenchange', onFullscreenChange);
        };
    }, []);
    
    const handleSubmitClick = () => {
        const totalWords = essayText.trim().split(/\s+/).filter(Boolean).length;
        const isTask1 = taskInfo.taskType === 'Task 1';
        const minWords = isTask1 ? 141 : 250; // User required "Trên 140 từ" -> 141+ cho vòng kiểm tra
        
        if (totalWords < minWords) {
            setSubmissionError(`Bài viết của bạn mới có ${totalWords} từ. Cần đạt tối thiểu ${isTask1 ? 'trên 140' : '250'} từ.`);
            return;
        }

        if (!isTask1) {
            const paragraphs = essayText.trim().split(/\n+/).filter(p => p.trim() !== '');
            if (paragraphs.length < 4) {
                setSubmissionError(`Bài viết của bạn đang có ${paragraphs.length} đoạn. Cần chia thành ít nhất 4 đoạn văn (Mở đầu, 2 đoạn thân, Kết luận). Dùng phím Enter để xuống dòng.`);
                return;
            }

            // Check lengths of body paragraphs (1st paragraph = Intro, last paragraph = Conclusion, bodies in between)
            if (paragraphs.length >= 4) {
                const body1Words = paragraphs[1].trim().split(/\s+/).filter(Boolean).length;
                const body2Words = paragraphs[2].trim().split(/\s+/).filter(Boolean).length;
                if (body1Words < 100 || body2Words < 100) {
                    setSubmissionError(`Mỗi đoạn thân bài phải dài từ 100 từ trở lên! Hiện tại phân tích của bạn bị quá ngắn: \n- Thân bài 1 (đoạn 2): ${body1Words} từ \n- Thân bài 2 (đoạn 3): ${body2Words} từ.`);
                    return;
                }
            }
        }
        
        setIsConfirmModalVisible(true);
    };
    
    const handleConfirmSubmit = () => {
        setIsConfirmModalVisible(false);
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        onSubmit(essayText, false);
    };

    return (
        <div className="activity-container" style={{ position: 'relative' }}>
            {submissionError && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(255, 193, 7, 0.95)',
                    color: '#333',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 9999,
                    padding: '20px',
                    textAlign: 'center'
                }}>
                    <i className="fas fa-exclamation-circle" style={{ fontSize: '100px', marginBottom: '30px', color: '#c69500' }}></i>
                    <h1 style={{ fontSize: '40px', fontWeight: 'bold', marginBottom: '20px' }}>KHÔNG ĐỦ ĐIỀU KIỆN LÝ THUYẾT</h1>
                    <p style={{ fontSize: '24px', maxWidth: '800px', marginBottom: '40px', whiteSpace: 'pre-line' }}>{submissionError}</p>
                    
                    <button 
                        onClick={() => setSubmissionError(null)}
                        style={{
                            padding: '15px 40px',
                            fontSize: '20px',
                            fontWeight: 'bold',
                            backgroundColor: '#333',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}
                    >
                        TÔI ĐÃ HIỂU, ĐỂ TÔI SỬA LẠI BÀI
                    </button>
                </div>
            )}
            {antiCheatOverlay && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(220, 53, 69, 0.95)',
                    color: 'white',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 9999,
                    padding: '20px',
                    textAlign: 'center'
                }}>
                    <i className="fas fa-exclamation-triangle" style={{ fontSize: '100px', marginBottom: '30px' }}></i>
                    <h1 style={{ fontSize: '40px', fontWeight: 'bold', marginBottom: '20px' }}>PHÁT HIỆN GIAN LẬN!</h1>
                    <p style={{ fontSize: '24px', maxWidth: '800px', marginBottom: '40px' }}>{antiCheatOverlay.message}</p>
                    
                    {antiCheatOverlay.count < 3 && (
                        <button 
                            onClick={() => setAntiCheatOverlay(null)}
                            style={{
                                padding: '15px 40px',
                                fontSize: '20px',
                                fontWeight: 'bold',
                                backgroundColor: 'white',
                                color: '#dc3545',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                            }}
                        >
                            TÔI ĐÃ HIỂU, QUAY LẠI LÀM BÀI
                        </button>
                    )}
                </div>
            )}
            <ConfirmationModal
                show={isConfirmModalVisible}
                onClose={() => setIsConfirmModalVisible(false)}
                onConfirm={handleConfirmSubmit}
                title="Xác nhận Nộp bài"
                message="Bạn có chắc chắn muốn nộp bài không? Bạn sẽ không thể chỉnh sửa sau khi nộp."
                confirmText="Nộp bài"
                cancelText="Xem lại"
            />
            <div className="writing-environment">
                <div className="stats-group">
                    <div id="timer" style={{color: timerColor}}>
                        {timer}
                    </div>
                    <div className="word-count-container">
                        <div id="word-count">{wordCount} / {taskInfo.taskType === 'Task 1' ? '140+' : '250+'} từ</div>
                        <div className="word-count-progress-container">
                            <div 
                                className={`word-count-progress-bar ${wordCount > (taskInfo.taskType === 'Task 1' ? 140 : 249) ? 'complete' : ''}`}
                                style={{ width: `${Math.min(100, (wordCount / (taskInfo.taskType === 'Task 1' ? 140 : 250)) * 100)}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
                <button onClick={handleSubmitClick} className="btn" disabled={isSubmitting}>
                    {isSubmitting ? "Đang chấm..." : "Nộp bài"}
                </button>
            </div>
            
            <div id="question-display">
                <p style={{ margin: 0 }}>{taskQuestion}</p>
                {taskInfo.imageUrl && (
                    <div style={{ marginTop: '15px', textAlign: 'center' }}>
                        <img 
                            src={taskInfo.imageUrl} 
                            alt="Task 1 Reference" 
                            style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '4px' }} 
                            referrerPolicy="no-referrer"
                        />
                    </div>
                )}
            </div>

            <textarea 
                id="essay-input"
                value={essayText}
                onChange={e => setEssayText(e.target.value)}
                spellCheck="false" 
                placeholder="Bắt đầu viết bài luận của bạn ở đây..."
                disabled={isSubmitting}
            />
        </div>
    );
};

export default WritingArea;
