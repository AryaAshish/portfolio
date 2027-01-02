import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { canonicalUrl } from '@/lib/public-search';
import JournalPageShell from '@/components/JournalPageShell';
import { editions, type Story, type Edition } from './editions';
import { dailyEditionPath, publicRadarPath, editionsForPeriod, periodFor, type View } from './periods';
import styles from './Radar.module.css';

type Search = { date?: string; view?: string };
const description = 'A daily field note on AI engineering. What changed, why it matters, and the evidence behind it.';
export function generateMetadata({ searchParams }: { searchParams: Search }): Metadata {
  const latest = [...editions].sort((a,b)=>b.date.localeCompare(a.date))[0];
  const edition = searchParams.date ? editions.find(item=>item.date===searchParams.date) : latest;
  if (!edition) return { title: 'AI Radar edition not found', robots: { index: false, follow: true } };
  const grouped = searchParams.view==='week'||searchParams.view==='month';
  const title = edition.date===latest.date ? 'AI Radar' : 'AI Radar · '+formatDate(edition.date);
  const url = canonicalUrl(publicRadarPath(edition.date,latest.date));
  return { title, description, alternates: { canonical: url }, robots: { index: !grouped, follow: true }, openGraph: { title, description, url, type: 'website' } };
}
const formatDate = (date: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'));
const periodLink = (view: View, date: string) => view === 'day' ? dailyEditionPath(date) : '/ai-radar?view=' + view + '&date=' + date;
const viewNames: Record<View,string> = { day:'Day', week:'Week', month:'Month' };

function StoryRow({ story, index }: { story: Story; index: number }) {
  return <article className={styles.story} id={'story-'+(index+1)}>
    <div className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, '0')}</div>
    <div className={styles.storyBody}>
      <p className={styles.category}>{story.category}</p>
      <h2>{story.title}</h2>
      <div className={styles.note}><p className={styles.label}>What changed</p><p>{story.change}</p></div>
      <div className={styles.take}><p className={styles.label}>Why it matters · Our take</p><p>{story.take}</p></div>
      <a className={styles.source} href={story.url} target="_blank" rel="noreferrer">{story.source} <span aria-hidden="true">↗</span></a>
    </div>
    {story.metric && <aside className={styles.metric}><strong>{story.metric}</strong><span>{story.metricLabel}</span></aside>}
  </article>;
}

function PeriodDigest({ group }: { group: Edition[] }) {
  const seen = new Set<string>();
  return <>{group.map(issue => {
    const stories = issue.stories.filter(story=>{const key=story.url+' '+story.title; if(seen.has(key))return false;seen.add(key);return true;});
    return <section className={styles.digestDay} key={issue.date} id={'edition-'+issue.date}>
      <div className={styles.digestHeading}><time dateTime={issue.date}>{formatDate(issue.date)}</time><Link href={periodLink('day',issue.date)}>Read full daily edition ↗</Link></div>
      <h2>{issue.theme}</h2>
      {stories.length ? <ol>{stories.map((story,index)=><li key={story.url+story.title+index}><p className={styles.category}>{story.category}</p><h3>{story.title}</h3><p>{story.change}</p><a className={styles.source} href={story.url} target="_blank" rel="noreferrer">{story.source} ↗</a></li>)}</ol> : <p>No additional distinct signals in this recap; read the full edition.</p>}
    </section>
  })}</>;
}

