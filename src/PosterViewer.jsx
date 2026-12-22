import React, { useEffect, useRef } from 'react'
import { language } from './i18n.js'
import { galleryGroups } from './galleryLayout.js'
import './posterViewer.css'

const copy = (kk, en) => language === 'en' ? en : kk
// Every poster in gallery order, tagged with its series title.
export const posters = galleryGroups.flatMap(group => group.works.map(work => ({ ...work, series: group.title })))

export default function PosterViewer({ index, onStep, onClose }) {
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
