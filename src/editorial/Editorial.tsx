import { useEffect, useState } from 'react'
import { ScanLine, Check, ChevronLeft, ChevronRight, CloudSun, Sparkles, SlidersHorizontal, Layers3, Rotate3d, Scan, RefreshCw } from 'lucide-react'
import ModelStage from './ModelStage'
import { getCatalog, still } from './catalog'
import { useLanguage } from '../i18n/Language'
import { useMirror } from '../mirror/MirrorState'
import Ecosystem from './Ecosystem'
import './editorial.css'

function Identity() {
  const {lang,t} = useLanguage()
  const {scanned,garmentId} = getCatalog(lang)
  const [index,setIndex] = useState(0)
  const [pulse,setPulse] = useState(0)
  const [reading,setReading] = useState(false)
  const selected = scanned[index]
  function identify(i:number) {
    setIndex(i); setPulse(p => p+1); setReading(true)
  }
  useEffect(() => {
    if (!pulse) return
    const timeout = window.setTimeout(() => setReading(false), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 20 : 1050)
    return () => window.clearTimeout(timeout)
  }, [pulse])
  return <section className="ae-section ae-identity" id="identity">
    <div className="ae-inner">
      <p className="ae-eyebrow">{t('Garment identification','衣物识别')}</p>
      <div className="ae-heading-row"><h2>{t('Every piece.','每件衣物，')}<br/><em>{t('One digital identity.','都有专属身份。')}</em></h2><p>{t('A discreet tag connects each garment to its own record. Select a piece on the rail to scan it.','一枚小标签，将衣物与档案相连。选择挂杆上的单品，即可扫描查看。')}</p></div>
      <div className="ae-scanner">
        <div className="ae-rail-housing">
          <div className="ae-topline"><span><Scan size={15}/> {t('Identification rail','识别挂杆')}</span><small>RFID / NFC</small></div>
          <ModelStage view={{kind:'rail',index,pulse,onPick:identify}}/>
          <div className="ae-select-rail" aria-label={t('Garment to scan','选择要扫描的衣物')}>
            {scanned.map((p,i) => <button key={p.key} aria-pressed={i===index} onClick={() => identify(i)}>{[t('Navy blazer','海军蓝西装'),t('White shirt','白衬衫'),t('Camel coat','驼色大衣')][i]}</button>)}
          </div>
        </div>
        <div className="ae-identity-card">
          <div className="ae-topline"><span><ScanLine size={16}/> {t('Garment record','衣物档案')}</span><small aria-live="polite">{reading?t('Scanning…','扫描中…'):t('Identified','已识别')}</small></div>
          <div key={pulse} className="ae-record"><p className="ae-id">{garmentId(selected)}</p><h3>{selected.name}</h3>
            <dl className="ae-data">{[[t('Category','类别'),selected.type],[t('Color','颜色'),selected.tone],[t('Material','材质'),selected.material],[t('Location','存放位置'),selected.location],[t('Wear count','穿着次数'),t(selected.wears+' times',selected.wears+' 次')],[t('Last worn','上次穿着'),t(selected.days+' days ago',selected.days+' 天前')]].map(([term,value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
            <span className="ae-status"><Check size={14}/> {t('In wardrobe','在衣柜中')}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
}

function OutfitStudio(){
  const {lang,t} = useLanguage()
  const {looks,itemName} = getCatalog(lang)
  const {update,openFittingRoom} = useMirror()
  const [i, set] = useState(0)
  const look = looks[i]
  const turn = (step:number) => set(v => (v+step+looks.length)%looks.length)
  return <section className="ae-section ae-studio ae-paper" id="studio">
    <div className="ae-inner">
      <p className="ae-eyebrow">{t('The outfit studio','搭配工作室')}</p>
      <h2>{t('One wardrobe.','一座衣柜，')}<br/><em>{t('Endless possibilities.','多种穿法。')}</em></h2>
      <div className="ae-lookbook">
        <div className="ae-atlas">
          <div className="ae-topline"><span>{t('AURA / LOOKBOOK','AURA / 造型手册')}</span><small>{String(i+1).padStart(2,'0')} / {String(looks.length).padStart(2,'0')}</small></div>
          <ModelStage view={{kind:'looks',asset:look.key,description:t(look.name+' outfit',look.name+'造型')}}/>
          <span className="ae-drag"><Rotate3d size={15}/> {t('Drag to rotate','拖动以旋转')}</span>
        </div>
        <div className="ae-look-story">
          <div key={i} className="ae-swap" aria-live="polite">
            <p className="ae-eyebrow">{t('Look','造型')} {String(i+1).padStart(2,'0')} / {look.occasion}</p>
            <h3>{look.name}</h3><p>{look.desc}</p>
            <ol className="ae-items">{look.items.map(item=><li key={item}>{itemName(item)}</li>)}</ol>
            <div className="ae-palette" aria-label={t('Color palette','配色')+' · '+look.swatches.join(' / ')}>{look.palette.map((c,j)=><i key={c} title={look.swatches[j]} style={{background:c}}/>)} <span>{look.swatches.join(' / ')}</span></div>
          </div>
          <div className="ae-look-actions">
            <button className="ae-try-look" onClick={()=>{update({mode:'collection',preset:look.key});openFittingRoom()}}>{t('Try this look in the mirror','在试衣镜中试穿')} <ChevronRight size={15}/></button>
            <div className="ae-pager"><button onClick={()=>turn(-1)}><ChevronLeft size={17}/> {t('Previous look','上一套')}</button><button onClick={()=>turn(1)}>{t('Next look','下一套')} <ChevronRight size={17}/></button></div>
          </div>
        </div>
      </div>
    </div>
  </section>
}

function Intelligence(){
  const {lang,t} = useLanguage()
  const {looks} = getCatalog(lang)
  const sourceCopy = [
    {Icon:CloudSun,label:t('Weather','天气'),value:t('18°C · Partly cloudy','18°C · 多云')},
    {Icon:Layers3,label:t('Fashion trends','流行趋势'),value:t('Tonal layering','同色系叠穿')},
    {Icon:SlidersHorizontal,label:t('Personal preferences','个人偏好'),value:t('Warm neutrals','暖中性色')}
  ]
  const [i,set] = useState(0)
  return <section className="ae-section ae-intelligence" id="intelligence"><div className="ae-inner">
    <p className="ae-eyebrow">{t('Wardrobe intelligence','智能穿搭')}</p>
    <div className="ae-heading-row"><h2>{t('Style that','提前一步，')}<br/><em>{t('thinks ahead.','懂你的穿搭。')}</em></h2><p>{t('Weather, personal taste and seasonal trends come together around the pieces you already own.','从你已有的单品出发，结合天气、个人偏好与当季趋势，挑出适合今天的搭配。')}</p></div>
    <div className="ae-engine">
      <div className="ae-inputs">{sourceCopy.map(({Icon,label,value}) => <div className="ae-source" key={label}><Icon strokeWidth={1.4} size={22}/><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
      <div className="ae-flow" aria-hidden="true"><svg viewBox="0 0 240 240" preserveAspectRatio="none"><g fill="none">{[39,120,201].map(y=><g key={y}><path d={`M0 ${y} H26 C75 ${y}, 50 120, 92 120 H240`}/><path className="ae-current" d={`M0 ${y} H26 C75 ${y}, 50 120, 92 120 H240`}/></g>)}</g></svg><div className="ae-core"><Sparkles size={28}/></div></div>
      <div className="ae-recommend">
        <div className="ae-topline"><span>{t("Today's recommendation",'今日推荐')}</span><small>{t('Demo data','演示数据')}</small></div>
        <label className="ae-select-label">{t('Occasion','场合')}<select value={i} onChange={e=>set(Number(e.target.value))}>{looks.map((l,n)=><option key={l.key} value={n}>{l.occasion}</option>)}</select></label>
        <div key={i} className="ae-swap" aria-live="polite"><h3>{looks[i].name}</h3><p>{looks[i].reason}</p></div>
      </div>
    </div>
  </div></section>
}

function Rediscover(){
  const {lang,t} = useLanguage()
  const {idle} = getCatalog(lang)
  const [i,set] = useState(0)
  const [styled,setStyled] = useState(false)
  const piece = idle[i]
  const look = i===2 ? 'business' : 'rediscover'
  const toggle = () => setStyled(v=>!v)
  return <section className="ae-section ae-paper ae-rediscover" id="rediscover"><div className="ae-inner">
    <p className="ae-eyebrow">{t('Rediscover','重新发现')}</p>
    <div className="ae-heading-row"><h2>{t('Fall in love with','再次爱上')}<br/><em>{t('what you own.','衣柜里的收藏。')}</em></h2><p>{t('Less forgotten clothing. More possibilities. Give an overlooked piece another day in rotation.','从久未穿过的单品中找回灵感，让衣柜里的收藏重新回到日常穿搭。')}</p></div>
    <div className="ae-rewear">
      <div className="ae-archive"><div className="ae-topline"><span>{t('From your wardrobe','来自你的衣柜')}</span><small>{t('Last worn','上次穿着')}</small></div>
        {idle.map((p,n)=><button key={p.key} className="ae-idle-row" aria-pressed={i===n} onClick={()=>{set(n);setStyled(false)}}>
          <img loading="lazy" src={still('items',p.key)} alt=""/><span>{p.name}<small>{p.material}</small></span><strong>{t(p.days+' days ago',p.days+' 天前')}</strong>
        </button>)}
        <button className="ae-solid" onClick={toggle}><RefreshCw size={15}/>{styled?t('Return to piece','返回单品'):t('Style this piece','搭配这件单品')}</button>
      </div>
      <div className="ae-rewear-display">
        <ModelStage view={{kind:styled?'looks':'items',asset:styled?look:piece.key,description:styled?t('New outfit featuring '+piece.name,'以'+piece.name+'为主的搭配'):piece.name}}/>
        <div className="ae-rewear-caption" aria-live="polite"><span>{styled?t('Restyled with','搭配单品'):t('Selected piece','当前单品')}</span><strong>{styled?(i===2?t('Navy tailoring and black heels','海军蓝西装与黑色高跟鞋'):i===0?t('Dove knitwear and black heels','鸽灰色针织衫与黑色高跟鞋'):t('A black dress and sculpted heels','黑色连衣裙与高跟鞋')):piece.name}</strong></div>
      </div>
    </div>
  </div></section>
}
export default function Editorial() {
  return <div className="aura-editorial"><Identity/><OutfitStudio/><Intelligence/><Rediscover/><Ecosystem/></div>
}
