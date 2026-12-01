import { useEffect, useRef } from 'react'
import { X, Move } from 'lucide-react'
import Viewer from './Viewer'

export default function Showroom({onClose}:{onClose:()=>void}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = ref.current
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null
    element?.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {document.body.style.overflow=previous;element?.close();active?.focus({preventScroll:true})}
  }, [])
  return <dialog className="showroom" ref={ref} onCancel={e=>{e.preventDefault();onClose()}} aria-labelledby="showroom-title">
    <header><div><span className="eyebrow">AURA / PRODUCT EXPERIENCE</span><h2 id="showroom-title">3D Showroom</h2></div><button autoFocus className="icon-btn" aria-label="Close showroom" onClick={onClose}><X/></button></header>
    <Viewer/>
    <footer><Move size={15}/> Drag to rotate · Pinch or scroll to zoom</footer>
  </dialog>
}
