export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  desc: string;
  link: string;
  stack: string[];
}

export interface EducationItem {
  degree: string;
  institute: string;
  status: string;
}

export interface DsaStatItem {
  platform: string;
  metric: string;
  value: string;
  link: string;
}

export const PORTFOLIO_PROFILE = {
  name: "Yash Oberoi",
  firstName: "YASH",
  lastName: "OBEROI",
  meta: "Full-Stack Developer & AI Enthusiast",
  tagline: "Crafting Scalable Web & AI",
  profileImage: "/profile.jpg",
  resumeLink: "/resume.pdf",
  resumePending: true,
  contactBio:
    "Always open to discussing scalable architecture, AI integrations, or exploring open-source collaborations.",
  dsaBio:
    "Beyond building seamless web interfaces, my core lies in algorithmic thinking. Leveraging JavaScript and C++ to deconstruct complex computational problems with efficient, scalable solutions.",
} as const;

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: "01",
    slug: "algo-arena",
    title: "Algo Arena",
    desc: "A fast, clean, and distraction-free DSA progress tracker. Built to help developers stay consistent with topic-wise tracking, progress visualization, and seamless UI.",
    link: "https://algo-arena.in",
    stack: ["Next.js", "Tailwind CSS", "Firebase"],
  },
  {
    id: "02",
    slug: "air-juggler",
    title: "Air Juggler",
    desc: "Hand-tracking interactive experience powered by computer vision.",
    link: "https://air-juggler-game-lac.vercel.app/",
    stack: ["Next.js", "TypeScript", "MediaPipe", "TensorFlow.js"],
  },
  {
    id: "03",
    slug: "reflex-flow",
    title: "Reflex Flow",
    desc: "A fast-paced reaction time challenge with fluid animations.",
    link: "https://reflex-game-livid.vercel.app/",
    stack: ["Next.js", "TypeScript", "Framer"],
  },
  {
    id: "04",
    slug: "shopvilla",
    title: "Shopvilla",
    desc: "Full-stack hybrid e-commerce platform with secure payments.",
    link: "https://e-commerical-nextjs.vercel.app/",
    stack: ["Next.js", "Express", "MongoDB"],
  },
  {
    id: "05",
    slug: "todo-list",
    title: "Todo-List",
    desc: "Minimalist task management utilizing local browser storage.",
    link: "https://todo-list-project-nu-silk.vercel.app/",
    stack: ["HTML5", "CSS3", "Vanilla JS"],
  },
];

export const SKILLS_DATA: string[] = [
  "Next.js",
  "MERN Stack",
  "TensorFlow.js",
  "AI & ML",
  "DSA",
];

export const EDUCATION_DATA: EducationItem[] = [
  {
    degree: "Master of Computer Applications (MCA)",
    institute: "Galgotias University",
    status: "Pursuing",
  },
  {
    degree: "Bachelor of Computer Applications (BCA)",
    institute: "GNIOT Group of Institutions",
    status: "Completed",
  },
];

export const DSA_STATS: DsaStatItem[] = [
  {
    platform: "LeetCode",
    metric: "Problems Solved",
    value: "200+",
    link: "https://leetcode.com/u/yashoberoi8434/",
  },
  {
    platform: "CodeChef",
    metric: "Peak Rating",
    value: "1700+",
    link: "https://www.codechef.com/users/yash_oberoi",
  },
];

export const SOCIAL_LINKS = [
  {
    label: "GitHub",
    handle: "yashexc2002",
    href: "https://github.com/yashexc2002",
  },
  {
    label: "LinkedIn",
    handle: "yash-oberoi-12547a370",
    href: "https://www.linkedin.com/in/yash-oberoi-12547a370",
  },
] as const;
