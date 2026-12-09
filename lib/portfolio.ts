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
  role: "Full-Stack Developer & AI Enthusiast",
  headline: "I am a web developer",
  profileImage: "/profile.jpg",
  // TODO: Place your resume PDF at /public/resume.pdf and set resumePending to false.
  resumeLink: "/resume.pdf",
  resumePending: true,
  contactBio:
    "Always open to discussing scalable architecture, AI integrations, or exploring open-source collaborations.",
  dsaBio:
    "I enjoy problem-solving, learning new technologies, and exploring how thoughtful engineering can make complex tasks feel simple. Beyond building web interfaces, I practise algorithmic thinking with JavaScript and C++.",
} as const;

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
  {
    label: "LeetCode",
    handle: "yashoberoi8434",
    href: "https://leetcode.com/u/yashoberoi8434/",
  },
  {
    label: "CodeChef",
    handle: "yash_oberoi",
    href: "https://www.codechef.com/users/yash_oberoi",
  },
] as const;
