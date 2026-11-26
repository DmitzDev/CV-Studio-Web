import React, { useState } from 'react';
import {
    User,
    Briefcase,
    GraduationCap,
    Award,
    Plus,
    Trash2,
    FolderGit2,
    ChevronDown,
    ChevronUp,
    ArrowUp,
    ArrowDown,
    BadgeCheck,
    Languages,
    X
} from 'lucide-react';
import './Editor.css';

function EditorSection({ title, icon: Icon, count, isOpen, onToggle, onAdd, addLabel = 'Add', children }) {
    return (
        <section className={`form-section accordion-section ${isOpen ? 'is-open' : ''}`}>
            <div className="section-header-bar">
                <button
                    type="button"
                    className="section-toggle-btn"
                    onClick={onToggle}
                    aria-expanded={isOpen}
                >
                    <span className="section-title-inner">
                        <Icon size={16} />
                        <span>{title}</span>
                        {typeof count === 'number' && (
                            <span className="section-count-badge">{count}</span>
                        )}
                    </span>
                    {isOpen ? <ChevronUp size={16} className="section-chevron" /> : <ChevronDown size={16} className="section-chevron" />}
                </button>
                {onAdd && (
                    <button
                        type="button"
                        className="btn btn-secondary btn-add-item"
                        onClick={() => {
                            if (!isOpen) onToggle();
                            onAdd();
                        }}
                    >
                        <Plus size={13} />
                        <span>{addLabel}</span>
                    </button>
                )}
            </div>
            {isOpen && <div className="section-body">{children}</div>}
        </section>
    );
}

function ItemCardActions({ index, total, onMoveUp, onMoveDown, onRemove, itemLabel }) {
    return (
        <div className="item-card-actions">
            <span className="item-card-index">#{index + 1}</span>
            <div className="item-card-btns">
                <button
                    type="button"
                    className="btn-icon-subtle"
                    onClick={onMoveUp}
                    disabled={index === 0}
                    title={`Move ${itemLabel} up`}
                    aria-label={`Move ${itemLabel} up`}
                >
                    <ArrowUp size={13} />
                </button>
                <button
                    type="button"
                    className="btn-icon-subtle"
                    onClick={onMoveDown}
                    disabled={index === total - 1}
                    title={`Move ${itemLabel} down`}
                    aria-label={`Move ${itemLabel} down`}
                >
                    <ArrowDown size={13} />
                </button>
                <button
                    type="button"
                    className="btn-danger"
                    onClick={onRemove}
                    title={`Delete ${itemLabel}`}
                    aria-label={`Delete ${itemLabel}`}
                >
                    <Trash2 size={14} />
                </button>
            </div>
        </div>
    );
}

