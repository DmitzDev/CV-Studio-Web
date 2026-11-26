import React, { useState, useEffect, useRef } from 'react';
import { Mail, Phone, MapPin, Globe, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import './Preview.css';

const A4_WIDTH_PX = 794; // ~210mm at 96dpi

function safeUrl(raw) {
    if (!raw) return '';
    const trimmed = raw.trim();
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function renderDescription(text) {
    if (!text || !text.trim()) return null;
    const lines = text.split('\n');
    const blocks = [];
    let currentBullets = [];

    const flushBullets = () => {
        if (currentBullets.length > 0) {
            blocks.push({ type: 'list', items: currentBullets });
            currentBullets = [];
        }
    };

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) {
            flushBullets();
            continue;
        }
        const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
        if (bulletMatch) {
            currentBullets.push(bulletMatch[1]);
        } else {
            flushBullets();
            blocks.push({ type: 'para', text: line });
        }
    }
    flushBullets();

    return blocks.map((block, idx) =>
        block.type === 'list' ? (
            <ul key={idx} className="cv-bullet-list">
                {block.items.map((item, i) => (
                    <li key={i}>{item}</li>
                ))}
            </ul>
        ) : (
            <p key={idx} className="cv-item-desc">{block.text}</p>
        )
    );
}

function Preview({ data, themeColor = '#0f172a', template = 'single', font = 'sans' }) {
    const {
        personal,
        experience = [],
        education = [],
        skills = [],
        projects = [],
        certifications = [],
        languages = []
    } = data;

    const panelRef = useRef(null);
    const sheetRef = useRef(null);
    const [zoomMode, setZoomMode] = useState('fit'); // 'fit' or numeric scale
    const [fitScale, setFitScale] = useState(1);
    const [sheetHeight, setSheetHeight] = useState(1123);
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth <= 860 : false
    );

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 860);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (!panelRef.current) return;
        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const availableWidth = entry.contentRect.width - 48;
                if (availableWidth > 0) {
                    setFitScale(Math.min(1, Math.max(0.45, availableWidth / A4_WIDTH_PX)));
                }
            }
        });
        observer.observe(panelRef.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!sheetRef.current) return;
        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setSheetHeight(entry.target.offsetHeight || 1123);
            }
        });
        observer.observe(sheetRef.current);
        return () => observer.disconnect();
    }, [data, template, font]);

    const activeScale = isMobile ? 1 : zoomMode === 'fit' ? fitScale : zoomMode;

    const fontStack =
        font === 'serif'
            ? "'Merriweather', Georgia, serif"
            : font === 'jakarta'
            ? "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif"
            : "var(--font-family)";

    const renderContactItems = (isSidebar = false) => {
        const items = [
            personal.email && { icon: Mail, text: personal.email },
            personal.phone && { icon: Phone, text: personal.phone },
            personal.location && { icon: MapPin, text: personal.location },
            personal.website && {
                icon: Globe,
                text: personal.website.replace(/^https?:\/\//i, ''),
                href: safeUrl(personal.website)
            }
        ].filter(Boolean);

        if (items.length === 0) return null;

        return items.map((item, idx) => {
            const Icon = item.icon;
            return (
                <span key={idx} className={isSidebar ? 'contact-item sidebar-contact-item' : 'contact-item'}>
                    <Icon size={13} />
                    {item.href ? (
                        <a href={item.href} target="_blank" rel="noreferrer" className="cv-contact-link">
                            {item.text}
                        </a>
                    ) : (
                        <span>{item.text}</span>
                    )}
                </span>
            );
        });
    };

    const renderHeader = () => {
        if (template === 'executive') {
            return (
                <header className="cv-header cv-header-executive" style={{ backgroundColor: themeColor }}>
                    <h1 className="cv-name">{personal.fullName || 'Your Full Name'}</h1>
                    <p className="cv-title">{personal.jobTitle || 'Job Title / Specialization'}</p>
                    <div className="cv-contact-bar">{renderContactItems()}</div>
                </header>
            );
        }

        return (
            <header className="cv-header" style={{ borderColor: themeColor }}>
                <h1 className="cv-name" style={{ color: themeColor }}>
                    {personal.fullName || 'Your Full Name'}
                </h1>
                <p className="cv-title">{personal.jobTitle || 'Job Title / Specialization'}</p>

                {template === 'single' && (
                    <div className="cv-contact-bar">{renderContactItems()}</div>
                )}
            </header>
        );
    };

    const sectionHeadingStyle = {
        color: themeColor,
        borderColor: `${themeColor}30`
    };

    const renderProfile = () =>
        personal.summary && (
            <section className="cv-block">
                <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                    Professional Profile
                </h2>
                <p className="cv-summary-text">{personal.summary}</p>
            </section>
        );

    const renderExperience = () =>
        experience.length > 0 && (
            <section className="cv-block">
                <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                    Work Experience
                </h2>
                <div className="cv-list">
                    {experience.map((item) => (
                        <div key={item.id} className="cv-item">
                            <div className="cv-item-header">
                                <span className="cv-item-title">{item.role || 'Untitled Role'}</span>
                                {(item.startDate || item.endDate) && (
                                    <span className="cv-item-date">
                                        {item.startDate}
                                        {item.startDate && item.endDate ? ' – ' : ''}
                                        {item.endDate}
                                    </span>
                                )}
                            </div>
                            {(item.company || item.location) && (
                                <div className="cv-item-subtitle">
                                    {item.company}
                                    {item.company && item.location ? ' • ' : ''}
                                    {item.location}
                                </div>
                            )}
                            {renderDescription(item.description)}
                        </div>
                    ))}
                </div>
            </section>
        );

    const renderEducation = () =>
        education.length > 0 && (
            <section className="cv-block">
                <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                    Education
                </h2>
                <div className="cv-list">
                    {education.map((item) => (
                        <div key={item.id} className="cv-item">
                            <div className="cv-item-header">
                                <span className="cv-item-title">{item.school || 'Institution'}</span>
                                {(item.startDate || item.endDate) && (
                                    <span className="cv-item-date">
                                        {item.startDate}
                                        {item.startDate && item.endDate ? ' – ' : ''}
                                        {item.endDate}
                                    </span>
                                )}
                            </div>
                            {(item.degree || item.location) && (
                                <div className="cv-item-subtitle">
                                    {item.degree}
                                    {item.degree && item.location ? ' • ' : ''}
                                    {item.location}
                                </div>
                            )}
                            {renderDescription(item.description)}
                        </div>
                    ))}
                </div>
            </section>
        );

    const renderSkills = () =>
        skills.length > 0 && (
            <section className="cv-block">
                <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                    Skills &amp; Competencies
                </h2>
                <div className="cv-skills-grid">
                    {skills.map((skill, index) => (
                        <span
                            key={index}
                            className="cv-skill-badge"
                            style={
                                template === 'executive'
                                    ? { backgroundColor: `${themeColor}12`, color: themeColor, borderColor: `${themeColor}25` }
                                    : undefined
                            }
                        >
                            {skill}
                        </span>
                    ))}
                </div>
            </section>
        );

    const renderProjects = () =>
        projects.length > 0 && (
            <section className="cv-block">
                <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                    Featured Projects
                </h2>
                <div className="cv-list">
                    {projects.map((item) => {
                        const href = safeUrl(item.link);
                        return (
                            <div key={item.id} className="cv-item">
                                <div className="cv-item-header">
                                    <span className="cv-item-title">{item.name || 'Untitled Project'}</span>
                                    {href && (
                                        <a
                                            href={href}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="cv-project-link"
                                            style={{ color: themeColor }}
                                        >
                                            View Project ↗
                                        </a>
                                    )}
                                </div>
                                {renderDescription(item.description)}
                            </div>
                        );
                    })}
                </div>
            </section>
        );

    const renderCertifications = () =>
        certifications.length > 0 && (
            <section className="cv-block">
                <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                    Certifications
                </h2>
                <div className="cv-list cv-list-compact">
                    {certifications.map((cert) => (
                        <div key={cert.id} className="cv-item">
                            <div className="cv-item-header">
                                <span className="cv-item-title">{cert.name}</span>
                                {cert.date && <span className="cv-item-date">{cert.date}</span>}
                            </div>
                            {cert.issuer && <div className="cv-item-subtitle">{cert.issuer}</div>}
                        </div>
                    ))}
                </div>
            </section>
        );

    const renderLanguages = () =>
        languages.length > 0 && (
            <section className="cv-block">
                <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                    Languages
                </h2>
                <div className="cv-languages-list">
                    {languages.map((lang) => (
                        <div key={lang.id} className="cv-language-row">
                            <span className="cv-language-name">{lang.language}</span>
                            {lang.proficiency && (
                                <span className="cv-language-level">{lang.proficiency}</span>
                            )}
                        </div>
                    ))}
                </div>
            </section>
        );

    const handleZoomStep = (delta) => {
        const base = zoomMode === 'fit' ? fitScale : zoomMode;
        const next = Math.min(1.25, Math.max(0.5, Math.round((base + delta) * 20) / 20));
        setZoomMode(next);
    };

    return (
        <div className="preview-panel" ref={panelRef}>
            {/* Desktop Preview Zoom Toolbar */}
            {!isMobile && (
                <div className="preview-toolbar">
                    <button
                        type="button"
                        className="preview-zoom-btn"
                        onClick={() => handleZoomStep(-0.1)}
                        title="Zoom out"
                        aria-label="Zoom out"
                    >
                        <ZoomOut size={14} />
                    </button>
                    <span className="preview-zoom-value">{Math.round(activeScale * 100)}%</span>
                    <button
                        type="button"
                        className="preview-zoom-btn"
                        onClick={() => handleZoomStep(0.1)}
                        title="Zoom in"
                        aria-label="Zoom in"
                    >
                        <ZoomIn size={14} />
                    </button>
                    <button
                        type="button"
                        className={`preview-zoom-fit ${zoomMode === 'fit' ? 'active' : ''}`}
                        onClick={() => setZoomMode(zoomMode === 'fit' ? 1 : 'fit')}
                        title={zoomMode === 'fit' ? 'Switch to 100% actual size' : 'Fit page to screen'}
                    >
                        <Maximize2 size={12} />
                        <span>{zoomMode === 'fit' ? 'Fit' : '100%'}</span>
                    </button>
                </div>
            )}

            <div
                className="cv-zoom-stage"
                style={
                    !isMobile
                        ? {
                              width: `${A4_WIDTH_PX * activeScale}px`,
                              height: `${sheetHeight * activeScale}px`
                          }
                        : undefined
                }
            >
                <div
                    ref={sheetRef}
                    className={`cv-sheet cv-template-${template}`}
                    id="cv-to-print"
                    style={{
                        fontFamily: fontStack,
                        transform: !isMobile ? `scale(${activeScale})` : undefined,
                        transformOrigin: 'top left'
                    }}
                >
                    {renderHeader()}

                    {template === 'two-column' ? (
                        <div className="cv-two-column-body">
                            <aside className="cv-sidebar">
                                <section className="cv-block">
                                    <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                                        Contact
                                    </h2>
                                    <div className="cv-sidebar-contacts">{renderContactItems(true)}</div>
                                </section>
                                {renderEducation()}
                                {renderSkills()}
                                {renderLanguages()}
                            </aside>

                            <main className="cv-main-column">
                                {renderProfile()}
                                {renderExperience()}
                                {renderProjects()}
                                {renderCertifications()}
                            </main>
                        </div>
                    ) : (
                        <div className={template === 'executive' ? 'cv-executive-body' : undefined}>
                            {renderProfile()}
                            {renderExperience()}
                            {renderProjects()}
                            {renderEducation()}
                            {renderSkills()}
                            {renderCertifications()}
                            {renderLanguages()}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Preview;
