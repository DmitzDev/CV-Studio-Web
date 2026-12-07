import React, { useState, useRef } from 'react';
import {
    User,
    FileText,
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
    Users,
    Eye,
    EyeOff,
    Camera,
    ArrowLeftRight,
    Layers,
    X
} from 'lucide-react';
import { getTrackConfig } from '../../data/careerTracks';
import { compressProfilePhoto } from '../../utils/imageCompressor';
import './Editor.css';

function EditorSection({
    title,
    icon: Icon,
    count,
    isOpen,
    isHidden,
    onToggle,
    onToggleVisibility,
    onAdd,
    addLabel = 'Add',
    children
}) {
    return (
        <section className={`form-section accordion-section ${isOpen ? 'is-open' : ''} ${isHidden ? 'is-hidden-section' : ''}`}>
            <div className="section-header-bar">
                <button
                    type="button"
                    className="section-toggle-btn"
                    onClick={onToggle}
                    aria-expanded={isOpen}
                >
                    <span className="section-title-inner">
                        <Icon size={15} />
                        <span>{title}</span>
                        {typeof count === 'number' && (
                            <span className="section-count-badge">{count}</span>
                        )}
                        {isHidden && <span className="section-hidden-pill">Hidden</span>}
                    </span>
                    {isOpen ? <ChevronUp size={15} className="section-chevron" /> : <ChevronDown size={15} className="section-chevron" />}
                </button>

                <div className="section-controls">
                    {onToggleVisibility && (
                        <button
                            type="button"
                            className="btn-icon-subtle"
                            onClick={onToggleVisibility}
                            title={isHidden ? `Show ${title} on CV` : `Hide ${title} from CV`}
                            aria-label={isHidden ? `Show ${title}` : `Hide ${title}`}
                        >
                            {isHidden ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                    )}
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
            </div>
            {isOpen && <div className="section-body">{children}</div>}
        </section>
    );
}

function ItemCardActions({ index, total, onMoveUp, onMoveDown, onRemove, itemLabel }) {
    return (
        <div className="item-card-actions">
            <div className="item-card-btns">
                {total > 1 && (
                    <>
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
                    </>
                )}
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

function Editor({
    profile,
    onChangeData,
    onChangeHiddenSections,
    onOpenTrackPicker,
    onNotify
}) {
    const { data, trackId, sectionOrder = [], hiddenSections = [] } = profile;
    const track = getTrackConfig(trackId);
    const ph = track.placeholders;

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

    const photoInputRef = useRef(null);
    const [skillInput, setSkillInput] = useState('');
    const [openSections, setOpenSections] = useState({
        personal: true,
        summary: true,
        experience: true,
        education: true,
        skills: true,
        projects: true,
        certifications: false,
        languages: false,
        custom: false,
        references: false
    });

    const toggleSection = (key) => {
        setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const toggleSectionVisibility = (sectionKey) => {
        const exists = hiddenSections.includes(sectionKey);
        const next = exists
            ? hiddenSections.filter((s) => s !== sectionKey)
            : [...hiddenSections, sectionKey];
        onChangeHiddenSections(next);
    };

    const handlePersonalChange = (e) => {
        const { name, value } = e.target;
        onChangeData({
            ...data,
            personal: {
                ...personal,
                [name]: value
            }
        });
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
            const compressed = await compressProfilePhoto(file);
            onChangeData({
                ...data,
                personal: {
                    ...personal,
                    photo: compressed,
                    showPhoto: true
                }
            });
            if (onNotify) onNotify('1x1 photo updated.');
        } catch (err) {
            if (onNotify) onNotify(err.message || 'Could not process image.', 'error');
        }
        e.target.value = '';
    };

    const handleRemovePhoto = () => {
        onChangeData({
            ...data,
            personal: {
                ...personal,
                photo: '',
                showPhoto: false
            }
        });
    };

    // Generic list CRUD + reorder helpers
    const addListItem = (section, template) => {
        const newItem = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ...template };
        onChangeData({
            ...data,
            [section]: [...(data[section] || []), newItem]
        });
    };

    const updateListItem = (section, id, field, value) => {
        onChangeData({
            ...data,
            [section]: (data[section] || []).map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            )
        });
    };

    const removeListItem = (section, id) => {
        onChangeData({
            ...data,
            [section]: (data[section] || []).filter((item) => item.id !== id)
        });
    };

    const moveListItem = (section, index, direction) => {
        const list = [...(data[section] || [])];
        const target = index + direction;
        if (target < 0 || target >= list.length) return;
        [list[index], list[target]] = [list[target], list[index]];
        onChangeData({ ...data, [section]: list });
    };

    // Skills Handlers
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
            onChangeData({ ...data, skills: [...skills, ...uniqueNew] });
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
        onChangeData({
            ...data,
            skills: skills.filter((s) => s !== skillToRemove)
        });
    };

    // Custom Section Handlers
    const handleCustomTitleChange = (title) => {
        onChangeData({
            ...data,
            customSection: { ...customSection, title }
        });
    };

    const handleAddCustomItem = () => {
        const newItem = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: '',
            subtitle: '',
            date: '',
            description: ''
        };
        onChangeData({
            ...data,
            customSection: {
                ...customSection,
                items: [...(customSection.items || []), newItem]
            }
        });
    };

    const handleUpdateCustomItem = (id, field, value) => {
        onChangeData({
            ...data,
            customSection: {
                ...customSection,
                items: (customSection.items || []).map((item) =>
                    item.id === id ? { ...item, [field]: value } : item
                )
            }
        });
    };

    const handleRemoveCustomItem = (id) => {
        onChangeData({
            ...data,
            customSection: {
                ...customSection,
                items: (customSection.items || []).filter((item) => item.id !== id)
            }
        });
    };

    const handleMoveCustomItem = (index, direction) => {
        const list = [...(customSection.items || [])];
        const target = index + direction;
        if (target < 0 || target >= list.length) return;
        [list[index], list[target]] = [list[target], list[index]];
        onChangeData({
            ...data,
            customSection: { ...customSection, items: list }
        });
    };

    const renderDynamicSection = (sectionKey) => {
        const commonProps = {
            isOpen: Boolean(openSections[sectionKey]),
            isHidden: hiddenSections.includes(sectionKey),
            onToggle: () => toggleSection(sectionKey),
            onToggleVisibility: () => toggleSectionVisibility(sectionKey)
        };

        switch (sectionKey) {
            case 'summary':
                return (
                    <EditorSection key="summary" title="Professional Summary" icon={FileText} {...commonProps}>
                        <div className="form-group">
                            <label htmlFor="cv-summary">Summary / Career Objective</label>
                            <textarea
                                id="cv-summary"
                                name="summary"
                                className="form-control"
                                rows={3}
                                value={personal.summary}
                                onChange={handlePersonalChange}
                                placeholder={ph.summary}
                            />
                        </div>
                    </EditorSection>
                );

            case 'experience':
                return (
                    <EditorSection
                        key="experience"
                        title="Work Experience"
                        icon={Briefcase}
                        count={experience.length}
                        {...commonProps}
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
                                                placeholder={ph.expRole}
                                                value={item.role}
                                                onChange={(e) => updateListItem('experience', item.id, 'role', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Company</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder={ph.expCompany}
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
                                                placeholder={ph.expDesc}
                                                value={item.description}
                                                onChange={(e) => updateListItem('experience', item.id, 'description', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </EditorSection>
                );

            case 'projects':
                return (
                    <EditorSection
                        key="projects"
                        title={ph.projectLabel || 'Projects'}
                        icon={FolderGit2}
                        count={projects.length}
                        {...commonProps}
                        onAdd={() => addListItem('projects', { name: '', link: '', description: '' })}
                    >
                        {projects.length === 0 ? (
                            <p className="empty-section-hint">No projects added yet. Click &quot;+ Add&quot; to showcase your work.</p>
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
                                            <label>Project / Work Name</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder={ph.projectName}
                                                value={project.name}
                                                onChange={(e) => updateListItem('projects', project.id, 'name', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Link / Portfolio URL</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="https://..."
                                                value={project.link}
                                                onChange={(e) => updateListItem('projects', project.id, 'link', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group input-full">
                                            <label>
                                                Description &amp; Impact{' '}
                                                <span className="label-hint">(start lines with &quot;- &quot; for bullets)</span>
                                            </label>
                                            <textarea
                                                className="form-control"
                                                rows={3}
                                                placeholder="- Built / Designed..."
                                                value={project.description}
                                                onChange={(e) => updateListItem('projects', project.id, 'description', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </EditorSection>
                );

            case 'education':
                return (
                    <EditorSection
                        key="education"
                        title="Education"
                        icon={GraduationCap}
                        count={education.length}
                        {...commonProps}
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
                                                placeholder="e.g. Magna Cum Laude, Relevant Coursework..."
                                                value={item.description || ''}
                                                onChange={(e) => updateListItem('education', item.id, 'description', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </EditorSection>
                );

            case 'skills':
                return (
                    <EditorSection key="skills" title="Skills" icon={Award} count={skills.length} {...commonProps}>
                        <div className="skill-input-row">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Type skill(s) & press Enter or comma"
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
                );

            case 'certifications':
                return (
                    <EditorSection
                        key="certifications"
                        title="Certifications & Licenses"
                        icon={BadgeCheck}
                        count={certifications.length}
                        {...commonProps}
                        onAdd={() => addListItem('certifications', { name: '', issuer: '', date: '' })}
                    >
                        {certifications.length === 0 ? (
                            <p className="empty-section-hint">Add licenses, PRC/TESDA credentials, or certifications.</p>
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
                                            <label>Certification / License Name</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. AWS Certified Developer or PRC License"
                                                value={cert.name}
                                                onChange={(e) => updateListItem('certifications', cert.id, 'name', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Issuing Organization</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. Coursera / PRC"
                                                value={cert.issuer}
                                                onChange={(e) => updateListItem('certifications', cert.id, 'issuer', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Year / Validity</label>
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
                );

            case 'languages':
                return (
                    <EditorSection
                        key="languages"
                        title="Languages"
                        icon={Languages}
                        count={languages.length}
                        {...commonProps}
                        onAdd={() => addListItem('languages', { language: '', proficiency: '' })}
                    >
                        {languages.length === 0 ? (
                            <p className="empty-section-hint">List languages you speak and your proficiency.</p>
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
                );

            case 'custom':
                return (
                    <EditorSection
                        key="custom"
                        title={customSection.title || 'Custom Section'}
                        icon={Layers}
                        count={(customSection.items || []).length}
                        {...commonProps}
                        onAdd={handleAddCustomItem}
                    >
                        <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                            <label htmlFor="cv-custom-title">Section Heading</label>
                            <input
                                id="cv-custom-title"
                                type="text"
                                className="form-control"
                                placeholder="e.g. Seminars & Trainings, Awards, Organizations"
                                value={customSection.title}
                                onChange={(e) => handleCustomTitleChange(e.target.value)}
                            />
                        </div>

                        {(customSection.items || []).length === 0 ? (
                            <p className="empty-section-hint">
                                Add seminars, awards, organizations, or volunteer work.
                            </p>
                        ) : (
                            (customSection.items || []).map((item, idx) => (
                                <div key={item.id} className="editor-item-card">
                                    <ItemCardActions
                                        index={idx}
                                        total={customSection.items.length}
                                        itemLabel="entry"
                                        onMoveUp={() => handleMoveCustomItem(idx, -1)}
                                        onMoveDown={() => handleMoveCustomItem(idx, 1)}
                                        onRemove={() => handleRemoveCustomItem(item.id)}
                                    />
                                    <div className="input-grid">
                                        <div className="form-group">
                                            <label>Title / Role</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. Best Thesis Award / Club Officer"
                                                value={item.title}
                                                onChange={(e) => handleUpdateCustomItem(item.id, 'title', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Date / Year</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. 2024"
                                                value={item.date}
                                                onChange={(e) => handleUpdateCustomItem(item.id, 'date', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group input-full">
                                            <label>Organization / Subtitle</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. Junior Philippine Computer Society"
                                                value={item.subtitle}
                                                onChange={(e) => handleUpdateCustomItem(item.id, 'subtitle', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group input-full">
                                            <label>
                                                Details <span className="label-hint">(optional, &quot;- &quot; for bullets)</span>
                                            </label>
                                            <textarea
                                                className="form-control"
                                                rows={2}
                                                placeholder="- Organized annual tech seminar..."
                                                value={item.description}
                                                onChange={(e) => handleUpdateCustomItem(item.id, 'description', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </EditorSection>
                );

            case 'references':
                return (
                    <EditorSection
                        key="references"
                        title="Character References"
                        icon={Users}
                        count={references.length}
                        {...commonProps}
                        onAdd={() => addListItem('references', { name: '', role: '', company: '', contact: '' })}
                    >
                        {references.length === 0 ? (
                            <p className="empty-section-hint">Optional: Add mentors, supervisors, or professional references.</p>
                        ) : (
                            references.map((refItem, idx) => (
                                <div key={refItem.id} className="editor-item-card">
                                    <ItemCardActions
                                        index={idx}
                                        total={references.length}
                                        itemLabel="reference"
                                        onMoveUp={() => moveListItem('references', idx, -1)}
                                        onMoveDown={() => moveListItem('references', idx, 1)}
                                        onRemove={() => removeListItem('references', refItem.id)}
                                    />
                                    <div className="input-grid">
                                        <div className="form-group">
                                            <label>Full Name</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. Maria Clara, RN"
                                                value={refItem.name}
                                                onChange={(e) => updateListItem('references', refItem.id, 'name', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Position / Relationship</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. Department Manager"
                                                value={refItem.role}
                                                onChange={(e) => updateListItem('references', refItem.id, 'role', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Company / Institution</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. Acme Corp"
                                                value={refItem.company}
                                                onChange={(e) => updateListItem('references', refItem.id, 'company', e.target.value)}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Contact (Email / Phone)</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. Available upon request"
                                                value={refItem.contact}
                                                onChange={(e) => updateListItem('references', refItem.id, 'contact', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </EditorSection>
                );

            default:
                return null;
        }
    };

    return (
        <aside className="editor-panel">
            {/* Minimal Career Track Bar */}
            <div className="editor-track-bar">
                <span className="editor-track-badge" style={{ backgroundColor: track.defaultColor }}>
                    {track.name}
                </span>
                <button type="button" className="editor-track-switch-btn" onClick={onOpenTrackPicker}>
                    <ArrowLeftRight size={13} />
                    <span>Switch Track</span>
                </button>
            </div>

            {/* --- PERSONAL INFO --- */}
            <EditorSection
                title="Personal Information"
                icon={User}
                isOpen={openSections.personal}
                onToggle={() => toggleSection('personal')}
            >
                {/* 1x1 Box Photo Upload */}
                <div className="photo-upload-box">
                    <div className="photo-preview-box">
                        {personal.photo ? (
                            <img src={personal.photo} alt="1x1 Profile" />
                        ) : (
                            <Camera size={20} />
                        )}
                    </div>
                    <div className="photo-upload-controls">
                        <input
                            ref={photoInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            style={{ display: 'none' }}
                        />
                        <div className="photo-upload-btns">
                            <button
                                type="button"
                                className="btn btn-secondary btn-add-item"
                                onClick={() => photoInputRef.current?.click()}
                            >
                                <Camera size={13} />
                                <span>{personal.photo ? 'Change 1x1 Photo' : 'Upload 1x1 Photo'}</span>
                            </button>
                            {personal.photo && (
                                <button
                                    type="button"
                                    className="btn-danger"
                                    onClick={handleRemovePhoto}
                                    title="Remove photo"
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                            <label className="photo-toggle-label">
                                <input
                                    type="checkbox"
                                    checked={Boolean(personal.showPhoto)}
                                    onChange={(e) =>
                                        onChangeData({
                                            ...data,
                                            personal: { ...personal, showPhoto: e.target.checked }
                                        })
                                    }
                                />
                                <span>Show on CV</span>
                            </label>
                        </div>
                    </div>
                </div>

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
                            placeholder={ph.fullName}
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
                            placeholder={ph.jobTitle}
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
                            placeholder={ph.website}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="cv-linkedin">LinkedIn (Optional)</label>
                        <input
                            id="cv-linkedin"
                            type="text"
                            name="linkedin"
                            className="form-control"
                            value={personal.linkedin || ''}
                            onChange={handlePersonalChange}
                            placeholder="https://linkedin.com/in/username"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="cv-github">GitHub (Optional)</label>
                        <input
                            id="cv-github"
                            type="text"
                            name="github"
                            className="form-control"
                            value={personal.github || ''}
                            onChange={handlePersonalChange}
                            placeholder="https://github.com/username"
                        />
                    </div>
                </div>
            </EditorSection>

            {/* --- DYNAMIC SECTIONS --- */}
            {sectionOrder.map((sectionKey) => renderDynamicSection(sectionKey))}
        </aside>
    );
}

export default Editor;
