import { useEffect, useRef, useState } from 'react'
import { ArrowDown, Box, Move3D, X } from 'lucide-react'
import { useLanguage } from '../i18n/Language'
import { useMirror } from '../mirror/MirrorState'
import Viewer, { SceneLoading } from './Viewer'

const views = [
  {zh:'系统全景',zhAlt:'影棚中亮起灯光的 AURA 衣柜、智能镜与手机',label:'System view',image:'aura-hero.webp',alt:'The illuminated AURA wardrobe, smart mirror and companion device in the studio'},
  {zh:'柜内细节',zhAlt:'开启的衣柜内独立悬挂的衣物与照明层板',label:'Interior',image:'aura-editorial.webp',alt:'Detail of the open cabinet, individually hung garments and illuminated shelving'},
  {zh:'智能试衣镜',zhAlt:'配有边缘照明的全身智能镜',label:'Smart mirror',image:'aura-mirror.webp',alt:'Detail of the full-height intelligent mirror with integrated edge lighting'}
]
export default function Hero({paused}:{paused:boolean}) {
  const {t}=useLanguage()
  const {openFittingRoom}=useMirror()
  const [view,setView] = useState(0)
  const [live,setLive] = useState(false)
  const [loaded,setLoaded] = useState(false)
  const [intro,setIntro] = useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [inView,setInView] = useState(true)
  const base = useRef<HTMLElement>(null)
  const poster = useRef<HTMLImageElement>(null)
  useEffect(()=>{
    if(poster.current?.complete && poster.current.naturalWidth) setLoaded(true)
    const observer = new IntersectionObserver(entries=>setInView(entries[0].isIntersecting))
    if(base.current) observer.observe(base.current)
    return ()=>observer.disconnect()
  },[])
  const change = (index:number) => {setIntro(false);setLive(false);setView(index)}
  return <section id="overview" ref={base} className={'hero view-'+view+(loaded?' loaded':'')+(live?' live-mode':'')}>
    <div className="hero-media">
      <img key={view} ref={poster} fetchPriority="high" className="hero-still" src={'images/'+views[view].image} alt={t(views[view].alt,views[view].zhAlt)} onLoad={()=>setLoaded(true)} onError={()=>setLoaded(true)}/>
      {view===0 && intro && inView && !paused && !live && <video className="hero-film" poster="images/aura-closed.webp" muted playsInline autoPlay preload="metadata" aria-hidden="true" onLoadedData={event=>{event.currentTarget.play().catch(()=>setIntro(false))}} onEnded={()=>setIntro(false)} onError={()=>setIntro(false)} src="images/aura-opening.mp4"/>}
    </div>
    <div className="hero-shade"/>
    <div className="hero-copy">
      <div className="eyebrow hero-kicker"><span className="short-rule"/>{t('The intelligent wardrobe','智能衣柜')}</div>
      <h1>{t('Your wardrobe.','你的衣橱，')}<br/><em>{t('Reimagined.','焕然一新。')}</em></h1>
      <p>{t('A smarter way to organize, discover and experience every piece you own.','整理每一件衣物，发现每一种搭配。')}</p>
      <div className="hero-links"><a className="primary-btn" href="#product"><Box size={16} strokeWidth={1.6}/>{t('Explore AURA','探索 AURA')}</a><button className="text-link" onClick={openFittingRoom}>{t('Try the fitting mirror','体验智能试衣镜')}</button></div>
    </div>
    {!live && <button title={view===2?t('Style the mirror','进入试衣镜'):t('Rotate the wardrobe in 3D','旋转三维衣柜')} aria-label={view===2?t('Style the mirror','进入试衣镜'):t('Rotate the wardrobe in 3D','旋转三维衣柜')} className="hero-drag-region" onClick={()=>{setIntro(false);if(view===2)openFittingRoom();else setLive(true)}} onPointerMove={e=>{if(view!==2 && e.buttons===1){setIntro(false);setLive(true)}}}/>}
    {live && inView && !paused && <div className="hero-live"><Viewer/><button className="exit-live icon-btn" aria-label={t('Return to studio photograph','返回影棚视图')} onClick={()=>setLive(false)}><X/></button></div>}
    <div className="hero-controls">
      <a href="#product" className="scroll-link"><span><ArrowDown size={15}/></span>{t('Scroll to explore','向下探索')}</a>
      <div className="view-tabs" role="group" aria-label={t('Studio camera views','影棚视角')}>
        {views.map((item,i)=><button key={item.label} aria-pressed={view===i && !live} className={i===view&&!live?'active':''} onClick={()=>change(i)}><small>0{i+1}</small>{t(item.label,item.zh)}</button>)}
      </div>
      <button className="rotate-hint" onClick={()=>{if(view===2&&!live)openFittingRoom();else setLive(!live);setIntro(false)}}><Move3D size={16}/>{live?t('Studio view','影棚视图'):view===2?t('Style the mirror','进入试衣镜'):t('Rotate in 3D','三维旋转')}</button>
    </div>
    {!loaded && <SceneLoading/>}
  </section>
}
