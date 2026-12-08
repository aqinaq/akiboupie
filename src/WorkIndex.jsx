import React, { useEffect, useRef, useState } from 'react'
import { language, localHref } from './i18n.js'
import { profile, projects } from './projects.js'
import { motionPosts } from './collections.js'
import { galleryGroups } from './galleryLayout.js'
import './workIndex.css'

// A flat, fast overview of every piece: no 3D, so recruiters can scan it in a minute.
const copy = (kk, en) => language === 'en' ? en : kk
const posters = galleryGroups.flatMap(group => group.works.map(work => ({ ...work, series: group.title })))
const caption = post => (post.caption && (post.caption[language] || post.caption.en)) || ''

function PosterViewer({ index, onStep, onClose }) {
  const dialog = useRef(null)
  const work = posters[index]
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog ref={dialog} className="work-viewer" onClose={onClose} onClick={e => { if (e.target === dialog.current) dialog.current.close() }}
    onKeyDown={e => { if (e.key === 'ArrowRight') onStep(1); if (e.key === 'ArrowLeft') onStep(-1) }}>
    <button className="work-viewer-close" onClick={() => dialog.current.close()} aria-label={copy('Жабу', 'Close')}>×</button>
    <img src={work.src} alt={work.title} />
    <div className="work-viewer-text">
      <small>{work.series} · {index + 1} / {posters.length}</small>
      <h3>{work.title}</h3>
      <p>{language === 'en' ? work.description : work.descriptionKk || work.description}</p>
      <nav><button onClick={() => onStep(-1)}>← {copy('Алдыңғы', 'Previous')}</button><button onClick={() => onStep(1)}>{copy('Келесі', 'Next')} →</button></nav>
    </div>
  </dialog>
}

function MotionCard({ post }) {
  const process = post.process && (post.process[language] || post.process.en)
  return <article className={`work-motion ${process ? 'is-featured' : ''}`}>
    {post.live
      ? <a className="work-motion-live" href={post.live} target="_blank" rel="noreferrer"><span>LIVE</span>{copy('Интерактивті жобаны ашу', 'Open the interactive piece')} ↗</a>
      : <video src={`${post.video}#t=0.1`} controls muted playsInline preload="metadata" />}
    <div>
      <h3>{post.title}</h3>
      <p>{caption(post)}</p>
      {process && <details><summary>{copy('Қалай жасалды', 'How it was made')}</summary>{process.map(([title, body]) => <section key={title}><h4>{title}</h4><p>{body}</p></section>)}</details>}
      <p className="work-links"><a href={localHref(`/?room=motion&post=${post.id}`)}>{copy('Лентада көру', 'View in the feed')} →</a>{post.source && <a href={post.source} target="_blank" rel="noreferrer">{copy('Код', 'Source')} ↗</a>}</p>
    </div>
  </article>
}

