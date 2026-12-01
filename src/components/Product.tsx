import { useEffect, useRef, useState } from 'react'
import { Plus, Minus, RotateCcw } from 'lucide-react'
import { focusPoints } from '../scenes/features'
import {useLanguage} from '../i18n/Language'
import {useMirror} from '../mirror/MirrorState'
import Viewer from './Viewer'

export default function Product({paused}:{paused:boolean}) {
  const {t}=useLanguage()
  const {openFittingRoom}=useMirror()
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
      <div className="eyebrow"><span className="short-rule"/>{t('Product architecture','产品结构')}</div>
      <div className="section-heading"><h2>{t('More than a wardrobe.','衣柜之外，更有巧思。')}</h2><p>{t('An intelligent ecosystem designed around the way you dress.','围绕你的穿衣习惯，让每个部件协同工作。')}</p></div>
      <div className="product-grid">
        <div ref={ref} className="product-stage">{near && !paused ? <Viewer feature={feature} onSelect={setFeature} onReset={()=>setFeature(null)}/> : <img src="images/aura-editorial.webp" loading="lazy" alt={t('Open AURA wardrobe and companion mirror','打开的 AURA 衣柜与智能镜')}/>}</div>
        <div className="feature-index">
          <div className="feature-index-head"><span className="eyebrow">{t('Component index','部件索引')}</span><button onClick={()=>setFeature(null)} title={t('Show full system','查看完整系统')} aria-label={t('Show full system','查看完整系统')}><RotateCcw size={16}/></button></div>
          {focusPoints.map((f,i)=><div key={f.title} className={'feature-row '+(i===feature?'active':'')}>
            <button aria-expanded={feature === i} onClick={()=>setFeature(feature===i ? null : i)}><small>0{i+1}</small><span>{t(f.title,f.zhTitle)}</span>{i===feature?<Minus size={15}/>:<Plus size={15}/>}</button>
            {feature === i && <p>{t(f.text,f.zhText)} {i===1&&<a href="#identity">{t('Try identification','体验衣物识别')}</a>}{i===4&&<button className="mirror-open" onClick={openFittingRoom}>{t('Explore the mirror','进入试衣镜')}</button>}{i===5&&<a href="#digital-app">{t('Open the app demo','打开应用演示')}</a>}</p>}
          </div>)}
          <div className="dimensions"><div><b>2400</b><span>{t('WIDTH / MM','宽度 / 毫米')}</span></div><div><b>2350</b><span>{t('HEIGHT / MM','高度 / 毫米')}</span></div><div><b>650</b><span>{t('DEPTH / MM','深度 / 毫米')}</span></div></div>
        </div>
      </div>
    </div>
  </section>
}
