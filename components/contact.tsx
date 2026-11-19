import Link from "next/link";

export default function Contact() {
  return (
    <section id="contact" className="section">
      <h2 className="section-heading">{"// contact.sh"}</h2>
      <div className="contact-box">
        <div className="contact-command">
          <span className="comment">$ ssh yash@portfolio</span>
          <br />
          <span className="accent">connection established</span>
          <p className="repo-desc">
            Always open to discussing scalable architecture, AI integrations, or exploring open-source collaborations.
          </p>
        </div>
        <div className="contact-links">
          <Link href="https://github.com/yashexc2002" target="_blank" rel="noopener noreferrer">
            <span>GitHub</span><span>[ open ]</span>
          </Link>
          <Link href="https://www.linkedin.com/in/yash-oberoi-12547a370" target="_blank" rel="noopener noreferrer">
            <span>LinkedIn</span><span>[ open ]</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
