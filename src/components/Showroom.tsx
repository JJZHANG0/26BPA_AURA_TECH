import { useEffect, useRef } from 'react'
import { X, Move, Languages } from 'lucide-react'
import Viewer from './Viewer'
import { MirrorAtelier } from '../mirror/MirrorAtelier'
import { useLanguage } from '../i18n/Language'

export default function Showroom({mode,onClose}:{mode:'wardrobe'|'mirror';onClose:()=>void}) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const {t,lang,chooseLanguage}=useLanguage()
  const mirror=mode==='mirror'
  useEffect(() => {
    const element = ref.current
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null
    element?.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {document.body.style.overflow=previous;element?.close();active?.focus({preventScroll:true})}
  }, [])
  useEffect(()=>{heading.current?.focus({preventScroll:true})},[mode])
  return <dialog className={'showroom'+(mirror?' fitting-dialog':'')} ref={ref} onCancel={e=>{e.preventDefault();onClose()}} aria-labelledby="showroom-title">
    <header><div><span className="eyebrow">{t('AURA / PRODUCT EXPERIENCE','AURA / 产品体验')}</span><h2 id="showroom-title" tabIndex={-1} ref={heading}>{mirror?t('Smart fitting mirror','智能试衣镜'):t('3D Showroom','3D 展厅')}</h2></div><div className="showroom-header-actions"><button className="language-switch" aria-label={t('Select language','选择语言')} onClick={chooseLanguage}><Languages size={16}/>{lang==='zh'?'中文':'EN'}</button><button className="icon-btn" aria-label={t('Close view','关闭当前视图')} onClick={onClose}><X/></button></div></header>
    {mirror?<MirrorAtelier/>:<><Viewer/><footer><Move size={15}/>{t('Select a new garment to try its look · Drag to rotate · Pinch or scroll to zoom','轻触新款衣物试搭 · 拖动旋转 · 双指或滚轮缩放')}</footer></>}
  </dialog>
}
