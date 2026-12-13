import { jsPDF } from 'jspdf';
import { getTrackConfig } from '../data/careerTracks';

const PAGE_W = 210;
const PAGE_H = 297;
const SIDEBAR_SECTIONS = new Set(['skills', 'languages', 'certifications', 'references']);

const INK = {
    dark: [15, 23, 42],      // #0f172a
    body: [30, 41, 59],      // #1e293b
    sub: [51, 65, 85],       // #334155
    muted: [71, 85, 105],    // #475569
    border: [203, 213, 225], // #cbd5e1
    sidebarBg: [248, 250, 252], // #f8fafc
    white: [255, 255, 255]
};

function stripProtocol(url) {
    return (url || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}

function getDensityScale(density, factor = 1) {
    const base =
        density === 'compact'
            ? {
                  marginX: 15,
                  marginY: 12.5,
                  bodyPt: 9.5,
                  subPt: 9.5,
                  titlePt: 10.5,
                  headingPt: 9.0,
                  namePt: 20.5,
                  lineH: 4.5,
                  blockGap: 4.6,
                  itemGap: 3.0
              }
            : density === 'relaxed'
            ? {
                  marginX: 16,
                  marginY: 15,
                  bodyPt: 11.0,
                  subPt: 10.3,
                  titlePt: 11.4,
                  headingPt: 9.8,
                  namePt: 24,
                  lineH: 5.9,
                  blockGap: 8.0,
                  itemGap: 4.8
              }
            : {
                  marginX: 15,
                  marginY: 13,
                  bodyPt: 10.3,
                  subPt: 10.0,
                  titlePt: 11.0,
                  headingPt: 9.6,
                  namePt: 23,
                  lineH: 5.3,
                  blockGap: 6.0,
                  itemGap: 3.8
              };

    if (factor === 1) return base;
    return {
        marginX: base.marginX,
        marginY: Math.max(9.5, base.marginY * Math.min(1.08, Math.max(0.82, factor))),
        bodyPt: base.bodyPt * factor,
        subPt: base.subPt * factor,
        titlePt: base.titlePt * factor,
        headingPt: base.headingPt * factor,
        namePt: base.namePt * Math.min(1.05, Math.max(0.88, factor)),
        lineH: base.lineH * factor,
        blockGap: base.blockGap * factor,
        itemGap: base.itemGap * factor
    };
}

function parseDescriptionLines(text) {
    if (!text || !text.trim()) return [];
    return text
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line) => {
            const match = line.match(/^[-*•]\s+(.*)$/);
            return match ? { bullet: true, text: match[1] } : { bullet: false, text: line };
        });
}

function drawPhotoIfPresent(doc, photo, x, y, size) {
    if (!photo) return;
    try {
        const format = photo.startsWith('data:image/png') ? 'PNG' : 'JPEG';
        doc.addImage(photo, format, x, y, size, size);
        doc.setDrawColor(...INK.border);
        doc.setLineWidth(0.35);
        doc.rect(x, y, size, size);
    } catch {
        // Ignore invalid image data gracefully
    }
}

