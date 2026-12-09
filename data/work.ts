export type WorkItem = {
  slug: string;
  title: string;
  category: "product" | "project";
  tagline: string;
  summary: string;
  problem: string;
  features: string[];
  tech: string[];
  liveUrl?: string;
  repoUrl?: string;
  status: "live" | "in-progress";
  cover?: string;
  screenshots: string[];
  homeOrder?: number;
};

export const WORK_ITEMS: WorkItem[] = [
  {
    slug: "algo-arena",
    title: "Algo Arena",
    category: "product",
    tagline:
      "Pattern-first DSA training ground with 17 patterns, 276 quests, and local TensorFlow.js AI detection.",
    summary:
      "A pattern-first DSA training ground built to rewire how you approach coding interviews. Practise 17 core DSA patterns across 276 curated quests with study guides, personal notes, a Done checkbox per question, a live progress bar, dark/light mode, an in-browser TensorFlow.js pattern detector (~5 ms), a 60-second Pattern Blitz, Blind Mock Interview mode, and a consistency heatmap with shareable cards.",
    problem:
      "Solving hundreds of random questions still leaves you stuck on an unseen twist when interviews actually test how fast you spot the underlying pattern.",
    features: [
      "17 core DSA patterns and 276 curated quests with study guides, personal notes, and a one-click revision queue",
      "In-browser AI Pattern Detector using local TensorFlow.js to spot the algorithm in ~5 ms",
      "60-Second Pattern Blitz game and Blind Mock Interview mode with a 45-minute timer and hidden topic tags",
      "Done checkbox per question, progress bar, dark/light mode, consistency heatmap, complexity cheatsheet, and shareable arena cards",
    ],
    tech: ["Next.js", "TensorFlow.js", "Tailwind CSS", "Firebase"],
    liveUrl: "https://algo-arena.in",
    // TODO: Add repoUrl if Algo Arena repository is made public.
    status: "live",
    // TODO: Add cover image at /public/images/work/algo-arena-cover.png when available.
    screenshots: [
      // TODO: Add screenshots (e.g. "/images/work/algo-arena-1.png")
    ],
    homeOrder: 1,
  },
  {
    slug: "shopvilla",
    title: "Shopvilla",
    category: "project",
    tagline:
      "Full-stack e-commerce storefront with cart state, auth, and Razorpay.",
    summary:
      "Full-stack hybrid e-commerce platform combining a Next.js storefront with an Express and MongoDB backend, Redux Toolkit state, JWT authentication, Razorpay payments, Cloudinary media handling, and Nodemailer emails. Deployed on Vercel.",
    problem:
      "Building a complete online store requires coordinating catalog state, user authentication, product image uploads, payment verification, and order emails across client and server.",
    features: [
      "Product browsing and persistent cart managed with Redux Toolkit",
      "JWT-based authentication and protected checkout flows",
      "Online payment integration powered by Razorpay",
      "Cloudinary product media storage and Nodemailer email notifications",
    ],
    tech: [
      "Next.js",
      "Express",
      "MongoDB",
      "Redux Toolkit",
      "JWT",
      "Razorpay",
      "Cloudinary",
      "Nodemailer",
    ],
    liveUrl: "https://e-commerical-nextjs.vercel.app/",
    repoUrl: "https://github.com/yashexc2002/E-commerical-nextjs",
    status: "live",
    screenshots: [
      // TODO: Add screenshots (e.g. "/images/work/shopvilla-1.png")
    ],
    homeOrder: 1,
  },
  {
    slug: "reflex-game",
    title: "Reflex Game",
    category: "project",
    tagline: "Browser reflex challenge with fluid Framer Motion feedback.",
    summary:
      "Fast-paced browser reaction-time game built with Next.js, React, TypeScript, Tailwind CSS, and Framer Motion to test and sharpen reflexes. Deployed on Vercel.",
    problem:
      "Classic reaction-time tests often feel sluggish or dated; this game pairs crisp timing measurements with responsive motion cues so rounds feel immediate.",
    features: [
      "Instant reaction-time measurement in the browser",
      "Fluid round transitions and feedback powered by Framer Motion",
      "Type-safe React and TypeScript game state",
      "Responsive layout styled with Tailwind CSS",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"],
    liveUrl: "https://reflex-game-livid.vercel.app/",
    repoUrl: "https://github.com/yashexc2002/Reflex-Game",
    status: "live",
    screenshots: [
      // TODO: Add screenshots (e.g. "/images/work/reflex-game-1.png")
    ],
    homeOrder: 2,
  },
  {
    slug: "air-juggler",
    title: "Air Juggler",
    category: "project",
    tagline:
      "Hand-tracking interactive browser game powered by computer vision.",
    summary:
      "Hand-tracking interactive experience powered by computer vision in the browser using MediaPipe and TensorFlow.js on a Next.js and TypeScript frontend.",
    problem:
      "Webcam-driven games usually require native installs; Air Juggler brings real-time hand tracking straight into the browser with zero setup.",
    features: [
      "Real-time hand tracking in the browser with MediaPipe and TensorFlow.js",
      "Interactive juggling loop controlled by natural hand movement",
      "Built with Next.js and TypeScript",
    ],
    tech: ["Next.js", "TypeScript", "MediaPipe", "TensorFlow.js"],
    liveUrl: "https://air-juggler-game-lac.vercel.app/",
    // TODO: Add repoUrl for Air Juggler if repository is public.
    status: "live",
    screenshots: [
      // TODO: Add screenshots (e.g. "/images/work/air-juggler-1.png")
    ],
    homeOrder: 3,
  },
  {
    slug: "todo-list",
    title: "Todo-List",
    category: "project",
    tagline: "Minimalist task manager backed by local browser storage.",
    summary:
      "Minimalist task management app built with HTML5, CSS3, and Vanilla JavaScript utilizing local browser storage so tasks stay saved across reloads.",
    problem:
      "Quick daily checklists should open right away and remember tasks between sessions without requiring sign-up or a backend server.",
    features: [
      "Add, complete, and remove tasks directly in the browser",
      "Automatic persistence via localStorage",
      "Lightweight HTML5, CSS3, and Vanilla JS implementation",
    ],
    tech: ["HTML5", "CSS3", "Vanilla JS"],
    liveUrl: "https://todo-list-project-nu-silk.vercel.app/",
    // TODO: Add repoUrl for Todo-List if repository is public.
    status: "live",
    screenshots: [
      // TODO: Add screenshots (e.g. "/images/work/todo-list-1.png")
    ],
    homeOrder: 4,
  },
];

function byHomeOrder(a: WorkItem, b: WorkItem): number {
  return (a.homeOrder ?? 999) - (b.homeOrder ?? 999);
}

export function getProducts(): WorkItem[] {
  return WORK_ITEMS.filter((item) => item.category === "product").sort(
    byHomeOrder,
  );
}

export function getProjects(): WorkItem[] {
  return WORK_ITEMS.filter((item) => item.category === "project").sort(
    byHomeOrder,
  );
}

export function getWorkBySlug(
  category: WorkItem["category"],
  slug: string,
): WorkItem | undefined {
  return WORK_ITEMS.find(
    (item) => item.category === category && item.slug === slug,
  );
}

export function getWorkHref(item: Pick<WorkItem, "category" | "slug">): string {
  return item.category === "product"
    ? `/products/${item.slug}`
    : `/projects/${item.slug}`;
}

export function getNextWorkItem(current: WorkItem): WorkItem {
  const ordered = [...getProducts(), ...getProjects()];
  const idx = ordered.findIndex(
    (item) =>
      item.category === current.category && item.slug === current.slug,
  );
  if (idx === -1 || ordered.length <= 1) return current;
  return ordered[(idx + 1) % ordered.length];
}
