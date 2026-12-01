import {useLanguage} from '../i18n/Language'
import Brand from './Brand'
import { ArrowUp, Box } from 'lucide-react'
export default function Closing({onShowroom}:{onShowroom:()=>void}) {
  const {t}=useLanguage()
  return <>
    <section id="closing" className="closing">
      <img src="images/aura-hero.webp" alt={t('AURA smart wardrobe and mirror in the product studio','影棚中的 AURA 智能衣柜与试衣镜')} loading="lazy"/>
      <div className="closing-shade"/>
      <div className="closing-copy"><div className="eyebrow"><span className="short-rule"/>{t('The AURA ecosystem','AURA 智能生态')}</div>
        <h2>{t('Open your wardrobe.','打开衣柜，')}<br/><em>{t('Discover a new you.','发现新的自己。')}</em></h2>
        <p>{t('AURA brings intelligence, organization and personal style together.','让收纳井然有序，让穿搭更有自己的风格。')}</p>
        <button className="primary-btn" onClick={onShowroom}><Box size={16}/>{t('Explore the future of dressing','探索未来穿衣方式')}</button></div>
    </section>
    <footer className="site-footer"><Brand/><span>{t('The Intelligent Wardrobe.','智能衣柜')}</span><a href="#overview">{t('Back to top','回到顶部')} <ArrowUp size={14}/></a></footer>
  </>
}
