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
    ChevronLeft,
    ChevronRight,
    X
} from 'lucide-react';
import { getTrackConfig } from '../../data/careerTracks';
import { compressProfilePhoto } from '../../utils/imageCompressor';
import './Editor.css';

function createItemId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function ItemCardActions({ title, index, total, onMoveUp, onMoveDown, onRemove, itemLabel }) {
    return (
        <div className="item-card-actions">
            <span className="item-card-title">{title || `Untitled ${itemLabel}`}</span>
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
    const [activeSection, setActiveSection] = useState('personal');

    const tabs = [
        { key: 'personal', label: 'Personal', icon: User, canHide: false },
        ...sectionOrder.map((key) => {
            switch (key) {
                case 'summary':
                    return { key, label: 'Summary', icon: FileText, canHide: true };
                case 'experience':
                    return { key, label: 'Experience', icon: Briefcase, count: experience.length, canHide: true };
                case 'projects':
                    return { key, label: 'Projects', icon: FolderGit2, count: projects.length, canHide: true };
                case 'education':
                    return { key, label: 'Education', icon: GraduationCap, count: education.length, canHide: true };
                case 'skills':
                    return { key, label: 'Skills', icon: Award, count: skills.length, canHide: true };
                case 'certifications':
                    return { key, label: 'Certs', icon: BadgeCheck, count: certifications.length, canHide: true };
                case 'languages':
                    return { key, label: 'Languages', icon: Languages, count: languages.length, canHide: true };
                case 'custom':
                    return { key, label: 'Custom', icon: Layers, count: (customSection.items || []).length, canHide: true };
                case 'references':
                    return { key, label: 'References', icon: Users, count: references.length, canHide: true };
                default:
                    return null;
            }
        }).filter(Boolean)
    ];

    const currentTabIndex = Math.max(0, tabs.findIndex((t) => t.key === activeSection));
    const currentTab = tabs[currentTabIndex] || tabs[0];
    const prevTab = currentTabIndex > 0 ? tabs[currentTabIndex - 1] : null;
    const nextTab = currentTabIndex < tabs.length - 1 ? tabs[currentTabIndex + 1] : null;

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
            if (onNotify) onNotify('1×1 photo updated.');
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
        const newItem = { id: createItemId(), ...template };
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
            id: createItemId(),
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

    const isCurrentHidden = currentTab.canHide && hiddenSections.includes(currentTab.key);

    const getSectionHeaderMeta = () => {
        switch (currentTab.key) {
            case 'personal':
                return { title: 'Personal Information', subtitle: 'Your name, headline, photo, and contact details.' };
            case 'summary':
                return { title: 'Professional Summary', subtitle: 'A concise 2–3 sentence overview at the top of your CV.' };
            case 'experience':
                return {
                    title: 'Work Experience',
                    subtitle: 'List your roles starting from most recent.',
                    onAdd: () =>
                        addListItem('experience', {
                            role: '',
                            company: '',
                            location: '',
                            startDate: '',
                            endDate: '',
                            description: ''
                        })
                };
            case 'projects':
                return {
                    title: ph.projectLabel || 'Projects',
                    subtitle: 'Highlight key projects, capstones, or portfolio work.',
                    onAdd: () => addListItem('projects', { name: '', description: '' })
                };
            case 'education':
                return {
                    title: 'Education',
                    subtitle: 'Degrees, schools, honors, or relevant coursework.',
                    onAdd: () =>
                        addListItem('education', {
                            school: '',
                            degree: '',
                            location: '',
                            startDate: '',
                            endDate: '',
                            description: ''
                        })
                };
            case 'skills':
                return { title: 'Skills & Competencies', subtitle: 'Add technical or soft skills (press Enter or comma).' };
            case 'certifications':
                return {
                    title: 'Certifications & Licenses',
                    subtitle: 'Professional licenses, courses, or trainings.',
                    onAdd: () => addListItem('certifications', { name: '', issuer: '', date: '' })
                };
            case 'languages':
                return {
                    title: 'Languages',
                    subtitle: 'Languages you speak and your proficiency level.',
                    onAdd: () => addListItem('languages', { language: '', proficiency: '' })
                };
            case 'custom':
                return {
                    title: customSection.title || 'Custom Section',
                    subtitle: 'Rename this section for seminars, awards, or organizations.',
                    onAdd: handleAddCustomItem
                };
            case 'references':
                return {
                    title: 'Character References',
                    subtitle: 'Optional mentors, advisers, or supervisors.',
                    onAdd: () => addListItem('references', { name: '', role: '', company: '', contact: '' })
                };
            default:
                return { title: currentTab.label, subtitle: '' };
        }
    };

    const headerMeta = getSectionHeaderMeta();

    const renderActiveBody = () => {
        switch (currentTab.key) {
            case 'personal':
                return (
                    <>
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
                                        <span>{personal.photo ? 'Change 1×1 Photo' : 'Upload 1×1 Photo'}</span>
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
                    </>
                );

            case 'summary':
                return (
                    <div className="form-group">
                        <label htmlFor="cv-summary">Summary / Career Objective</label>
                        <textarea
                            id="cv-summary"
                            name="summary"
                            className="form-control"
                            rows={5}
                            value={personal.summary}
                            onChange={handlePersonalChange}
                            placeholder={ph.summary}
                        />
                    </div>
                );

            case 'experience':
                return experience.length === 0 ? (
                    <p className="empty-section-hint">No work experience added yet. Click &quot;+ Add&quot; above to add a role.</p>
                ) : (
                    experience.map((item, idx) => (
                        <div key={item.id} className="editor-item-card">
                            <ItemCardActions
                                title={item.role || item.company}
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
                                        rows={4}
                                        placeholder={ph.expDesc}
                                        value={item.description}
                                        onChange={(e) => updateListItem('experience', item.id, 'description', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                );

            case 'projects':
                return projects.length === 0 ? (
                    <p className="empty-section-hint">No projects added yet. Click &quot;+ Add&quot; above to showcase your work.</p>
                ) : (
                    projects.map((project, idx) => (
                        <div key={project.id} className="editor-item-card">
                            <ItemCardActions
                                title={project.name}
                                index={idx}
                                total={projects.length}
                                itemLabel="project"
                                onMoveUp={() => moveListItem('projects', idx, -1)}
                                onMoveDown={() => moveListItem('projects', idx, 1)}
                                onRemove={() => removeListItem('projects', project.id)}
                            />
                            <div className="input-grid">
                                <div className="form-group input-full">
                                    <label>Project / Work Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder={ph.projectName}
                                        value={project.name}
                                        onChange={(e) => updateListItem('projects', project.id, 'name', e.target.value)}
                                    />
                                </div>
                                <div className="form-group input-full">
                                    <label>
                                        Description &amp; Impact{' '}
                                        <span className="label-hint">(start lines with &quot;- &quot; for bullets)</span>
                                    </label>
                                    <textarea
                                        className="form-control"
                                        rows={4}
                                        placeholder="- Built / Designed..."
                                        value={project.description}
                                        onChange={(e) => updateListItem('projects', project.id, 'description', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                );

            case 'education':
                return education.length === 0 ? (
                    <p className="empty-section-hint">No education entries yet. Click &quot;+ Add&quot; above to add a degree.</p>
                ) : (
                    education.map((item, idx) => (
                        <div key={item.id} className="editor-item-card">
                            <ItemCardActions
                                title={item.school || item.degree}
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
                                        rows={3}
                                        placeholder="e.g. Magna Cum Laude, Relevant Coursework..."
                                        value={item.description || ''}
                                        onChange={(e) => updateListItem('education', item.id, 'description', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                );

            case 'skills':
                return (
                    <>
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
                                className="btn btn-primary"
                                onClick={() => commitSkills(skillInput)}
                                disabled={!skillInput.trim()}
                            >
                                <Plus size={14} />
                                <span>Add</span>
                            </button>
                        </div>
                        {skills.length > 0 ? (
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
                        ) : (
                            <p className="empty-section-hint">No skills added yet. Type a skill above and press Enter.</p>
                        )}
                    </>
                );

            case 'certifications':
                return certifications.length === 0 ? (
                    <p className="empty-section-hint">No certifications yet. Click &quot;+ Add&quot; above to add a license or course.</p>
                ) : (
                    certifications.map((cert, idx) => (
                        <div key={cert.id} className="editor-item-card">
                            <ItemCardActions
                                title={cert.name}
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
                                        placeholder="e.g. Coursera / Cisco"
                                        value={cert.issuer}
                                        onChange={(e) => updateListItem('certifications', cert.id, 'issuer', e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Year / Validity</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. 2025"
                                        value={cert.date}
                                        onChange={(e) => updateListItem('certifications', cert.id, 'date', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))
                );

            case 'languages':
                return languages.length === 0 ? (
                    <p className="empty-section-hint">No languages added yet. Click &quot;+ Add&quot; above.</p>
                ) : (
                    languages.map((lang, idx) => (
                        <div key={lang.id} className="editor-item-card">
                            <ItemCardActions
                                title={lang.language}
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
                );

            case 'custom':
                return (
                    <>
                        <div className="form-group" style={{ marginBottom: '0.95rem' }}>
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
                                Click &quot;+ Add&quot; above to add seminars, awards, organizations, or volunteer work.
                            </p>
                        ) : (
                            (customSection.items || []).map((item, idx) => (
                                <div key={item.id} className="editor-item-card">
                                    <ItemCardActions
                                        title={item.title}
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
                                                placeholder="e.g. 2025"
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
                                                rows={3}
                                                placeholder="- Organized annual tech seminar..."
                                                value={item.description}
                                                onChange={(e) => handleUpdateCustomItem(item.id, 'description', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </>
                );

            case 'references':
                return references.length === 0 ? (
                    <p className="empty-section-hint">Optional: Click &quot;+ Add&quot; above to add a character reference.</p>
                ) : (
                    references.map((refItem, idx) => (
                        <div key={refItem.id} className="editor-item-card">
                            <ItemCardActions
                                title={refItem.name}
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
                );

            default:
                return null;
        }
    };

    return (
        <aside className="editor-panel">
            {/* Top Sticky Header: Career Track + Clean Single Section Selector */}
            <div className="editor-sticky-top">
                <div className="editor-track-bar">
                    <span className="editor-track-badge" style={{ backgroundColor: track.defaultColor }}>
                        {track.name}
                    </span>
                    <button type="button" className="editor-track-switch-btn" onClick={onOpenTrackPicker}>
                        <ArrowLeftRight size={13} />
                        <span>Switch Track</span>
                    </button>
                </div>

                <div className="editor-section-picker-row">
                    <label htmlFor="editor-section-select" className="editor-picker-label">
                        Section
                    </label>
                    <select
                        id="editor-section-select"
                        className="editor-section-select"
                        value={currentTab.key}
                        onChange={(e) => setActiveSection(e.target.value)}
                    >
                        {tabs.map((tab) => {
                            const isHidden = tab.canHide && hiddenSections.includes(tab.key);
                            const countText = typeof tab.count === 'number' ? ` (${tab.count})` : '';
                            const hiddenText = isHidden ? ' — Hidden' : '';
                            return (
                                <option key={tab.key} value={tab.key}>
                                    {tab.label}{countText}{hiddenText}
                                </option>
                            );
                        })}
                    </select>
                    <span className="editor-step-counter">
                        {currentTabIndex + 1}/{tabs.length}
                    </span>
                </div>
            </div>

            {/* Active Focused Section */}
            <div className="editor-active-content">
                <div className="editor-section-head">
                    <div>
                        <h2 className="editor-section-heading">{headerMeta.title}</h2>
                        {headerMeta.subtitle && <p className="editor-section-sub">{headerMeta.subtitle}</p>}
                    </div>

                    <div className="editor-section-actions">
                        {currentTab.canHide && (
                            <button
                                type="button"
                                className={`btn-visibility-pill ${isCurrentHidden ? 'is-off' : ''}`}
                                onClick={() => toggleSectionVisibility(currentTab.key)}
                                title={isCurrentHidden ? 'Show this section on your CV' : 'Hide this section from your CV'}
                            >
                                {isCurrentHidden ? <EyeOff size={13} /> : <Eye size={13} />}
                                <span>{isCurrentHidden ? 'Hidden' : 'Visible'}</span>
                            </button>
                        )}
                        {headerMeta.onAdd && (
                            <button type="button" className="btn btn-primary btn-add-item" onClick={headerMeta.onAdd}>
                                <Plus size={13} />
                                <span>Add</span>
                            </button>
                        )}
                    </div>
                </div>

                {isCurrentHidden && (
                    <div className="editor-hidden-banner">
                        This section is currently hidden from your CV. Click <strong>Hidden</strong> above to show it.
                    </div>
                )}

                <div className={`editor-section-body ${isCurrentHidden ? 'is-dimmed' : ''}`}>
                    {renderActiveBody()}
                </div>

                {/* Guided Step Footer */}
                <div className="editor-step-footer">
                    {prevTab ? (
                        <button type="button" className="btn btn-secondary" onClick={() => setActiveSection(prevTab.key)}>
                            <ChevronLeft size={14} />
                            <span>{prevTab.label}</span>
                        </button>
                    ) : (
                        <span />
                    )}
                    {nextTab && (
                        <button type="button" className="btn btn-secondary" onClick={() => setActiveSection(nextTab.key)}>
                            <span>Next: {nextTab.label}</span>
                            <ChevronRight size={14} />
                        </button>
                    )}
                </div>
            </div>
        </aside>
    );
}

export default Editor;
