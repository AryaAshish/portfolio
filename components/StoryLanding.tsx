'use client'

import Image from 'next/image'

import { useEffect, useState } from 'react'
import { Details, Thread } from './Ink'
import { JournalSections } from './JournalSections'
import styles from './Field.module.css'

const entries = [
  ["Detour","01-bike-03","Room to change","my mind","I like a ride better when I can still change where I’m going."],
  ["Slow down","02-hike-03","At walking","pace","I’d rather climb at a pace that lets me look around."],
  ["Keep a line","03-writer-02","The word","that stays","I’ll go back to a whole poem for the way one word changes a line."],
  ["Test a hunch","04-office-02","Try it","small","I build enough to find out where my idea stops working."],
  ["Listen","05-dive-04","Hear myself","breathe","Underwater, I hear my own breathing. It helps me slow down and look around."]
]

export function StoryLanding() {
  const [index, select] = useState(0)
  const [paused, pause] = useState(true)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => pause(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  return (
    <div className="story-site">
      <div>
        <section id="home" className={styles.publication}>
          <header>
            <a href="/" aria-label="Musafir Codes home">musafir.codes</a>
            <nav aria-label="Journal">
              <a href="/blog">Software</a>
              <a href="/ai-radar">AI Radar</a>
              <a href="/life-notes">Life</a>
              <a href="/about">About</a>
            </nav>
          </header>
          <div>
            <small>Ashish Aryan · Bengaluru</small>
            <h1>I take the long way. This is what I bring back.</h1>
            <p>I keep notes on the things I build and the details I’d miss if I went straight to the end.</p>
            <div>
              <a href="/life-notes">Explore the field notes</a>
              <a href="/blog">Explore software</a>
            </div>
          </div>
        </section>
        <section id="field-notes" aria-label="Illustrated field notes" className={styles.page} data-paused={paused}>
          <div className={styles.spread}>
            <div className={styles.layers}>
              {entries.map(([name,,first,last,note],i) => {
                return (
                  <div key={name} aria-hidden={index!==i}>
                    <small>Ashish &nbsp; / &nbsp; {name} &nbsp; / &nbsp; 0{i+1}</small>
                    <h2 className={styles.slideHeading}>{first}<br/><i>{last}</i><em>.</em></h2>
                    <p>{note}</p>
                  </div>
                )
              })}
            </div>
            <figure>
              <div className={styles.layers}>
                {entries.map(([name,file],i)=>(
                  <div key={file} aria-hidden={index!==i}>
                    <Image src={'/story/'+file+'.png'} width={768} height={448}
                      loading={i===0 ? "lazy" : "eager"} alt={'Ashish — '+name}/>
                    <Details index={i}/>
                  </div>
                ))}
              </div>
              <Thread index={index}/>
            </figure>
          </div>
          <div className={styles.track}>
            {entries.map(([label],i)=><button key={label} aria-pressed={index===i} onClick={()=>select(i)}>
              {index===i && <b onAnimationEnd={()=>select((i+1)%entries.length)}/>}
              <span>0{i+1}　</span>{label}
            </button>)}
            <button aria-label={paused?'Play story':'Pause story'} onClick={()=>pause(!paused)}>{paused?'▶':'Ⅱ'}</button>
          </div>
        </section>

        <JournalSections />

        <section id="end" className="closing-note">
          <div className="closing-content">
            <h2>From the summit</h2>
            <p>I keep looking at the snow beside my boots.</p>
            <div className="closing-links"><a href="/life-notes#summit">The other half of the photograph</a><a href="https://www.instagram.com/musafir.codes/" target="_blank" rel="noreferrer">Instagram ↗</a><a href="https://linkedin.com/in/aryanashish" target="_blank" rel="noreferrer">LinkedIn ↗</a><a href="/contact">Say hello</a></div>
          </div>
          <Image className="summit-photo" src="/story/summit.jpg" alt="Ashish at a snowy summit with the Indian flag" width={1200} height={1600} sizes="(max-width: 760px) 100vw, 30vw" />
          <footer className="story-footer"><span>MUSAFIR · {new Date().getFullYear()}</span><span>Thanks for wandering by.</span></footer>
        </section>
      </div>
    </div>
  )
}