function Editor({ data, onChange }) {
    const {
        personal,
        experience = [],
        education = [],
        skills = [],
        projects = [],
        certifications = [],
        languages = []
    } = data;

    const [skillInput, setSkillInput] = useState('');
    const [openSections, setOpenSections] = useState({
        personal: true,
        experience: true,
        education: true,
        skills: true,
        projects: true,
        certifications: false,
        languages: false
    });

    const toggleSection = (key) => {
        setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    // Completeness score
    const checks = [
        Boolean(personal.fullName?.trim()),
        Boolean(personal.jobTitle?.trim()),
        Boolean(personal.email?.trim()),
        Boolean(personal.summary?.trim()),
        experience.length > 0,
        education.length > 0,
        skills.length >= 3
    ];
    const completeness = Math.round((checks.filter(Boolean).length / checks.length) * 100);

    const handlePersonalChange = (e) => {
        const { name, value } = e.target;
        onChange({
            ...data,
            personal: {
                ...personal,
                [name]: value
            }
        });
    };

    // Generic list CRUD + reorder helpers
    const addListItem = (section, template) => {
        const newItem = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ...template };
        onChange({
            ...data,
            [section]: [...(data[section] || []), newItem]
        });
    };

    const updateListItem = (section, id, field, value) => {
        onChange({
            ...data,
            [section]: (data[section] || []).map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            )
        });
    };

    const removeListItem = (section, id) => {
        onChange({
            ...data,
            [section]: (data[section] || []).filter((item) => item.id !== id)
        });
    };

    const moveListItem = (section, index, direction) => {
        const list = [...(data[section] || [])];
        const target = index + direction;
        if (target < 0 || target >= list.length) return;
        [list[index], list[target]] = [list[target], list[index]];
        onChange({ ...data, [section]: list });
    };

    // Skills Handlers (supports comma-separated or single entry)
    const commitSkills = (rawValue) => {
        const candidates = rawValue
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        if (candidates.length === 0) return;

        const existingLower = new Set(skills.map((s) => s.toLowerCase()));
        const uniqueNew = candidates.filter((s) => {
            if (existingLower.has(s.toLowerCase())) return false;
            existingLower.add(s.toLowerCase());
            return true;
        });

        if (uniqueNew.length > 0) {
            onChange({ ...data, skills: [...skills, ...uniqueNew] });
        }
        setSkillInput('');
    };

    const handleSkillKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            commitSkills(skillInput);
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        onChange({
            ...data,
            skills: skills.filter((s) => s !== skillToRemove)
        });
    };

    return (
        <aside className="editor-panel">
            {/* Profile Completeness Banner */}
            <div className="completeness-card">
                <div className="completeness-header">
                    <span className="completeness-label">CV Completeness</span>
                    <span className="completeness-pct">{completeness}%</span>
                </div>
                <div className="completeness-track">
                    <div
                        className="completeness-fill"
                        style={{ width: `${completeness}%` }}
                    />
                </div>
            </div>

            {/* --- PERSONAL INFO --- */}
            <EditorSection
                title="Personal Information"
                icon={User}
                isOpen={openSections.personal}
                onToggle={() => toggleSection('personal')}
            >
                <div className="input-grid">
                    <div className="form-group input-full">
                        <label htmlFor="cv-fullName">Full Name</label>
                        <input
                            id="cv-fullName"
                            type="text"
                            name="fullName"
                            className="form-control"
                            value={personal.fullName}
                            onChange={handlePersonalChange}
                            placeholder="e.g. Alex Rivera"
                        />
                    </div>

                    <div className="form-group input-full">
                        <label htmlFor="cv-jobTitle">Job Title / Headline</label>
                        <input
                            id="cv-jobTitle"
                            type="text"
                            name="jobTitle"
                            className="form-control"
                            value={personal.jobTitle}
                            onChange={handlePersonalChange}
                            placeholder="e.g. Senior Frontend Developer"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="cv-email">Email</label>
                        <input
                            id="cv-email"
                            type="email"
                            name="email"
                            className="form-control"
                            value={personal.email}
                            onChange={handlePersonalChange}
                            placeholder="name@example.com"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="cv-phone">Phone</label>
                        <input
                            id="cv-phone"
                            type="text"
                            name="phone"
                            className="form-control"
                            value={personal.phone}
                            onChange={handlePersonalChange}
                            placeholder="+63 900 000 0000"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="cv-location">Location</label>
                        <input
                            id="cv-location"
                            type="text"
                            name="location"
                            className="form-control"
                            value={personal.location}
                            onChange={handlePersonalChange}
                            placeholder="City, Country"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="cv-website">Website / Portfolio</label>
                        <input
                            id="cv-website"
                            type="text"
                            name="website"
                            className="form-control"
                            value={personal.website}
                            onChange={handlePersonalChange}
                            placeholder="https://mywebsite.com"
                        />
                    </div>

                    <div className="form-group input-full">
                        <label htmlFor="cv-summary">Professional Summary</label>
                        <textarea
                            id="cv-summary"
                            name="summary"
                            className="form-control"
                            rows={3}
                            value={personal.summary}
                            onChange={handlePersonalChange}
                            placeholder="Brief overview of your experience, core strengths, and career focus..."
                        />
                    </div>
                </div>
            </EditorSection>

            {/* --- WORK EXPERIENCE --- */}
            <EditorSection
                title="Work Experience"
                icon={Briefcase}
                count={experience.length}
                isOpen={openSections.experience}
                onToggle={() => toggleSection('experience')}
                onAdd={() =>
                    addListItem('experience', {
                        role: '',
                        company: '',
                        location: '',
                        startDate: '',
                        endDate: '',
                        description: ''
                    })
                }
            >
                {experience.length === 0 ? (
                    <p className="empty-section-hint">No work experience added yet. Click &quot;+ Add&quot; to include a role.</p>
                ) : (
                    experience.map((item, idx) => (
                        <div key={item.id} className="editor-item-card">
                            <ItemCardActions
                                index={idx}
                                total={experience.length}
                                itemLabel="experience"
                                onMoveUp={() => moveListItem('experience', idx, -1)}
                                onMoveDown={() => moveListItem('experience', idx, 1)}
                                onRemove={() => removeListItem('experience', item.id)}
                            />
                            <div className="input-grid">
                                <div className="form-group">
                                    <label>Job Title / Role</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Product Designer"
                                        value={item.role}
                                        onChange={(e) => updateListItem('experience', item.id, 'role', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Company</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Acme Corp"
                                        value={item.company}
                                        onChange={(e) => updateListItem('experience', item.id, 'company', e.target.value)}
                                    />
                                </div>
                                <div className="form-group input-full">
                                    <label>Location</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Manila, PH or Remote"
                                        value={item.location || ''}
                                        onChange={(e) => updateListItem('experience', item.id, 'location', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Start Date</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Jan 2022"
                                        value={item.startDate}
                                        onChange={(e) => updateListItem('experience', item.id, 'startDate', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>End Date</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Present"
                                        value={item.endDate}
                                        onChange={(e) => updateListItem('experience', item.id, 'endDate', e.target.value)}
                                    />
                                </div>
                                <div className="form-group input-full">
                                    <label>
                                        Description &amp; Achievements{' '}
                                        <span className="label-hint">(start lines with &quot;- &quot; for bullets)</span>
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={3}
                                        placeholder="- Led redesign of..."
                                        value={item.description}
                                        onChange={(e) => updateListItem('experience', item.id, 'description', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </EditorSection>

            {/* --- EDUCATION --- */}
            <EditorSection
                title="Education"
                icon={GraduationCap}
                count={education.length}
                isOpen={openSections.education}
                onToggle={() => toggleSection('education')}
                onAdd={() =>
                    addListItem('education', {
                        school: '',
                        degree: '',
                        location: '',
                        startDate: '',
                        endDate: '',
                        description: ''
                    })
                }
            >
                {education.length === 0 ? (
                    <p className="empty-section-hint">No education entries yet. Click &quot;+ Add&quot; to add a degree.</p>
                ) : (
                    education.map((item, idx) => (
                        <div key={item.id} className="editor-item-card">
                            <ItemCardActions
                                index={idx}
                                total={education.length}
                                itemLabel="education"
                                onMoveUp={() => moveListItem('education', idx, -1)}
                                onMoveDown={() => moveListItem('education', idx, 1)}
                                onRemove={() => removeListItem('education', item.id)}
                            />
                            <div className="input-grid">
                                <div className="form-group">
                                    <label>School / University</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. State University"
                                        value={item.school}
                                        onChange={(e) => updateListItem('education', item.id, 'school', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Degree / Field</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. BS in Computer Science"
                                        value={item.degree}
                                        onChange={(e) => updateListItem('education', item.id, 'degree', e.target.value)}
                                    />
                                </div>
                                <div className="form-group input-full">
                                    <label>Location</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Quezon City"
                                        value={item.location || ''}
                                        onChange={(e) => updateListItem('education', item.id, 'location', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Start Date</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. 2017"
                                        value={item.startDate}
                                        onChange={(e) => updateListItem('education', item.id, 'startDate', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>End Date</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. 2021"
                                        value={item.endDate}
                                        onChange={(e) => updateListItem('education', item.id, 'endDate', e.target.value)}
                                    />
                                </div>
                                <div className="form-group input-full">
                                    <label>Honors / Coursework (Optional)</label>
                                    <textarea
                                        className="form-control"
                                        rows={2}
                                        placeholder="e.g. Magna Cum Laude, Dean's List..."
                                        value={item.description || ''}
                                        onChange={(e) => updateListItem('education', item.id, 'description', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </EditorSection>

            {/* --- SKILLS --- */}
            <EditorSection
                title="Skills"
                icon={Award}
                count={skills.length}
                isOpen={openSections.skills}
                onToggle={() => toggleSection('skills')}
            >
                <div className="skill-input-row">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Type skill(s) & press Enter or comma (e.g. React, TypeScript)"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={handleSkillKeyDown}
                    />
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => commitSkills(skillInput)}
                        disabled={!skillInput.trim()}
                    >
                        <Plus size={14} />
                        <span>Add</span>
                    </button>
                </div>
                {skills.length > 0 && (
                    <div className="editor-skills-list">
                        {skills.map((skill) => (
                            <span key={skill} className="editor-skill-chip">
                                <span>{skill}</span>
                                <button
                                    type="button"
                                    className="skill-chip-remove"
                                    onClick={() => handleRemoveSkill(skill)}
                                    aria-label={`Remove ${skill}`}
                                    title="Remove skill"
                                >
                                    <X size={12} />
                                </button>
                            </span>
                        ))}
                    </div>
                )}
            </EditorSection>

            {/* --- PROJECTS --- */}
            <EditorSection
                title="Projects"
                icon={FolderGit2}
                count={projects.length}
                isOpen={openSections.projects}
                onToggle={() => toggleSection('projects')}
                onAdd={() =>
                    addListItem('projects', {
                        name: '',
                        link: '',
                        description: ''
                    })
                }
            >
                {projects.length === 0 ? (
                    <p className="empty-section-hint">No projects added yet. Click &quot;+ Add&quot; to showcase a project.</p>
                ) : (
                    projects.map((project, idx) => (
                        <div key={project.id} className="editor-item-card">
                            <ItemCardActions
                                index={idx}
                                total={projects.length}
                                itemLabel="project"
                                onMoveUp={() => moveListItem('projects', idx, -1)}
                                onMoveDown={() => moveListItem('projects', idx, 1)}
                                onRemove={() => removeListItem('projects', project.id)}
                            />
                            <div className="input-grid">
                                <div className="form-group">
                                    <label>Project Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Minimalist CV Builder"
                                        value={project.name}
                                        onChange={(e) => updateListItem('projects', project.id, 'name', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Project URL / Repo</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="https://github.com/..."
                                        value={project.link}
                                        onChange={(e) => updateListItem('projects', project.id, 'link', e.target.value)}
                                    />
                                </div>
                                <div className="form-group input-full">
                                    <label>
                                        Description &amp; Tech Stack{' '}
                                        <span className="label-hint">(start lines with &quot;- &quot; for bullets)</span>
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={3}
                                        placeholder="- Built with React & Vite..."
                                        value={project.description}
                                        onChange={(e) => updateListItem('projects', project.id, 'description', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </EditorSection>

            {/* --- CERTIFICATIONS --- */}
            <EditorSection
                title="Certifications"
                icon={BadgeCheck}
                count={certifications.length}
                isOpen={openSections.certifications}
                onToggle={() => toggleSection('certifications')}
                onAdd={() =>
                    addListItem('certifications', {
                        name: '',
                        issuer: '',
                        date: ''
                    })
                }
            >
                {certifications.length === 0 ? (
                    <p className="empty-section-hint">Optional: Add professional certifications or licenses.</p>
                ) : (
                    certifications.map((cert, idx) => (
                        <div key={cert.id} className="editor-item-card">
                            <ItemCardActions
                                index={idx}
                                total={certifications.length}
                                itemLabel="certification"
                                onMoveUp={() => moveListItem('certifications', idx, -1)}
                                onMoveDown={() => moveListItem('certifications', idx, 1)}
                                onRemove={() => removeListItem('certifications', cert.id)}
                            />
                            <div className="input-grid">
                                <div className="form-group input-full">
                                    <label>Certification Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. AWS Certified Developer"
                                        value={cert.name}
                                        onChange={(e) => updateListItem('certifications', cert.id, 'name', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Issuing Organization</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Amazon Web Services"
                                        value={cert.issuer}
                                        onChange={(e) => updateListItem('certifications', cert.id, 'issuer', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Year / Date</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. 2024"
                                        value={cert.date}
                                        onChange={(e) => updateListItem('certifications', cert.id, 'date', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </EditorSection>

            {/* --- LANGUAGES --- */}
            <EditorSection
                title="Languages"
                icon={Languages}
                count={languages.length}
                isOpen={openSections.languages}
                onToggle={() => toggleSection('languages')}
                onAdd={() =>
                    addListItem('languages', {
                        language: '',
                        proficiency: ''
                    })
                }
            >
                {languages.length === 0 ? (
                    <p className="empty-section-hint">Optional: List languages you speak and your proficiency.</p>
                ) : (
                    languages.map((lang, idx) => (
                        <div key={lang.id} className="editor-item-card">
                            <ItemCardActions
                                index={idx}
                                total={languages.length}
                                itemLabel="language"
                                onMoveUp={() => moveListItem('languages', idx, -1)}
                                onMoveDown={() => moveListItem('languages', idx, 1)}
                                onRemove={() => removeListItem('languages', lang.id)}
                            />
                            <div className="input-grid">
                                <div className="form-group">
                                    <label>Language</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. English"
                                        value={lang.language}
                                        onChange={(e) => updateListItem('languages', lang.id, 'language', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Proficiency</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Native / Fluent"
                                        value={lang.proficiency}
                                        onChange={(e) => updateListItem('languages', lang.id, 'proficiency', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </EditorSection>
        </aside>
    );
}

export default Editor;
