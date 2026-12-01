import { useEffect, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, CloudSun, Columns3, Grid2X2, History, MapPin, Monitor, Search, Signal, Smartphone, WandSparkles, Wifi } from 'lucide-react'
import { useLanguage } from '../i18n/Language'
import { MirrorAtelier } from '../mirror/MirrorAtelier'
import { getCatalog, still } from './catalog'

function WardrobeApp(){
  const {lang,t} = useLanguage()
  const {garmentId,idle,looks,pieces} = getCatalog(lang)
  const tabs = [
    {key:'wardrobe',label:t('My wardrobe','我的衣柜'),Icon:Grid2X2},
    {key:'outfit',label:t("Today's outfit",'今日穿搭'),Icon:WandSparkles},
    {key:'history',label:t('Wear history','穿着记录'),Icon:CalendarDays},
    {key:'rediscover',label:t('Rediscover','重新发现'),Icon:History},
    {key:'search',label:t('Find my item','寻找单品'),Icon:Search}
  ]
  const [tab,setTab] = useState(0)
  const [focused,setFocus] = useState<string|null>(null)
  const [search,setSearch] = useState('')
  const [category,setCategory] = useState('all')
  const [lookKey,setLookKey] = useState('business')
  const look = looks.find(l=>l.key===lookKey) ?? looks[0]
  const focus = pieces.find(p=>p.key===focused)
  const categories = Array.from(new Map(pieces.map(p=>[p.category,p.type])))
  const keywords = search.trim().normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean)
  const matches = pieces.filter(p=>keywords.every(word=>p.search.includes(word)))
  const sorted = pieces.filter(p=>p.days!==null).sort((a,b)=>a.days!-b.days!)
  const daysAgo = (n:number|null) => t(n+' days ago',n+' 天前')
  const go = (index:number) => {setTab(index);setFocus(null)}
  return <div className="ae-phone" aria-label={t('Interactive AURA companion app','AURA 随行应用交互演示')}>
    <div className="ae-phone-screen">
      <div className="ae-systembar"><b>9:41</b><i/><span><Signal size={10}/><Wifi size={11}/><b className="ae-battery"/></span></div>
      <div className="ae-app-brand">A U R A <small>{t('Companion','随行应用')}</small></div>
      <div className="ae-app-scroll" key={tab+'-'+(focused??'list')} tabIndex={0} aria-label={t(tabs[tab].label+' content',tabs[tab].label+'内容')}>
      {focus ? <>
        <button className="ae-back" onClick={()=>setFocus(null)}><ChevronLeft size={14}/> {t('Back','返回')}</button>
        <img className="ae-app-detail" src={still('items',focus.key)} alt={focus.name}/>
        <p className="ae-id">{garmentId(focus)}</p><h4>{focus.name}</h4><p><MapPin size={13}/> {focus.location}</p>
        <p>{focus.material}{focus.days!==null && ' · '+t(focus.wears+' wears','已穿 '+focus.wears+' 次')}</p>
      </> : <>
        <h4>{tabs[tab].label}</h4>
        {tab===0 && <><p>{t(pieces.length+' pieces in your archive','已收录 '+pieces.length+' 件单品')}</p>
          <select aria-label={t('Filter wardrobe by category','按类别筛选衣柜')} value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{t('All pieces','全部单品')}</option>{categories.map(([key,name])=><option key={key} value={key}>{name}</option>)}</select>
          <div className="ae-app-grid">{pieces.filter(p=>category==='all'||p.category===category).map(p=><button key={p.key} onClick={()=>setFocus(p.key)}><img loading="lazy" src={still('items',p.key)} alt=""/><span>{p.name}</span></button>)}</div></>}
        {tab===1 && <>
          <p><CloudSun size={16}/> {t('18°C · Partly cloudy','18°C · 多云')}</p>
          <select aria-label={t('Choose an occasion','选择穿搭场合')} value={lookKey} onChange={e=>setLookKey(e.target.value)}>{looks.map(l=><option key={l.key} value={l.key}>{l.occasion}</option>)}</select>
          <img className="ae-app-look" loading="lazy" src={still('looks',look.key)} alt={t(look.name+' outfit',look.name+'造型')}/>
          <b>{look.name}</b><p>{look.desc}</p></>}
        {tab===2 && <>
          <p>{t('Last 28 days · Sample calendar','最近 28 天 · 示例日历')}</p>
          <div className="ae-calendar" aria-label={t('Highlighted days record a wear','高亮日期有穿着记录')}>{Array.from({length:28},(_,n)=>{
            const names = sorted.filter(p=>p.days===27-n).map(p=>p.name)
            return <span key={n} title={names.join(t(', ','、'))||t('No wear recorded','无穿着记录')} className={names.length?'worn':''}>{n+1}</span>
          })}</div>
          <h5>{t('Recently worn','最近穿过')}</h5>
          <div className="ae-app-list">{sorted.slice(0,5).map(p=><button key={p.key} onClick={()=>setFocus(p.key)}><span>{p.name}<small>{t(p.wears+' total wears','共穿 '+p.wears+' 次')}</small></span><b>{t(p.days+'d ago',p.days+' 天前')}</b></button>)}</div></>}
        {tab===3 && <><p>{t('Ready for another rotation','这些单品，值得再穿一次')}</p>
          <div className="ae-app-grid">{idle.map(p=><button key={p.key} onClick={()=>setFocus(p.key)}><img src={still('items',p.key)} alt=""/><span>{p.name}<small>{daysAgo(p.days)}</small></span></button>)}</div></>}
        {tab===4 && <>
          <label className="ae-search"><Search size={14}/><input aria-label={t('Search for a garment','搜索衣物')} value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('Search your wardrobe','搜索你的衣柜')}/></label>
          <div className="ae-app-list">{matches.length===0?<p>{t('No matching pieces.','未找到匹配的单品。')}</p>:matches.map(p=><button key={p.key} onClick={()=>setFocus(p.key)}><span>{p.name}<small>{p.location}</small></span><MapPin size={13}/></button>)}</div></>}
      </>}
      </div>
      <nav aria-label={t('Companion app views','随行应用导航')}>{tabs.map(({key,label,Icon},i)=><button key={key} type="button" title={label} aria-label={label} aria-pressed={tab===i} onClick={()=>go(i)}><Icon size={17}/></button>)}</nav><div className="ae-home-indicator"/>
    </div>
  </div>
}
export default function Ecosystem(){
  const {t} = useLanguage()
  const devices = [
    {key:'wardrobe',name:t('Smart wardrobe','智能衣柜'),Icon:Columns3,desc:t('The intelligent physical storage system. Find each garment on its rail, shelf or in its drawer.','挂杆、搁板、抽屉各有分区，每件衣物都有迹可循。')},
    {key:'digital-app',name:t('Digital app','随行应用'),Icon:Smartphone,desc:t('Your personal digital clothing archive. Browse your collection, recall a recent look or locate a favorite piece.','随身带着你的衣物档案。浏览收藏、回顾穿搭，或查找喜爱单品的存放位置。')},
    {key:'smart-mirror',name:t('Smart mirror','智能试衣镜'),Icon:Monitor,desc:t('Preview a complete look on the model or pair your own top and skirt in the fitting room.','在模特身上预览整套造型，或进入试衣间自由搭配上衣与半裙。')}
  ]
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
    <p className="ae-eyebrow">{t('The AURA ecosystem','AURA 生态系统')}</p><h2>{t('One ecosystem.','一个系统，')}<br/><em>{t('A more intelligent way to dress.','让穿搭更从容。')}</em></h2>
    <div className="ae-ecosystem-grid"><div className="ae-device-links">
      {devices.map(({key,Icon,name,desc},i)=><button id={i?key:undefined} key={key} aria-expanded={i===active} aria-controls="ae-device-display" onClick={()=>setActive(i)}>
        <span className="ae-device-node"><Icon size={20} strokeWidth={1.3}/></span><span><strong>AURA {name}</strong>{i===active&&<small>{desc}</small>}</span><ChevronRight size={16}/>
      </button>)}
    </div>
    <div id="ae-device-display" className={'ae-device-display ae-device-'+active}>
      {active===0?<div className="ae-system-wardrobe ae-swap"><img src="images/aura-editorial.webp" alt={t('AURA wardrobe with its interior illuminated','灯光点亮 AURA 衣柜内部')}/><a href="#product">{t('Explore wardrobe','了解智能衣柜')} <ChevronRight size={15}/></a></div>:active===1?<WardrobeApp/>:<MirrorAtelier/>}
    </div></div>
  </div></section>
}
