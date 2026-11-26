import React, { useEffect, useState } from 'react';
import './IntroLoader.css';

function IntroLoader({ onFinish }) {
    const [progress, setProgress] = useState(0);
    const [isFadingOut, setIsFadingOut] = useState(false);

    useEffect(() => {
        // Snappy ~1.0s progressive loading bar
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                const step = prev < 50 ? 5 : prev < 85 ? 4 : 3;
                return Math.min(100, prev + step);
            });
        }, 28);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (progress === 100) {
            const fadeTimer = setTimeout(() => {
                setIsFadingOut(true);
            }, 180);

            const removeTimer = setTimeout(() => {
                if (onFinish) onFinish();
            }, 580);

            return () => {
                clearTimeout(fadeTimer);
                clearTimeout(removeTimer);
            };
        }
    }, [progress, onFinish]);

    const handleSkip = () => {
        setIsFadingOut(true);
        setTimeout(() => {
            if (onFinish) onFinish();
        }, 250);
    };

    return (
        <div className={`intro-splash-screen ${isFadingOut ? 'fade-out' : ''}`}>
            <button type="button" className="intro-skip-btn" onClick={handleSkip}>
                Skip
            </button>
            <div className="intro-splash-content">
                <div className="intro-logo-container">
                    <div className="intro-logo-badge">
                        <img src="/MDLogo.png" alt="CV Studio Logo" className="intro-logo-img" />
                    </div>
                    <div className="intro-logo-glow" />
                </div>

                <div className="intro-brand-details">
                    <h1 className="intro-brand-title">
                        CV <span className="text-skyblue">Studio</span>
                    </h1>
                    <p className='intro-brand-tagline'>Created by: MitchDev.</p>
                </div>

                <div className="intro-progress-wrapper">
                    <div className="intro-progress-track">
                        <div
                            className="intro-progress-bar"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <span className="intro-progress-text">{progress}%</span>
                </div>
            </div>
        </div>
    );
}

export default IntroLoader;
