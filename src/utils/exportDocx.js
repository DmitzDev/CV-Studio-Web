import {
    Document,
    Packer,
    Paragraph,
    TextRun,
    BorderStyle,
    TabStopType,
    TabStopPosition,
    AlignmentType
} from 'docx';
import { getTrackConfig } from '../data/careerTracks';

function cleanHex(color) {
    return (color || '#0f172a').replace('#', '').toUpperCase();
}

function stripProtocol(url) {
    return (url || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}

function makeSectionHeading(title, accentHex) {
    return new Paragraph({
        spacing: { before: 220, after: 100 },
        border: {
            bottom: {
                color: 'CBD5E1',
                space: 4,
                style: BorderStyle.SINGLE,
                size: 6
            }
        },
        children: [
            new TextRun({
                text: title.toUpperCase(),
                bold: true,
                size: 20,
                color: accentHex,
                font: 'Calibri'
            })
        ]
    });
}

function makeDescriptionParagraphs(text) {
    if (!text || !text.trim()) return [];
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    return lines.map((line) => {
        const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
        if (bulletMatch) {
            return new Paragraph({
                bullet: { level: 0 },
                alignment: AlignmentType.JUSTIFIED,
                spacing: { after: 50 },
                children: [
                    new TextRun({
                        text: bulletMatch[1],
                        size: 20,
                        color: '1E293B',
                        font: 'Calibri'
                    })
                ]
            });
        }
        return new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            spacing: { after: 60 },
            children: [
                new TextRun({
                    text: line,
                    size: 20,
                    color: '1E293B',
                    font: 'Calibri'
                })
            ]
        });
    });
}

function makeTitleDateRow(title, date) {
    const runs = [
        new TextRun({
            text: title,
            bold: true,
            size: 21,
            color: '0F172A',
            font: 'Calibri'
        })
    ];
    if (date) {
        runs.push(
            new TextRun({
                text: `\t${date}`,
                bold: true,
                size: 19,
                color: '475569',
                font: 'Calibri'
            })
        );
    }
    return new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
        spacing: { before: 100, after: 30 },
        children: runs
    });
}

