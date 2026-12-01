import { useEffect, useState } from 'react'
import { ScanLine, Check, ChevronLeft, ChevronRight, CloudSun, Sparkles, SlidersHorizontal, Layers3, Rotate3d, Scan, RefreshCw } from 'lucide-react'
import ModelStage from './ModelStage'
import { garmentId, idle, itemName, looks, scanned, still } from './catalog'
import Ecosystem from './Ecosystem'
import './editorial.css'

function Identity() {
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
      <p className="ae-eyebrow">Garment identification</p>
      <div className="ae-heading-row"><h2>Every piece.<br/><em>One digital identity.</em></h2><p>A discreet tag connects each garment to its own record. Select a piece on the rail to scan it.</p></div>
      <div className="ae-scanner">
        <div className="ae-rail-housing">
          <div className="ae-topline"><span><Scan size={15}/> Identification rail</span><small>RFID / NFC</small></div>
          <ModelStage view={{kind:'rail',index,pulse,onPick:identify}}/>
          <div className="ae-select-rail" aria-label="Garment to scan">
            {scanned.map((p,i) => <button key={p.key} aria-pressed={i===index} onClick={() => identify(i)}>{['Navy blazer','White shirt','Camel coat'][i]}</button>)}
          </div>
        </div>
        <div className="ae-identity-card">
          <div className="ae-topline"><span><ScanLine size={16}/> Garment record</span><small aria-live="polite">{reading?'Scanning…':'Identified'}</small></div>
          <div key={pulse} className="ae-record"><p className="ae-id">{garmentId(selected)}</p><h3>{selected.name}</h3>
            <dl className="ae-data">{[['Category',selected.type],['Color',selected.tone],['Material',selected.material],['Location',selected.location],['Wear count',selected.wears+' times'],['Last worn',selected.days+' days ago']].map(([term,value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
            <span className="ae-status"><Check size={14}/> In wardrobe</span>
          </div>
        </div>
      </div>
    </div>
  </section>
}

function OutfitStudio(){
  const [i, set] = useState(0)
  const look = looks[i]
  const turn = (step:number) => set(v => (v+step+looks.length)%looks.length)
  return <section className="ae-section ae-studio ae-paper" id="studio">
    <div className="ae-inner">
      <p className="ae-eyebrow">The outfit studio</p>
      <h2>One wardrobe.<br/><em>Endless possibilities.</em></h2>
      <div className="ae-lookbook">
        <div className="ae-atlas">
          <div className="ae-topline"><span>AURA / LOOKBOOK</span><small>{String(i+1).padStart(2,'0')} / 03</small></div>
          <ModelStage view={{kind:'looks',asset:look.key,description:look.name+' outfit'}}/>
          <span className="ae-drag"><Rotate3d size={15}/> Drag to rotate</span>
        </div>
        <div className="ae-look-story">
          <div key={i} className="ae-swap" aria-live="polite">
            <p className="ae-eyebrow">Look 0{i+1} / {look.occasion}</p>
            <h3>{look.name}</h3><p>{look.desc}</p>
            <ol className="ae-items">{look.items.map(item=><li key={item}>{itemName(item)}</li>)}</ol>
            <div className="ae-palette" aria-label={'Palette: '+look.swatches.join(', ')}>{look.palette.map((c,j)=><i key={c} title={look.swatches[j]} style={{background:c}}/>)} <span>{look.swatches.join(' / ')}</span></div>
          </div>
          <div className="ae-pager"><button onClick={()=>turn(-1)}><ChevronLeft size={17}/> Previous look</button><button onClick={()=>turn(1)}>Next look <ChevronRight size={17}/></button></div>
        </div>
      </div>
    </div>
  </section>
}

const sourceCopy = [
  {Icon:CloudSun, label:'Weather',value:'18°C · Partly cloudy'},
  {Icon:Layers3, label:'Fashion trends',value:'Tonal layering'},
  {Icon:SlidersHorizontal, label:'Personal preferences',value:'Warm neutrals'}
]
const reasons = [
  'A cooler morning calls for wool. Your neutral palette and recent wear history bring the navy blazer back into rotation.',
  'For an evening reception, cream satin carries your preference for warm neutrals into a more formal silhouette.',
  'Light layers suit an 18°C afternoon. The oat knit and pleated skirt echo the tonal combinations you reach for most.'
]
function Intelligence(){
  const [i,set] = useState(0)
  return <section className="ae-section ae-intelligence" id="intelligence"><div className="ae-inner">
    <p className="ae-eyebrow">Wardrobe intelligence</p>
    <div className="ae-heading-row"><h2>Style that<br/><em>thinks ahead.</em></h2><p>Weather, personal taste and seasonal trends come together around the pieces you already own.</p></div>
    <div className="ae-engine">
      <div className="ae-inputs">{sourceCopy.map(({Icon,label,value}) => <div className="ae-source" key={label}><Icon strokeWidth={1.4} size={22}/><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
      <div className="ae-flow" aria-hidden="true"><svg viewBox="0 0 240 240" preserveAspectRatio="none"><g fill="none">{[39,120,201].map(y=><g key={y}><path d={`M0 ${y} H26 C75 ${y}, 50 120, 92 120 H240`}/><path className="ae-current" d={`M0 ${y} H26 C75 ${y}, 50 120, 92 120 H240`}/></g>)}</g></svg><div className="ae-core"><Sparkles size={28}/></div></div>
      <div className="ae-recommend">
        <div className="ae-topline"><span>Today's recommendation</span><small>Demo data</small></div>
        <label className="ae-select-label">Occasion<select value={i} onChange={e=>set(Number(e.target.value))}>{looks.map((l,n)=><option key={l.key} value={n}>{l.occasion}</option>)}</select></label>
        <div key={i} className="ae-swap" aria-live="polite"><h3>{looks[i].name}</h3><p>{reasons[i]}</p></div>
      </div>
    </div>
  </div></section>
}

function Rediscover(){
  const [i,set] = useState(0)
  const [styled,setStyled] = useState(false)
  const piece = idle[i]
  const look = i===2 ? 'business' : 'rediscover'
  const toggle = () => setStyled(v=>!v)
  return <section className="ae-section ae-paper ae-rediscover" id="rediscover"><div className="ae-inner">
    <p className="ae-eyebrow">Rediscover</p>
    <div className="ae-heading-row"><h2>Fall in love with<br/><em>what you own.</em></h2><p>Less forgotten clothing. More possibilities. Give an overlooked piece another day in rotation.</p></div>
    <div className="ae-rewear">
      <div className="ae-archive"><div className="ae-topline"><span>From your wardrobe</span><small>Last worn</small></div>
        {idle.map((p,n)=><button key={p.key} className="ae-idle-row" aria-pressed={i===n} onClick={()=>{set(n);setStyled(false)}}>
          <img loading="lazy" src={still('items',p.key)} alt=""/><span>{p.name}<small>{p.material}</small></span><strong>{p.days} days ago</strong>
        </button>)}
        <button className="ae-solid" onClick={toggle}><RefreshCw size={15}/>{styled?'Return to piece':'Style this piece'}</button>
      </div>
      <div className="ae-rewear-display">
        <ModelStage view={{kind:styled?'looks':'items',asset:styled?look:piece.key,description:styled?'New outfit featuring '+piece.name:piece.name}}/>
        <div className="ae-rewear-caption" aria-live="polite"><span>{styled?'Restyled with':'Selected piece'}</span><strong>{styled?(i===2?'Navy tailoring and black heels':i===0?'Dove knitwear and black heels':'A black dress and sculpted heels'):piece.name}</strong></div>
      </div>
    </div>
  </div></section>
}
export default function Editorial() {
  return <div className="aura-editorial"><Identity/><OutfitStudio/><Intelligence/><Rediscover/><Ecosystem/></div>
}
