import { supportsWebGL } from '../scenes/webgl'
import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getCatalog, still } from './catalog'
import { useLanguage } from '../i18n/Language'

const LiveModelStage = lazy(() => import('./LiveModelStage'))

export type View = { kind: 'rail'; index: number; pulse: number; onPick: (i: number) => void } |
  { kind: 'items' | 'looks'; asset: string; description: string }

class Boundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.failed ? null : this.props.children }
}
function Poster({ view }: { view: View }) {
  const {lang,t} = useLanguage()
  const {scanned,itemName} = getCatalog(lang)
  if (view.kind==='rail') return <div className="ae-rail-poster">{scanned.map((p,i) => <button key={p.key} type="button" onClick={() => view.onPick(i)} aria-label={t('Scan '+p.name,'扫描'+p.name)}>
    <img loading="lazy" src={still('items',p.key)} alt={p.name}/>
  </button>)}</div>
  return <img className="ae-portrait-poster" loading="lazy" src={still(view.kind,view.asset)} alt={view.description || itemName(view.asset)}/>
}

export default function ModelStage({ view }: { view: View }) {
  const wrapper = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [readyKey, setReadyKey] = useState('')
  const [failed, setFailed] = useState(false)
  const key = view.kind==='rail' ? 'rail' : view.kind+view.asset
  const signalReady = useMemo(() => () => setReadyKey(key), [key])
  useEffect(() => {
    const element = wrapper.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      setNear(entry.isIntersecting)
      if (entry.isIntersecting && !supportsWebGL()) setFailed(true)
      if (!entry.isIntersecting) setReadyKey('')
    }, { rootMargin: '90px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const live = near && !failed && readyKey === key
  return <div ref={wrapper} className={'ae-model-stage '+(view.kind==='rail'?'ae-rail':'ae-portrait')} data-live={live}>
    {!live && <Poster view={view}/>}
    {near && !failed && <div className="ae-webgl" aria-hidden="true"><Boundary onError={() => setFailed(true)}>
      <Suspense fallback={null}><LiveModelStage view={view} onReady={signalReady}/></Suspense>
    </Boundary></div>}
  </div>
}
