import React, { useState, useMemo } from 'react';
import Modal from '../common/Modal';
import { ACADEMIC_PHRASES } from '../../constants';

interface PhrasebankModalProps {
    show: boolean;
    onClose: () => void;
}

const PhrasebankModal: React.FC<PhrasebankModalProps> = ({ show, onClose }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [copySuccess, setCopySuccess] = useState('');

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopySuccess(text);
            setTimeout(() => setCopySuccess(''), 1500);
        });
    };

    const filteredPhrases = useMemo(() => {
        if (!searchTerm) {
            return ACADEMIC_PHRASES;
        }
        const lowercasedFilter = searchTerm.toLowerCase();
        // Fix: Use a more flexible type for the object being built, and iterate with Object.entries for type safety.
        const filtered: { [category: string]: { [subcategory: string]: string[] } } = {};

        for (const [category, subcategories] of Object.entries(ACADEMIC_PHRASES)) {
            const newSubcategories: { [subcategory: string]: string[] } = {};
            let categoryHasMatch = false;

            for (const [subcategory, phrases] of Object.entries(subcategories)) {
                const matchingPhrases = phrases.filter(phrase =>
                    phrase.toLowerCase().includes(lowercasedFilter)
                );
                if (matchingPhrases.length > 0) {
                    newSubcategories[subcategory] = matchingPhrases;
                    categoryHasMatch = true;
                }
            }

            if (categoryHasMatch) {
                filtered[category] = newSubcategories;
            }
        }
        return filtered;
    }, [searchTerm]);

    return (
        <Modal show={show} onClose={onClose} maxWidth="max-w-2xl">
            <h3><i className="fas fa-book"></i> Thư viện Cụm từ Học thuật</h3>
            <input
                type="text"
                placeholder="Tìm kiếm cụm từ..."
                className="phrasebook-search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '10px' }}>
                {Object.entries(filteredPhrases).map(([category, subcategories]) => (
                    <div key={category} className="phrasebook-category">
                        <h4>{category}</h4>
                        {Object.entries(subcategories).map(([subcategory, phrases]) => (
                             <div key={subcategory}>
                                <h5>{subcategory}</h5>
                                {phrases.map((phrase, index) => (
                                    <div key={index} className="phrasebook-item">
                                        <span>{phrase}</span>
                                        <button onClick={() => handleCopy(phrase)} className="copy-btn" title="Copy to clipboard">
                                            {copySuccess === phrase ? <i className="fas fa-check" style={{color: 'var(--success-color)'}}></i> : <i className="far fa-copy"></i>}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
             <div className="modal-actions">
                <button className="btn" onClick={onClose}>Đóng</button>
            </div>
        </Modal>
    );
};

export default PhrasebankModal;