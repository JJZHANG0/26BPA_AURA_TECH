import { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Product from './components/Product'
import Editorial from './editorial/Editorial'
import Closing from './components/Closing'
import Showroom from './components/Showroom'

export default function App() {
  const [showroom, setShowroom] = useState(false)
  return <>
    <a className="skip-link" href="#product">Skip to product</a>
    <Navbar onShowroom={()=>setShowroom(true)}/>
    <main><Hero paused={showroom}/><Product paused={showroom}/><Editorial/><Closing onShowroom={()=>setShowroom(true)}/></main>
    {showroom && <Showroom onClose={()=>setShowroom(false)}/>}
  </>
}