export default function WorkIndex() {
  const [viewing, setViewing] = useState(null)
  useEffect(() => { document.title = copy('Барлық жұмыстар — Akbope', 'All work — Akbope') }, [])
  const step = delta => setViewing(i => (i + delta + posters.length) % posters.length)
  const sections = [
    { id: 'coding', number: '01', count: projects.length, title: copy('Код және өнімдер', 'Coding projects'),
      door: copy('«Vibe coding» есігі — жайлау. Әр жоба — оқуға, жұмысқа немесе тіл үйренуге арналған нақты веб-қосымша.', 'The “Vibe coding” door, a meadow. Each project is a real web app for learning, work or reading.') },
    { id: 'graphic', number: '02', count: posters.length, title: copy('Графикалық дизайн', 'Graphic design'),
      door: copy('«Graphic design» есігі — постер мұражайы. Төрт серия постер мен Instagram карусель.', 'The “Graphic design” door, a poster museum. Four series of posters and an Instagram carousel.') },
    { id: 'motion', number: '03', count: motionPosts.length, title: copy('Моушн', 'Motion'),
      door: copy('«Visual / Motion» есігі — шағын дүкен. Қысқа анимациялық видеолар мен интерактивті эксперименттер.', 'The “Visual / Motion” door, a little shop. Short animated videos and interactive experiments.') },
  ]
  const contacts = [
    profile.email && ['EMAIL', `mailto:${profile.email}`],
    ['TELEGRAM', profile.telegram], ['LINKEDIN', profile.linkedin], ['GITHUB', profile.github],
  ].filter(Boolean)
  return <main className="work-index">
    <header className="work-intro">
      <p className="eyebrow">{copy('ҚАРАПАЙЫМ НҰСҚА · AKBOPE · АСТАНА', 'SIMPLE VERSION · AKBOPE · ASTANA')}</p>
      <h1>{copy('Барлық жұмыстар, бір бетте.', 'All the work, on one page.')}</h1>
      <p>{copy('Мен — Ақбөпе, Астанадағы дизайнер және әзірлеуші. Бұл бет 3D сайттағы барлық жұмысты қарапайым тізім ретінде көрсетеді: суреттер, сипаттамалар және сілтемелер. Үш есікті аралағыңыз келсе, ', 'I’m Akbope, a designer and developer in Astana. This page shows everything from the 3D site as a plain list: pictures, descriptions and links. Prefer to wander? ')}<a href={localHref('/')}>{copy('3D кіреберіске оралыңыз →', 'Go back to the 3D lobby →')}</a></p>
      <div className="work-map">
        <p>{copy('3D сайтта әр есік бір бөлімге апарады:', 'In the 3D site, each door leads to one section:')}</p>
        <ol>{sections.map(s => <li key={s.id}>
          <a href={`#${s.id}`}><strong>{s.number} · {s.title}</strong> <small>{s.count}</small></a>
          <span>{s.door}</span>
        </li>)}</ol>
        <p className="work-links"><a href={profile.cv} download>{copy('CV жүктеу', 'Download CV')} ↓</a><a href="#contact">{copy('Байланыс', 'Contact')} →</a></p>
      </div>
    </header>

    <section id="coding" className="work-section">
      <header><span>01</span><h2>{sections[0].title}</h2><a href={localHref('/?room=world')}>{copy('Жайлауда ашу', 'Open the meadow')} →</a></header>
      <div className="work-projects">{projects.map(project => <article key={project.slug}>
        <a href={localHref(`/work/${project.slug}`)} className="work-project-image"><img src={project.preview} alt={project.alt} loading="lazy" decoding="async" width="1600" height="1000" /></a>
        <small>{project.category} · {project.year}</small>
        <h3><a href={localHref(`/work/${project.slug}`)}>{project.name}</a></h3>
        <p>{project.description}</p>
        <p className="work-links"><a href={localHref(`/work/${project.slug}`)}>{copy('Кейс', 'Case study')} →</a><a href={project.url} target="_blank" rel="noreferrer">{copy('Жоба', 'Live')} ↗</a></p>
      </article>)}</div>
    </section>

    <section id="graphic" className="work-section">
      <header><span>02</span><h2>{sections[1].title}</h2><a href={localHref('/?room=gallery')}>{copy('Мұражайды аралау', 'Walk the museum')} →</a></header>
      {galleryGroups.map(group => <div key={group.id} className="work-series">
        <div className="work-series-text"><h3>{group.title}</h3><p>{copy(group.about.kk, group.about.en)}</p></div>
        <div className="work-posters">{group.works.map(work => <button key={work.id} onClick={() => setViewing(posters.findIndex(p => p.id === work.id))}>
          <img src={work.thumb || work.src} alt="" loading="lazy" decoding="async" /><span>{work.title}</span>
        </button>)}</div>
      </div>)}
    </section>

    <section id="motion" className="work-section">
      <header><span>03</span><h2>{sections[2].title}</h2><a href={localHref('/?room=motion')}>{copy('Бөлмеге кіру', 'Enter the room')} →</a></header>
      <div className="work-motions">{motionPosts.map(post => <MotionCard key={post.id} post={post} />)}</div>
    </section>

    <section id="contact" className="work-contact">
      <h2>{copy('Сәлем жазыңыз.', 'Say hello.')}</h2>
      <p>{profile.availability}</p>
      <p className="work-links">{contacts.map(([label, href]) => <a key={label} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">{label} ↗</a>)}<a href={profile.cv} download>CV ↓</a></p>
    </section>

    {viewing !== null && <PosterViewer key="viewer" index={viewing} onStep={step} onClose={() => setViewing(null)} />}
  </main>
}
