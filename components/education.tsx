"use client";
const eduData = [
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

export default function Education() {
  return (
    <section id="experience" className="section">
      <h2 className="section-heading">{"// experience.log"}</h2>
      <div className="git-timeline">
        {eduData.map((item) => (
          <article key={item.degree} className="git-entry">
            <time>{item.status}</time>
            <h3>{item.degree}</h3>
            <p>{item.institute}</p>
          </article>
        ))}
      </div>

    </section>
  );
}