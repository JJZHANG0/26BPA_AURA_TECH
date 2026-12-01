import { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Product from './components/Product'
import Editorial from './editorial/Editorial'
import Closing from './components/Closing'
import Showroom from './components/Showroom'
import { LanguageProvider, useLanguage } from './i18n/Language'
import { MirrorProvider } from './mirror/MirrorState'

type Panel = 'wardrobe'|'mirror'|null
function Exhibition() {
  const [panel,setPanel]=useState<Panel>(null)
  const [returnToWardrobe,setReturnToWardrobe]=useState(false)
  const {t,choosing}=useLanguage()
  function openFittingRoom() {
    setReturnToWardrobe(panel==='wardrobe')
    setPanel('mirror')
  }
  function closePanel() {
    setPanel(panel==='mirror' && returnToWardrobe?'wardrobe':null)
    setReturnToWardrobe(false)
  }
  return <MirrorProvider openFittingRoom={openFittingRoom}>
    <a className="skip-link" href="#product">{t('Skip to product','跳至产品介绍')}</a>
    <Navbar onShowroom={()=>setPanel('wardrobe')}/>
    <main><Hero paused={!!panel || choosing}/><Product paused={!!panel || choosing}/><Editorial/><Closing onShowroom={()=>setPanel('wardrobe')}/></main>
    {panel && <Showroom mode={panel} onClose={closePanel}/>}
  </MirrorProvider>
}
export default function App() { return <LanguageProvider><Exhibition/></LanguageProvider> }
