
import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { getModelEssay } from '../../services/geminiService';
import { StudentInfo } from '../../types';

interface ModelEssayModalProps {
    show: boolean;
    onClose: () => void;
    question: string;
    studentInfo: StudentInfo;
}

const ModelEssayModal: React.FC<ModelEssayModalProps> = ({ show, onClose, question, studentInfo }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [essay, setEssay] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (show && !essay && !isLoading) {
            const fetchEssay = async () => {
                setIsLoading(true);
                setError('');
                try {
                    const result = await getModelEssay(question, studentInfo.apiKey);
                    setEssay(result.essay);
                } catch (err: any) {
                    console.error("Failed to fetch model essay:", err);
                    setError("Rất tiếc, không thể tạo bài viết mẫu vào lúc này. Vui lòng thử lại sau.");
                } finally {
                    setIsLoading(false);
                }
            };
            fetchEssay();
        }
    }, [show, essay, isLoading, question]);

    return (
        <Modal show={show} onClose={onClose} maxWidth="max-w-3xl">
            <div className="p-2">
                <h3 className="flex items-center gap-3">
                    <i className="fas fa-graduation-cap text-hin-gold-dark"></i> 
                    Bài viết Mẫu (Band 8.0+)
                </h3>
                <p className="history-question my-4 p-3 bg-gray-100 rounded italic">
                    <strong>Đề bài:</strong> {question}
                </p>

                {isLoading && (
                    <div className="text-center py-12">
                        <div className="spinner mx-auto"></div>
                        <p className="mt-4 font-medium text-hin-blue">Giám khảo AI đang soạn bài mẫu cho bạn...</p>
                    </div>
                )}
                
                {error && <p className="text-danger-color text-center p-4 bg-red-50 rounded">{error}</p>}
                
                {essay && (
                    <div className="model-essay-content whitespace-pre-wrap max-h-[50vh] overflow-y-auto bg-gray-50 p-6 rounded-lg border border-gray-200 leading-relaxed shadow-inner">
                        {essay}
                    </div>
                )}

                <div className="modal-actions mt-6 border-t pt-4">
                    <button className="btn w-full md:w-auto" onClick={onClose}>Đóng</button>
                </div>
            </div>
        </Modal>
    );
};

export default ModelEssayModal;
