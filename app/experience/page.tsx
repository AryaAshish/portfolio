import styles from '@/components/PublicChapters.module.css';
import Link from 'next/link';
import roles from '@/content/experience.json';
import { AUTHOR, canonicalUrl, serializeJsonLd } from '@/lib/public-search';

export const metadata = {
  title: { absolute: "Ashish Aryan — Career history | Musafir Codes" },
  description: "Ashish Aryan is a software engineer in technology incubation at NetApp (September 2026–present), with prior work in Go backend services, event-driven systems, web applications and Android/mobile products.",
  alternates: { canonical: canonicalUrl('/experience') },
  authors: [{ name: AUTHOR.name, url: AUTHOR.url }],
};

export default function CareerHistory() {
  return (
    <div className={styles.chapter}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({
        '@context': 'https://schema.org', '@type': 'WebPage', '@id': canonicalUrl('/experience'), url: canonicalUrl('/experience'), name: 'Ashish Aryan — Career history', about: AUTHOR,
      }) }} />
      <header className={styles.heading}><small>About / Chronology</small><h1>Career history</h1><p>I’m Ashish Aryan, a software engineer currently in technology incubation at NetApp in Bengaluru, where I joined in September 2026. Previously, I worked across Go backend services, event-driven systems, web applications and Android/mobile products.</p><p>My independent writing and experiments explore AI engineering, agent systems, backend engineering, storage and distributed systems. <Link href="/blog">Read the public work on Musafir Codes.</Link></p></header>

      <nav className="mb-12 border-b border-stone-300 pb-4">
        <Link href="/about" className="inline-block text-sm uppercase tracking-widest text-stone-600 hover:text-stone-900 underline decoration-stone-400 underline-offset-4">Back to About</Link>
      </nav>

      <div className="space-y-12">
        {roles.map((role) => (
          <div key={role.company} className="relative pl-8 border-l-2 border-stone-300">
            <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[#C65D4E]" />

            <h2 className="text-xl font-serif text-gray-800 mb-1">{role.company}</h2>
            <div className="flex flex-col md:flex-row md:items-baseline gap-2 text-sm text-stone-600 mb-4">
              <span>{role.role}</span>
              <span aria-hidden="true" className="hidden text-stone-400 md:inline">|</span>
              <span>{role.period}</span>
            </div>

            {role.impact.map((item, idx) => (
              <p key={idx} className="font-serif text-gray-700 leading-relaxed mb-3">
                {item}
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
