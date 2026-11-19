"use client";
import Link from "next/link";
const projectsData = [
  { 
    id: "01", 
    title: "Algo Arena", 
    desc: "A fast, clean, and distraction-free DSA progress tracker. Built to help developers stay consistent with topic-wise tracking, progress visualization, and seamless UI.",
    link: "https://algo-arena.in",
    stack: [
      { name: "Next.js" }, { name: "Tailwind CSS" }, { name: "Firebase" }
    ]
  },
  { 
    id: "02", 
    title: "Air Juggler", 
    desc: "Hand-tracking interactive experience powered by computer vision.",
    link: "https://air-juggler-game-lac.vercel.app/",
    stack: [
      { name: "Next.js" }, { name: "TypeScript" }, { name: "MediaPipe" }, { name: "TensorFlow.js" }
    ]
  },
  { 
    id: "03", 
    title: "Reflex Flow", 
    desc: "A fast-paced reaction time challenge with fluid animations.",
    link: "https://reflex-game-livid.vercel.app/",
    stack: [
      { name: "Next.js" }, { name: "TypeScript" }, { name: "Framer" },
    ]
  },
  { 
    id: "04", 
    title: "Shopvilla", 
    desc: "Full-stack hybrid e-commerce platform with secure payments.",
    link: "https://e-commerical-nextjs.vercel.app/",
    stack: [
      { name: "Next.js" }, { name: "Express" }, { name: "MongoDB" },
    ]
  },
  { 
    id: "05", 
    title: "Todo-List", 
    desc: "Minimalist task management utilizing local browser storage.",
    link: "https://todo-list-project-nu-silk.vercel.app/",
    stack: [
      { name: "HTML5" }, { name: "CSS3" }, { name: "Vanilla JS" },
    ]
  },
];

export default function Projects() {
  return (
    <section id="projects" className="section">
      <h2 className="section-heading">{"// projects/"}</h2>
      <div className="project-grid">
        {projectsData.map((project) => (
          <article key={project.id} className="repo-card">
            <div>
              <p className="repo-path">~/projects/{project.title.toLowerCase().replaceAll(" ", "-")}</p>
              <h3>{project.title}</h3>
              <p className="repo-desc">{project.desc}</p>
            </div>
            <div>
              <div className="repo-stack">
                {project.stack.map((tech, i) => (
                  <span key={i}>{tech.name}</span>
                ))}
              </div>
              <div className="repo-links"><Link href={project.link} target="_blank" rel="noopener noreferrer">[ live ]</Link></div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
