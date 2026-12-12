import React, { useState, useEffect, useRef } from 'react';
import {
    Mail,
    Phone,
    MapPin,
    Globe,
    ZoomIn,
    ZoomOut,
    Maximize2,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { getTrackConfig } from '../../data/careerTracks';
import './Preview.css';

function LinkedInIcon({ size = 13 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect width="4" height="12" x="2" y="9" />
            <circle cx="4" cy="4" r="2" />
        </svg>
    );
}

function GitHubIcon({ size = 13 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
    );
}

const A4_WIDTH_PX = 794; // ~210mm at 96dpi
const A4_HEIGHT_PX = 1123; // ~297mm at 96dpi
const PAGE_MARGIN_Y_PX = 49; // ~13mm top/bottom print margin
const PAGE_CONTENT_PX = A4_HEIGHT_PX - PAGE_MARGIN_Y_PX * 2; // ~1025px printable slice per page
const SIDEBAR_SECTIONS = new Set(['skills', 'languages', 'certifications', 'references']);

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

function Preview({ profile }) {
    const {
        data,
        template = 'single',
        font = 'sans',
        density = 'normal',
        trackId = 'tech',
        sectionOrder = [],
        hiddenSections = []
    } = profile;

    const themeColor = '#0f172a';

    const track = getTrackConfig(trackId);
    const {
        personal,
        experience = [],
        education = [],
        skills = [],
        projects = [],
        certifications = [],
        languages = [],
        customSection = { title: 'Awards & Organizations', items: [] },
        references = []
    } = data;

    const panelRef = useRef(null);
    const sheetRef = useRef(null);
    const touchStartRef = useRef(null);
    const [zoomMode, setZoomMode] = useState('fit');
    const [fitScale, setFitScale] = useState(1);
    const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT_PX);
    const [currentPage, setCurrentPage] = useState(1);
    const [flipAnim, setFlipAnim] = useState(''); // 'next' | 'prev' | ''
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth <= 900 : false
    );

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 900);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (!panelRef.current) return;
        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const horizontalPadding = window.innerWidth <= 900 ? 44 : 96;
                const availableWidth = entry.contentRect.width - horizontalPadding;
                if (availableWidth > 0) {
                    setFitScale(Math.min(1, Math.max(0.36, availableWidth / A4_WIDTH_PX)));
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
                setSheetHeight(entry.target.scrollHeight || A4_HEIGHT_PX);
            }
        });
        observer.observe(sheetRef.current);
        return () => observer.disconnect();
    }, [profile]);

    const isFullBleed = template === 'executive' || template === 'two-column';
    const sliceHeight = isFullBleed ? A4_HEIGHT_PX : PAGE_CONTENT_PX;
    const measurableContent = isFullBleed ? sheetHeight - 8 : Math.max(1, sheetHeight - PAGE_MARGIN_Y_PX * 2 - 4);
    const totalPages = Math.max(1, Math.ceil(measurableContent / sliceHeight));
    const safePage = Math.min(currentPage, totalPages);
    const activeScale = zoomMode === 'fit' ? fitScale : zoomMode;
    const pageOffsetY = isFullBleed
        ? (safePage - 1) * A4_HEIGHT_PX
        : PAGE_MARGIN_Y_PX + (safePage - 1) * PAGE_CONTENT_PX;

    const goToPage = (page) => {
        const clamped = Math.min(totalPages, Math.max(1, page));
        if (clamped === safePage) return;
        setFlipAnim(clamped > safePage ? 'next' : 'prev');
        setCurrentPage(clamped);
        setTimeout(() => setFlipAnim(''), 280);
    };

    const handleTouchStart = (e) => {
        if (totalPages <= 1 || !e.touches || e.touches.length !== 1) return;
        touchStartRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY
        };
    };

    const handleTouchEnd = (e) => {
        if (!touchStartRef.current || !e.changedTouches || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
        const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
        touchStartRef.current = null;

        // Horizontal swipe threshold (ignore vertical scroll gestures)
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            if (dx < 0 && safePage < totalPages) {
                goToPage(safePage + 1);
            } else if (dx > 0 && safePage > 1) {
                goToPage(safePage - 1);
            }
        }
    };

    const fontStack =
        font === 'serif'
            ? "'Merriweather', Georgia, serif"
            : font === 'jakarta'
            ? "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif"
            : "var(--font-family)";

    const showPhoto = Boolean(personal.showPhoto && personal.photo);
    const visibleOrder = sectionOrder.filter((key) => !hiddenSections.includes(key));

    const renderContactItems = (isSidebar = false) => {
        const items = [
            personal.email && { icon: Mail, text: personal.email },
            personal.phone && { icon: Phone, text: personal.phone },
            personal.location && { icon: MapPin, text: personal.location },
            personal.website && {
                icon: Globe,
                text: personal.website.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''),
                href: safeUrl(personal.website)
            },
            personal.linkedin && {
                icon: LinkedInIcon,
                text: personal.linkedin.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''),
                href: safeUrl(personal.linkedin)
            },
            personal.github && {
                icon: GitHubIcon,
                text: personal.github.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''),
                href: safeUrl(personal.github)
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
                    <div className="cv-header-row">
                        <div className="cv-header-text">
                            <h1 className="cv-name">{personal.fullName || 'Your Full Name'}</h1>
                            <p className="cv-title">{personal.jobTitle || 'Job Title / Specialization'}</p>
                            <div className="cv-contact-bar">{renderContactItems()}</div>
                        </div>
                        {showPhoto && <img src={personal.photo} alt={personal.fullName || 'Profile'} className="cv-photo" />}
                    </div>
                </header>
            );
        }

        if (template === 'minimal') {
            return (
                <header className="cv-header cv-header-minimal" style={{ borderColor: `${themeColor}35` }}>
                    {showPhoto && <img src={personal.photo} alt={personal.fullName || 'Profile'} className="cv-photo" />}
                    <h1 className="cv-name" style={{ color: themeColor }}>
                        {personal.fullName || 'Your Full Name'}
                    </h1>
                    <p className="cv-title">{personal.jobTitle || 'Job Title / Specialization'}</p>
                    <div className="cv-contact-bar">{renderContactItems()}</div>
                </header>
            );
        }

        return (
            <header className="cv-header" style={{ borderColor: themeColor }}>
                <div className="cv-header-row">
                    <div className="cv-header-text">
                        <h1 className="cv-name" style={{ color: themeColor }}>
                            {personal.fullName || 'Your Full Name'}
                        </h1>
                        <p className="cv-title">{personal.jobTitle || 'Job Title / Specialization'}</p>
                        {template === 'single' && (
                            <div className="cv-contact-bar">{renderContactItems()}</div>
                        )}
                    </div>
                    {showPhoto && <img src={personal.photo} alt={personal.fullName || 'Profile'} className="cv-photo" />}
                </div>
            </header>
        );
    };

    const sectionHeadingStyle = {
        color: themeColor,
        borderColor: `${themeColor}30`
    };

    const renderSectionByKey = (key) => {
        switch (key) {
            case 'summary':
                return personal.summary ? (
                    <section key="summary" className="cv-block">
                        <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                            Professional Profile
                        </h2>
                        <p className="cv-summary-text">{personal.summary}</p>
                    </section>
                ) : null;

            case 'experience':
                return experience.length > 0 ? (
                    <section key="experience" className="cv-block">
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
                ) : null;

            case 'education':
                return education.length > 0 ? (
                    <section key="education" className="cv-block">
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
                ) : null;

            case 'skills':
                return skills.length > 0 ? (
                    <section key="skills" className="cv-block">
                        <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                            Skills &amp; Competencies
                        </h2>
                        {template === 'two-column' ? (
                            <ul className="cv-sidebar-skills-list">
                                {skills.map((skill, index) => (
                                    <li key={index}>{skill}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="cv-skills-text">{skills.join('  •  ')}</p>
                        )}
                    </section>
                ) : null;

            case 'projects':
                return projects.length > 0 ? (
                    <section key="projects" className="cv-block">
                        <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                            {track.placeholders?.projectLabel || 'Featured Projects'}
                        </h2>
                        <div className="cv-list">
                            {projects.map((item) => (
                                <div key={item.id} className="cv-item">
                                    <div className="cv-item-header">
                                        <span className="cv-item-title">{item.name || 'Untitled Project'}</span>
                                    </div>
                                    {renderDescription(item.description)}
                                </div>
                            ))}
                        </div>
                    </section>
                ) : null;

            case 'certifications':
                return certifications.length > 0 ? (
                    <section key="certifications" className="cv-block">
                        <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                            Certifications &amp; Licenses
                        </h2>
                        <div className="cv-cert-list">
                            {certifications.map((cert) => (
                                <div key={cert.id} className="cv-cert-row">
                                    <span className="cv-cert-name">{cert.name}</span>
                                    {(cert.issuer || cert.date) && (
                                        <span className="cv-cert-meta">
                                            {cert.issuer && <span>{cert.issuer}</span>}
                                            {cert.issuer && cert.date && <span className="cv-cert-sep">•</span>}
                                            {cert.date && <span className="cv-cert-date">{cert.date}</span>}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                ) : null;

            case 'languages':
                return languages.length > 0 ? (
                    <section key="languages" className="cv-block">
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
                ) : null;

            case 'custom':
                return customSection && (customSection.items || []).length > 0 ? (
                    <section key="custom" className="cv-block">
                        <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                            {customSection.title || 'Additional Information'}
                        </h2>
                        <div className="cv-list">
                            {customSection.items.map((item) => (
                                <div key={item.id} className="cv-item">
                                    <div className="cv-item-header">
                                        <span className="cv-item-title">{item.title || 'Untitled'}</span>
                                        {item.date && <span className="cv-item-date">{item.date}</span>}
                                    </div>
                                    {item.subtitle && <div className="cv-item-subtitle">{item.subtitle}</div>}
                                    {renderDescription(item.description)}
                                </div>
                            ))}
                        </div>
                    </section>
                ) : null;

            case 'references':
                return references.length > 0 ? (
                    <section key="references" className="cv-block">
                        <h2 className="cv-section-heading" style={sectionHeadingStyle}>
                            Character References
                        </h2>
                        <div className="cv-references-grid">
                            {references.map((refItem) => (
                                <div key={refItem.id} className="cv-ref-card">
                                    <div className="cv-ref-name">{refItem.name}</div>
                                    {(refItem.role || refItem.company) && (
                                        <div className="cv-ref-role">
                                            {refItem.role}
                                            {refItem.role && refItem.company ? ' • ' : ''}
                                            {refItem.company}
                                        </div>
                                    )}
                                    {refItem.contact && <div className="cv-ref-contact">{refItem.contact}</div>}
                                </div>
                            ))}
                        </div>
                    </section>
                ) : null;

            default:
                return null;
        }
    };

    const handleZoomStep = (delta) => {
        const base = zoomMode === 'fit' ? fitScale : zoomMode;
        const next = Math.min(1.25, Math.max(0.5, Math.round((base + delta) * 20) / 20));
        setZoomMode(next);
    };

    const sidebarKeys = visibleOrder.filter((k) => SIDEBAR_SECTIONS.has(k));
    const mainKeys = visibleOrder.filter((k) => !SIDEBAR_SECTIONS.has(k));

    return (
        <div className="preview-panel" ref={panelRef}>
            <div className="preview-toolbar">
                <span className="preview-paper-tag" title="Standard A4 (210mm × 297mm)">A4</span>
                {!isMobile && (
                    <>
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
                    </>
                )}

                {totalPages > 1 && (
                    <div className="preview-page-controls">
                        <button
                            type="button"
                            className="preview-zoom-btn"
                            onClick={() => goToPage(safePage - 1)}
                            disabled={safePage <= 1}
                            title="Previous page"
                            aria-label="Previous page"
                        >
                            <ChevronLeft size={15} />
                        </button>
                        <span className="preview-page-indicator">
                            Page {safePage} / {totalPages}
                        </span>
                        <button
                            type="button"
                            className="preview-zoom-btn"
                            onClick={() => goToPage(safePage + 1)}
                            disabled={safePage >= totalPages}
                            title="Next page"
                            aria-label="Next page"
                        >
                            <ChevronRight size={15} />
                        </button>
                    </div>
                )}
            </div>

            <div
                className="cv-deck-container"
                style={{
                    width: `${A4_WIDTH_PX * activeScale}px`,
                    height: `${A4_HEIGHT_PX * activeScale}px`
                }}
            >
                {/* Peeking stacked sheets behind the active page (like a deck of cards) */}
                {totalPages > 1 && safePage < totalPages && (
                    <button
                        type="button"
                        className="cv-deck-back-sheet is-next"
                        onClick={() => goToPage(safePage + 1)}
                        title={`Flip to Page ${safePage + 1}`}
                        aria-label={`Flip to Page ${safePage + 1}`}
                    >
                        <span className="cv-deck-peek-label">Page {safePage + 1}</span>
                    </button>
                )}

                {totalPages > 1 && safePage > 1 && (
                    <button
                        type="button"
                        className="cv-deck-back-sheet is-prev"
                        onClick={() => goToPage(safePage - 1)}
                        title={`Back to Page ${safePage - 1}`}
                        aria-label={`Back to Page ${safePage - 1}`}
                    >
                        <span className="cv-deck-peek-label">Page {safePage - 1}</span>
                    </button>
                )}

                {/* Extra depth card when 3+ pages */}
                {totalPages > 2 && safePage < totalPages - 1 && (
                    <div className="cv-deck-depth-sheet" aria-hidden="true" />
                )}

                <div
                    className={`cv-page-viewport ${totalPages > 1 ? 'is-multipage' : ''} ${flipAnim ? `flip-${flipAnim}` : ''}`}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    style={{
                        width: `${A4_WIDTH_PX * activeScale}px`,
                        height: `${A4_HEIGHT_PX * activeScale}px`,
                        paddingTop: isFullBleed ? 0 : `${PAGE_MARGIN_Y_PX * activeScale}px`,
                        paddingBottom: isFullBleed ? 0 : `${PAGE_MARGIN_Y_PX * activeScale}px`
                    }}
                >
                    <div
                        className="cv-page-inner-mask"
                        style={{
                            height: `${sliceHeight * activeScale}px`
                        }}
                    >
                        <div
                            className="cv-page-slider"
                            style={{
                                transform: `scale(${activeScale}) translateY(-${pageOffsetY}px)`,
                                transformOrigin: 'top left'
                            }}
                        >
                            <div
                                ref={sheetRef}
                                className={`cv-sheet cv-template-${template} cv-density-${density}`}
                                id="cv-to-print"
                                style={{
                                    '--cv-accent': themeColor,
                                    fontFamily: fontStack
                                }}
                            >
                                {template === 'two-column' ? (
                                    <div className="cv-two-column-shell">
                                        <aside className="cv-sidebar-rail">
                                            {showPhoto && (
                                                <div className="cv-rail-photo-wrap">
                                                    <img src={personal.photo} alt={personal.fullName || 'Profile'} className="cv-photo cv-rail-photo" />
                                                </div>
                                            )}

                                            <section className="cv-rail-block">
                                                <h2 className="cv-section-heading" style={sectionHeadingStyle}>Contact</h2>
                                                <div className="cv-sidebar-contacts">{renderContactItems(true)}</div>
                                            </section>

                                            {sidebarKeys.map((key) => renderSectionByKey(key))}
                                        </aside>

                                        <main className="cv-main-column">
                                            <header className="cv-two-col-header" style={{ borderColor: `${themeColor}30` }}>
                                                <h1 className="cv-name" style={{ color: themeColor }}>
                                                    {personal.fullName || 'Your Full Name'}
                                                </h1>
                                                <p className="cv-title">{personal.jobTitle || 'Job Title / Specialization'}</p>
                                            </header>

                                            {mainKeys.map((key) => renderSectionByKey(key))}
                                        </main>
                                    </div>
                                ) : (
                                    <>
                                        {renderHeader()}
                                        <div className={template === 'executive' ? 'cv-executive-body' : undefined}>
                                            {visibleOrder.map((key) => renderSectionByKey(key))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Preview;
