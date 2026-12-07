import React, { useState, useEffect } from 'react';
import { Plus, Copy, Trash2, Pencil, Check, X } from 'lucide-react';
import { getTrackConfig } from '../../data/careerTracks';
import './CVManagerModal.css';

function formatRelativeTime(timestamp) {
    if (!timestamp) return '';
    const diffSec = Math.floor((Date.now() - timestamp) / 1000);
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return new Date(timestamp).toLocaleDateString();
}

function CVManagerModal({
    isOpen,
    profiles,
    activeProfileId,
    onSelect,
    onCreateNew,
    onRename,
    onDuplicate,
    onDelete,
    onClose
}) {
    const [editingId, setEditingId] = useState(null);
    const [draftName, setDraftName] = useState('');

    useEffect(() => {
        if (!isOpen) return;
        const handleKey = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const startRename = (profile) => {
        setEditingId(profile.id);
        setDraftName(profile.name);
    };

    const commitRename = (id) => {
        if (draftName.trim()) {
            onRename(id, draftName.trim());
        }
        setEditingId(null);
    };

    return (
        <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="cv-manager-title">
            <div className="cv-manager-card" onClick={(e) => e.stopPropagation()}>
                <div className="cv-manager-header">
                    <div>
                        <h2 id="cv-manager-title" className="cv-manager-title">My Saved CVs</h2>
                        <p className="cv-manager-sub">
                            Keep separate tailored resumes for different job tracks (saved locally in your browser).
                        </p>
                    </div>
                    <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
                        <X size={18} />
                    </button>
                </div>

                <div className="cv-profile-list">
                    {profiles.map((profile) => {
                        const track = getTrackConfig(profile.trackId);
                        const isActive = profile.id === activeProfileId;
                        const isEditing = editingId === profile.id;

                        return (
                            <div key={profile.id} className={`cv-profile-row ${isActive ? 'is-active' : ''}`}>
                                {isEditing ? (
                                    <div className="cv-rename-form">
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={draftName}
                                            autoFocus
                                            onChange={(e) => setDraftName(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') commitRename(profile.id);
                                                if (e.key === 'Escape') setEditingId(null);
                                            }}
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            onClick={() => commitRename(profile.id)}
                                            title="Save name"
                                        >
                                            <Check size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        className="cv-profile-select-btn"
                                        onClick={() => onSelect(profile.id)}
                                    >
                                        <div className="cv-profile-name-line">
                                            <span className="cv-profile-name">{profile.name}</span>
                                            {isActive && <span className="cv-active-tag">Active</span>}
                                        </div>
                                        <div className="cv-profile-meta">
                                            <span className="cv-track-pill" style={{ backgroundColor: track.defaultColor }}>
                                                {track.shortName}
                                            </span>
                                            <span>{profile.data?.personal?.fullName || 'Untitled'}</span>
                                            <span>• {formatRelativeTime(profile.updatedAt)}</span>
                                        </div>
                                    </button>
                                )}

                                {!isEditing && (
                                    <div className="cv-profile-actions">
                                        <button
                                            type="button"
                                            className="btn-icon-subtle"
                                            onClick={() => startRename(profile)}
                                            title="Rename CV"
                                            aria-label="Rename CV"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-icon-subtle"
                                            onClick={() => onDuplicate(profile.id)}
                                            title="Duplicate CV"
                                            aria-label="Duplicate CV"
                                        >
                                            <Copy size={14} />
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-danger"
                                            onClick={() => onDelete(profile.id)}
                                            disabled={profiles.length <= 1}
                                            title={profiles.length <= 1 ? 'Cannot delete the only CV' : 'Delete CV'}
                                            aria-label="Delete CV"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="cv-manager-footer">
                    <button type="button" className="btn btn-secondary" onClick={onClose}>
                        Close
                    </button>
                    <button type="button" className="btn btn-primary" onClick={onCreateNew}>
                        <Plus size={14} />
                        <span>New Tailored CV</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default CVManagerModal;
