import React, { useState, useEffect } from 'react';
import { Code2, Briefcase, Palette, GraduationCap, HeartHandshake, X, Sparkles } from 'lucide-react';
import { CAREER_TRACK_LIST, getTrackConfig } from '../../data/careerTracks';
import './TrackPickerModal.css';

const TRACK_ICONS = {
    tech: Code2,
    corporate: Briefcase,
    creative: Palette,
    freshgrad: GraduationCap,
    service: HeartHandshake
};

function TrackPickerModal({ isOpen, mode = 'onboarding', currentTrackId = 'tech', onSelect, onClose }) {
    const [selectedId, setSelectedId] = useState(currentTrackId);
    const [useSample, setUseSample] = useState(mode !== 'switch');
    const [customName, setCustomName] = useState('');

    useEffect(() => {
        if (!isOpen) return;
        const handleKey = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const selectedTrack = getTrackConfig(selectedId);

    const handleConfirm = () => {
        onSelect(selectedId, {
            useSample,
            customName: customName.trim() || `${selectedTrack.shortName} CV`
        });
        setCustomName('');
    };

    const heading =
        mode === 'create'
            ? 'Create a New Tailored CV'
            : mode === 'switch'
            ? 'Change Career Track'
            : 'What kind of job are you applying for?';

    const subtitle =
        mode === 'switch'
            ? 'Switching tracks adapts your layout, section order, photo setting, and ATS tips to match your target role.'
            : 'CV Studio automatically configures the best layout, section order, and ATS guidelines for your industry.';

    return (
        <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="track-picker-title">
            <div className="track-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="track-modal-top">
                    <div>
                        <h2 id="track-picker-title" className="track-modal-title">{heading}</h2>
                        <p className="track-modal-subtitle">{subtitle}</p>
                    </div>
                    <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
                        <X size={18} />
                    </button>
                </div>

                <div className="track-grid">
                    {CAREER_TRACK_LIST.map((track) => {
                        const Icon = TRACK_ICONS[track.id] || Briefcase;
                        const isSelected = selectedId === track.id;
                        return (
                            <button
                                type="button"
                                key={track.id}
                                className={`track-card ${isSelected ? 'is-selected' : ''}`}
                                onClick={() => setSelectedId(track.id)}
                            >
                                <div className="track-card-head">
                                    <span className="track-card-icon" style={{ backgroundColor: track.defaultColor }}>
                                        <Icon size={17} />
                                    </span>
                                    <span className="track-card-badge">{track.badge}</span>
                                </div>
                                <span className="track-card-name">{track.name}</span>
                                <span className="track-card-desc">{track.description}</span>
                            </button>
                        );
                    })}
                </div>

                <div className="track-options-row">
                    {(mode === 'create' || mode === 'onboarding') && (
                        <div className="track-name-field">
                            <label htmlFor="new-cv-name">CV Profile Name</label>
                            <input
                                id="new-cv-name"
                                type="text"
                                className="form-control"
                                placeholder={`e.g. ${selectedTrack.shortName} CV`}
                                value={customName}
                                onChange={(e) => setCustomName(e.target.value)}
                            />
                        </div>
                    )}

                    <label className="track-sample-toggle">
                        <input
                            type="checkbox"
                            checked={useSample}
                            onChange={(e) => setUseSample(e.target.checked)}
                        />
                        <span>
                            {mode === 'switch'
                                ? `Replace current fields with ${selectedTrack.shortName} sample`
                                : `Pre-fill with ${selectedTrack.shortName} sample content`}
                        </span>
                    </label>
                </div>

                <div className="track-modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="button" className="btn btn-primary" onClick={handleConfirm}>
                        <Sparkles size={14} />
                        <span>
                            {mode === 'create'
                                ? `Create ${selectedTrack.shortName} CV`
                                : `Use ${selectedTrack.shortName} Track`}
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default TrackPickerModal;
