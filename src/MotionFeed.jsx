import React, { useCallback, useEffect, useRef, useState } from 'react'
import { language } from './i18n.js'

const copy = (kk, en) => language === 'en' ? en : kk
const LIKES_KEY = 'akbope-motion-likes'
const readLikes = () => { try { return new Set(JSON.parse(localStorage.getItem(LIKES_KEY)) || []) } catch { return new Set() } }

const Icon = {
  heart: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>,
  code: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6 3 12l5.5 6M15.5 6 21 12l-5.5 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  share: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4v4.2C6.8 9 4 13.4 3 19c2.4-3.3 5.6-4.9 10-4.9V19l8-7.5L13 4z"/></svg>,
  open: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  sound: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  muted: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM17 9.5l5 5M22 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  notes: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7M9 7h4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  play: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>,
}

function SourceSheet({ post, onClose }) {
  const [source, setSource] = useState(''), [error, setError] = useState(false), [copied, setCopied] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch(post.source, { signal: controller.signal }).then(r => { if (!r.ok) throw new Error(); return r.text() }).then(setSource).catch(e => { if (e.name !== 'AbortError') setError(true) })
    return () => controller.abort()
  }, [post.source])
  const lines = source ? source.split('\n').length : 0
  async function copySource() { try { await navigator.clipboard.writeText(source); setCopied(true) } catch { setCopied(false) } }
  return <div className="feed-sheet-backdrop" onClick={onClose}>
    <section className="feed-sheet" role="dialog" aria-label={copy('Бастапқы код', 'Source code')} onClick={e => e.stopPropagation()}>
      <header><strong>{copy('Бастапқы код', 'Source')} · HTML{lines ? ` · ${lines} ${copy('жол', 'lines')}` : ''}</strong><button onClick={onClose} aria-label={copy('Жабу', 'Close')}>×</button></header>
      <div className="feed-sheet-actions">
        <a href={post.source} target="_blank" rel="noopener noreferrer">{copy('Анимацияны ашу', 'Open animation')} ↗</a>
        <button disabled={!source} onClick={copySource}>{copied ? copy('Көшірілді ✓', 'Copied ✓') : copy('Көшіру', 'Copy')}</button>
      </div>
      <pre tabIndex={0}><code>{error ? copy('Кодты жүктеу мүмкін болмады.', 'Could not load the source code.') : source || copy('Жүктелуде…', 'Loading…')}</code></pre>
    </section>
  </div>
}

function ProcessSheet({ post, onClose }) {
  const sections = post.process[language] || post.process.en
  return <div className="feed-sheet-backdrop" onClick={onClose}>
    <section className="feed-sheet feed-process" role="dialog" aria-label={copy('Қалай жасалды', 'How it was made')} onClick={e => e.stopPropagation()}>
      <header><strong>{copy('Қалай жасалды', 'How it was made')} · {post.title}</strong><button onClick={onClose} aria-label={copy('Жабу', 'Close')}>×</button></header>
      <div className="feed-process-body" tabIndex={0}>{sections.map(([title, body]) => <section key={title}><h3>{title}</h3><p>{body}</p></section>)}</div>
    </section>
  </div>
}

// Long captions show two lines with a "more" toggle, like a short-video app.
function Caption({ text }) {
  const [open, setOpen] = useState(false)
  return <p className={`feed-caption-text ${open ? 'is-open' : ''}`}>
    <span>{text}</span>
    <button onClick={() => setOpen(o => !o)}>{open ? copy('жасыру', 'less') : copy('толығырақ', 'more')}</button>
  </p>
}

