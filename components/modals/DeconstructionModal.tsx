
import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { getSentenceDeconstruction } from '../../services/geminiService';
import { StudentInfo, SentenceDeconstruction } from '../../types';

interface DeconstructionModalProps {
    show: boolean;
    onClose: () => void;
    sentence: string;
    studentInfo: StudentInfo;
}

const DeconstructionModal: React.FC<DeconstructionModalProps> = ({ show, onClose, sentence, studentInfo }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [data, setData] = useState<SentenceDeconstruction | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (show && sentence) {
            const fetchDeconstruction = async () => {
                setIsLoading(true);
                setError('');
                setData(null);
                try {
                    const result = await getSentenceDeconstruction(sentence, studentInfo.apiKey);
                    setData(result);
                } catch (err: any) {
                    console.error("Failed to fetch sentence deconstruction:", err);
                    setError("Không thể phân tích câu này. Vui lòng thử lại sau.");
                } finally {
                    setIsLoading(false);
                }
            };
            fetchDeconstruction();
        }
    }, [show, sentence]);

    return (
        <Modal show={show} onClose={onClose} maxWidth="max-w-2xl">
            <div className="p-2">
                <h3 className="flex items-center gap-3">
                    <i className="fas fa-microscope text-hin-blue"></i> 
                    Giải phẫu Cấu trúc Câu
                </h3>
                <p className="my-4 p-3 bg-blue-50 border-l-4 border-hin-blue rounded italic text-hin-blue">
                    <strong>Câu gốc:</strong> "{sentence}"
                </p>
                
                {isLoading && (
                    <div className="text-center py-10">
                        <div className="spinner-small mx-auto"></div>
                        <p className="mt-4">Đang phân tích các thành phần ngữ pháp...</p>
                    </div>
                )}

                {error && <p className="text-danger-color text-center p-4 bg-red-50 rounded">{error}</p>}
                
                {data && (
                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                        <table className="deconstruction-table w-full">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="p-3 text-left">Thành phần (Phrase/Word)</th>
                                    <th className="p-3 text-left">Chức năng (Grammatical Function)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.components.map((comp, index) => (
                                    <tr key={index} className="border-t border-gray-100 hover:bg-gray-50">
                                        <td className="p-3 font-medium text-hin-blue">{comp.part}</td>
                                        <td className="p-3 text-gray-700">{comp.function}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="modal-actions mt-6">
                    <button className="btn" onClick={onClose}>Hoàn tất</button>
                </div>
            </div>
        </Modal>
    );
};

export default DeconstructionModal;
