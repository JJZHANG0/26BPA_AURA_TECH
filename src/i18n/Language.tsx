import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronRight, X } from 'lucide-react'

export type Language = 'en' | 'zh'
interface LanguageContext {
  lang: Language
  t: (english: string, chinese: string) => string
  choosing: boolean
  chooseLanguage: () => void
}
const Context = createContext<LanguageContext | null>(null)
const preferenceKey = 'aura-language'
function readPreference(): Language | null {
  try {
    const value = localStorage.getItem(preferenceKey)
    return value === 'en' || value === 'zh' ? value : null
  } catch { return null }
}
export function useLanguage() {
  const state = useContext(Context)
  if (!state) throw new Error('LanguageProvider required')
  return state
}
export function LanguageProvider({ children }: {children:ReactNode}) {
  const [saved,setSaved] = useState(readPreference)
  const [lang,setLang] = useState<Language>(()=>saved ?? (navigator.language.startsWith('zh')?'zh':'en'))
  const [choosing,setChoosing] = useState(!saved)
  const t = (en:string,zh:string)=>lang==='zh'?zh:en
  useLayoutEffect(()=>{
    document.documentElement.lang = lang==='zh'?'zh-CN':'en'
    document.title = lang==='zh'?'AURA 智能衣柜':'AURA — The Intelligent Wardrobe'
    document.querySelector('meta[name=description]')?.setAttribute('content', lang==='zh'?'走进 AURA 智能衣柜，识别衣物、探索穿搭，在智能试衣镜中自由搭配。':'Explore the AURA intelligent wardrobe, identify garments and style your own looks in the interactive smart mirror.')
  },[lang])
  function select(next:Language) {
    try {localStorage.setItem(preferenceKey,next)} catch { /* Keep the selection for this visit. */ }
    setSaved(next);setLang(next);setChoosing(false)
  }
  return <Context.Provider value={{lang,t,choosing,chooseLanguage:()=>setChoosing(true)}}>
    {children}
    {choosing && <LanguageDialog saved={saved} select={select} close={()=>setChoosing(false)}/>}
  </Context.Provider>
}
function LanguageDialog({saved,select,close}:{saved:Language|null;select:(lang:Language)=>void;close:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const dialog=ref.current
    const active=document.activeElement instanceof HTMLElement?document.activeElement:null
    const overflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    dialog?.showModal()
    return ()=>{dialog?.close();document.body.style.overflow=overflow;active?.focus({preventScroll:true})}
  },[])
  return <dialog ref={ref} className="language-dialog" aria-labelledby="language-title" onCancel={e=>{e.preventDefault();if(saved)close()}}>
    <div className="language-layout">
      <div className="language-art" aria-hidden="true"><img src="images/aura-editorial.webp" alt=""/><span>A U R A</span></div>
      <div className="language-options">
        {saved && <button className="language-close" aria-label="Close / 关闭" onClick={close}><X size={18}/></button>}
        <h2 id="language-title"><span lang="en">Select your language</span><small lang="zh-CN">选择展示语言</small></h2>
        <button lang="zh-CN" onClick={()=>select('zh')}><span>简体中文</span><ChevronRight size={17}/></button>
        <button lang="en" onClick={()=>select('en')}><span>English</span><ChevronRight size={17}/></button>
      </div>
    </div>
  </dialog>
}
