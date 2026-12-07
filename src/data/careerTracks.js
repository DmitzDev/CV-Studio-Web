export const ALL_SECTIONS = [
    'summary',
    'experience',
    'projects',
    'education',
    'skills',
    'certifications',
    'languages',
    'custom',
    'references'
];

export const SECTION_META = {
    summary: { label: 'Professional Summary' },
    experience: { label: 'Work Experience' },
    projects: { label: 'Projects / Portfolio' },
    education: { label: 'Education' },
    skills: { label: 'Skills & Competencies' },
    certifications: { label: 'Certifications & Licenses' },
    languages: { label: 'Languages' },
    custom: { label: 'Custom Section' },
    references: { label: 'Character References' }
};

export const CAREER_TRACKS = {
    tech: {
        id: 'tech',
        name: 'Tech & IT',
        shortName: 'Tech',
        badge: 'ATS-Clean',
        description: 'Software Engineering, Web/Mobile Dev, Data, DevOps, QA, and IT Support.',
        defaultTemplate: 'single',
        defaultColor: '#0f172a',
        defaultFont: 'sans',
        defaultShowPhoto: false,
        defaultSectionOrder: [
            'summary',
            'experience',
            'projects',
            'skills',
            'education',
            'certifications',
            'languages',
            'references'
        ],
        defaultHiddenSections: ['references'],
        placeholders: {
            fullName: 'e.g. Alex Rivera',
            jobTitle: 'e.g. Senior Frontend Developer',
            website: 'https://github.com/username',
            summary: 'Software engineer focused on scalable web architectures, clean UI systems, and measurable performance improvements...',
            expRole: 'e.g. Full-Stack Engineer',
            expCompany: 'e.g. TechNova Solutions',
            expDesc: '- Built feature X reducing latency by 35%\n- Designed reusable React component library',
            projectLabel: 'Featured Projects',
            projectName: 'e.g. Real-time Analytics Dashboard'
        },
        sampleData: {
            personal: {
                fullName: 'Alex Rivera',
                jobTitle: 'Senior Frontend Developer',
                email: 'alex.rivera@example.com',
                phone: '+63 912 345 6789',
                location: 'Manila, Philippines',
                website: 'https://alexrivera.dev',
                linkedin: 'https://linkedin.com/in/alexrivera',
                github: 'https://github.com/alexrivera',
                summary: 'Frontend engineer with 4+ years of experience building accessible, high-performance React and TypeScript web applications. Skilled in design systems, state architecture, and optimizing Core Web Vitals.',
                photo: '',
                showPhoto: false
            },
            experience: [
                {
                    id: 'tech-exp-1',
                    role: 'Senior Frontend Developer',
                    company: 'TechNova Solutions',
                    location: 'Taguig, PH (Hybrid)',
                    startDate: '2023',
                    endDate: 'Present',
                    description: '- Spearheaded the redesign of the core SaaS platform, improving Lighthouse performance scores by 40%.\n- Architected a reusable React + TypeScript component library adopted across 4 product squads.\n- Mentored 3 junior developers via code reviews and frontend architecture sessions.'
                },
                {
                    id: 'tech-exp-2',
                    role: 'Frontend Developer',
                    company: 'PixelCraft Agency',
                    location: 'Makati, PH',
                    startDate: '2021',
                    endDate: '2023',
                    description: '- Delivered 12+ responsive, WCAG-compliant client web apps using React, Vite, and modern CSS.\n- Integrated REST APIs and implemented client-side caching, cutting page load times by 28%.'
                }
            ],
            projects: [
                {
                    id: 'tech-proj-1',
                    name: 'CV Studio — Role-Adaptive Resume Builder',
                    link: 'https://github.com/alexrivera/cv-studio',
                    description: '- Built an ATS-friendly resume studio with multi-profile persistence, live A4 zoom, and print-exact PDF export using React 19 and Vite.\n- Engineered client-side image compression and dynamic section ordering.'
                }
            ],
            education: [
                {
                    id: 'tech-edu-1',
                    school: 'University of the Philippines',
                    degree: 'BS in Computer Science',
                    location: 'Diliman, QC',
                    startDate: '2017',
                    endDate: '2021',
                    description: 'Magna Cum Laude. Lead Developer, University Web Development Society.'
                }
            ],
            skills: ['JavaScript (ES6+)', 'TypeScript', 'React.js', 'Node.js', 'HTML5 & CSS3', 'REST APIs', 'Git & CI/CD', 'Web Performance'],
            certifications: [
                {
                    id: 'tech-cert-1',
                    name: 'Meta Front-End Developer Professional Certificate',
                    issuer: 'Coursera',
                    date: '2023'
                }
            ],
            languages: [
                { id: 'tech-lang-1', language: 'English', proficiency: 'Fluent / Professional' },
                { id: 'tech-lang-2', language: 'Filipino', proficiency: 'Native' }
            ],
            references: []
        }
    },

    corporate: {
        id: 'corporate',
        name: 'Corporate & Business',
        shortName: 'Corporate',
        badge: 'Executive',
        description: 'Operations, Finance, HR, Sales, Admin, Project Management, and BPO.',
        defaultTemplate: 'executive',
        defaultColor: '#1e3a8a',
        defaultFont: 'serif',
        defaultShowPhoto: false,
        defaultSectionOrder: [
            'summary',
            'experience',
            'education',
            'certifications',
            'skills',
            'languages',
            'projects',
            'references'
        ],
        defaultHiddenSections: ['projects'],
        placeholders: {
            fullName: 'e.g. Camille Santos',
            jobTitle: 'e.g. Operations Manager',
            website: 'https://linkedin.com/in/username',
            summary: 'Results-driven operations and business leader with a track record of streamlining workflows, exceeding KPIs, and leading cross-functional teams...',
            expRole: 'e.g. Senior Account Executive',
            expCompany: 'e.g. PrimeCorp Holdings',
            expDesc: '- Exceeded quarterly revenue targets by 22% across 3 consecutive quarters\n- Streamlined vendor onboarding, reducing turnaround time by 30%',
            projectLabel: 'Key Initiatives',
            projectName: 'e.g. Q4 Process Optimization Rollout'
        },
        sampleData: {
            personal: {
                fullName: 'Camille Santos',
                jobTitle: 'Operations & Account Manager',
                email: 'camille.santos@example.com',
                phone: '+63 917 884 2210',
                location: 'Makati City, Philippines',
                website: '',
                linkedin: 'https://linkedin.com/in/camillesantos',
                github: '',
                summary: 'Results-oriented Operations Manager with 6+ years of experience driving SLA compliance, process optimization, and client retention across enterprise accounts. Proven ability to lead teams of 25+ specialists.',
                photo: '',
                showPhoto: false
            },
            experience: [
                {
                    id: 'corp-exp-1',
                    role: 'Operations Manager',
                    company: 'PrimeBridge Global Services',
                    location: 'Makati, PH',
                    startDate: '2022',
                    endDate: 'Present',
                    description: '- Managed a 28-person client operations team, maintaining a 98.4% SLA adherence rate.\n- Redesigned QA auditing workflows, reducing escalations by 31% within 6 months.\n- Prepared monthly executive KPI dashboards and quarterly business reviews for US/APAC stakeholders.'
                },
                {
                    id: 'corp-exp-2',
                    role: 'Senior Account Specialist',
                    company: 'Apex Business Solutions',
                    location: 'BGC, Taguig',
                    startDate: '2019',
                    endDate: '2022',
                    description: '- Handled a portfolio of 18 enterprise accounts with a 95% annual renewal rate.\n- Trained 15 new hires on CRM processes, compliance standards, and client communication.'
                }
            ],
            projects: [],
            education: [
                {
                    id: 'corp-edu-1',
                    school: 'De La Salle University',
                    degree: 'BS in Business Management',
                    location: 'Manila, PH',
                    startDate: '2015',
                    endDate: '2019',
                    description: 'Consistent Dean\'s Lister.'
                }
            ],
            skills: ['Operations Management', 'Stakeholder Relations', 'KPI & SLA Reporting', 'Process Improvement', 'MS Excel & Power BI', 'CRM (Salesforce)', 'Team Leadership'],
            certifications: [
                {
                    id: 'corp-cert-1',
                    name: 'Lean Six Sigma Yellow Belt',
                    issuer: 'Process Excellence Institute',
                    date: '2022'
                }
            ],
            languages: [
                { id: 'corp-lang-1', language: 'English', proficiency: 'Fluent (Business)' },
                { id: 'corp-lang-2', language: 'Filipino', proficiency: 'Native' }
            ],
            references: [
                {
                    id: 'corp-ref-1',
                    name: 'Marco Villanueva',
                    role: 'Director of Operations',
                    company: 'PrimeBridge Global Services',
                    contact: 'Available upon request'
                }
            ]
        }
    },

    creative: {
        id: 'creative',
        name: 'Creative & Design',
        shortName: 'Creative',
        badge: 'Portfolio',
        description: 'UI/UX Design, Graphic Design, Marketing, Content Creation, and Video.',
        defaultTemplate: 'two-column',
        defaultColor: '#831843',
        defaultFont: 'jakarta',
        defaultShowPhoto: true,
        defaultSectionOrder: [
            'summary',
            'projects',
            'experience',
            'skills',
            'education',
            'certifications',
            'languages',
            'references'
        ],
        defaultHiddenSections: ['references'],
        placeholders: {
            fullName: 'e.g. Mia Lorenzo',
            jobTitle: 'e.g. Brand & UI/UX Designer',
            website: 'https://behance.net/username',
            summary: 'Multidisciplinary designer crafting memorable brand identities, high-converting digital campaigns, and intuitive product interfaces...',
            expRole: 'e.g. Senior Graphic Designer',
            expCompany: 'e.g. Studio Kinfolk',
            expDesc: '- Led visual rebrand across web, social, and packaging, boosting engagement by 45%\n- Produced 30+ campaign assets per month with rapid turnaround',
            projectLabel: 'Featured Portfolio Work',
            projectName: 'e.g. Solara Skincare Brand Identity'
        },
        sampleData: {
            personal: {
                fullName: 'Mia Lorenzo',
                jobTitle: 'Senior UI/UX & Brand Designer',
                email: 'mia.lorenzo@example.com',
                phone: '+63 918 552 9012',
                location: 'Cebu City, Philippines',
                website: 'https://mialorenzo.design',
                summary: 'Creative visual and product designer with 5 years of experience shaping cohesive brand systems, interactive prototypes, and digital campaigns that convert.',
                photo: '',
                showPhoto: true
            },
            projects: [
                {
                    id: 'cre-proj-1',
                    name: 'Solara Wellness — Brand & Mobile App Redesign',
                    link: 'https://behance.net/mialorenzo/solara',
                    description: '- Designed end-to-end visual identity, typography scale, and 45+ mobile app screens in Figma.\n- Increased onboarding completion by 34% post-launch.'
                },
                {
                    id: 'cre-proj-2',
                    name: 'Kape Lokal — Packaging & Social Launch',
                    link: 'https://dribbble.com/mialorenzo',
                    description: '- Created packaging illustrations, art direction, and launch reels reaching 250K+ organic views.'
                }
            ],
            experience: [
                {
                    id: 'cre-exp-1',
                    role: 'Lead UI/UX Designer',
                    company: 'Lumina Creative Studio',
                    location: 'Cebu, PH (Remote)',
                    startDate: '2022',
                    endDate: 'Present',
                    description: '- Direct visual design systems for 8+ startup clients across fintech, lifestyle, and e-commerce.\n- Conduct usability tests and collaborate closely with frontend engineers on design QA.'
                }
            ],
            education: [
                {
                    id: 'cre-edu-1',
                    school: 'University of San Carlos',
                    degree: 'BFA in Advertising Arts',
                    location: 'Cebu City',
                    startDate: '2016',
                    endDate: '2020',
                    description: 'Best Thesis Award in Brand Design.'
                }
            ],
            skills: ['Figma', 'UI/UX Design', 'Design Systems', 'Adobe Photoshop', 'Illustrator', 'After Effects', 'Brand Strategy', 'Prototyping'],
            certifications: [],
            languages: [
                { id: 'cre-lang-1', language: 'English', proficiency: 'Fluent' },
                { id: 'cre-lang-2', language: 'Filipino / Cebuano', proficiency: 'Native' }
            ],
            references: []
        }
    },

    freshgrad: {
        id: 'freshgrad',
        name: 'Fresh Grad / OJT',
        shortName: 'Fresh Grad',
        badge: 'Education-First',
        description: 'New graduates, interns, student leaders, and entry-level applicants.',
        defaultTemplate: 'single',
        defaultColor: '#0f766e',
        defaultFont: 'sans',
        defaultShowPhoto: true,
        defaultSectionOrder: [
            'summary',
            'education',
            'projects',
            'experience',
            'skills',
            'certifications',
            'languages',
            'references'
        ],
        defaultHiddenSections: [],
        placeholders: {
            fullName: 'e.g. Paolo Mendoza',
            jobTitle: 'e.g. Computer Engineering Graduate / Aspiring Analyst',
            website: 'https://linkedin.com/in/username',
            summary: 'Motivated fresh graduate with strong academic foundation, hands-on internship experience, and eagerness to contribute to a collaborative team...',
            expRole: 'e.g. OJT / Intern',
            expCompany: 'e.g. Metro Tech Corp',
            expDesc: '- Assisted senior team with daily reporting and quality checks\n- Completed 300-hour internship with Outstanding evaluation',
            projectLabel: 'Academic & Capstone Projects',
            projectName: 'e.g. Smart Campus Attendance System (Capstone)'
        },
        sampleData: {
            personal: {
                fullName: 'Paolo Mendoza',
                jobTitle: 'BS Information Technology Graduate',
                email: 'paolo.mendoza@example.com',
                phone: '+63 926 331 4820',
                location: 'Quezon City, Philippines',
                website: 'https://linkedin.com/in/paolomendoza',
                summary: 'Detail-oriented IT graduate with hands-on internship experience in technical support and web development. Quick learner eager to contribute strong problem-solving and teamwork skills in an entry-level role.',
                photo: '',
                showPhoto: true
            },
            education: [
                {
                    id: 'fg-edu-1',
                    school: 'Polytechnic University of the Philippines',
                    degree: 'BS in Information Technology',
                    location: 'Sta. Mesa, Manila',
                    startDate: '2021',
                    endDate: '2025',
                    description: 'Cum Laude • Relevant Coursework: Web Systems, Database Management, Systems Analysis & Design.'
                }
            ],
            projects: [
                {
                    id: 'fg-proj-1',
                    name: 'Barangay Document Request Portal (Capstone)',
                    link: 'https://github.com/paolomendoza/brgy-portal',
                    description: '- Developed a web-based document tracking system that cut resident queue times in simulated testing.\n- Handled frontend forms, status notifications, and MySQL database schema.'
                }
            ],
            experience: [
                {
                    id: 'fg-exp-1',
                    role: 'IT & Web Support Intern (OJT)',
                    company: 'NextWave Digital Inc.',
                    location: 'Ortigas, Pasig',
                    startDate: 'Jan 2025',
                    endDate: 'Apr 2025',
                    description: '- Completed 486 hours of internship supporting internal ticketing, QA testing, and content updates.\n- Documented 20+ troubleshooting guides for the onboarding knowledge base.'
                }
            ],
            skills: ['Microsoft Office / Google Workspace', 'HTML & CSS', 'JavaScript', 'SQL Basics', 'Technical Support', 'Communication', 'Time Management'],
            certifications: [
                {
                    id: 'fg-cert-1',
                    name: 'Google IT Support Fundamentals',
                    issuer: 'Coursera',
                    date: '2024'
                }
            ],
            languages: [
                { id: 'fg-lang-1', language: 'English', proficiency: 'Proficient' },
                { id: 'fg-lang-2', language: 'Filipino', proficiency: 'Native' }
            ],
            references: [
                {
                    id: 'fg-ref-1',
                    name: 'Prof. Elena Cruz',
                    role: 'Capstone Adviser',
                    company: 'PUP College of Computer and Information Sciences',
                    contact: 'elena.cruz@example.edu.ph'
                }
            ]
        }
    },

    service: {
        id: 'service',
        name: 'Healthcare / Hospitality / Trade',
        shortName: 'Service & Trade',
        badge: 'Licenses & Refs',
        description: 'Nursing, Allied Health, Hotel & F&B, Culinary, Aviation, and Skilled Trades.',
        defaultTemplate: 'two-column',
        defaultColor: '#065f46',
        defaultFont: 'sans',
        defaultShowPhoto: true,
        defaultSectionOrder: [
            'summary',
            'experience',
            'certifications',
            'education',
            'skills',
            'languages',
            'references',
            'projects'
        ],
        defaultHiddenSections: ['projects'],
        placeholders: {
            fullName: 'e.g. Andrea Reyes, RN',
            jobTitle: 'e.g. Registered Nurse / Hospitality Supervisor',
            website: 'https://linkedin.com/in/username',
            summary: 'Compassionate and licensed professional dedicated to delivering safe, high-standard care and exceptional guest/patient satisfaction...',
            expRole: 'e.g. Staff Nurse / Front Office Associate',
            expCompany: 'e.g. St. Luke\'s Medical Center',
            expDesc: '- Delivered compassionate care for 12+ patients per shift following strict safety protocols\n- Recognized for 100% attendance and top service satisfaction scores',
            projectLabel: 'Special Trainings & Events',
            projectName: 'e.g. Community Medical Mission Volunteer'
        },
        sampleData: {
            personal: {
                fullName: 'Andrea Reyes, RN',
                jobTitle: 'Registered Nurse — Medical-Surgical Ward',
                email: 'andrea.reyes@example.com',
                phone: '+63 919 772 3401',
                location: 'Pasig City, Philippines',
                website: '',
                summary: 'Compassionate, PRC-licensed Registered Nurse with 3+ years of bedside clinical experience in fast-paced hospital wards. Committed to patient safety, accurate documentation, and calm crisis response.',
                photo: '',
                showPhoto: true
            },
            experience: [
                {
                    id: 'srv-exp-1',
                    role: 'Staff Nurse — Medical-Surgical Unit',
                    company: 'MetroCare Medical Center',
                    location: 'Pasig City, PH',
                    startDate: '2022',
                    endDate: 'Present',
                    description: '- Provide comprehensive bedside nursing care, medication administration, and vital monitoring for 10–14 patients per shift.\n- Collaborate with physicians and multidisciplinary teams to update patient care plans and discharge education.\n- Maintain 100% compliance with infection control and electronic health record (EHR) standards.'
                }
            ],
            certifications: [
                {
                    id: 'srv-cert-1',
                    name: 'PRC Registered Nurse License (Active)',
                    issuer: 'Professional Regulation Commission',
                    date: '2021 – Present'
                },
                {
                    id: 'srv-cert-2',
                    name: 'Basic Life Support (BLS) & First Aid',
                    issuer: 'Philippine Red Cross',
                    date: '2024'
                }
            ],
            education: [
                {
                    id: 'srv-edu-1',
                    school: 'University of Santo Tomas',
                    degree: 'BS in Nursing',
                    location: 'Manila, PH',
                    startDate: '2017',
                    endDate: '2021',
                    description: 'Completed clinical rotations across Medical-Surgical, ER, and Pediatric wards.'
                }
            ],
            skills: ['Patient Care & Triage', 'IV Therapy & Medication Safety', 'Vital Signs Monitoring', 'EHR Documentation', 'Infection Control', 'Patient & Family Education', 'Team Coordination'],
            languages: [
                { id: 'srv-lang-1', language: 'English', proficiency: 'Fluent' },
                { id: 'srv-lang-2', language: 'Filipino', proficiency: 'Native' }
            ],
            references: [
                {
                    id: 'srv-ref-1',
                    name: 'Clarissa Bautista, RN, MAN',
                    role: 'Head Nurse, Medical-Surgical Unit',
                    company: 'MetroCare Medical Center',
                    contact: '+63 917 000 1122'
                }
            ],
            projects: []
        }
    }
};

export const CAREER_TRACK_LIST = Object.values(CAREER_TRACKS);

export function getTrackConfig(trackId) {
    return CAREER_TRACKS[trackId] || CAREER_TRACKS.tech;
}
