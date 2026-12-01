import { useEffect, useRef, useState } from 'react'
import { Box, Menu, X } from 'lucide-react'
import Brand from './Brand'

const links = [['Overview', 'overview'], ['Technology', 'product'], ['Outfit Studio', 'studio'], ['Ecosystem', 'ecosystem']]

export default function Navbar({ onShowroom }: { onShowroom: () => void }) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('overview')
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const onScroll = () => {
      let selected = 'overview'
      for (const [, id] of links) {
        if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= window.innerHeight * 0.4) selected = id
      }
      setCurrent(selected)
    }
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    const outside = (event: PointerEvent) => { if (!header.current?.contains(event.target as Node)) setOpen(false) }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', close)
    window.addEventListener('pointerdown', outside)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('keydown', close); window.removeEventListener('pointerdown', outside) }
  }, [])
  return <header className="site-nav" ref={header}>
    <div className="nav-inner">
      <Brand/>
      <nav className={open ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation" id="primary-menu">
        {links.map(([name, id]) => <a key={id} className={id === current ? 'current' : ''} aria-current={id === current ? 'location' : undefined} onClick={() => setOpen(false)} href={'#' + id}>{name}</a>)}
      </nav>
      <div className="nav-actions">
        <button className="studio-link" onClick={() => { setOpen(false); onShowroom() }}><Box size={16}/> <span>3D Showroom</span></button>
        <button className="mobile-toggle icon-btn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="primary-menu" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      </div>
    </div>
  </header>
}
