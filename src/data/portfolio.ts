export interface ExperienceItem {
  id: string;
  company: string;
  monogram: string;
  logoUrl?: string;
  role: string;
  kind?: "work" | "open-source";
  duration: string;
  location: string;
  accent: string;
  responsibilities: string[];
}

export type ProjectCategory = string;

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  date: string;
  dateLabel: string;
  categories: ProjectCategory[];
  languages: string[];
  techStack: string[];
  features: string[];
  /** Replace null with actual repository URL when available */
  githubUrl: string | null;
  /** Replace null with actual live deployment URL when available */
  liveUrl: string | null;
  /** Toggle whether to display the Live indicator badge on the card */
  isLive?: boolean;
  accent: "blue" | "violet" | "cyan";
}

export interface AdditionalProjectItem {
  id: string;
  title: string;
  description: string;
  date: string;
  dateLabel: string;
  categories: ProjectCategory[];
  languages: string[];
  techStack: string[];
  githubUrl: string | null;
  liveUrl?: string | null;
  isLive?: boolean;
}

export interface SkillCategory {
  id: string;
  label: string;
  skills: string[];
}

export interface AchievementStat {
  id: string;
  platform: string;
  metric: string;
  badge: string;
  highlights: string[];
  profileUrl: string | null;
  profileLabel: string | null;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  description: string;
  tags: string[];
  linkUrl: string | null;
  linkLabel: string | null;
}

export interface CustomSection {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  items: CustomSectionItem[];
}

export type BuiltinSectionId =
  | "about"
  | "experience"
  | "projects"
  | "skills"
  | "achievements"
  | "contact";

export interface SectionCustomTab {
  id: string;
  sectionId: BuiltinSectionId;
  label: string;
  items: CustomSectionItem[];
}

export const personalInfo = {
  name: "Saurabh Kumar",
  shortName: "SK",
  title: "Software Engineer | Full-Stack Developer | Cloud & AI Enthusiast",
  location: "Bengaluru, India",
  email: "deepsaurabh4362@gmail.com",
  resumePath: "/resume.pdf",
  availabilityText: "Open to Software Engineering & Full-Stack Roles",
  education: {
    institution: "Indian Institute of Information Technology Gwalior",
    degree: "B.Tech in Computer Science and Engineering",
    duration: "2022 – 2026",
  },
  social: {
    github: "https://github.com/saurabhiiitg062",
    linkedin: "https://www.linkedin.com/in/saurabh6243/",
    leetcode: "https://leetcode.com/u/saurabh4362/",
    codeforces: "https://codeforces.com/profile/saurabh4362",
  },
};

export const heroContent = {
  headline: "Building Digital Experiences & Scalable Systems.",
  intro:
    "Hi, I'm Saurabh Kumar — a Software Engineer passionate about building scalable web applications, cloud infrastructure, developer tools, and AI-powered solutions.",
  supporting:
    "Currently working at Sony Pictures Networks India (SonyLIV), exploring OTT technologies, player automation, and browser-based testing systems.",
};

export const aboutContent = {
  paragraphs: [
    "I'm Saurabh Kumar, a Software Engineer and Full-Stack Developer with a strong interest in building scalable applications, cloud infrastructure, and AI-powered solutions.",
    "I graduated with a Bachelor of Technology in Computer Science and Engineering from the Indian Institute of Information Technology, Gwalior.",
    "Currently, I'm working as a Software Development Engineer Intern at Sony Pictures Networks India (SonyLIV), where I explore OTT technologies, web player architecture, JavaScript-based automation SDKs, and browser automation workflows.",
    "Previously, I contributed to open-source projects at AdenHQ/Hive, working on MCP integrations, infrastructure automation, Cloudflare APIs, Similarweb integrations, and AI-powered agent workflows.",
    "My interests include backend engineering, distributed systems, cloud computing, developer tooling, and Generative AI.",
  ],
};

