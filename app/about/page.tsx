import Image from "next/image";
import Link from "next/link";
import styles from "@/components/PublicChapters.module.css";
import copy from "@/content/public-editorial.json";
import { AUTHOR, AUTHOR_PROFILES, authorProfileSchema, serializeJsonLd } from "@/lib/public-search";

export const metadata = {
  title: { absolute: "Ashish Aryan | Musafir Codes" },
  description: AUTHOR.description,
  authors: [{ name: AUTHOR.name, url: AUTHOR.url }],
  alternates: { canonical: "https://musafir.codes/about" },
};

export default function AboutPage() {
  return (
    <article className={styles.chapter}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(authorProfileSchema()) }} />
      <header className={styles.heading}>
        <small>About</small>
        <h1>{copy.aboutTitle}</h1>
        <p>{copy.aboutParagraphOne} Since September 2026, I’ve been a software engineer in technology incubation at NetApp (Member of Technical Staff 3).</p>
      </header>

      <section className={styles.entry} aria-labelledby="engineering-focus">
        <h2 id="engineering-focus">What I work on</h2>
        <p>Previously, I worked across Go backend services, event-driven systems, web applications and Android/mobile products. Today, I’m interested in AI engineering and agent systems, backend engineering, storage and distributed systems. On Musafir Codes, I share independent work and experiments based on public evidence, including what did not hold up.</p>
        <ul className={styles.researchLinks}>
          <li><a href="https://github.com/AryaAshish/agent-wizard">Agent Wizard</a> — pin versions of shared agent skills and detect drift.</li>
          <li><Link href="/blog/who-tests-the-tests">Who tests the tests?</Link> — independent verification of AI-written code and tests.</li>
          <li><Link href="/blog/a-faster-lookup-doesnt-prove-a-faster-agent">A faster lookup doesn’t prove a faster agent</Link> — measuring retrieval and end-to-end agent performance separately.</li>
          <li><Link href="/ai-radar">AI Radar</Link> — source-backed notes on AI engineering developments.</li>
        </ul>
      </section>

      <section className={styles.entry}>
        <p>{copy.aboutParagraphTwo}</p>
        <figure className={styles.media}>
          <Image
            src="/story/01-bike-03.png"
            width={768}
            height={448}
            alt="Ink illustration of Ashish riding a motorcycle"
            loading="eager"
            quality={80}
          />
          <figcaption>Ink study from Musafir.</figcaption>
        </figure>
        <p>{copy.aboutParagraphThree}</p>
      </section>

      <footer className={styles.entry}>
        <nav aria-label="More about Ashish" className={styles.related}>
          <Link href="/software">Software</Link>
          <Link href="/life-notes">Life</Link>
          <Link href="/experience">Career history</Link>
          <Link href="/contact">Say hello</Link>
        </nav>
        <h2>Find me elsewhere</h2>
        <p>I also use the name Ashish Aryan Pandey on Instagram.</p>
        <nav aria-label="Ashish Aryan’s public profiles" className={styles.related}>
          {AUTHOR_PROFILES.map(profile => <a key={profile.url} href={profile.url} rel="me">{profile.label}</a>)}
        </nav>
      </footer>
    </article>
  );
}
