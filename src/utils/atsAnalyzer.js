import { getTrackConfig } from '../data/careerTracks';

/**
 * Rule-based CV & ATS readiness analyzer tailored to the active career track.
 * Returns { score: 0..100, status: string, tips: Array<{ type: 'good'|'warn'|'tip', text: string }> }
 */
export function analyzeCV(profile) {
    if (!profile || !profile.data) {
        return { score: 0, status: 'Getting Started', tips: [] };
    }

    const { data, trackId, hiddenSections = [] } = profile;
    const track = getTrackConfig(trackId);
    const {
        personal = {},
        experience = [],
        education = [],
        skills = [],
        projects = [],
        certifications = [],
        references = []
    } = data;

    let points = 0;
    let maxPoints = 0;
    const tips = [];

    const addCheck = (weight, passed, failTip, failType = 'tip') => {
        maxPoints += weight;
        if (passed) {
            points += weight;
        } else if (failTip) {
            tips.push({ type: failType, text: failTip });
        }
    };

    // 1. Essential Contact Info
    addCheck(10, Boolean(personal.fullName?.trim() && personal.jobTitle?.trim()), 'Add your full name and target job title.', 'warn');
    addCheck(10, Boolean(personal.email?.trim() && personal.phone?.trim()), 'Include both email and phone number so recruiters can reach you.', 'warn');

    // 2. Summary quality
    const summaryWords = (personal.summary || '').trim().split(/\s+/).filter(Boolean).length;
    addCheck(
        12,
        summaryWords >= 18 && summaryWords <= 90,
        summaryWords === 0
            ? 'Write a concise 2–3 sentence professional summary.'
            : summaryWords < 18
            ? 'Expand your summary slightly (aim for 20–60 words) to highlight your key strengths.'
            : 'Trim your summary under 90 words so recruiters can scan it quickly.'
    );

    // 3. Experience & quantified impact
    const needsExperience = trackId !== 'freshgrad';
    addCheck(
        needsExperience ? 18 : 10,
        experience.length > 0,
        trackId === 'freshgrad'
            ? 'Add an OJT, internship, or student organization role if available.'
            : 'Add at least one Work Experience entry.',
        needsExperience ? 'warn' : 'tip'
    );

    if (experience.length > 0) {
        const allExpDesc = experience.map((e) => e.description || '').join('\n');
        const hasBullets = /(^|\n)\s*[-*•]\s+/.test(allExpDesc);
        const hasMetrics = /\d+\s*(%|\+|k|m|x|hrs|hours|months|years|users|clients|patients|projects)/i.test(allExpDesc);

        addCheck(10, hasBullets, 'Use bullet points ("- ") in your experience descriptions for ATS readability.');
        addCheck(10, hasMetrics, 'Add measurable results (e.g., "40% faster", "25+ clients", "300 hours") to stand out.');
    }

    // 4. Education & Skills
    addCheck(12, education.length > 0, 'Add your Education background.');
    addCheck(10, skills.length >= 4, 'List at least 4–6 relevant skills for keyword matching.');

    // 5. Track-specific rules
    if (trackId === 'tech') {
        addCheck(10, projects.length > 0 && !hiddenSections.includes('projects'), 'Tech roles love proof of work — include 1–2 Featured Projects with links.');
        addCheck(6, Boolean(personal.website?.trim()), 'Add your GitHub or portfolio URL in Personal Info.');
        if (personal.showPhoto && personal.photo) {
            tips.unshift({
                type: 'warn',
                text: 'ATS Tip for Tech: Most tech recruiters prefer resumes without a photo. You can toggle it off in Personal Info.'
            });
        }
    } else if (trackId === 'creative') {
        addCheck(12, projects.length > 0 && !hiddenSections.includes('projects'), 'Showcase at least 1–2 Portfolio / Featured Work items with links.');
        addCheck(6, Boolean(personal.website?.trim()), 'Add your Behance, Dribbble, or portfolio website link.');
    } else if (trackId === 'freshgrad') {
        addCheck(10, projects.length > 0 || certifications.length > 0, 'Highlight a Capstone Project or Certification to strengthen your fresh grad profile.');
    } else if (trackId === 'service') {
        addCheck(12, certifications.length > 0 && !hiddenSections.includes('certifications'), 'Add your active Licenses, PRC/TESDA credentials, or BLS/Safety trainings.', 'warn');
        addCheck(6, references.length > 0 && !hiddenSections.includes('references'), 'Many Healthcare & Hospitality employers expect at least 1 Character Reference.');
    } else if (trackId === 'corporate') {
        addCheck(8, certifications.length > 0 || Boolean(personal.website?.trim()), 'Add your LinkedIn URL or relevant business certifications.');
    }

    const score = maxPoints > 0 ? Math.min(100, Math.round((points / maxPoints) * 100)) : 0;
    const status =
        score >= 90
            ? 'Interview Ready'
            : score >= 70
            ? 'Strong Draft'
            : score >= 45
            ? 'Needs Polish'
            : 'Getting Started';

    return {
        score,
        status,
        trackName: track.name,
        tips: tips.slice(0, 4)
    };
}
