import { useEffect, useRef, useState } from 'react'
import { ArrowDown, Box, Move3D, X } from 'lucide-react'
import Viewer, { SceneLoading } from './Viewer'

const views = [
  {label:'System view',image:'aura-hero.webp',alt:'The illuminated AURA wardrobe, smart mirror and companion device in the studio'},
  {label:'Interior',image:'aura-editorial.webp',alt:'Detail of the open cabinet, individually hung garments and illuminated shelving'},
  {label:'Smart mirror',image:'aura-mirror.webp',alt:'Detail of the full-height intelligent mirror with integrated edge lighting'}
]
export default function Hero({paused}:{paused:boolean}) {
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
      <img key={view} ref={poster} fetchPriority="high" className="hero-still" src={'images/'+views[view].image} alt={views[view].alt} onLoad={()=>setLoaded(true)} onError={()=>setLoaded(true)}/>
      {view===0 && intro && inView && !paused && !live && <video className="hero-film" poster="images/aura-closed.webp" muted playsInline autoPlay preload="metadata" aria-hidden="true" onLoadedData={event=>{event.currentTarget.play().catch(()=>setIntro(false))}} onEnded={()=>setIntro(false)} onError={()=>setIntro(false)} src="images/aura-opening.mp4"/>}
    </div>
    <div className="hero-shade"/>
    <div className="hero-copy">
      <div className="eyebrow hero-kicker"><span className="short-rule"/>The intelligent wardrobe</div>
      <h1>Your wardrobe.<br/><em>Reimagined.</em></h1>
      <p>A smarter way to organize, discover and<br className="wide-break"/> experience every piece you own.</p>
      <div className="hero-links"><a className="primary-btn" href="#product"><Box size={16} strokeWidth={1.6}/>Explore AURA</a><a className="text-link" href="#identity">Discover the technology</a></div>
    </div>
    {!live && <button title="Rotate the wardrobe in 3D" aria-label="Rotate the wardrobe in 3D" className="hero-drag-region" onClick={()=>{setIntro(false);setLive(true)}} onPointerMove={e=>{if(e.buttons===1){setIntro(false);setLive(true)}}}/>}
    {live && inView && !paused && <div className="hero-live"><Viewer/><button className="exit-live icon-btn" aria-label="Return to studio photograph" onClick={()=>setLive(false)}><X/></button></div>}
    <div className="hero-controls">
      <a href="#product" className="scroll-link"><span><ArrowDown size={15}/></span>Scroll to explore</a>
      <div className="view-tabs" role="group" aria-label="Studio camera views">
        {views.map((item,i)=><button key={item.label} aria-pressed={view===i && !live} className={i===view&&!live?'active':''} onClick={()=>change(i)}><small>0{i+1}</small>{item.label}</button>)}
      </div>
      <button className="rotate-hint" onClick={()=>{setLive(!live);setIntro(false)}}><Move3D size={16}/>{live?'Studio view':'Rotate in 3D'}</button>
    </div>
    {!loaded && <SceneLoading/>}
  </section>
}
