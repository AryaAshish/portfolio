import Link from "next/link";
import copy from "@/content/public-editorial.json";
import styles from "@/components/PublicChapters.module.css";

export function JournalSections() {
  return (
    <div className={styles.homeIndex}>
      <section id="work">
        <h2>Software</h2>
        <div>
          <span id="writing" />
          <p>{copy.homeWork}</p>
          <Link href="/software#agent-wizard">See how Agent Wizard works</Link>
          <Link href="/blog">Browse the writing</Link>
        </div>
      </section>

      <section id="stories">
        <h2>Life</h2>
        <div>
          <span id="poetry" />
          <p>{copy.homeStories}</p>
          <Link href="/life-notes">Read the field notes</Link>
        </div>
      </section>

      <div id="about">
        <Link href="/about">About Ashish</Link>
      </div>
    </div>
  );
}
