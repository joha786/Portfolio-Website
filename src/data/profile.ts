// ─────────────────────────────────────────────────────────────
//  All site content lives here. Edit this file to update the site.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Md. Joha Mondal",
  shortName: "Joha",
  initials: "JM",
  title: "CSE Student · ML & Computer Vision Researcher",
  roles: [
    "Machine Learning Researcher",
    "Computer Vision Enthusiast",
    "Data Scientist",
    "Full-Stack Developer",
  ],
  location: "Dhaka, Bangladesh",
  availability: "Open to research & internship opportunities",
  tagline:
    "Final-year Computer Science & Engineering student at AIUB building efficient deep learning models, data-driven systems and production-ready web apps.",
  bio: [
    "I'm a final-year Computer Science and Engineering student at the American International University-Bangladesh (AIUB), holding a CGPA of 3.98/4.00 and a Dean's Award for Academic Excellence.",
    "My work sits where research meets engineering: I design lightweight neural networks for computer vision, build forecasting and risk models, apply reinforcement learning to software testing, and ship full-stack applications that people actually use.",
    "I'm especially interested in Data Science, Machine Learning, Deep Learning, Computer Vision, Computer Networking and Software Quality Assurance, and I love turning messy real-world data into clear answers.",
  ],
  photo: "/joha-hero.webp",
  gallery: ["/joha-campus.webp", "/joha.webp"], // shown in the About section
  resume: "", // e.g. "/resume.pdf" placed in /public
  email: "johasm786@gmail.com",
  socials: {
    github: "https://github.com/joha786",
    linkedin: "https://www.linkedin.com/in/md-joha-mondal",
    twitter: "",
  },
  stats: [
    { value: "3.98", label: "CGPA out of 4.00" },
    { value: "4", label: "Research papers" },
    { value: "5", label: "Projects shipped" },
  ],
};

export const skills: { group: string; items: string[] }[] = [
  {
    group: "Languages",
    items: ["Python", "C++", "C#", "Java", "R", "JavaScript", "PHP", "SQL"],
  },
  {
    group: "Data Science & ML",
    items: ["PyTorch", "TensorFlow", "Scikit-learn", "OpenCV", "Pandas", "NumPy", "Matplotlib", "Seaborn", "Power BI"],
  },
  {
    group: "Web & Databases",
    items: ["FastAPI", "REST APIs", "HTML", "CSS", "AJAX", "MySQL", "PostgreSQL", "SQLite", "Oracle"],
  },
  {
    group: "Networking",
    items: ["TCP/IP", "OSI Model", "Subnetting", "LAN/WAN", "DNS", "DHCP", "Cisco Packet Tracer"],
  },
  {
    group: "Testing & Tools",
    items: ["Pytest", "Selenium", "Git", "GitHub", "Jupyter", "Google Colab", "VS Code", "Jira", "Trello"],
  },
  {
    group: "Spoken Languages",
    items: ["Bangla (Native)", "English (Fluent)"],
  },
];

export type Publication = {
  title: string;
  authors: string; // Joha's name is highlighted automatically
  venue: string;
  year: string;
  status: "Published" | "Conference" | "Under review";
  summary: string;
  highlights: { value: string; label: string }[];
  tags: string[];
  link?: string;
};

export const publications: Publication[] = [
  {
    title:
      "GSNet: Parameter-Free Spatial Shifts and Lightweight Channel Gating for Efficient Ghost-Style Convolutional Networks",
    authors:
      "Md. Joha Mondal, Md. Salfi Salehin, Anika Aziz Khandoker, Imtiaz Bin Alam, S M Abdullah Shafi",
    venue: "IEEE Access",
    year: "2026",
    status: "Under review",
    summary:
      "A family of image classifiers built from a single Ghost-Shift block that replaces costly depthwise convolutions with a zero-parameter spatial shift and a 3-weight channel gate. Every model from GSNet-M upward sits on the accuracy frontier for parameters, MACs and GPU/CPU latency on CIFAR-100 and Tiny-ImageNet.",
    highlights: [
      { value: "5.9×", label: "fewer params than GhostNet" },
      { value: "2.7×", label: "lower CPU latency" },
      { value: "71.1%", label: "CIFAR-100 top-1" },
    ],
    tags: ["Computer Vision", "Efficient CNNs", "PyTorch"],
  },
  {
    title:
      "Development of a Cloud-Linked Low-Cost Machine Learning-Enabled Weather Monitoring System",
    authors: "Md. Joha Mondal, Dip Bhattacharjee, Bipro Roy",
    venue: "IEEE Region 10 Symposium (TENSYMP)",
    year: "2026",
    status: "Published",
    summary:
      "An Arduino and Wi-Fi based IoT weather station that streams live sensor data to the cloud, paired with a BiLSTM-Attention-IWOA model that forecasts temperature and humidity more accurately than earlier approaches, at low cost and low power.",
    highlights: [
      { value: "5.20%", label: "humidity MAPE" },
      { value: "5.82%", label: "temperature MAPE" },
      { value: "IoT", label: "real-time cloud dashboard" },
    ],
    tags: ["IoT", "Deep Learning", "Time Series", "Arduino"],
    link: "https://doi.org/10.1109/TENSYMP68909.2026.11704037",
  },
  {
    title:
      "Diagnostic-Guided Monte Carlo Risk Estimation Using GARCH, EGARCH, and Bootstrap Models",
    authors:
      "Md. Joha Mondal, Dip Bhattacharjee, Md. Salfi Salehin, Jannat Jarin, Kazi Tanvir, Kamruddin Nur",
    venue: "IEEE COMPAS 2026, University of Dhaka",
    year: "2026",
    status: "Conference",
    summary:
      "A diagnostic-guided Monte Carlo framework comparing Gaussian and Student-t GARCH(1,1), EGARCH(1,1) and bootstrap simulations for investment risk under non-normal, time-varying volatility, evaluated out-of-sample on Apple Inc. prices with 10,000 scenarios per model.",
    highlights: [
      { value: "10k", label: "scenarios per model" },
      { value: "120", label: "day forecast horizon" },
      { value: "5", label: "risk models compared" },
    ],
    tags: ["Financial ML", "Monte Carlo", "Statistics"],
  },
  {
    title:
      "AETP-Boost: An Advanced Ensemble Learning and Double Deep Q-Network Framework for Enhanced Test Case Prioritization and Ranking",
    authors: "Md. Joha Mondal et al.",
    venue: "ICEEICT 2027",
    year: "2027",
    status: "Under review",
    summary:
      "Combines an XGBoost, LightGBM and CatBoost ensemble for initial test prioritization with a Double Deep Q-Network that adaptively refines the ranking, catching most failures with a fraction of the testing budget.",
    highlights: [
      { value: "0.971", label: "APFD (vs 0.927)" },
      { value: "73%", label: "failures found in 20% budget" },
      { value: "0.5 ms", label: "median ranking time" },
    ],
    tags: ["Reinforcement Learning", "Software Testing", "Ensembles"],
  },
];