export const experiences: ExperienceItem[] = [
  {
    id: "spni",
    company: "Sony Pictures Networks India (SonyLIV)",
    monogram: "SPNI",
    logoUrl: "/spni-logo.svg",
    role: "Software Engineer Intern – Digital Business",
    kind: "work",
    duration: "September 2026 – Present",
    location: "Bengaluru, India",
    accent: "from-blue-500 to-cyan-400",
    responsibilities: [
      "Working on SonyLIV OTT web player analysis, exploring playback architecture, player controls, streaming behavior, and browser-level functionality.",
      "Exploring HLS and MPEG-DASH streaming technologies and adaptive bitrate playback.",
      "Developing and exploring a JavaScript-based Player Automation SDK for browser-driven OTT testing workflows.",
      "Working with Playwright and Chrome DevTools Protocol (CDP) for browser automation and player interaction analysis.",
      "Contributing to a web-based QA automation platform with machine-based execution, test case management, and DOM inspection capabilities.",
      "Exploring automated OTT testing workflows for player functionality and browser compatibility.",
    ],
  },
  {
    id: "gssoc",
    company: "GirlScript Summer of Code (GSSoC '26) · Smartly Labs",
    monogram: "GS",
    logoUrl: "/gssoc-logo.png",
    role: "Contributor — AI / Agents Track",
    kind: "open-source",
    duration: "June 2026 – 2026",
    location: "Remote",
    accent: "from-amber-500 to-orange-500",
    responsibilities: [
      "Contributed to the AI / Agents Track on Smartly Labs (Smartly Infra) under GirlScript Summer of Code 2026.",
      "Worked on AI agent deployment workflows, validated contribution tasks, and proof-of-work review pipelines.",
      "Completed validated AI-native contributions and earned the Smartly Labs GSSoC '26 contributor certificate.",
    ],
  },
  {
    id: "adenhq",
    company: "AdenHQ / Hive",
    monogram: "AH",
    logoUrl: "/adenhq-logo.png",
    role: "Open Source Contributor",
    kind: "open-source",
    duration: "January 2026 – 2026",
    location: "Remote",
    accent: "from-violet-500 to-blue-500",
    responsibilities: [
      "Integrated infrastructure tools with MCP-based architecture, including credential management and structured error handling.",
      "Developed Similarweb MCP integration with 30+ validated v5 API endpoints.",
      "Built Cloudflare DNS & Zone Management integration supporting 50+ APIs.",
      "Contributed to a graph-based B2B Prospecting Agent using Apollo API and Playwright.",
      "Implemented Human-in-the-Loop workflows and multi-provider LLM support across OpenAI, Gemini, and Anthropic.",
    ],
  },
  {
    id: "bluestock",
    company: "Bluestock Fintech",
    monogram: "BF",
    role: "Software Development Intern",
    kind: "work",
    duration: "May 2025 – June 2025",
    location: "Remote",
    accent: "from-indigo-500 to-violet-500",
    responsibilities: [
      "Developed a MERN-stack IPO platform with dedicated Admin and Client dashboards.",
      "Designed REST APIs using Node.js, Express.js, and MongoDB.",
      "Implemented authentication, role-based access, and IPO management modules.",
      "Improved API reliability through comprehensive Postman testing and debugging.",
    ],
  },
];

