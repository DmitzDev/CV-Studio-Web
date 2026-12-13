import React, { useEffect, useState, useRef, useCallback } from 'react';
import './IntroLoader.css';

const INTRO_DURATION_MS = 900;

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
        }, 320);
    }, [onFinish]);

    useEffect(() => {
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            const quickTimer = setTimeout(triggerExit, 200);
            return () => clearTimeout(quickTimer);
        }

        let rafId = null;
        let startTime = null;

        const tick = (timestamp) => {
            if (finishedRef.current) return;
            if (!startTime) startTime = timestamp;

            const elapsed = timestamp - startTime;
            const t = Math.min(1, elapsed / INTRO_DURATION_MS);
            // Smooth cubic ease-out for natural deceleration
            const eased = 1 - Math.pow(1 - t, 3);
            setProgress(eased);

            if (t < 1) {
                rafId = requestAnimationFrame(tick);
            } else {
                setTimeout(triggerExit, 140);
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

    return (
        <div
            className={`intro-splash ${isExiting ? 'is-exiting' : ''}`}
            role="status"
            aria-label="Loading CV Studio"
        >
            <button type="button" className="intro-skip" onClick={triggerExit}>
                Skip
            </button>

            <div className="intro-card">
                <div className="intro-mark-row">
                    <div className="intro-mark">
                        <img src="/MDLogo.png" alt="CV Studio" className="intro-mark-img" />
                    </div>
                    <div className="intro-wordmark">
                        <h1 className="intro-title">CV Studio</h1>
                        <p className="intro-byline">MitchDev</p>
                    </div>
                </div>

                <div className="intro-rule-track" aria-hidden="true">
                    <div
                        className="intro-rule-fill"
                        style={{ transform: `scaleX(${progress})` }}
                    />
                </div>

                <div className="intro-meta">
                    <span>Preparing workspace</span>
                    <span className="intro-pct">{Math.round(progress * 100)}%</span>
                </div>
            </div>
        </div>
    );
}

export default IntroLoader;
