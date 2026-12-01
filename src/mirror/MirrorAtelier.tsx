import { useId, useState } from 'react'
import { ChevronLeft, ChevronRight, Rotate3D } from 'lucide-react'
import { still } from '../editorial/catalog'
import ModelStage from '../editorial/ModelStage'
import { useLanguage } from '../i18n/Language'
import { skirts, tops, useMirror } from './MirrorState'
import './mirror.css'

export function MirrorAtelier() {
  const {t}=useLanguage()
  const {selection,update,catalog,curated,asset,name,items,brief}=useMirror()
  const [info,setInfo]=useState('styling')
  const [pieceKey,setPieceKey]=useState<string>('')
  const selector=useId()
  const isMix=selection.mode==='mix'
  const find=(key:string)=>catalog.pieces.find(piece=>piece.key===key)
  const selectedPiece=find(items.includes(pieceKey)?pieceKey:items[0])
  const lookIndex=catalog.looks.findIndex(look=>look.key===curated.key)
  function startMix() {
    if(isMix) return
    const top=tops.find(key=>curated.items.some(item=>item===key))
    const skirt=skirts.find(key=>curated.items.some(item=>item===key))
    update({mode:'mix',top:top??selection.top,skirt:skirt??selection.skirt})
  }
  function turn(step:number) {
    if(isMix) {
      const pairs=tops.length*skirts.length
      const next=(tops.indexOf(selection.top)*skirts.length+skirts.indexOf(selection.skirt)+step+pairs)%pairs
      update({top:tops[Math.floor(next/skirts.length)],skirt:skirts[next%skirts.length]})
    } else {
      const next=(lookIndex+step+catalog.looks.length)%catalog.looks.length
      update({preset:catalog.looks[next].key})
    }
  }
  return <div className="mirror-atelier" data-outfit={asset}>
    <div className="fitting-stage">
      <div className="fitting-glass">
        <div className="glass-status"><span>A U R A</span><span>{t('FITTING MIRROR','试衣模式')}</span></div>
        <div className="fitting-outfit"><ModelStage view={{kind:'looks',asset,description:name}}/></div>
        <div className="glass-caption" aria-live="polite"><small>{isMix?t('Your combination','我的搭配'):t('Collection look','精选造型')}</small><strong>{name}</strong></div>
        <div className="glass-nav"><button aria-label={t('Previous mirror look','上一套镜中造型')} onClick={()=>turn(-1)}><ChevronLeft size={17}/></button><span>{isMix?tops.indexOf(selection.top)*skirts.length+skirts.indexOf(selection.skirt)+1:lookIndex+1} / {isMix?tops.length*skirts.length:catalog.looks.length}</span><button aria-label={t('Next mirror look','下一套镜中造型')} onClick={()=>turn(1)}><ChevronRight size={17}/></button></div>
      </div>
      <small className="mirror-drag"><Rotate3D size={14}/>{t('Drag the outfit to rotate','拖动服装可旋转查看')}</small>
    </div>
    <div className="fitting-controls">
      <div className="fitting-tabs" role="group" aria-label={t('Styling mode','搭配模式')}>
        <button aria-pressed={!isMix} onClick={()=>update({mode:'collection'})}>{t('Curated looks','精选造型')}</button>
        <button aria-pressed={isMix} onClick={startMix}>{t('Mix & match','自由搭配')}</button>
      </div>
      {isMix?<div className="piece-selectors">
        <fieldset><legend>{t('Top','上衣')}</legend><div className="fitting-options">{tops.map(key=><button key={key} aria-pressed={selection.top===key} onClick={()=>update({top:key})}><img src={still('items',key)} alt=""/><span>{catalog.itemName(key)}</span></button>)}</div></fieldset>
        <fieldset><legend>{t('Skirt','半身裙')}</legend><div className="fitting-options">{skirts.map(key=><button key={key} aria-pressed={selection.skirt===key} onClick={()=>update({skirt:key})}><img src={still('items',key)} alt=""/><span>{catalog.itemName(key)}</span></button>)}</div></fieldset>
      </div>:<div className="mirror-curated"><label htmlFor={selector}>{t('Choose a look','选择造型')}</label>
        <select id={selector} value={curated.key} onChange={e=>update({preset:e.target.value})}>{catalog.looks.map(look=><option key={look.key} value={look.key}>{look.name}</option>)}</select>
        <p className="mirror-occasion">{curated.occasion}</p>
        <div className="mirror-swatches">{curated.palette.map((color,i)=><i key={color+i} style={{backgroundColor:color}}/>)}<span>{curated.swatches.join(' / ')}</span></div>
      </div>}
      <div className="mirror-detail">
        <label>{t('Mirror display','镜面信息')}<select value={info} onChange={e=>setInfo(e.target.value)}>
          <option value="styling">{t('Styling notes','穿搭建议')}</option><option value="identity">{t('Garment identification','单品身份')}</option><option value="statistics">{t('Wardrobe statistics','衣橱统计')}</option>
        </select></label>
        {info==='identity'&&selectedPiece?<div className="mirror-record"><label>{t('Inspect a piece','选择单品')}<select value={selectedPiece.key} onChange={e=>setPieceKey(e.target.value)}>{items.map(key=><option value={key} key={key}>{catalog.itemName(key)}</option>)}</select></label><strong>{catalog.garmentId(selectedPiece)}</strong><p>{selectedPiece.material} · {selectedPiece.location}</p></div>:
        info==='statistics'?<div className="mirror-numbers"><span><b>{catalog.pieces.length}</b>{t('Archived pieces','已收录单品')}</span><span><b>{catalog.pieces.reduce((sum,p)=>sum+p.wears,0)}</b>{t('Recorded wears','累计穿着次数')}</span></div>:
        <><p>{brief}</p><ul>{items.map(key=><li key={key}>{catalog.itemName(key)}</li>)}</ul></>}
      </div>
    </div>
  </div>
}
