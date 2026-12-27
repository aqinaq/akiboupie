import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { language, localHref } from './i18n.js'
import { profile } from './projects.js'
import { graphicWorks, motionWorks } from './collections.js'
import { motionStore } from './motionLibrary.js'
import './portfolio.css'
import './motionArchive.css'
import { galleryCategory, galleryGroups } from './galleryLayout.js'
const posterOrder = galleryGroups.flatMap(group => group.works)
const posterCaption = work => language === 'en' ? work.description : work.descriptionKk || work.description
const posterSeries = work => galleryGroups.find(group => group.id === galleryCategory(work))?.title
const MotionArchive = lazy(() => import('./MotionArchive.jsx'))
const Meadow = lazy(() => import('./Meadow.jsx'))
const MotionRoom = lazy(() => import('./MotionRoom.jsx'))
const copy = (kk,en) => language === 'en' ? en : kk
const rooms = ['lobby','gallery','world','motion']
function readRoom(){const value=new URLSearchParams(location.search).get('room');return rooms.includes(value)?value:location.hash?'world':'lobby'}

export default function Portfolio(){
  const [room,setRoom]=useState(readRoom),[ready,setReady]=useState(false),[error,setError]=useState(false),[moving,setMoving]=useState(false),[list,setList]=useState(false),[selected,setSelected]=useState(null),[motionNotice,setMotionNotice]=useState(false)
  const [galleryRoom,setGalleryRoom]=useState(0),[posterOpen,setPosterOpen]=useState(false)
  const [motionFilter,setMotionFilter]=useState('all')
  const [motionProject,setMotionProject]=useState(null),[motionAdd,setMotionAdd]=useState(false)
  function openMotion(type='all',id=null,add=false){setMotionFilter(type);setMotionProject(id);setMotionAdd(add);setList(true)}
  const [sceneRoom,setSceneRoom]=useState(room)
  if(sceneRoom!==room){setSceneRoom(room);setReady(false);setError(false)}
  const host=useRef(null),posterDialog=useRef(null),scene=useRef(null),callbacks=useRef({}),detail=useRef(null),lastFocus=useRef(null),openedDoor=useRef(null)
  function navigate(next){openedDoor.current=null;if(next!=='motion')setMotionNotice(false);const url=new URL(location.href);url.searchParams.set('room',next);url.hash='';window.history.pushState({},'',url);setRoom(next);setMoving(false);setList(false);setSelected(null)}
  function enter(index){
    if(moving)return
    if(openedDoor.current!==index){
      openedDoor.current=index
      scene.current?.openDoor(index)
      setMotionNotice(false)
      return
    }
    start(index)
  }
  function start(index){setMotionNotice(false);setMoving(true);const next=['gallery','world','motion'][index];if(error||!scene.current){navigate(next);return}scene.current.enter(index,()=>navigate(next))}
  useEffect(()=>{if(!motionNotice)return;const timer=window.setTimeout(()=>setMotionNotice(false),5000);return()=>window.clearTimeout(timer)},[motionNotice])
  useEffect(()=>{callbacks.current={enter,onMotionOpen:openMotion,onMotionProject:id=>openMotion('all',id),onMotionAdd:type=>openMotion(type,null,true),onExit:()=>navigate('lobby'),onPoster:()=>{lastFocus.current=document.activeElement;setPosterOpen(true)},onSelect:index=>{setSelected(graphicWorks[index]);lastFocus.current=document.activeElement}}})
  useEffect(()=>{const handler=()=>{openedDoor.current=null;setMotionNotice(false);setRoom(readRoom());setMoving(false);setList(false);setSelected(null)};window.addEventListener('popstate',handler);return()=>window.removeEventListener('popstate',handler)},[])
  useEffect(()=>{
    if(room==='world'||room==='motion')return
    let cancelled=false
    const refreshGifts=()=>motionStore('read').then(items=>{if(!cancelled)scene.current?.setMotionWorks([...motionWorks,...items])}).catch(()=>{if(!cancelled)scene.current?.setMotionWorks(motionWorks)})
    if(room==='motion')window.addEventListener('motion-library-changed',refreshGifts)
    import('./portfolioScene.js').then(({createPortfolioScene})=>{if(cancelled)return;scene.current=createPortfolioScene(host.current,{room,onMotionProject:id=>callbacks.current.onMotionProject(id),onMotionAdd:type=>callbacks.current.onMotionAdd(type),onMotionOpen:type=>callbacks.current.onMotionOpen(type),onGalleryRoom:setGalleryRoom,onExit:()=>callbacks.current.onExit(),onPoster:()=>callbacks.current.onPoster(),onReady:()=>{setReady(true);if(room==='motion')queueMicrotask(refreshGifts)},onError:()=>{setError(true);setReady(true)},onSelect:index=>room==='lobby'?callbacks.current.enter(index):callbacks.current.onSelect(index)})}).catch(()=>{if(!cancelled){setError(true);setReady(true)}})
    return()=>{cancelled=true;window.removeEventListener('motion-library-changed',refreshGifts);scene.current?.dispose();scene.current=null}
  },[room])
  useEffect(()=>{if(selected)detail.current?.showModal()},[selected])
  useEffect(()=>{if(posterOpen)posterDialog.current?.showModal()},[posterOpen])
  useEffect(()=>{document.title=`Akbope — ${room==='lobby'?'Three creative worlds':room==='gallery'?'Graphic design':room==='world'?'Vibe coding':'Visual / Motion'}`},[room])
  function stepPoster(step){setSelected(current=>{if(!current)return current;const i=posterOrder.findIndex(w=>w.id===current.id);return posterOrder[(i+step+posterOrder.length)%posterOrder.length]})}
  function closeDetail(){detail.current.close();setSelected(null);lastFocus.current?.focus()}
  return <div className={`portfolio-experience room-${room}`} data-gallery-room={room==='gallery'?galleryGroups[galleryRoom].id:undefined}>
    {room==='motion'?<Suspense fallback={<div className="portal-loading">{copy('Жүктелуде…','Loading…')}</div>}><MotionRoom onExit={()=>navigate('lobby')} /></Suspense>:room==='world'?<><Suspense fallback={<div className="portal-loading">{copy('Әлем жүктеліп жатыр…','Loading the world…')}</div>}><Meadow onExit={()=>navigate('lobby')} /></Suspense><button className="world-return" onClick={()=>navigate('lobby')}>← {copy('Үш есікке','Three doors')}</button></>:<>
      <div className="portfolio-canvas" ref={host} />
      {room==='lobby'&&<div className="portfolio-vignette" />}
      {room==='lobby'?<>
        <a className="lobby-cv" href={profile.cv} download><b aria-hidden="true">↓</b>{copy('Түйіндемені жүктеу','Download CV')}</a>
        <a className="lobby-simple" href={localHref('/work')}><b aria-hidden="true">≡</b>{copy('Қарапайым нұсқа','Simple version')}</a>
        {!error&&<div className="decor-toolbar" aria-label="Декорды орналастыру">
            <button title="Таңдалған затты алыстату" aria-label="Таңдалған затты алыстату" onClick={()=>scene.current?.moveDecorDepth(-.2)}>↗</button>
            <button title="Таңдалған затты жақындату" aria-label="Таңдалған затты жақындату" onClick={()=>scene.current?.moveDecorDepth(.2)}>↙</button>
            <button title="Бастапқы орындар" aria-label="Бастапқы орындар" onClick={()=>scene.current?.resetDecor()}>↺</button>
        </div>}

        {error&&<p className="lobby-caption is-fallback">
          <span className="lobby-caption-mark" aria-hidden="true">i</span>
          <span>{error?copy('3D бұл құрылғыда ашылмады — барлық жұмыс бір бетте бар.','3D did not load on this device. All the work is also on one page.'):copy('Үш есік — жұмыстың үш түрі: графикалық дизайн, код және моушн. Есікті басыңыз, кіру үшін тағы басыңыз.','Three doors, three kinds of work: graphic design, coding and motion. Click a door, then click again to walk in.')}</span>
          <a href={localHref('/work')}>{copy('Барлық жұмыстар','All work')} →</a>
        </p>}
        <nav className={`door-access ${error ? 'door-access-fallback' : ''}`} aria-label="Бөлімдер">
          {['Graphic design','Vibe coding','Visual / Motion'].map((title,i)=><button key={title} aria-label={title} disabled={!ready||moving} onClick={()=>enter(i)}>{title}</button>)}
          <button onClick={()=>{lastFocus.current=document.activeElement;setPosterOpen(true)}}>{copy('Ақбөпе туралы постер','Akbope’s poster')}</button>
        </nav>
        {posterOpen&&<dialog ref={posterDialog} className="floor-poster-view" aria-label={copy('Ақбөпе туралы постер','Akbope’s poster')} onClose={()=>{setPosterOpen(false);lastFocus.current?.focus()}} onClick={e=>{if(e.target===posterDialog.current)posterDialog.current.close()}}>
          <button className="floor-poster-close" onClick={()=>posterDialog.current.close()} aria-label={copy('Жабу','Close')}>×</button>
          <img src="/decor/akbope-poster.webp" width="1600" height="1067" alt={copy('Ақбөпе: өнім дизайнері және full-stack әзірлеуші, Астана. Астана IT университеті, қазақ және ағылшын тілдері.','Akbope: product designer and full-stack developer, Astana. Astana IT University, speaks Kazakh and English.')} />
          <nav className="floor-poster-links">
            <a href={profile.telegram} target="_blank" rel="noreferrer">Telegram ↗</a>
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
          </nav>
        </dialog>}
      </>:<>
        <button className="room-back-icon" aria-label={copy('Кіреберіске','Entrance hall')} onClick={()=>navigate('lobby')}><span aria-hidden="true">←</span>{room==='gallery'&&<span className="museum-control-label">{copy('Шығу','Exit')}</span>}</button>
        <button className="room-collection-icon" aria-label={list?copy('Жабу','Close'):copy('Жұмыстарды қарау','Browse collection')} aria-expanded={list} onClick={()=>setList(!list)}>{room==='gallery'?<><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4">{list?<path d="m6 6 12 12M18 6 6 18"/>:<><rect x="4" y="4" width="11" height="14" rx="1"/><path d="M9 21h11V7M7 14l2-3 3 4"/></>}</svg><span className="museum-control-label">{list?copy('Жабу','Close'):copy('Постерлер','Posters')}</span></>:list?'×':'▦'}</button>
        {room==='gallery'&&<><nav className="museum-nav" aria-label={copy('Мұражай бөлмелері','Museum rooms')}>{galleryGroups.map((g,i)=><button key={g.id} aria-pressed={galleryRoom===i} disabled={!ready||error} onClick={()=>scene.current?.galleryRoom(i)}><small className="museum-room-number">0{i+1}</small><span>{copy(g.kk,g.en)}</span><small className="museum-room-count">{g.works.length}</small></button>)}</nav><div className="museum-move" aria-label={copy('Қозғалу','Movement')}>{[['left','↶'],['forward','↑'],['back','↓'],['right','↷']].map(([direction,symbol])=><button key={direction} aria-label={copy({left:'Солға қарау',right:'Оңға қарау',forward:'Алға',back:'Артқа'}[direction],direction)} onClick={()=>scene.current?.galleryStep(direction)}>{symbol}</button>)}</div></>}
        {!list && !(room==='motion'&&motionNotice) && <p className="room-comment">{room==='gallery' ? (graphicWorks.some(work=>work.src) ? <><span>{copy('Сүйреп қараңыз','Drag to look')}</span><span><kbd>WASD</kbd> {copy('жүру','walk')}</span><span><kbd>Shift</kbd> {copy('жылдам','sprint')}</span><span>{copy('Постерді басыңыз ↗','Select a poster ↗')}</span></> : copy('Жұмыстар жақында қосылады.','Works will be added soon.')) : copy('Сүйреп қараңыз · WASD — жүру · Сыйлықты басыңыз — жобаны ашыңыз','Drag to look · WASD to walk · Select a gift to open its project')}</p>}
        {room==='motion'&&<nav className="motion-destinations" aria-label={copy('Архив','Archive')}><button onClick={()=>openMotion('video')}>▷ {copy('Видеолар','Films')}</button><button onClick={()=>openMotion('code')}>{'{ }'} {copy('Код','Code')}</button><button onClick={()=>openMotion('text')}>≡ {copy('Жазбалар','Notes')}</button></nav>}
        {room==='motion'&&!list&&<nav className="shop-viewpoints" aria-label={copy('Дүкен ракурстары','Shop viewpoints')}>{[['counter','Касса','Counter'],['gifts','Жобалар сөресі','Project gifts'],['reverse','Екінші жақ','Other side']].map(([view,kk,en])=><button key={view} disabled={!ready||error} onClick={()=>scene.current?.motionView(view)}>{copy(kk,en)}</button>)}</nav>}
        {room==='motion'&&(list||error)&&<Suspense fallback={<div className="scene-status">{copy('Архив ашылуда…','Opening archive…')}</div>}><MotionArchive initial={motionFilter} projectId={motionProject} startEditing={motionAdd} onClose={()=>{setList(false);if(error)setError(false)}}/></Suspense>}
        {room==='gallery'&&(list||error)&&<section className="collection-panel poster-index" aria-label={copy('Постерлер','Posters')}>
          <p>{copy(`${graphicWorks.length} постер, төрт серия. Толық көру үшін постерді басыңыз.`,`${graphicWorks.length} posters in four series. Select one to see it in full.`)}</p>
          {galleryGroups.map((g,gi)=><section key={g.id} className="poster-series"><header><small>0{gi+1}</small><h3>{g.title}</h3>{ready&&!error&&<button onClick={()=>{scene.current?.galleryRoom(gi);setList(false)}}>{copy('Қабырғаны көрсету','Show wall')} →</button>}</header><p>{copy(g.about.kk,g.about.en)}</p><div className="poster-grid">{g.works.map(w=><button key={w.id} onClick={()=>{lastFocus.current=document.activeElement;setSelected(w)}}><img src={w.thumb||w.src} alt="" loading="lazy" decoding="async"/><span>{w.title}</span></button>)}</div></section>)}
        </section>}
      </>}
      {!ready&&<div className="scene-status" role="status">{copy('Кеңістік дайындалып жатыр…','Preparing the space…')}</div>}
      {error&&room!=='lobby'&&<div className="scene-status" role="status">{copy('3D қолжетімсіз. Бөлімдерді төмендегі батырмалармен аша аласыз.','3D is unavailable. Use the buttons to explore the collections.')}</div>}
      {moving&&<span className="portfolio-sr-only" role="status">{copy('Кіру…','Entering…')}</span>}
    </>}

    {motionNotice&&<div className="motion-notice" role="status" aria-live="polite">{copy('Бұл бөлім әлі жасалып жатыр.','This section is still in progress.')}</div>}
    <dialog ref={detail} className="portfolio-dialog artwork-dialog" onCancel={()=>setSelected(null)} onClose={()=>lastFocus.current?.focus()} onKeyDown={e=>{if(e.key==='ArrowRight')stepPoster(1);if(e.key==='ArrowLeft')stepPoster(-1)}}>{selected&&<><button className="art-close" onClick={closeDetail} aria-label={copy('Жабу','Close')}>×</button><p>{posterSeries(selected)} / {selected.id}</p><h2>{selected.title}</h2>{selected.src?<img src={selected.src} alt={selected.title}/>:<div className="empty-art">{copy('Бұл рама сіздің жұмысыңызды күтеді.','This frame is waiting for your work.')}</div>}<p>{posterCaption(selected)}</p><nav className="art-steps" aria-label={copy('Постерлер','Posters')}><button onClick={()=>stepPoster(-1)}>← {copy('Алдыңғы','Previous')}</button><small>{posterOrder.findIndex(w=>w.id===selected.id)+1} / {posterOrder.length}</small><button onClick={()=>stepPoster(1)}>{copy('Келесі','Next')} →</button></nav></>}</dialog>
  </div>
}
