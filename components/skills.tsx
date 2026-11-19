const skillsList = [
  "Next.js", 
  "MERN Stack", 
  "TensorFlow.js", 
  "AI & ML", 
  "DSA"
];

export default function Skills() {
  return (
    <section id="skills" className="section">
      <h2 className="section-heading">{"// skills.json"}</h2>
      <div className="skills-tree">
        <span className="comment">$ tree ./capabilities</span>
        <div className="skills-category">capabilities/</div>
        <ul>{skillsList.map((skill) => <li key={skill}>{skill}</li>)}</ul>
      </div>
    </section>
  );
}