import { useEffect, useState } from 'react'
import { Archive, CalendarDays, ChevronLeft, ChevronRight, CloudSun, Columns3, Grid2X2, History, MapPin, Monitor, Search, Signal, Smartphone, WandSparkles, Wifi } from 'lucide-react'
import { garmentId, idle, looks, pieces, still, type Piece } from './catalog'

const appTabs = [
  {label:'My wardrobe',Icon:Grid2X2}, {label:"Today's outfit",Icon:WandSparkles},
  {label:'Wear history',Icon:CalendarDays}, {label:'Rediscover',Icon:History}, {label:'Find my item',Icon:Search}
]
function WardrobeApp(){
  const [tab,setTab] = useState(0)
  const [focus,setFocus] = useState<Piece | null>(null)
  const [search,setSearch] = useState('')
  const [cat,setCat] = useState('All pieces')
  const available = Array.from(new Set(pieces.map(p=>p.type)))
  const matches = pieces.filter(p=>p.name.toLowerCase().includes(search.trim().toLowerCase()))
  const go = (n:number) => {setTab(n);setFocus(null)}
  const show = (p:Piece) => setFocus(p)
  const sorted = pieces.filter(p=>p.days !== null).sort((a,b)=>a.days-b.days)
  return <div className="ae-phone" aria-label="Interactive AURA companion app">
    <div className="ae-phone-screen">
      <div className="ae-systembar"><b>9:41</b><i/><span><Signal size={10}/><Wifi size={11}/><b className="ae-battery"/></span></div>
      <div className="ae-app-brand">A U R A <small>Companion</small></div>
      <div className="ae-app-scroll" key={tab+'-'+(focus?.key??'list')} tabIndex={0} aria-label={appTabs[tab].label+' content'}>
      {focus ? <>
        <button className="ae-back" onClick={()=>setFocus(null)}><ChevronLeft size={14}/> Back</button>
        <img className="ae-app-detail" src={still('items',focus.key)} alt={focus.name}/>
        <p className="ae-id">{garmentId(focus)}</p><h4>{focus.name}</h4><p><MapPin size={13}/> {focus.location}</p>
        <p>{focus.material}{focus.days !== null && ' · '+focus.wears+' wears'}</p>
      </> : <>
        <h4>{appTabs[tab].label}</h4>
        {tab===0 && <><p>{pieces.length} pieces in your archive</p>
          <select aria-label="Filter wardrobe by category" value={cat} onChange={e=>setCat(e.target.value)}><option>All pieces</option>{available.map(c=><option key={c}>{c}</option>)}</select>
          <div className="ae-app-grid">{pieces.filter(p=>cat==='All pieces'||p.type===cat).map(p=><button key={p.key} onClick={()=>show(p)}><img loading="lazy" src={still('items',p.key)} alt=""/><span>{p.name}</span></button>)}</div></>}
        {tab===1 && <><p><CloudSun size={16}/> 18°C · Partly cloudy</p><img className="ae-app-look" loading="lazy" src={still('looks','business')} alt="Business Essentials outfit"/><b>{looks[0].name}</b><p>{looks[0].occasion}</p></>}
        {tab===2 && <><p>Last 28 days · Sample calendar</p><div className="ae-calendar" aria-label="Highlighted days record a wear">{Array.from({length:28},(_,n)=><span key={n} title={sorted.filter(p=>p.days===27-n).map(p=>p.name).join(', ')||'No wear recorded'} className={sorted.some(p=>p.days===27-n)?'worn':''}>{n+1}</span>)}</div><h5>Recently worn</h5><div className="ae-app-list">{sorted.slice(0,5).map(p=><button key={p.key} onClick={()=>show(p)}><span>{p.name}<small>{p.wears} total wears</small></span><b>{p.days}d ago</b></button>)}</div></>}
        {tab===3 && <><p>Ready for another rotation</p><div className="ae-app-grid">{idle.map(p=><button key={p.key} onClick={()=>show(p)}><img src={still('items',p.key)} alt=""/><span>{p.name}<small>{p.days} days ago</small></span></button>)}</div></>}
        {tab===4 && <><label className="ae-search"><Search size={14}/><input aria-label="Search for a garment" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your wardrobe"/></label><div className="ae-app-list">{matches.length===0?<p>No matching pieces.</p>:matches.map(p=><button key={p.key} onClick={()=>show(p)}><span>{p.name}<small>{p.location}</small></span><MapPin size={13}/></button>)}</div></>}
      </>}
      </div>
      <nav aria-label="Companion app views">{appTabs.map(({label,Icon},i)=><button key={label} type="button" title={label} aria-label={label} aria-pressed={tab===i} onClick={()=>go(i)}><Icon size={17}/></button>)}</nav><div className="ae-home-indicator"/>
    </div>
  </div>
}
const mirrorModes = ['Outfit preview','Identification','Styling notes','Statistics']
function SmartMirror(){
  const [mode,setMode] = useState(0)
  const [look,setLook] = useState(0)
  const chosen = looks[look]
  return <div className="ae-mirror-layout">
    <div className="ae-mirror" aria-label="Interactive smart mirror">
      <div className="ae-mirror-status"><b>A U R A</b><span>18° <CloudSun size={14}/></span></div>
      <div className="ae-mirror-content" key={look+'-'+mode}>
        {mode!==3 && <img src={still('looks',chosen.key)} alt={chosen.name}/>}
        {mode===3 && <div className="ae-mirror-stats"><Archive size={27}/><b>{pieces.length}</b><span>Archived pieces</span><b>{pieces.reduce((sum,p)=>sum+p.wears,0)}</b><span>Recorded wears</span></div>}
        <div className="ae-mirror-info" aria-live="polite"><small>{mirrorModes[mode]}</small><strong>{mode===0?chosen.name:mode===1?garmentId(pieces.find(p=>p.key===chosen.items[0])!):mode===2?chosen.occasion:'Wear summary'}</strong>
          {(mode===1||mode===2)&&<span>{mode===1?pieces.find(p=>p.key===chosen.items[0])?.name:chosen.swatches.join(' · ')}</span>}</div>
      </div>
    </div>
    <div className="ae-mirror-controls">
      <label className="ae-select-label">Mirror view<select value={mode} onChange={e=>setMode(Number(e.target.value))}>{mirrorModes.map((m,i)=><option value={i} key={m}>{m}</option>)}</select></label>
      {mode!==3 && <button className="ae-mini-control" onClick={()=>setLook(v=>(v+1)%looks.length)}>Change outfit <ChevronRight size={16}/></button>}
    </div>
  </div>
}
const ecosystem = [
  {name:'Smart wardrobe',Icon:Columns3,desc:'The intelligent physical storage system. Find each garment on its rail, shelf or in its drawer.'},
  {name:'Digital app',Icon:Smartphone,desc:'Your personal digital clothing archive. Browse your collection, recall a recent look or locate a favorite piece.'},
  {name:'Smart mirror',Icon:Monitor,desc:'Your daily outfit discovery experience. Preview a look, identify its pieces and explore styling notes at a glance.'}
]
export default function Ecosystem(){
  const [active,setActive] = useState(1)
  useEffect(() => {
    function activateDevice() {
      if (window.location.hash === '#smart-mirror') setActive(2)
      if (window.location.hash === '#digital-app') setActive(1)
    }
    activateDevice()
    window.addEventListener('hashchange', activateDevice)
    return () => window.removeEventListener('hashchange', activateDevice)
  }, [])
  return <section className="ae-section ae-ecosystem" id="ecosystem"><div className="ae-inner">
    <p className="ae-eyebrow">The AURA ecosystem</p><h2>One ecosystem.<br/><em>A more intelligent way to dress.</em></h2>
    <div className="ae-ecosystem-grid"><div className="ae-device-links">
      {ecosystem.map(({Icon,name,desc},i)=><button id={i===1?'digital-app':i===2?'smart-mirror':undefined} key={name} aria-expanded={i===active} aria-controls="ae-device-display" onClick={()=>setActive(i)}>
        <span className="ae-device-node"><Icon size={20} strokeWidth={1.3}/></span><span><strong>AURA {name}</strong>{i===active&&<small>{desc}</small>}</span><ChevronRight size={16}/>
      </button>)}
    </div>
    <div id="ae-device-display" className={'ae-device-display ae-device-'+active}>
      {active===0?<div className="ae-system-wardrobe ae-swap"><img src="images/aura-editorial.webp" alt="AURA wardrobe with its interior illuminated"/><a href="#product">Explore wardrobe <ChevronRight size={15}/></a></div>:active===1?<WardrobeApp/>:<SmartMirror/>}
    </div></div>
  </div></section>
}
