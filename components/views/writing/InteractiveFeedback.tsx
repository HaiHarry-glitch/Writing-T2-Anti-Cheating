import React, { useState, useEffect, useMemo } from 'react';
import ReactDOM from 'react-dom';
import type { ErrorAnalysisItem, ParagraphFeedback } from '../../../types';
import { generateAudioFeedback } from '../../../services/geminiService';

interface InteractiveFeedbackProps {
    essayText: string;
    errors: ErrorAnalysisItem[];
    paragraphFeedback?: ParagraphFeedback[];
    apiKey?: string | null;
}

interface TooltipState {
    visible: boolean;
    content: React.ReactNode;
    top: number;
    left: number;
}

const Tooltip: React.FC<TooltipState> = ({ visible, content, top, left }) => {
    const tooltipRoot = document.getElementById('feedback-tooltip-root');
    if (!tooltipRoot || !visible) return null;

    return ReactDOM.createPortal(
        <div 
            id="feedback-tooltip"
            className={visible ? 'visible' : ''}
            style={{ top: `${top}px`, left: `${left}px`, zIndex: 9999 }}
            onClick={(e) => e.stopPropagation()}
        >
            {content}
        </div>,
        tooltipRoot
    );
};

const InteractiveFeedback: React.FC<InteractiveFeedbackProps> = ({ essayText, errors, paragraphFeedback, apiKey }) => {
    const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, content: null, top: 0, left: 0 });
    const [playingAudio, setPlayingAudio] = useState<string | null>(null);

    const getHighlightClass = (errorType?: string) => {
        const type = (errorType || '').toLowerCase();
        switch (type) {
            case 'vocabulary': return 'vocab';
            case 'spelling':
            case 'punctuation': return 'other';
            case 'grammar':
            default: return 'grammar';
        }
    };

    const handleHighlightClick = (e: React.MouseEvent<HTMLSpanElement>, error: ErrorAnalysisItem) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        
        const tooltipContent = (
            <>
                <strong>Gợi ý sửa lỗi:</strong>
                <span className="correction">{error.suggested_correction}</span>
                <p>{error.explanation}</p>
                {error.improved_sentence && error.improved_sentence !== "N/A" && (
                    <>
                        <strong style={{marginTop: '12px', borderTop: '1px solid #eee', paddingTop: '8px'}}>Câu cải thiện (Band cao hơn):</strong>
                        <span className="correction" style={{backgroundColor: '#e9f5ff', color: '#0d6efd'}}>{error.improved_sentence}</span>
                    </>
                )}
                 <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(`IELTS writing ${error.sub_type && error.sub_type !== 'N/A' ? error.sub_type : error.error_type} rules`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="learn-more-link"
                >
                    Tìm hiểu thêm <i className="fas fa-external-link-alt fa-xs"></i>
                </a>
            </>
        );

        setTooltip({
            visible: true,
            content: tooltipContent,
            top: window.scrollY + rect.bottom + 5,
            left: window.scrollX + rect.left
        });
    };

    const handleParagraphFeedbackClick = async (e: React.MouseEvent<HTMLButtonElement>, feedback: ParagraphFeedback) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        
        const PlayButton = () => {
            const [isLoading, setIsLoading] = useState(false);
            const [errorMsg, setErrorMsg] = useState<string | null>(null);

            const handlePlay = async () => {
                setIsLoading(true);
                setErrorMsg(null);
                try {
                    const url = await generateAudioFeedback(feedback.feedback, apiKey);
                    const audio = new Audio(url);
                    audio.play();
                } catch (err: any) {
                    setErrorMsg(err.message);
                } finally {
                    setIsLoading(false);
                }
            };

            return (
                <div className="mt-3 pt-3 border-t border-gray-200">
                    <button 
                        onClick={handlePlay}
                        disabled={isLoading}
                        className="flex items-center gap-2 px-3 py-1.5 bg-hin-gold-dark text-white rounded hover:bg-hin-gold transition-colors disabled:opacity-50 text-sm"
                    >
                        {isLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-volume-up"></i>}
                        <span>Nghe nhận xét</span>
                    </button>
                    {errorMsg && <p className="text-red-500 text-xs mt-1">{errorMsg}</p>}
                </div>
            );
        };

        const tooltipContent = (
            <div className="min-w-[250px] max-w-[350px]">
                <strong className="text-hin-blue block mb-2">{feedback.paragraphType}</strong>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{feedback.feedback}</p>
                <PlayButton />
            </div>
        );

        setTooltip({
            visible: true,
            content: tooltipContent,
            top: window.scrollY + rect.bottom + 5,
            left: window.scrollX + rect.left - 100 // Center tooltip roughly
        });
    };
    
    useEffect(() => {
        const handleClickOutside = () => setTooltip(prev => ({ ...prev, visible: false }));
        document.body.addEventListener('click', handleClickOutside);
        return () => document.body.removeEventListener('click', handleClickOutside);
    }, []);

    const renderedContent = useMemo(() => {
        const paragraphs = essayText.split('\n');
        let globalIndex = 0;

        return paragraphs.map((paraText, pIndex) => {
            if (paraText.trim() === '') {
                globalIndex += paraText.length + 1;
                return <br key={`br-${pIndex}`} />;
            }

            const paraStart = globalIndex;
            const paraEnd = globalIndex + paraText.length;
            globalIndex = paraEnd + 1; // +1 for the '\n'

            // Find errors that fall within this paragraph
            const paraErrors = (errors || []).map(error => {
                // Find all occurrences of the incorrect phrase in the paragraph
                const localStart = paraText.indexOf(error.incorrect_phrase);
                if (localStart !== -1) {
                    return {
                        ...error,
                        start: localStart,
                        end: localStart + error.incorrect_phrase.length
                    };
                }
                return null;
            }).filter(e => e !== null) as (ErrorAnalysisItem & { start: number, end: number })[];

            paraErrors.sort((a, b) => a.start - b.start);

            const nodes: React.ReactNode[] = [];
            let lastIndex = 0;

            const uniqueErrors: typeof paraErrors = [];
            let currentEnd = -1;
            for (const error of paraErrors) {
                if (error.start >= currentEnd) {
                    uniqueErrors.push(error);
                    currentEnd = error.end;
                }
            }

            uniqueErrors.forEach((error, i) => {
                if (error.start > lastIndex) {
                    nodes.push(paraText.substring(lastIndex, error.start));
                }

                nodes.push(
                    <span
                        key={`error-${pIndex}-${i}`}
                        className={`error-highlight ${getHighlightClass(error.error_type)}`}
                        onClick={(e) => handleHighlightClick(e, error)}
                    >
                        {error.incorrect_phrase}
                    </span>
                );

                lastIndex = error.end;
            });

            if (lastIndex < paraText.length) {
                nodes.push(paraText.substring(lastIndex));
            }

            // Match paragraph to feedback (assuming 0=Intro, 1=Body1, 2=Body2, 3=Conclusion)
            // We only count non-empty paragraphs for the index
            const nonEmptyParagraphsBefore = paragraphs.slice(0, pIndex).filter(p => p.trim() !== '').length;
            const feedback = paragraphFeedback?.[nonEmptyParagraphsBefore];

            return (
                <div key={`para-${pIndex}`} className="relative group mb-4 p-2 rounded hover:bg-gray-50 transition-colors">
                    {feedback && (
                        <button 
                            onClick={(e) => handleParagraphFeedbackClick(e, feedback)}
                            className="absolute -left-8 top-2 text-hin-blue opacity-50 hover:opacity-100 transition-opacity"
                            title={`Xem nhận xét: ${feedback.paragraphType}`}
                        >
                            <i className="fas fa-comment-dots text-xl"></i>
                        </button>
                    )}
                    <div className="pl-2">
                        {nodes}
                    </div>
                </div>
            );
        });
    }, [essayText, errors, paragraphFeedback]);

    return (
        <>
            <div id="interactive-feedback-container" className="pl-8 whitespace-pre-wrap">
                {renderedContent}
            </div>
            <Tooltip {...tooltip} />
        </>
    );
};

export default InteractiveFeedback;
