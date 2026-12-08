import React, { useEffect, useRef, useState } from 'react'
import { language } from './i18n.js'
import { motionPosts } from './collections.js'
import MotionFeed from './MotionFeed.jsx'
import './motionFeed.css'

const copy = (kk, en) => language === 'en' ? en : kk

export default function MotionRoom({ onExit }) {
  const host = useRef(null), desk = useRef(null)
  const [startId] = useState(() => new URLSearchParams(location.search).get('post'))
  const deepLinked = motionPosts.some(p => p.id === startId)
  const [open, setOpen] = useState(deepLinked), [stage, setStage] = useState('outside'), [hover, setHover] = useState(false), [failed, setFailed] = useState(false), [screen, setScreen] = useState(null)

  useEffect(() => {
    let cancelled = false
    const videos = motionPosts.length
    const labels = {
      locale: language === 'en' ? 'en-GB' : 'kk-KZ',
      app: 'Motion', now: copy('қазір', 'now'),
      title: copy(`Akbope ${videos} жұмыс жариялады`, `Akbope posted ${videos} works`),
      body: copy('Видеолар мен live жобалар', 'Motion videos & live pieces'),
      cta: copy('Көру', 'Tap to watch'),
      hint: copy('телефонды басыңыз', 'click the phone'),
    }
    import('./phoneDesk.js').then(({ createPhoneDesk }) => {
      if (cancelled) return
      desk.current = createPhoneDesk(host.current, {
        labels,
        onOpen: () => setOpen(true),
        onScreenRect: setScreen,
        onStage: setStage,
        onHover: setHover,
        onReady: () => { if (deepLinked) desk.current?.jumpOpen(); else desk.current?.enter() },
        onError: () => { setFailed(true); setOpen(true) },
      })
    }).catch(() => { if (!cancelled) { setFailed(true); setOpen(true) } })
    return () => { cancelled = true; desk.current?.dispose(); desk.current = null }
  }, [deepLinked])

  function closeFeed() {
    if (failed) { onExit(); return }
    setOpen(false); desk.current?.close()
  }

  const hint = stage === 'far' ? copy('Үстелдегі телефон дірілдеп жатыр — басыңыз', 'The phone on the table is buzzing — click it')
    : stage === 'near' ? copy('Ашу үшін телефонды басыңыз', 'Click the phone to open it')
    : null

  return <div className={`motion-room stage-${stage} ${open ? 'feed-open' : ''}`}>
    <div className="motion-desk" ref={host} />
    {!deepLinked && <div className="motion-arrive" aria-hidden="true" />}
    {!open && <>
      <button className="motion-exit" onClick={onExit}>← {copy('Үш есікке', 'Three doors')}</button>
      {stage === 'near' && <button className="motion-step-back" onClick={() => desk.current?.back()}>↩ {copy('Артқа шегіну', 'Step back')}</button>}
      {hint && <button className={`motion-pickup ${hover ? 'is-hover' : ''}`} onClick={() => stage === 'far' ? desk.current?.approach() : desk.current?.open()}>
        <span className="motion-pickup-dot" aria-hidden="true" />{hint}
      </button>}
    </>}
    <MotionFeed posts={motionPosts} startId={deepLinked ? startId : null} open={open} onClose={closeFeed} screen={failed ? null : screen} />
  </div>
}
