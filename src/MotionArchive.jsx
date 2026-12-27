import React, { useEffect, useRef, useState } from 'react'
import { motionWorks } from './collections.js'
import { language } from './i18n.js'
import { motionStore, validateMotionWork } from './motionLibrary.js'
const copy=(kk,en)=>language==='en'?en:kk
const names={all:['Барлығы','All'],video:['Видео','Video'],code:['Код','Code'],text:['Мәтін','Notes'],image:['Сурет','Image'],file:['Файл','File']}
const name=type=>copy(...(names[type]||names.file))

function MotionCode({work}){
  const [source,setSource]=useState(work.code||''),[error,setError]=useState(''),[copied,setCopied]=useState(false)
  useEffect(()=>{
    if(work.code||!work.src)return
    const controller=new AbortController()
    fetch(work.src,{signal:controller.signal}).then(response=>{
      if(!response.ok)throw new Error('Source unavailable')
      return response.text()
    }).then(setSource).catch(error=>{
      if(error.name!=='AbortError')setError(copy('Кодты жүктеу мүмкін болмады.','Could not load the source code.'))
    })
    return()=>controller.abort()
  },[work.code,work.src])
  async function copySource(){
    try{await navigator.clipboard.writeText(source);setCopied(true)}
    catch{setError(copy('Кодты белгілеп, қолмен көшіріңіз.','Select the code and copy it manually.'))}
  }
  if(work.live)return <>
    <a className="archive-text-button" href={work.live} target="_blank" rel="noopener noreferrer">{copy('Сайтты ашу','Open live site')} ↗</a>
    <iframe className="archive-live" src={work.live} title={work.title} loading="lazy" allow="clipboard-write; fullscreen"/>
  </>
  return <>
    {work.preview&&<a className="archive-text-button" href={work.preview} target="_blank" rel="noopener noreferrer">{copy('Анимацияны ашу','Open animation')} ↗</a>}
    {error&&<p className="archive-error" role="alert">{error}</p>}
    <div className="archive-code"><div><span>{work.language||'code'}</span><button disabled={!source} onClick={copySource}>{copied?copy('Көшірілді ✓','Copied ✓'):copy('Көшіру','Copy')}</button></div><pre tabIndex={0}><code>{source||(!error?copy('Жүктелуде…','Loading…'):'')}</code></pre></div>
  </>
}

function GiftEmblem({type='video'}){
  return <span className={`gift-emblem gift-emblem-${type}`} aria-hidden="true"><i/><b>{type==='code'?'{ }':type==='text'?'✧':'▷'}</b></span>
}

