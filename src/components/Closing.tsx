import Brand from './Brand'
import { ArrowUp, Box } from 'lucide-react'
export default function Closing({onShowroom}:{onShowroom:()=>void}) {
  return <>
    <section id="closing" className="closing">
      <img src="images/aura-hero.webp" alt="AURA smart wardrobe and mirror in the product studio" loading="lazy"/>
      <div className="closing-shade"/>
      <div className="closing-copy"><div className="eyebrow"><span className="short-rule"/>The AURA ecosystem</div>
        <h2>Open your wardrobe.<br/><em>Discover a new you.</em></h2>
        <p>AURA brings intelligence, organization and personal style together.</p>
        <button className="primary-btn" onClick={onShowroom}><Box size={16}/>Explore the future of dressing</button></div>
    </section>
    <footer className="site-footer"><Brand/><span>The Intelligent Wardrobe.</span><a href="#overview">Back to top <ArrowUp size={14}/></a></footer>
  </>
}
