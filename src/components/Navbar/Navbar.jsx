import React, { useRef, useState, useEffect } from 'react';
import {
    Printer,
    RotateCcw,
    FileCheck,
    Check,
    Download,
    Upload,
    Palette,
    CloudCheck,
    SlidersHorizontal,
    MoreVertical,
    ChevronDown
} from 'lucide-react';
import './Navbar.css';

function Navbar({
    onReset,
    onLoadSample,
    onPrint,
    onExportJSON,
    onImportJSON,
    currentColor,
    onColorChange,
    template,
    onTemplateChange,
    font,
    onFontChange
}) {
    const fileInputRef = useRef(null);
    const navRef = useRef(null);
    const [openMenu, setOpenMenu] = useState(null); // 'style' | 'actions' | null

    const colors = [
        { name: 'Slate', value: '#0f172a' },
        { name: 'Navy', value: '#1e3a8a' },
        { name: 'Indigo', value: '#4338ca' },
        { name: 'Teal', value: '#0f766e' },
        { name: 'Emerald', value: '#065f46' },
        { name: 'Burgundy', value: '#831843' }
    ];

    const layouts = [
        { id: 'single', label: 'Single' },
        { id: 'two-column', label: '2-Col' },
        { id: 'executive', label: 'Exec' }
    ];

    const fonts = [
        { id: 'sans', label: 'Inter' },
        { id: 'jakarta', label: 'Jakarta' },
        { id: 'serif', label: 'Serif' }
    ];

    const isCustomColor = !colors.some((c) => c.value.toLowerCase() === currentColor.toLowerCase());

    useEffect(() => {
        if (!openMenu) return;

        const handleOutsideClick = (e) => {
            if (navRef.current && !navRef.current.contains(e.target)) {
                setOpenMenu(null);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setOpenMenu(null);
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('touchstart', handleOutsideClick);
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('touchstart', handleOutsideClick);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [openMenu]);

    const toggleMenu = (name) => {
        setOpenMenu((prev) => (prev === name ? null : name));
    };

    const handleTriggerImport = () => {
        setOpenMenu(null);
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const runAction = (fn) => {
        setOpenMenu(null);
        fn();
    };

    return (
        <header className="app-header" ref={navRef}>
            <div className="logo">
                <img src="/MDLogo.png" alt="CV Studio Logo" className="logo-icon" />
                <span>CV Studio</span>
                <span className="save-status-pill" title="Auto-saved to your browser">
                    <CloudCheck size={13} />
                    <span>Saved</span>
                </span>
            </div>

            <div className="header-actions">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={onImportJSON}
                    accept=".json"
                    style={{ display: 'none' }}
                />

                {/* Style / Customize Dropdown */}
                <div className="nav-dropdown-wrapper">
                    <button
                        type="button"
                        className={`btn btn-secondary btn-nav-trigger ${openMenu === 'style' ? 'is-open' : ''}`}
                        onClick={() => toggleMenu('style')}
                        aria-expanded={openMenu === 'style'}
                        aria-haspopup="true"
                        title="Customize accent color, layout, and font"
                    >
                        <span className="nav-color-preview" style={{ backgroundColor: currentColor }} />
                        <SlidersHorizontal size={14} className="nav-style-icon" />
                        <span className="btn-text">Style</span>
                        <ChevronDown size={13} className="nav-chevron" />
                    </button>

                    {openMenu === 'style' && (
                        <div className="nav-popover nav-style-popover" role="dialog" aria-label="Customize CV style">
                            <div className="popover-section">
                                <span className="popover-label">Accent Color</span>
                                <div className="color-dots">
                                    {colors.map((c) => (
                                        <button
                                            type="button"
                                            key={c.value}
                                            onClick={() => onColorChange(c.value)}
                                            title={c.name}
                                            aria-label={`Accent color ${c.name}`}
                                            className={`color-dot ${currentColor === c.value ? 'active' : ''}`}
                                            style={{ backgroundColor: c.value }}
                                        >
                                            {currentColor === c.value && (
                                                <Check size={11} strokeWidth={3.5} color="#ffffff" />
                                            )}
                                        </button>
                                    ))}
                                    <label
                                        className={`color-dot color-dot-custom ${isCustomColor ? 'active' : ''}`}
                                        title="Custom accent color"
                                        style={isCustomColor ? { backgroundColor: currentColor } : undefined}
                                    >
                                        {!isCustomColor && <Palette size={11} color="#475569" />}
                                        {isCustomColor && <Check size={11} strokeWidth={3.5} color="#ffffff" />}
                                        <input
                                            type="color"
                                            value={currentColor}
                                            onChange={(e) => onColorChange(e.target.value)}
                                            aria-label="Pick custom accent color"
                                            className="color-picker-hidden"
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="popover-section">
                                <span className="popover-label">Layout</span>
                                <div className="segmented-group">
                                    {layouts.map((l) => (
                                        <button
                                            type="button"
                                            key={l.id}
                                            className={`segmented-btn ${template === l.id ? 'active' : ''}`}
                                            onClick={() => onTemplateChange(l.id)}
                                        >
                                            {l.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="popover-section">
                                <span className="popover-label">Font</span>
                                <div className="segmented-group">
                                    {fonts.map((f) => (
                                        <button
                                            type="button"
                                            key={f.id}
                                            className={`segmented-btn ${font === f.id ? 'active' : ''}`}
                                            onClick={() => onFontChange(f.id)}
                                        >
                                            {f.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Primary PDF Export Button */}
                <button
                    type="button"
                    className="btn btn-primary btn-nav-pdf"
                    onClick={onPrint}
                    title="Download or print your CV as PDF"
                >
                    <Printer size={14} />
                    <span>PDF</span>
                </button>

                {/* More Actions Dropdown (Import, Backup, Sample, Clear) */}
                <div className="nav-dropdown-wrapper">
                    <button
                        type="button"
                        className={`btn btn-secondary btn-nav-more ${openMenu === 'actions' ? 'is-open' : ''}`}
                        onClick={() => toggleMenu('actions')}
                        aria-expanded={openMenu === 'actions'}
                        aria-haspopup="menu"
                        aria-label="More CV actions"
                        title="Import, Backup, Sample, or Clear"
                    >
                        <MoreVertical size={15} />
                    </button>

                    {openMenu === 'actions' && (
                        <div className="nav-popover nav-actions-popover" role="menu">
                            <button type="button" className="popover-menu-item" role="menuitem" onClick={handleTriggerImport}>
                                <Upload size={14} />
                                <span>Import JSON</span>
                            </button>
                            <button type="button" className="popover-menu-item" role="menuitem" onClick={() => runAction(onExportJSON)}>
                                <Download size={14} />
                                <span>Backup JSON</span>
                            </button>
                            <button type="button" className="popover-menu-item" role="menuitem" onClick={() => runAction(onLoadSample)}>
                                <FileCheck size={14} />
                                <span>Load Sample</span>
                            </button>
                            <div className="popover-divider" />
                            <button type="button" className="popover-menu-item is-danger" role="menuitem" onClick={() => runAction(onReset)}>
                                <RotateCcw size={14} />
                                <span>Clear All</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;
