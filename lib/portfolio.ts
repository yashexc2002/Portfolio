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
  meta: "Full-Stack Developer · Web & AI",
  profileImage: "/profile.jpg",
  resumeLink: "/resume.pdf",
  resumePending: true,
  contactBio:
    "Always open to discussing scalable architecture, AI integrations, or exploring open-source collaborations.",
  dsaBio:
    "I enjoy problem-solving, learning new technologies, and exploring how thoughtful engineering can make complex tasks feel simple.",
} as const;

export const PRODUCTS_DATA: ProjectItem[] = [
  {
    id: "algo-arena",
    slug: "algo-arena",
    title: "Algo Arena",
    desc: "A focused DSA progress tracker built to help developers practise consistently, follow topic-wise progress, and see how far they have come.",
    link: "https://algo-arena.in",
    stack: ["Next.js", "Tailwind CSS", "Firebase"],
  },
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: "air-juggler",
    slug: "air-juggler",
    title: "Air Juggler",
    desc: "Hand-tracking interactive experience powered by computer vision.",
    link: "https://air-juggler-game-lac.vercel.app/",
    stack: ["Next.js", "TypeScript", "MediaPipe", "TensorFlow.js"],
  },
  {
    id: "reflex-flow",
    slug: "reflex-flow",
    title: "Reflex Flow",
    desc: "A fast-paced reaction time challenge with fluid animations.",
    link: "https://reflex-game-livid.vercel.app/",
    stack: ["Next.js", "TypeScript", "Framer"],
  },
  {
    id: "shopvilla",
    slug: "shopvilla",
    title: "Shopvilla",
    desc: "Full-stack hybrid e-commerce platform with secure payments.",
    link: "https://e-commerical-nextjs.vercel.app/",
    stack: ["Next.js", "Express", "MongoDB"],
  },
  {
    id: "todo-list",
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
