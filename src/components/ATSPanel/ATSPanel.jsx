import React, { useState, useMemo } from 'react';
import { Sparkles, AlertTriangle, Lightbulb, CheckCircle2, ChevronDown, ChevronUp, ArrowLeftRight } from 'lucide-react';
import { analyzeCV } from '../../utils/atsAnalyzer';
import { getTrackConfig } from '../../data/careerTracks';
import './ATSPanel.css';

function ATSPanel({ profile, onOpenTrackPicker }) {
    const [showTips, setShowTips] = useState(true);
    const report = useMemo(() => analyzeCV(profile), [profile]);
    const track = getTrackConfig(profile.trackId);

    const barColor =
        report.score >= 85
            ? '#10b981'
            : report.score >= 60
            ? '#3b82f6'
            : '#f59e0b';

    return (
        <div className="ats-panel">
            <div className="ats-panel-top">
                <div className="ats-track-info">
                    <span className="ats-track-badge" style={{ backgroundColor: track.defaultColor }}>
                        {track.name}
                    </span>
                </div>
                <button type="button" className="ats-change-track-btn" onClick={onOpenTrackPicker}>
                    <ArrowLeftRight size={12} />
                    <span>Change Track</span>
                </button>
            </div>

            <div className="ats-score-row">
                <span className="ats-score-label">
                    <Sparkles size={13} />
                    <span>ATS &amp; CV Readiness • {report.status}</span>
                </span>
                <span className="ats-score-value">{report.score}%</span>
            </div>

            <div className="ats-score-track">
                <div
                    className="ats-score-fill"
                    style={{ width: `${report.score}%`, backgroundColor: barColor }}
                />
            </div>

            {report.tips.length === 0 ? (
                <div className="ats-ready-msg">
                    <CheckCircle2 size={14} />
                    <span>Looking sharp! Your {track.shortName} CV covers all key ATS checks.</span>
                </div>
            ) : (
                <>
                    <button
                        type="button"
                        className="ats-tips-toggle"
                        onClick={() => setShowTips((v) => !v)}
                        aria-expanded={showTips}
                    >
                        <span>
                            {report.tips.length} tailored tip{report.tips.length > 1 ? 's' : ''} for {track.shortName}
                        </span>
                        {showTips ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    {showTips && (
                        <ul className="ats-tips-list">
                            {report.tips.map((tip, idx) => (
                                <li key={idx} className={`ats-tip-item ${tip.type === 'warn' ? 'is-warn' : 'is-tip'}`}>
                                    {tip.type === 'warn' ? (
                                        <AlertTriangle size={14} className="ats-tip-icon" />
                                    ) : (
                                        <Lightbulb size={14} className="ats-tip-icon" />
                                    )}
                                    <span>{tip.text}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}
        </div>
    );
}

export default ATSPanel;