export async function exportProfileToDocx(profile) {
    const {
        data,
        trackId = 'tech',
        sectionOrder = [],
        hiddenSections = []
    } = profile;

    const accentHex = cleanHex('#0f172a');
    const track = getTrackConfig(trackId);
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

    const children = [];

    // Header: Name
    children.push(
        new Paragraph({
            spacing: { after: 40 },
            children: [
                new TextRun({
                    text: personal.fullName || 'Your Full Name',
                    bold: true,
                    size: 40,
                    color: accentHex,
                    font: 'Calibri'
                })
            ]
        })
    );

    // Job Title
    if (personal.jobTitle) {
        children.push(
            new Paragraph({
                spacing: { after: 80 },
                children: [
                    new TextRun({
                        text: personal.jobTitle.toUpperCase(),
                        size: 21,
                        color: '475569',
                        font: 'Calibri'
                    })
                ]
            })
        );
    }

    // Contact Line
    const contacts = [
        personal.email,
        personal.phone,
        personal.location,
        personal.website && stripProtocol(personal.website),
        personal.linkedin && stripProtocol(personal.linkedin),
        personal.github && stripProtocol(personal.github)
    ].filter(Boolean);

    if (contacts.length > 0) {
        children.push(
            new Paragraph({
                spacing: { after: 160 },
                border: {
                    bottom: {
                        color: accentHex,
                        space: 8,
                        style: BorderStyle.SINGLE,
                        size: 12
                    }
                },
                children: [
                    new TextRun({
                        text: contacts.join('   •   '),
                        size: 19,
                        color: '475569',
                        font: 'Calibri'
                    })
                ]
            })
        );
    }

    const visibleOrder = sectionOrder.filter((k) => !hiddenSections.includes(k));

    for (const key of visibleOrder) {
        if (key === 'summary' && personal.summary?.trim()) {
            children.push(makeSectionHeading('Professional Profile', accentHex));
            children.push(
                new Paragraph({
                    alignment: AlignmentType.JUSTIFIED,
                    spacing: { after: 80 },
                    children: [
                        new TextRun({
                            text: personal.summary.trim(),
                            size: 20,
                            color: '1E293B',
                            font: 'Calibri'
                        })
                    ]
                })
            );
        } else if (key === 'experience' && experience.length > 0) {
            children.push(makeSectionHeading('Work Experience', accentHex));
            for (const item of experience) {
                const dateStr = [item.startDate, item.endDate].filter(Boolean).join(' – ');
                children.push(makeTitleDateRow(item.role || 'Untitled Role', dateStr));
                const sub = [item.company, item.location].filter(Boolean).join(' • ');
                if (sub) {
                    children.push(
                        new Paragraph({
                            spacing: { after: 50 },
                            children: [
                                new TextRun({
                                    text: sub,
                                    bold: true,
                                    size: 19,
                                    color: '334155',
                                    font: 'Calibri'
                                })
                            ]
                        })
                    );
                }
                children.push(...makeDescriptionParagraphs(item.description));
            }
        } else if (key === 'projects' && projects.length > 0) {
            children.push(makeSectionHeading(track.placeholders?.projectLabel || 'Featured Projects', accentHex));
            for (const item of projects) {
                children.push(makeTitleDateRow(item.name || 'Untitled Project', ''));
                children.push(...makeDescriptionParagraphs(item.description));
            }
        } else if (key === 'education' && education.length > 0) {
            children.push(makeSectionHeading('Education', accentHex));
            for (const item of education) {
                const dateStr = [item.startDate, item.endDate].filter(Boolean).join(' – ');
                children.push(makeTitleDateRow(item.school || 'Institution', dateStr));
                const sub = [item.degree, item.location].filter(Boolean).join(' • ');
                if (sub) {
                    children.push(
                        new Paragraph({
                            spacing: { after: 50 },
                            children: [
                                new TextRun({
                                    text: sub,
                                    bold: true,
                                    size: 19,
                                    color: '334155',
                                    font: 'Calibri'
                                })
                            ]
                        })
                    );
                }
                children.push(...makeDescriptionParagraphs(item.description));
            }
        } else if (key === 'skills' && skills.length > 0) {
            children.push(makeSectionHeading('Skills & Competencies', accentHex));
            children.push(
                new Paragraph({
                    spacing: { after: 80 },
                    children: [
                        new TextRun({
                            text: skills.join('  •  '),
                            size: 20,
                            color: '1E293B',
                            font: 'Calibri'
                        })
                    ]
                })
            );
        } else if (key === 'certifications' && certifications.length > 0) {
            children.push(makeSectionHeading('Certifications & Licenses', accentHex));
            for (const cert of certifications) {
                const meta = [cert.issuer, cert.date].filter(Boolean).join(' • ');
                children.push(
                    new Paragraph({
                        spacing: { after: 55 },
                        children: [
                            new TextRun({
                                text: cert.name || '',
                                bold: true,
                                size: 20,
                                color: '0F172A',
                                font: 'Calibri'
                            }),
                            ...(meta
                                ? [
                                      new TextRun({
                                          text: `   ${meta}`,
                                          size: 19,
                                          color: '475569',
                                          font: 'Calibri'
                                      })
                                  ]
                                : [])
                        ]
                    })
                );
            }
        } else if (key === 'languages' && languages.length > 0) {
            children.push(makeSectionHeading('Languages', accentHex));
            const langText = languages
                .map((l) => (l.proficiency ? `${l.language} (${l.proficiency})` : l.language))
                .filter(Boolean)
                .join('   •   ');
            children.push(
                new Paragraph({
                    spacing: { after: 80 },
                    children: [
                        new TextRun({
                            text: langText,
                            size: 20,
                            color: '1E293B',
                            font: 'Calibri'
                        })
                    ]
                })
            );
        } else if (key === 'custom' && (customSection.items || []).length > 0) {
            children.push(makeSectionHeading(customSection.title || 'Additional Information', accentHex));
            for (const item of customSection.items) {
                children.push(makeTitleDateRow(item.title || 'Untitled', item.date || ''));
                if (item.subtitle) {
                    children.push(
                        new Paragraph({
                            spacing: { after: 40 },
                            children: [
                                new TextRun({
                                    text: item.subtitle,
                                    bold: true,
                                    size: 19,
                                    color: '334155',
                                    font: 'Calibri'
                                })
                            ]
                        })
                    );
                }
                children.push(...makeDescriptionParagraphs(item.description));
            }
        } else if (key === 'references' && references.length > 0) {
            children.push(makeSectionHeading('Character References', accentHex));
            for (const ref of references) {
                const sub = [ref.role, ref.company].filter(Boolean).join(' • ');
                children.push(
                    new Paragraph({
                        spacing: { before: 60, after: 20 },
                        children: [
                            new TextRun({
                                text: ref.name || '',
                                bold: true,
                                size: 20,
                                color: '0F172A',
                                font: 'Calibri'
                            })
                        ]
                    })
                );
                if (sub) {
                    children.push(
                        new Paragraph({
                            spacing: { after: 20 },
                            children: [
                                new TextRun({
                                    text: sub,
                                    size: 19,
                                    color: '475569',
                                    font: 'Calibri'
                                })
                            ]
                        })
                    );
                }
                if (ref.contact) {
                    children.push(
                        new Paragraph({
                            spacing: { after: 60 },
                            children: [
                                new TextRun({
                                    text: ref.contact,
                                    size: 19,
                                    color: '1E293B',
                                    font: 'Calibri'
                                })
                            ]
                        })
                    );
                }
            }
        }
    }

    const doc = new Document({
        sections: [
            {
                properties: {
                    page: {
                        size: {
                            width: 11906, // 210mm (A4)
                            height: 16838 // 297mm (A4)
                        },
                        margin: {
                            top: 720,
                            right: 840,
                            bottom: 720,
                            left: 840
                        }
                    }
                },
                children
            }
        ]
    });

    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const cleanName = (personal.fullName || profile.name || 'CV')
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '_');
    anchor.href = url;
    anchor.download = `${cleanName || 'CV'}_Resume.docx`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
}