export default function RadarPage({ searchParams }: { searchParams: Search }) {
  const archive = [...editions].sort((a,b)=>b.date.localeCompare(a.date));
  const latest = archive[0];
  const edition = searchParams.date ? archive.find(item=>item.date===searchParams.date) : latest;
  if (!edition) notFound();
  const view: View = searchParams.view==='week'||searchParams.view==='month'?searchParams.view:'day';
  const period = periodFor(edition.date,view);
  const group = editionsForPeriod(archive,edition.date,view);
  const signals = new Set(group.flatMap(issue=>issue.stories.map(story=>story.url+' '+story.title))).size;
  const dateLabel = new Intl.DateTimeFormat('en-US', { month:'long', day:'numeric', timeZone:'UTC' }).format(new Date(edition.date+'T00:00:00Z'));
  const weekLabel = formatDate(period.start)+' – '+formatDate(period.end);
  const monthLabel = new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(edition.date+'T00:00:00Z'));
  const readingMinutes = Math.max(1, Math.ceil(edition.stories.map(story=>[story.title,story.change,story.take].join(' ')).join(' ').trim().split(/\s+/).length/180));
  const coveredDates = group.map(issue=>formatDate(issue.date)).join(', ');
  return <JournalPageShell><div className={styles.radar}>
    <div className={styles.masthead}>
      <div className={styles.brandline}><span>Musafir / Daily brief</span><span><Link href="/blog">Writing</Link> · <a href="#archive">Archive ↓</a></span></div>
      <div className={styles.headline}><div><p className={styles.kicker}>The daily signal</p><h1>AI <em>Radar.</em></h1><p>What changed. Why it matters. What to read next.</p></div><div className={styles.rings} aria-hidden="true"><i></i><i></i><i></i><b></b><span></span></div></div>
      <nav className={styles.periodNav} aria-label="Reading period">{(['day','week','month'] as View[]).map(v=><Link key={v} href={periodLink(v,edition.date)} aria-current={v===view?'page':undefined}>{viewNames[v]}<span>{v==='day'?'Daily editions':v==='week'?'Mon–Sun':'Calendar month'}</span></Link>)}</nav>
      <div className={styles.issuebar}><span><span className={styles.dot}></span>{view==='day'?(edition.date===latest.date?'Latest edition':'From the archive'):'Coverage so far'}</span><span>{view==='day'?formatDate(edition.date):view==='week'?weekLabel:monthLabel}</span><span>{signals} signals · {view==='day'?readingMinutes+' min read':group.length+' edition'+(group.length===1?'':'s')+' available'}</span></div>
    </div>
    <div className={styles.editionLayout}>
      <aside className={styles.sidebar}><span className={styles.label}>{view==='day'?'In this edition':'Available editions'}</span>
      {view==='day'?<ol>{edition.stories.map((story,i)=><li key={story.url+story.title+i}><a href={'#story-'+(i+1)}><span>{String(i+1).padStart(2,'0')}</span>{story.category}</a></li>)}</ol>:<ol>{group.map(issue=><li key={issue.date}><a href={'#edition-'+issue.date}>{formatDate(issue.date)}</a></li>)}</ol>}
      <p>Sources first.<br/>Opinion clearly marked.</p><a href="#archive" className={styles.archiveJump}>Browse dated editions ↘</a></aside>
      <div className={styles.editorial}>
      {view==='day'?<><header className={styles.issueIntro}><p className={styles.kicker}>The {dateLabel} brief</p><h2>{edition.theme}</h2><p>{edition.summary}</p></header>{edition.stories.map((story,index)=><StoryRow key={story.url+story.title+index} story={story} index={index}/>)}</>:<>
        <header className={styles.issueIntro}><p className={styles.kicker}>{view==='week'?'The weekly reading list':'The monthly reading list'}</p><h2>{view==='week'?'The week in AI.':'The month in AI.'}</h2><p>{signals} distinct signals from {group.length} published {group.length===1?'edition':'editions'}. Read a concise recap here, or open the full daily brief for editorial analysis.</p><div className={styles.coverage}><span className={styles.label}>Observed coverage</span><p>{coveredDates}</p><small>Selected period: {weekLabel}. This is a reading list of published editions, not a claim of complete industry coverage.</small></div></header>
        <PeriodDigest group={group}/></>}
      </div>
    </div>
    <section className={styles.archive} id="archive" aria-labelledby="archive-title"><div><p className={styles.kicker}>The reading room</p><h2 id="archive-title">The archive.</h2><p>Every edition, dated and preserved. Only published editions appear here. Pick a date to read it in the current view.</p></div><ul>{archive.map(item=><li key={item.date}><Link href={periodLink(view,item.date)} aria-current={item.date===edition.date?'page':undefined}><time dateTime={item.date}>{formatDate(item.date)}</time><span>{item.theme}</span><strong aria-hidden="true">↗</strong></Link></li>)}</ul></section>
    <p className={styles.closing}>Compiled for curious engineers. Primary sources whenever possible; editorial interpretation is not a benchmark result.</p>
  </div></JournalPageShell>;
}
