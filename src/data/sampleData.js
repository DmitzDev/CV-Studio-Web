import { ALL_SECTIONS, getTrackConfig } from './careerTracks';

export const PROFILES_STORAGE_KEY = 'cv_studio_profiles_v2';
export const ACTIVE_PROFILE_KEY = 'cv_studio_active_profile_v2';
export const LEGACY_DATA_KEY = 'minimalist_cv_data';

export const emptyCVData = {
    personal: {
        fullName: '',
        jobTitle: '',
        email: '',
        phone: '',
        location: '',
        website: '',
        linkedin: '',
        github: '',
        summary: '',
        photo: '',
        showPhoto: false
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    customSection: {
        title: 'Awards & Organizations',
        items: []
    },
    references: []
};

export function normalizeCVData(raw) {
    const data = raw && typeof raw === 'object' ? raw : {};
    const rawCustom = data.customSection && typeof data.customSection === 'object' ? data.customSection : {};
    return {
        personal: { ...emptyCVData.personal, ...(data.personal || {}) },
        experience: Array.isArray(data.experience) ? data.experience : [],
        education: Array.isArray(data.education) ? data.education : [],
        skills: Array.isArray(data.skills) ? data.skills : [],
        projects: Array.isArray(data.projects) ? data.projects : [],
        certifications: Array.isArray(data.certifications) ? data.certifications : [],
        languages: Array.isArray(data.languages) ? data.languages : [],
        customSection: {
            title: typeof rawCustom.title === 'string' && rawCustom.title.trim() ? rawCustom.title : 'Awards & Organizations',
            items: Array.isArray(rawCustom.items) ? rawCustom.items : []
        },
        references: Array.isArray(data.references) ? data.references : []
    };
}

export function normalizeSectionOrder(order) {
    const valid = Array.isArray(order) ? order.filter((s) => ALL_SECTIONS.includes(s)) : [];
    const missing = ALL_SECTIONS.filter((s) => !valid.includes(s));
    return [...valid, ...missing];
}

export function createProfileFromTrack(trackId, { useSample = true, customName } = {}) {
    const track = getTrackConfig(trackId);
    const id = `cv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const baseData = useSample
        ? normalizeCVData(structuredClone ? structuredClone(track.sampleData) : JSON.parse(JSON.stringify(track.sampleData)))
        : normalizeCVData({
              ...emptyCVData,
              personal: {
                  ...emptyCVData.personal,
                  showPhoto: track.defaultShowPhoto
              }
          });

    return {
        id,
        name: customName || `${track.shortName} CV`,
        trackId: track.id,
        template: track.defaultTemplate,
        themeColor: track.defaultColor,
        font: track.defaultFont,
        density: 'normal',
        sectionOrder: normalizeSectionOrder(track.defaultSectionOrder),
        hiddenSections: [...track.defaultHiddenSections],
        updatedAt: Date.now(),
        data: baseData
    };
}

export function loadInitialProfiles() {
    try {
        const stored = localStorage.getItem(PROFILES_STORAGE_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
                const profiles = parsed.map((p) => {
                    const track = getTrackConfig(p.trackId);
                    return {
                        id: p.id || `cv-${Date.now()}`,
                        name: p.name || `${track.shortName} CV`,
                        trackId: track.id,
                        template: p.template || track.defaultTemplate,
                        themeColor: p.themeColor || track.defaultColor,
                        font: p.font || track.defaultFont,
                        density: p.density || 'normal',
                        sectionOrder: normalizeSectionOrder(p.sectionOrder || track.defaultSectionOrder),
                        hiddenSections: Array.isArray(p.hiddenSections) ? p.hiddenSections : [...track.defaultHiddenSections],
                        updatedAt: p.updatedAt || Date.now(),
                        data: normalizeCVData(p.data)
                    };
                });
                const savedActiveId = localStorage.getItem(ACTIVE_PROFILE_KEY);
                const activeId = profiles.some((p) => p.id === savedActiveId) ? savedActiveId : profiles[0].id;
                return { profiles, activeId, isFirstVisit: false };
            }
        }

        // Migrate legacy v1 single-CV data if present
        const legacyRaw = localStorage.getItem(LEGACY_DATA_KEY);
        if (legacyRaw) {
            const legacyData = normalizeCVData(JSON.parse(legacyRaw));
            const legacyLayout = localStorage.getItem('minimalist_cv_layout') || 'single';
            const legacyColor = localStorage.getItem('minimalist_cv_theme') || '#0f172a';
            const legacyFont = localStorage.getItem('minimalist_cv_font') || 'sans';
            const migrated = createProfileFromTrack('tech', { useSample: false, customName: 'My Saved CV' });
            migrated.template = legacyLayout;
            migrated.themeColor = legacyColor;
            migrated.font = legacyFont;
            migrated.data = legacyData;
            return { profiles: [migrated], activeId: migrated.id, isFirstVisit: false };
        }
    } catch {
        // Fall through to default
    }

    const defaultProfile = createProfileFromTrack('tech', { useSample: true });
    return { profiles: [defaultProfile], activeId: defaultProfile.id, isFirstVisit: true };
}
