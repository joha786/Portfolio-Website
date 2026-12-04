// ─────────────────────────────────────────────────────────────
//  All site content lives here. Edit this file to update the site.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Joha",
  initials: "J",
  title: "Software Developer",
  roles: ["Software Developer", "Problem Solver", "Lifelong Learner"],
  location: "Your City, Country",
  availability: "Open to new opportunities",
  tagline:
    "I design and build fast, accessible and delightful digital experiences.",
  bio: [
    "Placeholder bio. Tell visitors who you are, what you love building and what drives you. Two or three sentences work best.",
    "Add a second paragraph about your background, what you are learning right now, or what you do outside of code.",
  ],
  photo: "", // e.g. "/me.jpg" placed in /public. Leave empty to show initials.
  resume: "", // e.g. "/resume.pdf" placed in /public
  email: "you@example.com",
  socials: {
    github: "https://github.com/",
    linkedin: "https://www.linkedin.com/",
    twitter: "",
  },
  stats: [
    { value: "3+", label: "Years building" },
    { value: "20+", label: "Projects shipped" },
    { value: "10+", label: "Technologies" },
  ],
};

export const skills: { group: string; items: string[] }[] = [
  {
    group: "Languages",
    items: ["TypeScript", "JavaScript", "Python", "HTML", "CSS", "SQL"],
  },
  {
    group: "Frameworks",
    items: ["React", "Next.js", "Node.js", "Express", "Tailwind CSS"],
  },
  {
    group: "Tools",
    items: ["Git", "GitHub", "Docker", "Vercel", "Figma", "PostgreSQL"],
  },
];

export type Project = {
  title: string;
  description: string;
  tags: string[];
  live?: string;
  repo?: string;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    title: "Project One",
    description:
      "A short, punchy description of what this project does, the problem it solves and your role in it.",
    tags: ["Next.js", "TypeScript", "Tailwind"],
    live: "https://example.com",
    repo: "https://github.com/",
    featured: true,
  },
  {
    title: "Project Two",
    description:
      "Describe the impact: users served, performance gains, or something you learned building it.",
    tags: ["React", "Node.js", "PostgreSQL"],
    live: "https://example.com",
    repo: "https://github.com/",
    featured: true,
  },
  {
    title: "Project Three",
    description: "A smaller side project, experiment or open-source contribution.",
    tags: ["Python", "FastAPI"],
    repo: "https://github.com/",
  },
  {
    title: "Project Four",
    description: "Another project worth showing off. Keep it to one or two lines.",
    tags: ["JavaScript", "API"],
    live: "https://example.com",
  },
];

export const experience: {
  role: string;
  org: string;
  period: string;
  points: string[];
}[] = [
  {
    role: "Software Developer",
    org: "Company Name",
    period: "2024 to Present",
    points: [
      "What you built or owned, with a measurable result if possible.",
      "Another highlight: a feature, a migration, a team you helped.",
    ],
  },
  {
    role: "Intern / Previous Role",
    org: "Company Name",
    period: "2023 to 2024",
    points: ["A key achievement from this role."],
  },
  {
    role: "Degree / Course",
    org: "University or School",
    period: "2019 to 2023",
    points: ["Relevant coursework, honours or activities."],
  },
];