function buildPdfDocument(profile, factor = 1) {
    const {
        data,
        template = 'single',
        font = 'sans',
        density = 'normal',
        trackId = 'tech',
        sectionOrder = [],
        hiddenSections = []
    } = profile;

    const track = getTrackConfig(trackId);
    const pdfFont = font === 'serif' ? 'times' : 'helvetica';
    const scale = getDensityScale(density, factor);

    const {
        personal = {},
        experience = [],
        education = [],
        skills = [],
        projects = [],
        certifications = [],
        languages = [],
        customSection = { title: 'Awards & Organizations', items: [] },
        references = []
    } = data;

    const showPhoto = Boolean(personal.showPhoto && personal.photo);
    const visibleOrder = sectionOrder.filter((k) => !hiddenSections.includes(k));

    const contacts = [
        personal.email,
        personal.phone,
        personal.location,
        personal.website && stripProtocol(personal.website),
        personal.linkedin && stripProtocol(personal.linkedin),
        personal.github && stripProtocol(personal.github)
    ].filter(Boolean);

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    doc.setFont(pdfFont, 'normal');

    const drawJustifiedParagraph = (text, x, y, maxW, fontSize, lineH, color = INK.body) => {
        doc.setFont(pdfFont, 'normal');
        doc.setFontSize(fontSize);
        doc.setTextColor(...color);
        const lines = doc.splitTextToSize(text, maxW);
        let curY = y;
        lines.forEach((line, idx) => {
            const trimmed = line.trim();
            const isLast = idx === lines.length - 1;
            const words = trimmed.split(/\s+/).filter(Boolean);

            if (!isLast && words.length > 1) {
                const wordWidths = words.map((w) => doc.getTextWidth(w));
                const totalWordW = wordWidths.reduce((sum, w) => sum + w, 0);
                const gap = (maxW - totalWordW) / (words.length - 1);

                // Only justify when gap is sane and guaranteed to stay inside maxW
                if (gap > 0 && gap <= maxW * 0.16) {
                    let wx = x;
                    words.forEach((word, wIdx) => {
                        doc.text(word, wx, curY);
                        wx += wordWidths[wIdx] + gap;
                    });
                } else {
                    doc.text(trimmed, x, curY);
                }
            } else {
                doc.text(trimmed, x, curY);
            }
            curY += lineH;
        });
        return curY;
    };

    const wrapContactLines = (items, maxW) => {
        const sep = '  •  ';
        const sepW = doc.getTextWidth(sep);
        const result = [];
        let current = '';
        let currentW = 0;

        for (const item of items) {
            const itemW = doc.getTextWidth(item);
            if (!current) {
                current = item;
                currentW = itemW;
            } else if (currentW + sepW + itemW <= maxW) {
                current += sep + item;
                currentW += sepW + itemW;
            } else {
                result.push(current);
                current = item;
                currentW = itemW;
            }
        }
        if (current) result.push(current);
        return result;
    };

    // =========================================================================
    // TWO-COLUMN TEMPLATE
    // =========================================================================
    if (template === 'two-column') {
        const railW = 66;
        const railPadL = 10;
        const railPadR = 6;
        const railTextW = railW - railPadL - railPadR;
        const mainX = railW + 10;
        const mainW = PAGE_W - mainX - 12;
        const topY = 12;
        const bottomLimit = PAGE_H - 12;

        const paintSidebarBg = () => {
            doc.setFillColor(...INK.sidebarBg);
            doc.rect(0, 0, railW, PAGE_H, 'F');
            doc.setDrawColor(226, 232, 240);
            doc.setLineWidth(0.3);
            doc.line(railW, 0, railW, PAGE_H);
        };

        paintSidebarBg();

        // --- LEFT SIDEBAR ---
        let sy = topY;
        const drawRailHeading = (title) => {
            doc.setFont(pdfFont, 'bold');
            doc.setFontSize(8.5);
            doc.setTextColor(...INK.dark);
            doc.text(title.toUpperCase(), railPadL, sy);
            sy += 1.6;
            doc.setDrawColor(...INK.border);
            doc.setLineWidth(0.28);
            doc.line(railPadL, sy, railW - railPadR, sy);
            sy += 4.2;
        };

        if (showPhoto) {
            drawPhotoIfPresent(doc, personal.photo, railPadL, sy, 23);
            sy += 27;
        }

        if (contacts.length > 0) {
            drawRailHeading('Contact');
            doc.setFont(pdfFont, 'normal');
            doc.setFontSize(8.2);
            doc.setTextColor(...INK.body);
            for (const c of contacts) {
                const wrapped = doc.splitTextToSize(c, railTextW);
                doc.text(wrapped, railPadL, sy);
                sy += wrapped.length * 3.8 + 1.2;
            }
            sy += 3.5;
        }

        const sidebarKeys = visibleOrder.filter((k) => SIDEBAR_SECTIONS.has(k));
        for (const key of sidebarKeys) {
            if (sy > bottomLimit - 14) break;

            if (key === 'skills' && skills.length > 0) {
                drawRailHeading('Skills & Competencies');
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(8.4);
                doc.setTextColor(...INK.body);
                for (const skill of skills) {
                    const wrapped = doc.splitTextToSize(`•  ${skill}`, railTextW);
                    doc.text(wrapped, railPadL, sy);
                    sy += wrapped.length * 3.8 + 0.8;
                }
                sy += 3.5;
            } else if (key === 'certifications' && certifications.length > 0) {
                drawRailHeading('Certifications & Licenses');
                for (const cert of certifications) {
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(8.5);
                    doc.setTextColor(...INK.dark);
                    const nameLines = doc.splitTextToSize(cert.name || '', railTextW);
                    doc.text(nameLines, railPadL, sy);
                    sy += nameLines.length * 3.7;
                    const meta = [cert.issuer, cert.date].filter(Boolean).join(' • ');
                    if (meta) {
                        doc.setFont(pdfFont, 'normal');
                        doc.setFontSize(7.8);
                        doc.setTextColor(...INK.muted);
                        const metaLines = doc.splitTextToSize(meta, railTextW);
                        doc.text(metaLines, railPadL, sy);
                        sy += metaLines.length * 3.5;
                    }
                    sy += 2;
                }
                sy += 2.5;
            } else if (key === 'languages' && languages.length > 0) {
                drawRailHeading('Languages');
                for (const lang of languages) {
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(8.4);
                    doc.setTextColor(...INK.dark);
                    doc.text(lang.language || '', railPadL, sy);
                    sy += 3.5;
                    if (lang.proficiency) {
                        doc.setFont(pdfFont, 'normal');
                        doc.setFontSize(7.8);
                        doc.setTextColor(...INK.muted);
                        doc.text(lang.proficiency, railPadL, sy);
                        sy += 3.6;
                    }
                    sy += 1.4;
                }
                sy += 2.5;
            } else if (key === 'references' && references.length > 0) {
                drawRailHeading('Character References');
                for (const ref of references) {
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(8.4);
                    doc.setTextColor(...INK.dark);
                    doc.text(ref.name || '', railPadL, sy);
                    sy += 3.6;
                    const sub = [ref.role, ref.company].filter(Boolean).join(' • ');
                    if (sub) {
                        doc.setFont(pdfFont, 'normal');
                        doc.setFontSize(7.8);
                        doc.setTextColor(...INK.muted);
                        const subLines = doc.splitTextToSize(sub, railTextW);
                        doc.text(subLines, railPadL, sy);
                        sy += subLines.length * 3.5;
                    }
                    if (ref.contact) {
                        doc.setFont(pdfFont, 'normal');
                        doc.setFontSize(7.8);
                        doc.setTextColor(...INK.body);
                        const cLines = doc.splitTextToSize(ref.contact, railTextW);
                        doc.text(cLines, railPadL, sy);
                        sy += cLines.length * 3.5;
                    }
                    sy += 2.2;
                }
            }
        }

        // --- RIGHT MAIN COLUMN ---
        let my = topY + 5;
        const ensureMainSpace = (needed = 14) => {
            if (my + needed > bottomLimit) {
                doc.addPage();
                paintSidebarBg();
                my = topY + 4;
            }
        };

        // Header in Main Column
        doc.setFont(pdfFont, 'bold');
        doc.setFontSize(scale.namePt);
        doc.setTextColor(...INK.dark);
        doc.text(personal.fullName || 'Your Full Name', mainX, my);
        my += 6.2;

        if (personal.jobTitle) {
            doc.setFont(pdfFont, 'normal');
            doc.setFontSize(9.5);
            doc.setTextColor(...INK.muted);
            doc.text(personal.jobTitle.toUpperCase(), mainX, my);
            my += 4.2;
        }
        doc.setDrawColor(...INK.dark);
        doc.setLineWidth(0.6);
        doc.line(mainX, my, PAGE_W - 12, my);
        my += scale.blockGap + 1;

        const drawMainHeading = (title) => {
            ensureMainSpace(14);
            doc.setFont(pdfFont, 'bold');
            doc.setFontSize(scale.headingPt);
            doc.setTextColor(...INK.dark);
            doc.text(title.toUpperCase(), mainX, my);
            my += 1.7;
            doc.setDrawColor(...INK.border);
            doc.setLineWidth(0.3);
            doc.line(mainX, my, PAGE_W - 12, my);
            my += 4.5;
        };

        const drawMainDesc = (text) => {
            const entries = parseDescriptionLines(text);
            for (const entry of entries) {
                const indent = entry.bullet ? 4.2 : 0;
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(scale.bodyPt);
                const wrapped = doc.splitTextToSize(entry.text, mainW - indent);
                ensureMainSpace(wrapped.length * scale.lineH + 2);
                if (entry.bullet) {
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.bodyPt);
                    doc.setTextColor(...INK.dark);
                    doc.text('•', mainX + 1, my);
                }
                my = drawJustifiedParagraph(entry.text, mainX + indent, my, mainW - indent, scale.bodyPt, scale.lineH);
                my += 0.6;
            }
        };

        const mainKeys = visibleOrder.filter((k) => !SIDEBAR_SECTIONS.has(k));
        for (const key of mainKeys) {
            if (key === 'summary' && personal.summary?.trim()) {
                drawMainHeading('Professional Profile');
                my = drawJustifiedParagraph(personal.summary.trim(), mainX, my, mainW, scale.bodyPt, scale.lineH);
                my += scale.blockGap;
            } else if (key === 'experience' && experience.length > 0) {
                drawMainHeading('Work Experience');
                const titleStep = Math.max(4.4, scale.lineH * 0.92);
                const subStep = Math.max(4.6, scale.lineH * 0.98);
                for (const item of experience) {
                    ensureMainSpace(14);
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.titlePt);
                    doc.setTextColor(...INK.dark);
                    doc.text(item.role || 'Untitled Role', mainX, my);
                    const dateStr = [item.startDate, item.endDate].filter(Boolean).join(' – ');
                    if (dateStr) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(8.6);
                        doc.setTextColor(...INK.muted);
                        doc.text(dateStr, PAGE_W - 12, my, { align: 'right' });
                    }
                    my += titleStep;
                    const sub = [item.company, item.location].filter(Boolean).join(' • ');
                    if (sub) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(scale.subPt);
                        doc.setTextColor(...INK.sub);
                        doc.text(sub, mainX, my);
                        my += subStep;
                    }
                    drawMainDesc(item.description);
                    my += scale.itemGap;
                }
                my += scale.blockGap - scale.itemGap;
            } else if (key === 'projects' && projects.length > 0) {
                drawMainHeading(track.placeholders?.projectLabel || 'Featured Projects');
                const titleStep = Math.max(4.8, scale.lineH * 0.98);
                for (const item of projects) {
                    ensureMainSpace(12);
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.titlePt);
                    doc.setTextColor(...INK.dark);
                    doc.text(item.name || 'Untitled Project', mainX, my);
                    my += titleStep;
                    drawMainDesc(item.description);
                    my += scale.itemGap;
                }
                my += scale.blockGap - scale.itemGap;
            } else if (key === 'education' && education.length > 0) {
                drawMainHeading('Education');
                const titleStep = Math.max(4.4, scale.lineH * 0.92);
                const subStep = Math.max(4.6, scale.lineH * 0.98);
                for (const item of education) {
                    ensureMainSpace(14);
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.titlePt);
                    doc.setTextColor(...INK.dark);
                    doc.text(item.school || 'Institution', mainX, my);
                    const dateStr = [item.startDate, item.endDate].filter(Boolean).join(' – ');
                    if (dateStr) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(8.6);
                        doc.setTextColor(...INK.muted);
                        doc.text(dateStr, PAGE_W - 12, my, { align: 'right' });
                    }
                    my += titleStep;
                    const sub = [item.degree, item.location].filter(Boolean).join(' • ');
                    if (sub) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(scale.subPt);
                        doc.setTextColor(...INK.sub);
                        doc.text(sub, mainX, my);
                        my += subStep;
                    }
                    drawMainDesc(item.description);
                    my += scale.itemGap;
                }
                my += scale.blockGap - scale.itemGap;
            } else if (key === 'custom' && (customSection.items || []).length > 0) {
                drawMainHeading(customSection.title || 'Additional Information');
                const titleStep = Math.max(4.4, scale.lineH * 0.92);
                const subStep = Math.max(4.6, scale.lineH * 0.98);
                for (const item of customSection.items) {
                    ensureMainSpace(12);
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.titlePt);
                    doc.setTextColor(...INK.dark);
                    doc.text(item.title || 'Untitled', mainX, my);
                    if (item.date) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(8.6);
                        doc.setTextColor(...INK.muted);
                        doc.text(item.date, PAGE_W - 12, my, { align: 'right' });
                    }
                    my += titleStep;
                    if (item.subtitle) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(scale.subPt);
                        doc.setTextColor(...INK.sub);
                        doc.text(item.subtitle, mainX, my);
                        my += subStep;
                    }
                    drawMainDesc(item.description);
                    my += scale.itemGap;
                }
                my += scale.blockGap - scale.itemGap;
            }
        }
    } else {
        // =========================================================================
        // SINGLE-COLUMN TEMPLATES: CLASSIC / EXECUTIVE / MINIMAL
        // =========================================================================
        const mx = scale.marginX;
        const myTop = scale.marginY;
        const contentW = PAGE_W - mx * 2;
        const bottomLimit = PAGE_H - myTop;
        let y = myTop;

        const ensureSpace = (needed = 14) => {
            if (y + needed > bottomLimit) {
                doc.addPage();
                y = myTop + 2;
            }
        };

        // --- HEADER ---
        if (template === 'executive') {
            const textMaxW = showPhoto ? contentW - 28 : contentW;
            doc.setFont(pdfFont, 'normal');
            doc.setFontSize(8.5);
            const contactLines = contacts.length > 0 ? wrapContactLines(contacts, textMaxW) : [];
            const bannerH = Math.max(showPhoto ? 34 : 29, 25 + contactLines.length * 4.2);

            doc.setFillColor(...INK.dark);
            doc.rect(0, 0, PAGE_W, bannerH, 'F');

            doc.setFont(pdfFont, 'bold');
            doc.setFontSize(scale.namePt);
            doc.setTextColor(...INK.white);
            doc.text(personal.fullName || 'Your Full Name', mx, 12);

            if (personal.jobTitle) {
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(9.8);
                doc.setTextColor(226, 232, 240);
                doc.text(personal.jobTitle.toUpperCase(), mx, 18);
            }

            if (contactLines.length > 0) {
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(8.5);
                doc.setTextColor(241, 245, 249);
                let cy = 23.5;
                for (const cLine of contactLines) {
                    doc.text(cLine, mx, cy);
                    cy += 4.0;
                }
            }

            if (showPhoto) {
                drawPhotoIfPresent(doc, personal.photo, PAGE_W - mx - 22, 6, 22);
            }
            y = bannerH + 9;
        } else if (template === 'minimal') {
            if (showPhoto) {
                drawPhotoIfPresent(doc, personal.photo, (PAGE_W - 22) / 2, y, 22);
                y += 26;
            } else {
                y += 4;
            }
            doc.setFont(pdfFont, 'bold');
            doc.setFontSize(scale.namePt);
            doc.setTextColor(...INK.dark);
            doc.text(personal.fullName || 'Your Full Name', PAGE_W / 2, y, { align: 'center' });
            y += 6;

            if (personal.jobTitle) {
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(9.5);
                doc.setTextColor(...INK.muted);
                doc.text(personal.jobTitle.toUpperCase(), PAGE_W / 2, y, { align: 'center' });
                y += 5;
            }
            if (contacts.length > 0) {
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(8.6);
                doc.setTextColor(...INK.muted);
                const cLines = wrapContactLines(contacts, contentW);
                for (const cLine of cLines) {
                    doc.text(cLine, PAGE_W / 2, y, { align: 'center' });
                    y += 4.1;
                }
                y += 1.5;
            }
            doc.setDrawColor(...INK.border);
            doc.setLineWidth(0.45);
            doc.line(mx, y, PAGE_W - mx, y);
            y += scale.blockGap + 2;
        } else {
            // Classic
            const textMaxW = showPhoto ? contentW - 28 : contentW;
            const startY = y;
            y += 5;

            doc.setFont(pdfFont, 'bold');
            doc.setFontSize(scale.namePt);
            doc.setTextColor(...INK.dark);
            doc.text(personal.fullName || 'Your Full Name', mx, y);
            y += 6.2;

            if (personal.jobTitle) {
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(9.8);
                doc.setTextColor(...INK.muted);
                doc.text(personal.jobTitle.toUpperCase(), mx, y);
                y += 5;
            }

            if (contacts.length > 0) {
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(8.6);
                doc.setTextColor(...INK.muted);
                const cLines = wrapContactLines(contacts, textMaxW);
                for (const cLine of cLines) {
                    doc.text(cLine, mx, y);
                    y += 4.1;
                }
                y += 1;
            }

            if (showPhoto) {
                const photoSize = 22;
                drawPhotoIfPresent(doc, personal.photo, PAGE_W - mx - photoSize, startY, photoSize);
                y = Math.max(y, startY + photoSize + 2.5);
            }

            doc.setDrawColor(...INK.dark);
            doc.setLineWidth(0.65);
            doc.line(mx, y, PAGE_W - mx, y);
            y += scale.blockGap + 2;
        }

        const drawHeading = (title) => {
            ensureSpace(14);
            doc.setFont(pdfFont, 'bold');
            doc.setFontSize(scale.headingPt);
            doc.setTextColor(...INK.dark);
            if (template === 'executive') {
                doc.setFillColor(...INK.dark);
                doc.rect(mx, y - 3.2, 1.1, 4.1, 'F');
                doc.text(title.toUpperCase(), mx + 3, y);
                y += 4.6;
            } else {
                doc.text(title.toUpperCase(), mx, y);
                y += 1.7;
                doc.setDrawColor(...INK.border);
                doc.setLineWidth(0.3);
                doc.line(mx, y, PAGE_W - mx, y);
                y += 4.6;
            }
        };

        const drawDesc = (text) => {
            const entries = parseDescriptionLines(text);
            for (const entry of entries) {
                const indent = entry.bullet ? 4.5 : 0;
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(scale.bodyPt);
                const wrapped = doc.splitTextToSize(entry.text, contentW - indent);
                ensureSpace(wrapped.length * scale.lineH + 2);
                if (entry.bullet) {
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.bodyPt);
                    doc.setTextColor(...INK.dark);
                    doc.text('•', mx + 1.2, y);
                }
                y = drawJustifiedParagraph(entry.text, mx + indent, y, contentW - indent, scale.bodyPt, scale.lineH);
                y += 0.6;
            }
        };

        for (const key of visibleOrder) {
            if (key === 'summary' && personal.summary?.trim()) {
                drawHeading('Professional Profile');
                y = drawJustifiedParagraph(personal.summary.trim(), mx, y, contentW, scale.bodyPt, scale.lineH);
                y += scale.blockGap;
            } else if (key === 'experience' && experience.length > 0) {
                drawHeading('Work Experience');
                const titleStep = Math.max(4.4, scale.lineH * 0.92);
                const subStep = Math.max(4.6, scale.lineH * 0.98);
                for (const item of experience) {
                    ensureSpace(14);
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.titlePt);
                    doc.setTextColor(...INK.dark);
                    doc.text(item.role || 'Untitled Role', mx, y);
                    const dateStr = [item.startDate, item.endDate].filter(Boolean).join(' – ');
                    if (dateStr) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(8.8);
                        doc.setTextColor(...INK.muted);
                        doc.text(dateStr, PAGE_W - mx, y, { align: 'right' });
                    }
                    y += titleStep;
                    const sub = [item.company, item.location].filter(Boolean).join(' • ');
                    if (sub) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(scale.subPt);
                        doc.setTextColor(...INK.sub);
                        doc.text(sub, mx, y);
                        y += subStep;
                    }
                    drawDesc(item.description);
                    y += scale.itemGap;
                }
                y += scale.blockGap - scale.itemGap;
            } else if (key === 'projects' && projects.length > 0) {
                drawHeading(track.placeholders?.projectLabel || 'Featured Projects');
                const titleStep = Math.max(4.8, scale.lineH * 0.98);
                for (const item of projects) {
                    ensureSpace(12);
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.titlePt);
                    doc.setTextColor(...INK.dark);
                    doc.text(item.name || 'Untitled Project', mx, y);
                    y += titleStep;
                    drawDesc(item.description);
                    y += scale.itemGap;
                }
                y += scale.blockGap - scale.itemGap;
            } else if (key === 'education' && education.length > 0) {
                drawHeading('Education');
                const titleStep = Math.max(4.4, scale.lineH * 0.92);
                const subStep = Math.max(4.6, scale.lineH * 0.98);
                for (const item of education) {
                    ensureSpace(14);
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.titlePt);
                    doc.setTextColor(...INK.dark);
                    doc.text(item.school || 'Institution', mx, y);
                    const dateStr = [item.startDate, item.endDate].filter(Boolean).join(' – ');
                    if (dateStr) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(8.8);
                        doc.setTextColor(...INK.muted);
                        doc.text(dateStr, PAGE_W - mx, y, { align: 'right' });
                    }
                    y += titleStep;
                    const sub = [item.degree, item.location].filter(Boolean).join(' • ');
                    if (sub) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(scale.subPt);
                        doc.setTextColor(...INK.sub);
                        doc.text(sub, mx, y);
                        y += subStep;
                    }
                    drawDesc(item.description);
                    y += scale.itemGap;
                }
                y += scale.blockGap - scale.itemGap;
            } else if (key === 'skills' && skills.length > 0) {
                drawHeading('Skills & Competencies');
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(scale.bodyPt);
                doc.setTextColor(...INK.body);
                const skillLines = doc.splitTextToSize(skills.join('  •  '), contentW);
                ensureSpace(skillLines.length * scale.lineH + 2);
                doc.text(skillLines, mx, y);
                y += skillLines.length * scale.lineH + scale.blockGap;
            } else if (key === 'certifications' && certifications.length > 0) {
                drawHeading('Certifications & Licenses');
                for (const cert of certifications) {
                    ensureSpace(7);
                    const nameStr = (cert.name || '').trim();
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.bodyPt);
                    doc.setTextColor(...INK.dark);
                    doc.text(nameStr, mx, y);
                    const nameW = doc.getTextWidth(nameStr);
                    const meta = [cert.issuer, cert.date].filter(Boolean).join(' • ');
                    if (meta) {
                        doc.setFont(pdfFont, 'normal');
                        doc.setFontSize(scale.bodyPt - 0.4);
                        doc.setTextColor(...INK.muted);
                        const metaX = mx + nameW + 3.5;
                        const remainingW = PAGE_W - mx - metaX;
                        if (doc.getTextWidth(meta) <= remainingW) {
                            doc.text(meta, metaX, y);
                        } else {
                            y += scale.lineH * 0.9;
                            doc.text(meta, mx, y);
                        }
                    }
                    y += scale.lineH + 0.6;
                }
                y += scale.blockGap - 1;
            } else if (key === 'languages' && languages.length > 0) {
                drawHeading('Languages');
                const langStr = languages
                    .map((l) => (l.proficiency ? `${l.language} (${l.proficiency})` : l.language))
                    .filter(Boolean)
                    .join('    •    ');
                doc.setFont(pdfFont, 'normal');
                doc.setFontSize(scale.bodyPt);
                doc.setTextColor(...INK.body);
                const lines = doc.splitTextToSize(langStr, contentW);
                ensureSpace(lines.length * scale.lineH + 2);
                doc.text(lines, mx, y);
                y += lines.length * scale.lineH + scale.blockGap;
            } else if (key === 'custom' && (customSection.items || []).length > 0) {
                drawHeading(customSection.title || 'Additional Information');
                for (const item of customSection.items) {
                    ensureSpace(12);
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.titlePt);
                    doc.setTextColor(...INK.dark);
                    doc.text(item.title || 'Untitled', mx, y);
                    if (item.date) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(8.8);
                        doc.setTextColor(...INK.muted);
                        doc.text(item.date, PAGE_W - mx, y, { align: 'right' });
                    }
                    y += 4.2;
                    if (item.subtitle) {
                        doc.setFont(pdfFont, 'bold');
                        doc.setFontSize(scale.subPt);
                        doc.setTextColor(...INK.sub);
                        doc.text(item.subtitle, mx, y);
                        y += 4.2;
                    }
                    drawDesc(item.description);
                    y += scale.itemGap;
                }
                y += scale.blockGap - scale.itemGap;
            } else if (key === 'references' && references.length > 0) {
                drawHeading('Character References');
                for (const ref of references) {
                    ensureSpace(13);
                    doc.setFont(pdfFont, 'bold');
                    doc.setFontSize(scale.bodyPt);
                    doc.setTextColor(...INK.dark);
                    doc.text(ref.name || '', mx, y);
                    y += 4;
                    const sub = [ref.role, ref.company].filter(Boolean).join(' • ');
                    if (sub) {
                        doc.setFont(pdfFont, 'normal');
                        doc.setFontSize(scale.bodyPt - 0.5);
                        doc.setTextColor(...INK.muted);
                        doc.text(sub, mx, y);
                        y += 3.9;
                    }
                    if (ref.contact) {
                        doc.setFont(pdfFont, 'normal');
                        doc.setFontSize(scale.bodyPt - 0.5);
                        doc.setTextColor(...INK.body);
                        doc.text(ref.contact, mx, y);
                        y += 4;
                    }
                    y += 2;
                }
            }
        }
    }

    return doc;
}

export async function exportProfileToPdf(profile, targetPages = null) {
    let doc = buildPdfDocument(profile, 1);

    // Auto-calibrate scale if PDF page count drifts from Live Preview page count
    if (typeof targetPages === 'number' && targetPages >= 1) {
        let pages = doc.getNumberOfPages();

        if (pages > targetPages) {
            for (const factor of [0.95, 0.91, 0.87, 0.83, 0.79, 0.75]) {
                const candidate = buildPdfDocument(profile, factor);
                doc = candidate;
                pages = candidate.getNumberOfPages();
                if (pages <= targetPages) break;
            }
        } else if (pages < targetPages) {
            for (const factor of [1.05, 1.1, 1.15, 1.2]) {
                const candidate = buildPdfDocument(profile, factor);
                doc = candidate;
                pages = candidate.getNumberOfPages();
                if (pages >= targetPages) break;
            }
        }
    }

    const personal = profile?.data?.personal || {};
    const cleanName = (personal.fullName || profile.name || 'CV')
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '_');
    doc.save(`${cleanName || 'CV'}_Resume.pdf`);
}
