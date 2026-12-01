import { useEffect, useRef, useState } from 'react'
import { Plus, Minus, RotateCcw } from 'lucide-react'
import { focusPoints } from '../scenes/features'
import Viewer from './Viewer'

export default function Product({paused}:{paused:boolean}) {
  const [feature,setFeature] = useState<number|null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const [near,setNear] = useState(false)
  useEffect(()=>{
    const io = new IntersectionObserver(entries=>setNear(entries[0].isIntersecting),{rootMargin:'220px'})
    if(ref.current) io.observe(ref.current)
    return ()=>io.disconnect()
  },[])
  return <section id="product" className="product-section">
    <div className="section-wrap">
      <div className="eyebrow"><span className="short-rule"/>Product architecture</div>
      <div className="section-heading"><h2>More than a wardrobe.</h2><p>An intelligent ecosystem designed<br className="wide-break"/> around the way you dress.</p></div>
      <div className="product-grid">
        <div ref={ref} className="product-stage">{near && !paused ? <Viewer feature={feature} onSelect={setFeature} onReset={()=>setFeature(null)}/> : <img src="images/aura-editorial.webp" loading="lazy" alt="Open AURA wardrobe and companion mirror"/>}</div>
        <div className="feature-index">
          <div className="feature-index-head"><span className="eyebrow">Component index</span><button onClick={()=>setFeature(null)} title="Show full system" aria-label="Show full system"><RotateCcw size={16}/></button></div>
          {focusPoints.map((f,i)=><div key={f.title} className={'feature-row '+(i===feature?'active':'')}>
            <button aria-expanded={feature === i} onClick={()=>setFeature(feature===i ? null : i)}><small>0{i+1}</small><span>{f.title}</span>{i===feature?<Minus size={15}/>:<Plus size={15}/>}</button>
            {feature === i && <p>{f.text} {i===1&&<a href="#identity">Try identification</a>}{i===4&&<a href="#smart-mirror">Explore the mirror</a>}{i===5&&<a href="#digital-app">Open the app demo</a>}</p>}
          </div>)}
          <div className="dimensions"><div><b>2400</b><span>WIDTH / MM</span></div><div><b>2350</b><span>HEIGHT / MM</span></div><div><b>650</b><span>DEPTH / MM</span></div></div>
        </div>
      </div>
    </div>
  </section>
}