export const featuredProjects: ProjectItem[] = [
  {
    id: "yummyperks",
    title: "YummyPerks",
    subtitle: "Online Rewards & GPT Platform",
    description:
      "A live online rewards and Get-Paid-To (GPT) web platform where users earn rewards through interactive games, surveys, predictions, and tasks, with UPI and bank transfer payouts.",
    date: "2026-01",
    dateLabel: "2026",
    categories: ["Full-Stack"],
    languages: ["JavaScript"],
    techStack: ["Web App", "Full-Stack", "REST APIs", "UPI Payouts"],
    features: [
      "Interactive games, surveys, and task-based rewards",
      "User leaderboard and engagement tracking",
      "UPI and direct bank transfer payout redemptions",
      "Live production deployment at yummyperks.com",
    ],
    githubUrl: null,
    liveUrl: "https://yummyperks.com",
    isLive: true,
    accent: "blue",
  },
  {
    id: "cloudspend",
    title: "CloudSpend",
    subtitle: "Cloud Cost Optimizer",
    description:
      "An AI-powered cloud cost optimization platform that analyzes AWS/Azure billing, detects abnormal spending, identifies idle resources, and provides intelligent infrastructure optimization recommendations.",
    date: "2026-05",
    dateLabel: "2026",
    categories: ["Full-Stack", "Cloud & AI"],
    languages: ["JavaScript", "Python"],
    techStack: [
      "MERN",
      "AWS",
      "Azure",
      "Docker",
      "LangChain",
      "RAG",
      "ChromaDB",
    ],
    features: [
      "Cloud cost analytics dashboard",
      "Usage anomaly detection",
      "Resource utilization analysis",
      "Cloud rightsizing recommendations",
      "RAG-based AI assistant",
      "Docker-based deployment and CI/CD",
    ],
    githubUrl: null,
    liveUrl: null,
    accent: "blue",
  },
  {
    id: "zonenotify",
    title: "ZoneNotify",
    subtitle: "Real-Time Geofencing Notification System",
    description:
      "A real-time geofencing platform that sends browser push notifications when users enter predefined geographic zones.",
    date: "2026-02",
    dateLabel: "2026",
    categories: ["Full-Stack"],
    languages: ["TypeScript", "SQL"],
    techStack: [
      "Next.js 15",
      "PostgreSQL",
      "Prisma",
      "Web Push API",
      "Service Workers",
    ],
    features: [
      "Real-time location tracking",
      "Radius-based geofencing",
      "Background push notifications",
      "VAPID authentication",
      "REST API integration",
      "PostgreSQL database",
    ],
    githubUrl: null,
    liveUrl: null,
    isLive: true,
    accent: "violet",
  },
  {
    id: "pookieinterns",
    title: "PookieInterns",
    subtitle: "Internship Portal",
    description:
      "A full-stack internship platform connecting students, employers, and administrators through dedicated dashboards.",
    date: "2025-09",
    dateLabel: "2025",
    categories: ["Full-Stack"],
    languages: ["JavaScript"],
    techStack: ["MERN", "Redux Toolkit", "JWT", "Cloudinary", "SSR"],
    features: [
      "Admin, Employer, and Candidate dashboards",
      "JWT authentication with HTTP-only cookies",
      "Cloudinary file uploads",
      "Server-side rendering",
      "Optimized API responses",
    ],
    githubUrl: null,
    liveUrl: null,
    isLive: true,
    accent: "cyan",
  },
];

export const projectFilterCategories: ("All" | ProjectCategory)[] = [
  "All",
  "Full-Stack",
  "Cloud & AI",
  "MCP & Agents",
];

export const additionalProjects: AdditionalProjectItem[] = [
  {
    id: "similarweb-mcp",
    title: "Similarweb MCP Integration",
    description:
      "Model Context Protocol integration exposing 30+ validated Similarweb v5 API endpoints with structured error handling and credential management.",
    date: "2026-03",
    dateLabel: "2026",
    categories: ["MCP & Agents"],
    languages: ["TypeScript", "Python"],
    techStack: ["MCP", "TypeScript", "Python", "REST APIs"],
    githubUrl: null,
  },
  {
    id: "cloudflare-mcp",
    title: "Cloudflare Infrastructure MCP",
    description:
      "Cloudflare DNS & Zone Management MCP server supporting 50+ APIs for automated infrastructure and domain workflows.",
    date: "2026-04",
    dateLabel: "2026",
    categories: ["Cloud & AI", "MCP & Agents"],
    languages: ["TypeScript", "Python"],
    techStack: ["MCP", "Cloudflare API", "DNS Automation"],
    githubUrl: null,
  },
  {
    id: "b2b-prospecting-agent",
    title: "B2B Prospecting AI Agent",
    description:
      "Graph-based B2B prospecting agent powered by Apollo API, Playwright, Human-in-the-Loop checkpoints, and multi-provider LLMs (OpenAI, Gemini, Anthropic).",
    date: "2026-06",
    dateLabel: "2026",
    categories: ["Cloud & AI", "MCP & Agents"],
    languages: ["TypeScript", "Python"],
    techStack: ["Playwright", "Apollo API", "Multi-LLM", "Agentic AI"],
    githubUrl: null,
  },
];

