import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Box, DoorOpen, DoorClosed, RotateCcw, Minus, Plus, Rotate3D } from 'lucide-react'
import SceneBoundary from './SceneBoundary'
import { focusPoints } from '../scenes/features'
import { supportsWebGL } from '../scenes/webgl'

const Wardrobe = lazy(() => import('../scenes/WardrobeScene'))

export function SceneLoading() {
  return <div className="scene-loading" role="status"><span>AURA</span><small>Preparing your wardrobe…</small><i/></div>
}

export default function Viewer({ feature, onSelect, onReset }: { feature?: number | null; onSelect?: (n: number) => void; onReset?: () => void }) {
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
      <div className="viewer-info"><Box size={14}/>{feature != null ? focusPoints[feature].title : 'Interactive model'}</div>
      <div className="viewer-actions">
        <button className="pill-action" onClick={() => setOpen(!open)}>{open ? <DoorClosed size={16}/> : <DoorOpen size={16}/>} {open ? 'Close doors' : 'Open doors'}</button>
        <div className="viewer-tools">
          <button title="Zoom out" aria-label="Zoom out" onClick={()=>setZoom(z=>({step:z.step+1,direction:-1}))}><Minus/></button>
          <button title="Zoom in" aria-label="Zoom in" onClick={()=>setZoom(z=>({step:z.step+1,direction:1}))}><Plus/></button>
          <button title="Change viewing angle" aria-label="Change viewing angle" onClick={()=>{onReset?.();setAngle(a=>a+Math.PI/2)}}><Rotate3D/></button>
          <button title="Reset view" aria-label="Reset view" onClick={()=>{onReset?.();setAngle(a=>a===0?Math.PI*2:0);setOpen(true);setZoom({step:0,direction:0})}}><RotateCcw/></button>
        </div>
      </div>
    </>}
  </div>
}

function ViewerFallback({feature,onFail}:{feature?: number|null;onFail:()=>void}) {
  useEffect(onFail,[onFail])
  return <div className="model-fallback"><img src={feature===4?'images/aura-mirror.webp':'images/aura-editorial.webp'} alt="Studio photograph of the AURA wardrobe"/><p>Product still · Interactive 3D requires WebGL</p></div>
}