export type Project = {
  title: string;
  description: string;
  points?: string[];
  tags: string[];
  live?: string;
  repo?: string;
  featured?: boolean;
  category: "Web App" | "Data Science" | "Desktop";
  icon: "briefcase" | "chart" | "tractor" | "shirt" | "bird";
  colors: [string, string];
};

export const projects: Project[] = [
  {
    title: "JobTrack: Job & Internship Tracker",
    category: "Web App", icon: "briefcase", colors: ["#7c3aed", "#2563eb"],
    description:
      "A full-stack app with secure login, a four-stage application board and per-user analytics, plus a TF-IDF CV-to-job match score that flags missing skills.",
    tags: ["Python", "FastAPI", "PostgreSQL", "Pytest"],
    live: "https://job-tracker-nak7.onrender.com",
    repo: "https://github.com/joha786/Job-Tracker",
    featured: true,
  },
  {
    title: "Bangladesh 64-District Air Quality Analysis",
    category: "Data Science", icon: "chart", colors: ["#059669", "#0891b2"],
    description:
      "Analysed 2M+ hourly weather and air-quality records across all 64 districts (2023 to 2026) with cleaning, time-series preprocessing, statistical analysis and district-level geospatial maps.",
    tags: ["R", "ggplot2", "dplyr", "sf"],
    repo: "https://github.com/joha786/Bangladesh-64-District-Air-Quality-Analysis",
    featured: true,
  },
  {
    title: "Farm Manager",
    category: "Web App", icon: "tractor", colors: ["#65a30d", "#ca8a04"],
    description:
      "A web app for owners running multiple farms to track livestock, expenses and production records for each farm separately. Deployed on Vercel.",
    tags: ["HTML", "CSS", "JavaScript", "Vercel"],
    live: "https://farm-manager-sigma.vercel.app/",
  },
  {
    title: "DeshiDrip Clothing",
    category: "Web App", icon: "shirt", colors: ["#db2777", "#9333ea"],
    description:
      "An online store for a local fashion brand built on an MVC structure, with a product catalogue, cart and order management that update via AJAX without page reloads.",
    tags: ["PHP", "JavaScript", "AJAX", "MySQL"],
    repo: "https://github.com/joha786/DeshiDrip-Clothing",
  },
  {
    title: "Poultry Farm Management System",
    category: "Desktop", icon: "bird", colors: ["#ea580c", "#dc2626"],
    description:
      "A desktop application for managing day-to-day poultry farm records, with data entry, storage and retrieval backed by MySQL.",
    tags: ["C#", "MySQL", "Desktop"],
  },
];

export const experience: {
  role: string;
  org: string;
  period: string;
  points: string[];
}[] = [
  {
    role: "B.Sc. in Computer Science and Engineering",
    org: "American International University-Bangladesh (AIUB)",
    period: "Sep 2023 to May 2027 (expected)",
    points: [
      "CGPA 3.98 / 4.00",
      "Dean's Award for Academic Excellence, Fall 2024–2025",
      "Member, AIUB Research and Development Club: research workshops and seminars",
    ],
  },
  {
    role: "Higher Secondary Certificate (Science)",
    org: "Joypurhat Government College",
    period: "2020 to 2022",
    points: ["GPA 5.00 / 5.00"],
  },
  {
    role: "Secondary School Certificate (Science)",
    org: "Ramdeo Bazla Government High School, Joypurhat",
    period: "2020",
    points: ["GPA 5.00 / 5.00"],
  },
];

export const achievements: { title: string; org: string; date: string }[] = [
  { title: "Dean's Award for Academic Excellence", org: "American International University-Bangladesh", date: "Fall 2024–2025" },
  { title: "Strategic Planning in the AI Age", org: "HP LIFE · HP Foundation", date: "Nov 2026" },
  { title: "International Youth Math Challenge, Qualification Round", org: "IYMC", date: "Oct 2026" },
  { title: "IT Essentials: PC Hardware and Software", org: "Cisco Networking Academy", date: "Jan 2024" },
];