export const skillCategories: SkillCategory[] = [
  {
    id: "languages",
    label: "Programming Languages",
    skills: ["Java", "JavaScript", "TypeScript", "C++", "Python", "SQL","Go"],
  },
  {
    id: "frontend",
    label: "Frontend",
    skills: [
      "React.js",
      "Next.js",
      "HTML5",
      "CSS3",
      "Tailwind CSS",
      "Bootstrap",
    ],
  },
  {
    id: "backend",
    label: "Backend",
    skills: [
      "Node.js",
      "Express.js",
      "REST APIs",
      "Prisma ORM",
      "Authentication and Authorization",
    ],
  },
  {
    id: "databases",
    label: "Databases",
    skills: [
      "MongoDB",
      "PostgreSQL",
      "MySQL",
      "OracleDB",
      "Firebase",
      "Supabase",
    ],
  },
  {
    id: "cloud",
    label: "Cloud & Infrastructure",
    skills: ["AWS EC2", "S3", "Lambda", "GCP", "Cloudflare", "Docker", "CI/CD"],
  },
  {
    id: "ai",
    label: "AI & Generative AI",
    skills: [
      "Agentic AI",
      "MCP",
      "LangChain",
      "RAG",
      "Vector Databases",
      "OpenAI API",
      "Multi-Agent Systems",
    ],
  },
  {
    id: "testing",
    label: "Testing & Automation",
    skills: [
      "Playwright",
      "Postman",
      "Chrome DevTools Protocol",
      "Browser Automation",
    ],
  },
  {
    id: "core",
    label: "Core Concepts",
    skills: [
      "DSA",
      "OOP",
      "DBMS",
      "OS",
      "Computer Networks",
      "System Design",
    ],
  },
];

export const achievementStats: AchievementStat[] = [
  {
    id: "codeforces",
    platform: "Codeforces",
    metric: "1644+",
    badge: "Expert",
    highlights: [
      "Highest Rating: 1644+ (Expert)",
      "Top 3% in Educational Codeforces Round 184 (552 / 19,791)",
      "Top 5% in Codeforces Round 1064 (872 / 19,800)",
    ],
    profileUrl: personalInfo.social.codeforces,
    profileLabel: "Codeforces Profile",
  },
  {
    id: "leetcode",
    platform: "LeetCode",
    metric: "1554",
    badge: "Peak Rating",
    highlights: [
      "Highest Contest Rating: 1554",
      "Consistent algorithmic problem solving across data structures and dynamic programming",
    ],
    profileUrl: personalInfo.social.leetcode,
    profileLabel: "LeetCode Profile",
  },
  {
    id: "dsa",
    platform: "DSA & Problem Solving",
    metric: "700+",
    badge: "Problems Solved",
    highlights: [
      "700+ problems solved across LeetCode, Codeforces, CodeChef, and GeeksforGeeks",
      "Strong foundation in graphs, trees, greedy algorithms, and system optimization",
    ],
    profileUrl: null,
    profileLabel: null,
  },
];

export const customSections: CustomSection[] = [];
export const sectionCustomTabs: SectionCustomTab[] = [];

export const navLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];
