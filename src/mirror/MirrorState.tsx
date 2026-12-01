import { createContext, useContext, useState, type ReactNode } from 'react'
import { getCatalog } from '../editorial/catalog'
import { useLanguage } from '../i18n/Language'

export const tops = ['blouse','wraptop'] as const
export const skirts = ['leather','midi','skirt'] as const
type Top = typeof tops[number]
type Skirt = typeof skirts[number]
type Mode = 'collection'|'mix'
interface MirrorSelection {
  rail:'signature'|'atelier'; mode:Mode; preset:string; top:Top; skirt:Skirt
}
interface MirrorContext {
  selection:MirrorSelection
  update:(patch:Partial<MirrorSelection>)=>void
  openFittingRoom:()=>void
}
const Context=createContext<MirrorContext|null>(null)
export function MirrorProvider({children,openFittingRoom}:{children:ReactNode;openFittingRoom:()=>void}) {
  const [selection,setSelection]=useState<MirrorSelection>({rail:'atelier',mode:'collection',preset:'ruby-evening',top:'blouse',skirt:'leather'})
  return <Context.Provider value={{selection,update:patch=>setSelection(prev=>({...prev,...patch})),openFittingRoom}}>{children}</Context.Provider>
}
export function useMirror() {
  const context=useContext(Context)
  if(!context)throw new Error('MirrorProvider required')
  const {lang,t}=useLanguage()
  const catalog=getCatalog(lang)
  const {selection}=context
  const curated=catalog.looks.find(look=>look.key===selection.preset) ?? catalog.looks[0]
  const mixed=selection.mode==='mix'
  const asset=mixed?`mix-${selection.top}-${selection.skirt}`:curated.key
  const name=mixed?`${catalog.itemName(selection.top)} × ${catalog.itemName(selection.skirt)}`:curated.name
  const items=mixed?[selection.top,selection.skirt,'blackheels']:[...curated.items]
  const brief=mixed?t('A two-piece look finished with black heels.', '上衣与裙装自由组合，以黑色高跟鞋收尾。'):curated.desc
  return {...context,catalog,curated,asset,name,items,brief}
}