function Post({ post, active, near, muted, setMuted, liked, onLike, onSource, onProcess, onShare }) {
  const video = useRef(null), [paused, setPaused] = useState(false), [progress, setProgress] = useState(0)
  const [hearts, setHearts] = useState([]), [interactive, setInteractive] = useState(false), tapTimer = useRef(null)

  useEffect(() => {
    const v = video.current
    if (!v) return
    if (active && !paused) {
      v.muted = muted
      v.play().catch(() => { if (!v.muted) { setMuted(true); v.muted = true; v.play().catch(() => setPaused(true)) } })
    } else v.pause()
  }, [active, paused, muted, setMuted])
  // Leaving a post resets it, so it restarts from the top when you come back.
  const [wasActive, setWasActive] = useState(active)
  if (wasActive !== active) { setWasActive(active); if (!active) { setPaused(false); setInteractive(false) } }
  useEffect(() => { if (!active && video.current) video.current.currentTime = 0 }, [active])
  useEffect(() => () => clearTimeout(tapTimer.current), [])

  function burst(e) {
    const r = e.currentTarget.getBoundingClientRect(), id = Date.now()
    setHearts(h => [...h, { id, x: e.clientX - r.left, y: e.clientY - r.top }])
    setTimeout(() => setHearts(h => h.filter(x => x.id !== id)), 900)
    if (!liked) onLike()
  }
  // Single tap toggles playback; a quick second tap likes instead.
  function tap(e) {
    if (tapTimer.current) { clearTimeout(tapTimer.current); tapTimer.current = null; burst(e); return }
    tapTimer.current = setTimeout(() => { tapTimer.current = null; setPaused(p => !p) }, 240)
  }

  return <article className="feed-post" data-id={post.id} aria-label={post.title}>
    {post.live
      ? <div className="feed-live">
          <iframe src={near ? post.live : undefined} title={post.title} loading="lazy" allow="clipboard-write; fullscreen" tabIndex={interactive ? 0 : -1} />
          {!interactive
            ? <button className="feed-live-cover" onClick={() => setInteractive(true)}><span className="feed-live-badge">LIVE</span><strong>{copy('Ойнап көру үшін басыңыз', 'Tap to play with it')}</strong><small>{copy('Интерактивті веб-жоба', 'Interactive web piece')}</small></button>
            : <button className="feed-live-exit" onClick={() => setInteractive(false)}>↕ {copy('Айналдыруға оралу', 'Back to scrolling')}</button>}
        </div>
      : <div className="feed-media" onClick={tap}>
          {active && <video className="feed-blur" aria-hidden="true" src={post.video} muted loop playsInline autoPlay ref={el => { if (el && video.current) el.currentTime = video.current.currentTime }} />}
          <video ref={video} className="feed-video" src={`${post.video}#t=0.1`} loop playsInline preload={near ? 'auto' : 'metadata'} muted={muted}
            onTimeUpdate={e => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))} />
          {paused && <span className="feed-paused">{Icon.play}</span>}
          {hearts.map(h => <span key={h.id} className="feed-heart-burst" style={{ left: h.x, top: h.y }}>{Icon.heart}</span>)}
        </div>}

    <div className="feed-caption">
      <strong>@akbope</strong>
      <Caption text={(post.caption && (post.caption[language] || post.caption.en || post.caption)) || post.title} />
      {post.tags?.length > 0 && <p className="feed-tags">{post.tags.map(t => <span key={t}>#{t}</span>)}</p>}
      <div className="feed-sound"><span aria-hidden="true">♫</span><div><span>{copy('түпнұсқа дыбыс', 'original sound')} — akbope · {post.title}</span></div></div>
    </div>

    <nav className="feed-rail" aria-label={copy('Әрекеттер', 'Actions')}>
      <span className="feed-avatar"><img src="/akbope-portrait.jpg" alt="Akbope" /></span>
      <button className={liked ? 'liked' : ''} aria-pressed={liked} onClick={onLike}>{Icon.heart}<small>{liked ? copy('Ұнады', 'Liked') : copy('Ұнату', 'Like')}</small></button>
      {post.process && <button onClick={onProcess}>{Icon.notes}<small>{copy('Процесс', 'Process')}</small></button>}
      {post.source && <button onClick={onSource}>{Icon.code}<small>{copy('Код', 'Code')}</small></button>}
      <button onClick={onShare}>{Icon.share}<small>{copy('Бөлісу', 'Share')}</small></button>
      <a href={post.live || post.source} target="_blank" rel="noopener noreferrer">{Icon.open}<small>{copy('Ашу', 'Open')}</small></a>
      <span className="feed-disc" aria-hidden="true"><img src="/akbope-portrait.jpg" alt="" /></span>
    </nav>

    {!post.live && <input className="feed-progress" type="range" min="0" max="1000" value={Math.round(progress * 1000)} aria-label={copy('Видео уақыты', 'Video position')} tabIndex={active ? 0 : -1}
      onChange={e => { const v = video.current; if (v?.duration) { v.currentTime = e.target.value / 1000 * v.duration; setProgress(e.target.value / 1000) } }} />}
  </article>
}

export default function MotionFeed({ posts, startId, open, onClose, screen }) {
  const scroller = useRef(null)
  const [index, setIndex] = useState(() => Math.max(0, posts.findIndex(p => p.id === startId)))
  const [muted, setMuted] = useState(false), [likes, setLikes] = useState(readLikes), [sheet, setSheet] = useState(null), [toast, setToast] = useState('')

  // Track which post is on screen.
  useEffect(() => {
    const root = scroller.current
    const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) setIndex(Number(e.target.dataset.index)) }), { root, threshold: .6 })
    root.querySelectorAll('.feed-post').forEach((el, i) => { el.dataset.index = i; observer.observe(el) })
    return () => observer.disconnect()
  }, [posts])
  useEffect(() => { scroller.current.children[index]?.scrollIntoView({ block: 'start' }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) scroller.current.focus({ preventScroll: true }) }, [open])

  const go = useCallback(step => { const el = scroller.current.children[Math.min(posts.length - 1, Math.max(0, index + step))]; el?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [index, posts.length])
  const like = id => setLikes(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); try { localStorage.setItem(LIKES_KEY, JSON.stringify([...next])) } catch { /* optional */ } return next })
  function flash(message) { setToast(message); setTimeout(() => setToast(''), 1800) }
  async function share(post) {
    const url = new URL(location.href); url.search = ''; url.hash = ''; url.searchParams.set('room', 'motion'); url.searchParams.set('post', post.id)
    try { if (navigator.share) await navigator.share({ title: post.title, url: url.href }); else { await navigator.clipboard.writeText(url.href); flash(copy('Сілтеме көшірілді', 'Link copied')) } } catch { /* cancelled */ }
  }

  useEffect(() => {
    if (!open) return
    const key = e => {
      if (e.target.closest?.('input,textarea,iframe')) return
      if (e.key === 'Escape') { e.preventDefault(); sheet ? setSheet(null) : onClose() }
      else if (sheet) return
      else if (['ArrowDown', 'PageDown', 'j'].includes(e.key)) { e.preventDefault(); go(1) }
      else if (['ArrowUp', 'PageUp', 'k'].includes(e.key)) { e.preventDefault(); go(-1) }
      else if (e.key === 'm') setMuted(m => !m)
      else if (e.key === 'l') like(posts[index].id)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, sheet, go, index, posts, onClose])

  // With the 3D room behind it, the feed sits exactly on the phone's screen.
  const phoneStyle = screen ? { position: 'absolute', left: screen.left, top: screen.top, width: screen.width, height: screen.height, borderRadius: screen.width * .07 } : undefined
  const sideStyle = screen ? { position: 'absolute', left: screen.left + screen.width + 28, top: screen.top + screen.height / 2, transform: 'translateY(-50%)' } : undefined
  return <div className={`motion-feed ${open ? 'is-open' : ''} ${screen ? 'on-phone' : ''}`} aria-hidden={!open}>
    <div className="feed-phone" style={phoneStyle}>
      <header className="feed-top">
        <button className="feed-close" onClick={onClose} aria-label={copy('Телефонды жабу', 'Put the phone down')}>×</button>
        <div className="feed-tabs"><strong>{copy('Сіз үшін', 'For you')}</strong><span>Motion</span></div>
        <button className="feed-mute" onClick={() => setMuted(m => !m)} aria-label={muted ? copy('Дыбысты қосу', 'Unmute') : copy('Дыбысты өшіру', 'Mute')}>{muted ? Icon.muted : Icon.sound}</button>
      </header>
      <div className="feed-scroller" ref={scroller} tabIndex={-1}>
        {posts.map((post, i) => <Post key={post.id} post={post} active={open && i === index} near={Math.abs(i - index) <= 1}
          muted={muted} setMuted={setMuted} liked={likes.has(post.id)} onLike={() => like(post.id)}
          onSource={() => setSheet({ post, kind: 'source' })} onProcess={() => setSheet({ post, kind: 'process' })} onShare={() => share(post)} />)}
      </div>
      {sheet?.kind === 'source' && <SourceSheet post={sheet.post} onClose={() => setSheet(null)} />}
      {sheet?.kind === 'process' && <ProcessSheet post={sheet.post} onClose={() => setSheet(null)} />}
      {toast && <div className="feed-toast" role="status">{toast}</div>}
    </div>
    <div className="feed-side" style={sideStyle}>
      <button onClick={() => go(-1)} disabled={index === 0} aria-label={copy('Алдыңғы', 'Previous')}>↑</button>
      <span>{index + 1} / {posts.length}</span>
      <button onClick={() => go(1)} disabled={index === posts.length - 1} aria-label={copy('Келесі', 'Next')}>↓</button>
    </div>
  </div>
}
