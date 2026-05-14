
import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import WritingView from './components/views/WritingView';
import HistoryView from './components/views/HistoryView';
import ToastContainer from './components/common/ToastNotification';
import StudentInfoModal from './components/modals/StudentInfoModal';
import ResumeSessionModal from './components/modals/ResumeSessionModal';
import { View, StudentInfo, WritingConfig, TaskInfo, ToastInfo, HinResultPayload, HinInitPayload, SessionState } from './types';

export default function App() {
    const [activeView, setActiveView] = useState<View>(View.Writing);
    const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null);
    const [taskInfo, setTaskInfo] = useState<TaskInfo | null>(null);
    const [writingConfig, setWritingConfig] = useState<WritingConfig | null>(null);
    
    // Modals state
    const [isInitModalOpen, setIsInitModalOpen] = useState(false);
    const [showResumeModal, setShowResumeModal] = useState(false);
    
    // Data state
    const [savedSession, setSavedSession] = useState<SessionState | null>(null);
    const [toasts, setToasts] = useState<ToastInfo[]>([]);

    const dispatchToast = useCallback((message: string, type: 'success' | 'info' = 'info') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
    }, []);

    // Check for saved session on mount
    useEffect(() => {
        const saved = localStorage.getItem('hin_writing_task2_progress');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setSavedSession(parsed);
                setShowResumeModal(true);
            } catch (e) {
                console.error("Failed to parse saved session", e);
                setIsInitModalOpen(true);
            }
        } else {
            setIsInitModalOpen(true);
        }
    }, []);

    // --- CƠ CHẾ GIAO TIẾP VỚI HIN SYSTEM (window.opener) ---

    // 1. Lắng nghe dữ liệu khởi tạo (INPUT)
    useEffect(() => {
        const handleHinMessage = (event: MessageEvent) => {
            // Kiểm tra loại tin nhắn là 'init'
            if (event.data && event.data.type === 'init') {
                const payload = event.data.payload as HinInitPayload;
                
                console.log("📥 Received INIT payload from Opener:", payload);

                // Kiểm tra dữ liệu tối thiểu
                if (payload.prompt) {
                    const newStudentInfo: StudentInfo = {
                        name: payload.studentName || 'Học viên ẩn danh',
                        className: payload.className || 'Khách',
                        apiKey: payload.apiKey || null,
                        useSharedKeys: !payload.apiKey
                    };

                    const newTaskInfo: TaskInfo = {
                        question: payload.prompt,
                        assignmentId: payload.assignmentId || null,
                        taskType: payload.taskType || 'Task 2',
                        imageUrl: payload.imageUrl || null
                    };

                    const newConfig: WritingConfig = {
                        targetGrammarErrors: payload.writingConfig?.maxGrammarErrors || 8,
                        targetVocabErrors: payload.writingConfig?.maxVocabErrors || 10,
                        targetBandScore: payload.writingConfig?.targetBand || '6.5'
                    };

                    // Cập nhật State
                    setStudentInfo(newStudentInfo);
                    setTaskInfo(newTaskInfo);
                    setWritingConfig(newConfig);
                    
                    // Ghi đè session cũ, buộc làm bài mới theo đề được giao
                    setIsInitModalOpen(false); 
                    setShowResumeModal(false);
                    setSavedSession(null);
                    localStorage.removeItem('hin_writing_task2_progress');
                    
                    dispatchToast("Đã nhận dữ liệu bài tập từ hệ thống HIN!", "success");
                } else {
                    console.warn("Payload init thiếu tên hoặc đề bài.");
                }
            }
        };

        window.addEventListener('message', handleHinMessage);
        
        // Bắn tín hiệu 'READY' để báo cho Opener biết trang đã tải xong
        if (window.opener && !window.opener.closed) {
             try {
                window.opener.postMessage({ type: 'HIN_WRITING_READY' }, '*');
             } catch (e) {
                 console.warn("Could not notify opener", e);
             }
        }

        return () => window.removeEventListener('message', handleHinMessage);
    }, [dispatchToast]);

    // 2. Hàm gửi kết quả về lại cửa sổ cha (OUTPUT)
    const postResultsToOpener = useCallback((payload: HinResultPayload) => {
        // Xóa bộ nhớ đệm local khi nộp thành công
        localStorage.removeItem('hin_writing_task2_progress');
        
        if (window.opener && !window.opener.closed) {
            try {
                console.log("📤 Sending RESULTS to Opener:", payload);
                // '*' cho phép gửi tới bất kỳ origin nào. Trong production nên thay bằng domain HIN.
                window.opener.postMessage(payload, '*');
                dispatchToast("Đã đồng bộ kết quả về hệ thống HIN!", "success");
            } catch (error) {
                console.error("Failed to send message to opener:", error);
                dispatchToast("Không thể gửi kết quả về tab gốc.", "info");
            }
        } else {
            console.warn("Window opener not found or closed.");
        }
    }, [dispatchToast]);


    const handleStartSession = (student: StudentInfo, config: WritingConfig, task: TaskInfo) => {
        setStudentInfo(student);
        setWritingConfig(config);
        setTaskInfo(task);
        setIsInitModalOpen(false);
        setSavedSession(null);
        dispatchToast("Phiên làm bài đã sẵn sàng!", "success");
    };

    const handleResumeSession = () => {
        if (savedSession) {
            setStudentInfo({
                name: savedSession.name,
                className: savedSession.className,
                apiKey: savedSession.apiKey,
                useSharedKeys: savedSession.useSharedKeys
            });
            setTaskInfo({
                question: savedSession.question,
                assignmentId: savedSession.assignmentId
            });
            setWritingConfig({
                targetGrammarErrors: savedSession.targetGrammarErrors,
                targetVocabErrors: savedSession.targetVocabErrors,
                targetBandScore: savedSession.targetBandScore
            });
            setShowResumeModal(false);
            dispatchToast("Đã khôi phục bài làm trước đó!", "success");
        }
    };

    const handleStartAfresh = () => {
        localStorage.removeItem('hin_writing_task2_progress');
        setSavedSession(null);
        setShowResumeModal(false);
        setIsInitModalOpen(true);
    };

    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <ToastContainer toasts={toasts} />
            
            {showResumeModal && (
                <ResumeSessionModal 
                    onResume={handleResumeSession} 
                    onStartAfresh={handleStartAfresh} 
                />
            )}

            {isInitModalOpen && !showResumeModal && (
                <StudentInfoModal 
                    onStart={handleStartSession} 
                    onViewHistory={() => {
                        setIsInitModalOpen(false);
                        setActiveView(View.History);
                    }}
                />
            )}

            <main className="flex-grow pt-[100px] px-4 md:px-8 pb-10 flex gap-5 max-w-[1600px] mx-auto w-full">
                {/* Sidebar has been hidden during test as per requirements */}
                
                <section className="main-activity-content">
                    {studentInfo && taskInfo && writingConfig && activeView === View.Writing && (
                        <WritingView 
                            studentInfo={studentInfo}
                            writingConfig={writingConfig}
                            taskInfo={taskInfo}
                            onStartNewEssay={() => window.location.reload()}
                            savedSessionState={savedSession}
                            onResultsDisplayed={() => {}}
                            onSendToOpener={postResultsToOpener}
                        />
                    )}

                    {activeView === View.History && (
                        <HistoryView 
                            studentInfo={studentInfo || { name: 'Guest', className: '', apiKey: null, useSharedKeys: true }} 
                            onViewDetail={(entry) => {
                                setStudentInfo({ name: 'Guest', className: '', apiKey: null, useSharedKeys: true });
                                setWritingConfig({ targetGrammarErrors: 8, targetVocabErrors: 10, targetBandScore: '6.5' });
                                setTaskInfo({ question: entry.question, assignmentId: null });
                                // Format saved session for WritingView to display results
                                const reconstructedSession: SessionState = {
                                    name: 'Guest', className: '', apiKey: null, useSharedKeys: true,
                                    targetGrammarErrors: 8, targetVocabErrors: 10, targetBandScore: '6.5',
                                    question: entry.question, assignmentId: null,
                                    essayText: entry.essay, startTime: entry.date
                                };
                                setSavedSession(reconstructedSession);
                                // The history view sets the selected entry, which then triggers WritingView to show results.
                                // It might need to run a quick analysis script or the HistoryView logic needs to bypass it.
                                // For now, we will reload to prevent state mismatch, HistoryView has limited replay logic.
                                alert("Để xem chi tiết, vui lòng vào Google Sheet vì tính năng Replay bị hạn chế.");
                            }} 
                            onBack={() => {
                                setActiveView(View.Writing);
                                setIsInitModalOpen(true);
                            }}
                        />
                    )}
                </section>
            </main>
        </div>
    );
}
