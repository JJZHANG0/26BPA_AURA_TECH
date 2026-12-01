import {useLanguage} from '../i18n/Language'
export default function Brand() {
  const {t}=useLanguage()
  return <a className="brand" href="#overview" aria-label={t('AURA home','AURA 首页')}>
    <svg aria-hidden="true" viewBox="0 0 44 37" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M2 33 21.9 2 42 33M9.5 33 22 13.6 34.5 33M17.5 33l4.5-7 4.5 7"/></svg>
    <span>AURA</span>
  </a>
}
