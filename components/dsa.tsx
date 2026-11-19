import Link from "next/link";

export default function DSA() {
  return (
    <section className="section" aria-label="Data structures and algorithms">
      <h2 className="section-heading">{"// logic.profile"}</h2>
      <p className="repo-desc">
        Beyond building seamless web interfaces, my core lies in algorithmic thinking. Leveraging JavaScript and C++ to deconstruct complex computational problems with efficient, scalable solutions.
      </p>
      <div className="dsa-block">
        <Link className="dsa-link" href="https://leetcode.com/u/yashoberoi8434/" target="_blank" rel="noopener noreferrer">
          <span>leetcode / problems solved</span>
          <strong>200+</strong>
        </Link>
        <Link className="dsa-link" href="https://www.codechef.com/users/yash_oberoi" target="_blank" rel="noopener noreferrer">
          <span>codechef / peak rating</span>
          <strong>1700+</strong>
        </Link>
      </div>
    </section>
  );
}
