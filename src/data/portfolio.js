const RAW_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim();
let resolvedSiteUrl = "https://vanuja.me";
if (RAW_SITE_URL) {
  try {
    resolvedSiteUrl = new URL(RAW_SITE_URL).origin;
  } catch {
    // Fall back to default site URL
  }
}

export const SITE = {
  url: resolvedSiteUrl,
  name: "Vanuja Karunaratne | Portfolio",
  shortName: "Vanuja",
  siteName: "Vanuja Karunaratne Portfolio",
  description:
    "Computer Engineering undergraduate & DevOps engineer building automated cloud infrastructure, CI/CD pipelines, MLOps workflows, and full-stack applications.",
  twitterCreator: "@vanuja__",
};

export const PROFILE = {
  name: "Vanuja Karunaratne",
  brand: "Vanuja",
  jobTitle: "DevOps & Cloud Engineer",
  email: "hello@vanuja.com",
  location: "Ratnapura, Sri Lanka",
  city: "Ratnapura",
  countryCode: "LK",
  university: "University of Ruhuna",
  telegramHandle: "@vanujak",
  telegramUrl: "https://t.me/vanujak",
  discordHandle: "vanujak",
  terminalHost: "vanuja@devops-node",
  cvUrl: "/Vanuja_Karunaratne_CV.pdf",
};

export const SOCIAL_LINKS = {
  github: "https://github.com/vanujak",
  linkedin: "https://linkedin.com/in/vanujak",
  twitter: "https://twitter.com/vanuja__",
  instagram: "https://instagram.com/vanuja___",
  discord: "https://discord.com/users/866337553477140481",
  leetcode: "https://leetcode.com/u/vanujak/",
};

export const HERO_CONTENT = {
  headlinePrefix: "Building Reliable",
  headlineAccent: "Cloud & DevOps Solutions",
  summary:
    "A Computer Engineering undergraduate at the University of Ruhuna, passionate about DevOps, automated cloud infrastructure, and MLOps, focusing on streamlining software delivery.",
  mobileSummary:
    "Computer Engineering undergraduate at the University of Ruhuna, automating cloud infrastructure, CI/CD pipelines, and MLOps workflows.",
  mobileStack: "Docker · Terraform · Jenkins · Ansible · AWS",
};

export const ABOUT_STATS = [
  { id: "experience", value: "1", label: "Work Internship" },
  { id: "devops", value: "5+", label: "DevOps & IaC Tools" },
  { id: "projects", value: "3", label: "Core Projects" },
  { id: "education", value: "2", label: "Academic Paths" },
  { id: "journey", value: "2023", label: "Started BSc Eng" },
];

export const EXPERIENCES = [
  {
    id: "slt-mobitel",
    role: "DevOps Intern",
    company: "SLT-MOBITEL PLC",
    period: "June 2026 – December 2026 (6 Months)",
    description:
      "Designed and implemented CI/CD build and deployment pipelines using Jenkins, Docker, and Git while handling application deployment, scaling, and server resource optimization. Configured infrastructure and application monitoring for performance and uptime, and migrated cloud-hosted applications from Microsoft Azure to on-premises servers.",
    tags: ["Jenkins", "Docker", "Git", "Microsoft Azure", "Monitoring"],
    serviceLetter: "/work/service_letter.pdf",
  },
];

export const SKILL_CATEGORIES = [
  {
    title: "DevOps, Cloud & MLOps",
    terminalLabel: "DevOps & IaC",
    skills: [
      { name: "Docker" },
      { name: "Jenkins" },
      { name: "GitHub Actions" },
      { name: "Terraform" },
      { name: "Ansible" },
      { name: "AWS" },
      { name: "Azure" },
      { name: "Git" },
      { name: "MLOps" },
    ],
  },
  {
    title: "Backend & Databases",
    terminalLabel: "Backend     ",
    skills: [
      { name: "Node.js" },
      { name: "ExpressJS" },
      { name: "NestJS" },
      { name: "GraphQL" },
      { name: "WebSockets" },
      { name: "MongoDB" },
      { name: "PostgreSQL" },
      { name: "MySQL" },
    ],
  },
  {
    title: "Languages & Frontend",
    terminalLabel: "Languages   ",
    skills: [
      { name: "TypeScript" },
      { name: "JavaScript" },
      { name: "Python" },
      { name: "Java" },
      { name: "C++" },
      { name: "React" },
      { name: "Next.js" },
      { name: "React Native" },
      { name: "Expo" },
      { name: "Tailwind CSS" },
    ],
  },
];
