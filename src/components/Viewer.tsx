import {useLanguage} from '../i18n/Language'
import {useMirror} from '../mirror/MirrorState'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Box, DoorOpen, DoorClosed, RotateCcw, Minus, Plus, Rotate3D, ScanFace } from 'lucide-react'
import SceneBoundary from './SceneBoundary'
import { focusPoints } from '../scenes/features'
import { supportsWebGL } from '../scenes/webgl'

const Wardrobe = lazy(() => import('../scenes/WardrobeScene'))

export function SceneLoading() {
  const {t}=useLanguage()
  return <div className="scene-loading" role="status"><span>AURA</span><small>{t('Preparing your wardrobe…','正在准备你的衣柜…')}</small><i/></div>
}

export default function Viewer({ feature, onSelect, onReset }: { feature?: number | null; onSelect?: (n: number) => void; onReset?: () => void }) {
  const {t}=useLanguage()
  const {openFittingRoom,selection,update}=useMirror()
  const [open, setOpen] = useState(true)
  const [angle, setAngle] = useState(0)
  const [zoom, setZoom] = useState({step:0,direction:0})
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(() => !supportsWebGL())
  const onReady = useCallback(() => setReady(true),[])
  const fail = useCallback(() => setFailed(true),[])
  return <div className="model-viewer">
    {failed ? <ViewerFallback feature={feature} onFail={fail}/> : <SceneBoundary fallback={<ViewerFallback feature={feature} onFail={fail}/>}>
      <Suspense fallback={null}><Wardrobe open={open} feature={feature} onSelect={onSelect} angle={angle} zoom={zoom} onReady={onReady}/></Suspense>
    </SceneBoundary>}
    {!ready && !failed && <SceneLoading/>}
    {ready && !failed && <>
      <div className="viewer-info"><Box size={14}/>{feature != null ? t(focusPoints[feature].title,focusPoints[feature].zhTitle) : t('Interactive model','互动模型')}
        <select className="rail-choice" aria-label={t('Hanging collection','挂装系列')} value={selection.rail} onChange={e=>update({rail:e.target.value==='atelier'?'atelier':'signature'})}>
          <option value="atelier">{t('New womenswear','女装新作')}</option><option value="signature">{t('Original collection','经典系列')}</option>
        </select></div>
      <div className="viewer-actions">
        <div className="viewer-primary"><button className="pill-action" onClick={() => setOpen(!open)}>{open ? <DoorClosed size={16}/> : <DoorOpen size={16}/>} {open ? t('Close doors','关门') : t('Open doors','开门')}</button><button className="pill-action mirror-open" onClick={openFittingRoom}><ScanFace size={16}/>{t('Fitting mirror','试衣镜')}</button></div>
        <div className="viewer-tools">
          <button title={t('Zoom out','缩小')} aria-label={t('Zoom out','缩小')} onClick={()=>setZoom(z=>({step:z.step+1,direction:-1}))}><Minus/></button>
          <button title={t('Zoom in','放大')} aria-label={t('Zoom in','放大')} onClick={()=>setZoom(z=>({step:z.step+1,direction:1}))}><Plus/></button>
          <button title={t('Change viewing angle','切换视角')} aria-label={t('Change viewing angle','切换视角')} onClick={()=>{onReset?.();setAngle(a=>a+Math.PI/2)}}><Rotate3D/></button>
          <button title={t('Reset view','重置视角')} aria-label={t('Reset view','重置视角')} onClick={()=>{onReset?.();setAngle(a=>a===0?Math.PI*2:0);setOpen(true);setZoom({step:0,direction:0})}}><RotateCcw/></button>
        </div>
      </div>
    </>}
  </div>
}

function ViewerFallback({feature,onFail}:{feature?: number|null;onFail:()=>void}) {
  const {t}=useLanguage()
  const {openFittingRoom}=useMirror()
  useEffect(onFail,[onFail])
  return <div className="model-fallback"><img src={feature===4?'images/aura-mirror.webp':'images/aura-editorial.webp'} alt={t('Studio photograph of the AURA wardrobe','AURA 衣柜影棚渲染图')}/><p>{t('Product still · Interactive 3D requires WebGL','产品静态视图 · 三维互动需要 WebGL')} <button className="text-link" onClick={openFittingRoom}>{t('Open fitting mirror','进入试衣镜')}</button></p></div>
}