export default function MotionArchive({initial='all',projectId=null,startEditing=false,onClose}){
  const [filter,setFilter]=useState(initial),[local,setLocal]=useState([]),[selected,setSelected]=useState(()=>motionWorks.find(w=>(w.id||w.src)===projectId)||null),[editing,setEditing]=useState(startEditing),[error,setError]=useState(''),[saving,setSaving]=useState(false)
  const [draft,setDraft]=useState({type:['code','text'].includes(initial)?initial:'video',title:'',description:'',code:'',text:'',language:'javascript'})
  const dialog=useRef(null),file=useRef(null),urls=useRef([]),focus=useRef(null)
  useEffect(()=>{
    focus.current=document.activeElement;dialog.current.showModal()
    const objectUrls=urls.current
    let active=true
    motionStore('read').then(items=>{if(!active)return;const loaded=items.map(w=>{if(!w.blob)return w;const src=URL.createObjectURL(w.blob);objectUrls.push(src);return {...w,src}});setLocal(loaded);if(projectId)setSelected(motionWorks.find(w=>(w.id||w.src)===projectId)||loaded.find(w=>(w.id||w.src)===projectId)||null)}).catch(()=>{if(active)setError(copy('Жергілікті сақтау қолжетімсіз.','Local storage is unavailable.'))})
    return()=>{active=false;objectUrls.forEach(url=>URL.revokeObjectURL(url));focus.current?.focus()}
    // Opens the dialog once per mount; projectId is only the initial selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])
  const works=[...motionWorks,...local],visible=works.filter(w=>filter==='all'||w.type===filter)
  async function save(e){
    e.preventDefault();setError('');const blob=file.current?.files?.[0]
    const work={...draft,title:draft.title.trim(),id:crypto.randomUUID(),local:true,...(draft.type==='video'?{blob}: {})}
    const invalid=validateMotionWork(work)
    if(invalid){setError(copy('Атауын және материалын толтырыңыз.','Add a title and content.'));return}
    if(blob&&!['video/mp4','video/webm','video/quicktime'].includes(blob.type)){setError(copy('MP4, WebM немесе MOV файлын таңдаңыз.','Choose an MP4, WebM or MOV file.'));return}
    setSaving(true)
    try{await motionStore('save',work);if(blob){work.src=URL.createObjectURL(blob);urls.current.push(work.src)}setLocal(items=>[...items,work]);setSelected(work);setFilter(work.type);setEditing(false);setDraft({type:'video',title:'',description:'',code:'',text:'',language:'javascript'})}
    catch{setError(copy('Сақталмады. Браузердегі бос орынды тексеріңіз.','Could not save. Check available browser storage.'))}finally{setSaving(false)}
  }

  async function remove(){try{await motionStore('delete',selected.id);setLocal(items=>items.filter(w=>w.id!==selected.id));setSelected(null)}catch{setError(copy('Жою мүмкін болмады.','Could not delete this draft.'))}}
  return <dialog ref={dialog} className="shack-archive" aria-labelledby="archive-title" onCancel={onClose}>
    <header className="archive-header"><div><span>MYSTERY SHACK · GIFT SHOP</span><h2 id="archive-title">Visual / Motion</h2></div><button className="archive-close" onClick={onClose} aria-label={copy('Жабу','Close')}>×</button></header>
    <div className="archive-layout"><aside className="archive-sidebar"><div className="archive-shop-sign">SOUVENIRS<small>GIFTS = PROJECTS</small></div><p className="archive-index">{copy('ЖОБАЛАР СӨРЕСІ','PROJECT SHELF')}</p><nav aria-label={copy('Материал түрлері','Content types')}>{['all','video','code','text'].map(type=><button key={type} aria-pressed={filter===type} onClick={()=>{setFilter(type);setSelected(null);setEditing(false)}}><span>{type==='video'?'▷':type==='code'?'{ }':type==='text'?'≡':'◈'} {name(type)}</span><small>{works.filter(w=>type==='all'||w.type===type).length}</small></button>)}</nav><button className="archive-add" onClick={()=>{setEditing(true);setSelected(null);setError('')}}>＋ {copy('Материал қосу','Add material')}</button><p className="archive-local-note">{copy('Қосылған материалдар осы браузерде сақталады. Сайттың басқа келушілеріне жарияланбайды.','Added materials are saved in this browser. They are not published to other visitors.')}</p></aside>
    <main className="archive-content">{error&&<p className="archive-error" role="alert">{error}</p>}
      {editing?<form className="archive-editor" onSubmit={save}><span className="archive-stamp">NEW SOUVENIR</span><h3>{copy('Жаңа материал','New material')}</h3><label>{copy('Түрі','Type')}<select value={draft.type} onChange={e=>setDraft({...draft,type:e.target.value})}><option value="video">{name('video')}</option><option value="code">{name('code')}</option><option value="text">{name('text')}</option></select></label><label>{copy('Атауы','Title')}<input required maxLength={160} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label>{copy('Сипаттама','Description')}<textarea rows={2} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
      {draft.type==='video'?<label>{copy('Видео файлы · MP4 / WebM / MOV','Video file · MP4 / WebM / MOV')}<input ref={file} type="file" accept="video/mp4,video/webm,video/quicktime" required/><small>{copy('Ең кең қолдау үшін MP4 (H.264) қолданыңыз.','Use MP4 (H.264) for the widest compatibility.')}</small></label>:draft.type==='code'?<><label>{copy('Код тілі','Language')}<input value={draft.language} onChange={e=>setDraft({...draft,language:e.target.value})}/></label><label>{copy('Код мәтіні','Source code')}<textarea className="archive-code-input" rows={12} required spellCheck={false} value={draft.code} onChange={e=>setDraft({...draft,code:e.target.value})}/></label></>:<label>{name('text')}<textarea rows={12} required value={draft.text} onChange={e=>setDraft({...draft,text:e.target.value})}/></label>}
      <div className="archive-form-actions"><button type="button" onClick={()=>setEditing(false)}>{copy('Бас тарту','Cancel')}</button><button disabled={saving}>{saving?copy('Сақталуда…','Saving…'):copy('Браузерде сақтау','Save in this browser')}</button></div></form>:selected?<article className="archive-detail"><button className="archive-text-button" onClick={()=>{setSelected(null);setError('')}}>← {copy('Сыйлықтарға','Back to gifts')}</button><p className="archive-stamp">{name(selected.type)} {selected.local?' / LOCAL DRAFT':''}</p><h3>{selected.title}</h3><p>{selected.description}</p>
      {selected.type==='video'?<video key={selected.id||selected.src} controls playsInline preload="metadata" poster={selected.poster} src={selected.src} onError={()=>setError(copy('Бұл видео ашылмады. MP4 немесе WebM файлын қолданып көріңіз.','This video could not be played. Try an MP4 or WebM file.'))}>{selected.captions&&<track kind="captions" src={selected.captions} srcLang={selected.captionLanguage||'kk'} label="Captions" default/>}</video>:selected.type==='code'?<MotionCode key={selected.id||selected.src} work={selected}/>:selected.type==='text'?<div className="archive-prose">{selected.text}</div>:selected.type==='image'?<img src={selected.src} alt={selected.title}/>:<a href={selected.src} download>{copy('Жүктеу','Download')} ↗</a>}
      {selected.local&&<button className="archive-delete" onClick={remove}>{copy('Осы жергілікті материалды жою','Delete this local material')}</button>}</article>:<><div className="archive-page-heading"><span className="archive-stamp">GIFTS / {name(filter)}</span><h3>{copy('Әр сыйлық — жеке жоба','Every gift holds a project')}</h3><p>{copy('Сөредегі затты таңдап, ішіндегі жұмысты ашыңыз.','Choose a souvenir to discover the work inside.')}</p></div>{visible.length?<div className="archive-cards">{visible.map((work,i)=><button className="archive-card" key={work.id||work.src||i} onClick={()=>{setSelected(work);setError('')}}><span className="archive-card-art">{work.poster?<img src={work.poster} alt=""/>:<GiftEmblem type={work.type}/>}</span><small>{String(i+1).padStart(2,'0')} / {name(work.type)}{work.local?' · LOCAL':''}</small><strong>{work.title}</strong><span>{work.description}</span></button>)}</div>:<div className="archive-empty"><span>{filter==='code'?'{ }':'▷'}</span><h4>{copy('Бұл сөре жаңа жұмысты күтіп тұр','This shelf is waiting for a new work')}</h4><p>{copy('Видео, код немесе мәтін қосып, осы жерде бірден қарап көріңіз.','Add a video, code or note and preview it here.')}</p><button onClick={()=>setEditing(true)}>＋ {copy('Бірінші материалды қосу','Add the first material')}</button></div>}</>}
    </main></div><footer className="archive-footer"><span>MYSTERY SHACK · SOUVENIRS</span><span>{copy('Әр заттың өз тарихы бар','Every object has a story')}</span></footer>
  </dialog>
}
