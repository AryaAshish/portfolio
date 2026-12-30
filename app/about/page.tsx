import Image from "next/image";
import Link from "next/link";
import styles from "@/components/PublicChapters.module.css";
import copy from "@/content/public-editorial.json";
import { AUTHOR, authorProfileSchema, serializeJsonLd } from "@/lib/public-search";

export const metadata = {
  title: "About Ashish Aryan",
  description: copy.aboutParagraphOne,
  alternates: { canonical: "https://musafir.codes/about" },
};

export default function AboutPage() {
  return (
    <article className={styles.chapter}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(authorProfileSchema()) }} />
      <header className={styles.heading}>
        <small>About</small>
        <h1>{copy.aboutTitle}</h1>
        <p>{copy.aboutParagraphOne}</p>
      </header>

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
          <a href={AUTHOR.sameAs[0]} rel="me">GitHub</a>
          <a href={AUTHOR.sameAs[1]} rel="me">LinkedIn</a>
          <a href={AUTHOR.sameAs[2]} rel="me">X</a>
        </nav>
      </footer>
    </article>
  );
}
