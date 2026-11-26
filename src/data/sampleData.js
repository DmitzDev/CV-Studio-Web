export const emptyCVData = {
    personal: {
        fullName: "",
        jobTitle: "",
        email: "",
        phone: "",
        location: "",
        website: "",
        summary: ""
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: []
};

export function normalizeCVData(raw) {
    const data = raw && typeof raw === 'object' ? raw : {};
    return {
        personal: { ...emptyCVData.personal, ...(data.personal || {}) },
        experience: Array.isArray(data.experience) ? data.experience : [],
        education: Array.isArray(data.education) ? data.education : [],
        skills: Array.isArray(data.skills) ? data.skills : [],
        projects: Array.isArray(data.projects) ? data.projects : [],
        certifications: Array.isArray(data.certifications) ? data.certifications : [],
        languages: Array.isArray(data.languages) ? data.languages : []
    };
}

export const initialCVData = {
    personal: {
        fullName: "Alex Rivera",
        jobTitle: "Senior Frontend Developer",
        email: "alex.rivera@example.com",
        phone: "+63 912 345 6789",
        location: "Manila, Philippines",
        website: "https://alexrivera.dev",
        summary: "Passionate developer specialized in building modern, accessible, and high-performance web applications with clean design aesthetics and scalable frontend architecture."
    },
    experience: [
        {
            id: "1",
            role: "Senior Frontend Developer",
            company: "TechNova Solutions",
            location: "Taguig, PH",
            startDate: "2023",
            endDate: "Present",
            description: "- Spearheaded the redesign of the core web platform, improving Lighthouse performance scores by 40%.\n- Architected a reusable React component library adopted across 4 product teams.\n- Mentored junior engineers through code reviews and frontend architecture workshops."
        },
        {
            id: "2",
            role: "Junior Web Developer",
            company: "PixelCraft Agency",
            location: "Makati, PH",
            startDate: "2021",
            endDate: "2023",
            description: "- Converted Figma design systems into responsive, WCAG-compliant React applications.\n- Collaborated with backend teams to integrate RESTful APIs and optimize client-side caching."
        }
    ],
    education: [
        {
            id: "1",
            school: "University of the Philippines",
            degree: "BS in Computer Science",
            location: "Diliman, QC",
            startDate: "2017",
            endDate: "2021",
            description: "Graduated Magna Cum Laude. Lead developer in the university web development society."
        }
    ],
    skills: [
        "JavaScript (ES6+)", "TypeScript", "React.js", "HTML5 & CSS3", "Git & GitHub", "REST APIs", "UI/UX Design"
    ],
    projects: [
        {
            id: "1",
            name: "E-Commerce Web App",
            link: "https://github.com/alexrivera/ecommerce",
            description: "- Built a responsive online storefront with persistent cart state and Stripe checkout using React and Node.js.\n- Implemented server-side filtering and optimistic UI updates."
        }
    ],
    certifications: [
        {
            id: "1",
            name: "Meta Front-End Developer Professional Certificate",
            issuer: "Coursera",
            date: "2023"
        }
    ],
    languages: [
        {
            id: "1",
            language: "English",
            proficiency: "Fluent / Professional"
        },
        {
            id: "2",
            language: "Filipino",
            proficiency: "Native"
        }
    ]
};
