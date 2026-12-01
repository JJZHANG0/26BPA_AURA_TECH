import { useEffect, useRef, useState } from 'react'
import { Box, Languages, Menu, X } from 'lucide-react'
import Brand from './Brand'
import { useLanguage } from '../i18n/Language'
import { useMirror } from '../mirror/MirrorState'

const links = [['Overview','概览','overview'], ['Technology','技术','product'], ['Outfit Studio','穿搭工作室','studio'], ['Ecosystem','生态系统','ecosystem']]
export default function Navbar({ onShowroom }: { onShowroom: () => void }) {
  const {lang,t,chooseLanguage}=useLanguage()
  const {openFittingRoom}=useMirror()
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('overview')
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const onScroll = () => {
      let selected = 'overview'
      for (const [, , id] of links) {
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
      <nav className={open ? 'nav-links is-open' : 'nav-links'} aria-label={t('Main navigation','主导航')} id="primary-menu">
        {links.map(([name,zh,id]) => <a key={id} className={id === current ? 'current' : ''} aria-current={id === current ? 'location' : undefined} onClick={() => setOpen(false)} href={'#' + id}>{t(name,zh)}</a>)}
        <button className="nav-mirror" onClick={()=>{setOpen(false);openFittingRoom()}}>{t('Fitting mirror','试衣镜')}</button>
      </nav>
      <div className="nav-actions">
        <button className="language-switch" onClick={()=>{setOpen(false);chooseLanguage()}} aria-label={t('Select language','选择语言')}><Languages size={16}/>{lang==='zh'?'中文':'EN'}</button>
        <button className="studio-link" onClick={() => { setOpen(false); onShowroom() }}><Box size={16}/> <span>{t('3D Showroom','3D 展厅')}</span></button>
        <button className="mobile-toggle icon-btn" aria-label={open ? t('Close menu','关闭菜单') : t('Open menu','打开菜单')} aria-expanded={open} aria-controls="primary-menu" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      </div>
    </div>
  </header>
}
