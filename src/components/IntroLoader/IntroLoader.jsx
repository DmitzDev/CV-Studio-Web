import React, { useEffect, useState, useRef, useCallback } from 'react';
import './IntroLoader.css';

const INTRO_DURATION_MS = 1450;

function IntroLoader({ onFinish }) {
    const [progress, setProgress] = useState(0);
    const [isExiting, setIsExiting] = useState(false);
    const finishedRef = useRef(false);

    const triggerExit = useCallback(() => {
        if (finishedRef.current) return;
        finishedRef.current = true;
        setIsExiting(true);
        setTimeout(() => {
            if (onFinish) onFinish();
        }, 380);
    }, [onFinish]);

    useEffect(() => {
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            const quickTimer = setTimeout(triggerExit, 240);
            return () => clearTimeout(quickTimer);
        }

        let rafId = null;
        let startTime = null;

        const tick = (timestamp) => {
            if (finishedRef.current) return;
            if (!startTime) startTime = timestamp;

            const elapsed = timestamp - startTime;
            const t = Math.min(1, elapsed / INTRO_DURATION_MS);
            // Smooth quintic-cubic blend for tactile studio feel
            const eased = 1 - Math.pow(1 - t, 3);
            setProgress(eased);

            if (t < 1) {
                rafId = requestAnimationFrame(tick);
            } else {
                setTimeout(triggerExit, 200);
            }
        };

        rafId = requestAnimationFrame(tick);
        return () => {
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [triggerExit]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') triggerExit();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [triggerExit]);

    const pct = Math.round(progress * 100);
    const stageLabel =
        pct < 38
            ? 'Calibrating A4 canvas'
            : pct < 78
            ? 'Preparing templates'
            : 'Workspace ready';

    return (
        <div
            className={`intro-splash ${isExiting ? 'is-exiting' : ''}`}
            role="status"
            aria-label="Loading CV Studio"
        >
            {/* Subtle print-press corner registration marks */}
            <span className="intro-crop tl" aria-hidden="true" />
            <span className="intro-crop tr" aria-hidden="true" />
            <span className="intro-crop bl" aria-hidden="true" />
            <span className="intro-crop br" aria-hidden="true" />

            <button type="button" className="intro-skip" onClick={triggerExit}>
                Skip
            </button>

            <div className="intro-stage">
                {/* Bespoke Miniature A4 Paper Sheet Assembly */}
                <div className="intro-paper-stack" aria-hidden="true">
                    <div className="intro-paper-back" />
                    <div className="intro-paper-sheet">
                        <div className="paper-head">
                            <div className="paper-head-lines">
                                <span className="paper-bar paper-name" />
                                <span className="paper-bar paper-role" />
                            </div>
                            <div className="paper-logo-stamp">
                                <img src="/MDLogo.png" alt="" />
                            </div>
                        </div>
                        <span className="paper-divider" />

                        <div className="paper-section s1">
                            <span className="paper-bar paper-sec-title" />
                            <span className="paper-bar paper-line w-full" />
                            <span className="paper-bar paper-line w-85" />
                        </div>

                        <div className="paper-section s2">
                            <span className="paper-bar paper-sec-title w-45" />
                            <span className="paper-bar paper-line w-92" />
                            <span className="paper-bar paper-line w-75" />
                            <span className="paper-bar paper-line w-60" />
                        </div>

                        <span className="paper-a4-tag">A4</span>
                    </div>
                </div>

                {/* Editorial Brand Lockup */}
                <div className="intro-brand">
                    <div className="intro-title-mask">
                        <h1 className="intro-title">CV Studio</h1>
                    </div>
                    <p className="intro-tagline">A4 Resume Workspace</p>
                </div>

                {/* Precision Ink Progress Rule */}
                <div className="intro-loader-bar">
                    <div className="intro-rule-track" aria-hidden="true">
                        <div
                            className="intro-rule-fill"
                            style={{ transform: `scaleX(${progress})` }}
                        />
                    </div>
                    <div className="intro-meta">
                        <span className="intro-stage-text">{stageLabel}</span>
                        <span className="intro-pct">{String(pct).padStart(2, '0')}%</span>
                    </div>
                </div>
            </div>

            {/* MD Signature Footer */}
            <div className="intro-md-footer">
                <span className="intro-md-badge">
                    <img src="/MDLogo.png" alt="MD Logo" className="intro-md-logo" />
                </span>
                <span className="intro-md-text">
                    Crafted by <strong>MitchDev</strong>
                </span>
            </div>
        </div>
    );
}

export default IntroLoader;
