import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Html, OrbitControls, useGLTF } from '@react-three/drei'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { OrbitControls as Controls } from 'three-stdlib'
import * as THREE from 'three'
import gsap from 'gsap'
import { AtelierRail, pickedLook } from './AtelierRail'
import MirrorGlass from './MirrorGlass'
import { useMirror } from '../mirror/MirrorState'
import { useLanguage } from '../i18n/Language'
import { focusPoints, type Triple } from './features'

interface Props {
  open: boolean
  feature?: number | null
  onSelect?: (feature: number) => void
  zoom?: { step: number; direction: number }
  angle?: number
  onReady?: () => void
  atelierRail?:boolean
  onPickLook?:(look:string)=>void
  mirror?: {asset:string; name:string; chinese:boolean; onOpen:()=>void}
}
const MODEL = 'models/AURA_Wardrobe_LowPoly.glb'
const quick = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function StudioLight() {
  const { gl, scene, invalidate } = useThree()
  useLayoutEffect(() => {
    const generator = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const env = generator.fromScene(room, .035)
    scene.environment = env.texture
    scene.environmentIntensity = .62
    room.dispose()
    generator.dispose()
    invalidate()
    return () => { scene.environment = null; env.dispose() }
  }, [gl, scene, invalidate])
  return <>
    <hemisphereLight args={['#fff1e4','#38333d',.72]}/>
    <directionalLight position={[-2.8,5,4.8]} intensity={2.4} color="#fff0dc" castShadow shadow-mapSize={[1024,1024]} shadow-normalBias={.012} shadow-bias={-.0004} shadow-camera-left={-3.5} shadow-camera-right={3.5} shadow-camera-top={3.5} shadow-camera-bottom={-3.5}/>
    <directionalLight position={[3,2,-1]} intensity={1.7} color="#beb9dc"/>
    <directionalLight position={[0,2.1,3.5]} intensity={.45} color="#fae0c9"/>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow position={[0,-.008,0]}><planeGeometry args={[200,200]}/><meshStandardMaterial color="#26232a" metalness={.25} roughness={.59}/></mesh>
  </>
}

function Assembly({ open, feature, onSelect, onReady, mirror, atelierRail, onPickLook }: Props) {
  const { scene: source } = useGLTF(MODEL)
  const invalidate = useThree(s => s.invalidate)
  const model = useMemo(() => {
    const root = source.clone(true)
    const surfaces: { object: THREE.Mesh; material: THREE.MeshStandardMaterial; color: THREE.Color; glow: THREE.Color; power: number; label: string }[] = []
    root.traverse(node => {
      if (!(node instanceof THREE.Mesh)) return
      let label = node.name
      for (let parent = node.parent; parent && parent !== root; parent = parent.parent) label += ' ' + parent.name
      const copy = (m: THREE.Material) => {
        if (!(m instanceof THREE.MeshStandardMaterial)) return m
        const mat = m.clone()
        if (/mirror/i.test(label) && /Etched warm lettering/i.test(mat.name)) mat.visible=false
        surfaces.push({ object:node, material:mat, color:mat.color.clone(), glow:mat.emissive.clone(), power:mat.emissiveIntensity, label:label+' '+mat.name })
        return mat
      }
      node.material = Array.isArray(node.material) ? node.material.map(copy) : copy(node.material)
      node.castShadow = true
      node.receiveShadow = true
    })
    return {root,surfaces}
  }, [source])
  const light = useRef<THREE.PointLight>(null)
  useEffect(() => {
    onReady?.()
  }, [model, onReady])
  useEffect(() => () => model.surfaces.forEach(x => x.material.dispose()), [model])
  useLayoutEffect(() => {
    const timeline = gsap.timeline({onUpdate:invalidate})
    const left = model.root.getObjectByName('AURA_LeftDoor')
    const right = model.root.getObjectByName('AURA_RightDoor')
    const duration = quick() ? 0 : 1.45
    if (left) timeline.to(left.rotation, { y:open ? -1.83 : 0, duration, ease:'power2.inOut' },0)
    if (right) timeline.to(right.rotation, { y:open ? 1.83 : 0, duration, ease:'power2.inOut' },0)
    for (const [name, rotation] of [['AURA_LeftFold',3.5685],['AURA_RightFold',-3.5685]] as const) {
      const fold = model.root.getObjectByName(name)
      if (fold) timeline.to(fold.rotation, {y:open ? rotation : 0, duration,ease:'power2.inOut'},0)
    }
    if (light.current) timeline.to(light.current, { intensity:open ? 1.5 : .08, duration },0)
    invalidate()
    return () => {timeline.kill()}
  }, [open,model,invalidate])
  useEffect(() => {
    const selected = feature != null ? focusPoints[feature] : null
    for (const {material, label, color, glow, power} of model.surfaces) {
      material.color.copy(color)
      material.emissive.copy(glow)
      material.emissiveIntensity = power
      if (!selected) continue
      if (selected.match.test(label)) {
        material.emissive.lerp(new THREE.Color('#a890d7'), .55)
        material.emissiveIntensity = Math.max(.18,power * .65)
      } else material.color.multiplyScalar(.73)
    }
    invalidate()
  }, [feature, model, invalidate])
  return <>
    <primitive object={model.root} onClick={(event:import('@react-three/fiber').ThreeEvent<MouseEvent>)=>{
      if(event.delta>5)return
      // Only the first visible surface can be selected through this assembly.
      event.stopPropagation()
      if(!open || !atelierRail) return
      const look=pickedLook(event.object)
      if(look) onPickLook?.(look)
    }}/>
    {atelierRail && <Suspense fallback={null}><AtelierRail root={model.root}/></Suspense>}
    {mirror && <MirrorGlass {...mirror}/>}
    <pointLight ref={light} position={[0,2.15,.4]} color="#ffdfae" intensity={.1} distance={3}/>
    {onSelect && focusPoints.map((item, i) => (feature == null || feature === i) && <Html key={item.title} position={item.point} center zIndexRange={[5,1]}>
      <button aria-label={mirror?.chinese?'查看'+item.zhTitle:'Inspect '+item.title} title={mirror?.chinese?item.zhTitle:item.title} className={'point-marker '+(feature === i ? 'selected':'')} onClick={() => onSelect(i)}>{String(i+1).padStart(2,'0')}</button>
    </Html>)}
  </>
}

function CameraRig({ feature, zoom, angle = 0 }: Props) {
  const {camera, size, invalidate} = useThree()
  const controls = useRef<Controls>(null)
  useLayoutEffect(() => {
    const orbit = controls.current
    if (!orbit) return
    const aspect = size.width / size.height
    const fit = Math.max(1,1.5/aspect)
    const point: Triple = feature != null ? focusPoints[feature].point : [.35,1.12,.04]
    const eye: Triple = feature != null ? [...focusPoints[feature].eye] : [1.9 + Math.sin(angle) * 2.8,1.67,5.4 + (1-Math.cos(angle))*.4]
    const position = new THREE.Vector3(...eye).sub(new THREE.Vector3(...point)).multiplyScalar(fit).add(new THREE.Vector3(...point))
    const tl = gsap.timeline({ defaults: {duration:quick() ? 0 : .95,ease:'power3.inOut'}, onUpdate: () => {orbit.update();invalidate()} })
    tl.to(camera.position,{x:position.x,y:position.y,z:position.z},0)
    tl.to(orbit.target,{x:point[0],y:point[1],z:point[2]},0)
    // Let a new drag take control immediately during a camera move.
    const interrupt = () => { tl.kill() }
    orbit.addEventListener('start',interrupt)
    return () => {tl.kill();orbit.removeEventListener('start',interrupt)}
  }, [camera, size.width, size.height, feature, angle, invalidate])
  useEffect(() => {
    if (!zoom?.step || !controls.current) return
    const target = controls.current.target
    const offset = camera.position.clone().sub(target)
    offset.setLength(THREE.MathUtils.clamp(offset.length()*(zoom.direction > 0 ? .79 : 1.26), .55, 11))
    const dest = offset.add(target)
    const tween = gsap.to(camera.position, {x:dest.x,y:dest.y,z:dest.z,duration:quick()?0:.3,onUpdate:()=>{controls.current?.update();invalidate()}})
    return () => {tween.kill()}
  }, [zoom,camera,invalidate])
  return <OrbitControls ref={controls} makeDefault target={[.35,1.12,.04]} enablePan={false} enableDamping minDistance={.55} maxDistance={11} maxPolarAngle={Math.PI*.493} minPolarAngle={.42} rotateSpeed={.63}/>
}

export default function WardrobeScene(props: Props) {
  const {asset,name,selection,update,openFittingRoom}=useMirror()
  const {lang}=useLanguage()
  return <Canvas shadows frameloop="demand" dpr={[1,1.6]} camera={{position:[2.5,1.92,6.9],fov:34,near:.025,far:90}}
    gl={{antialias:true,powerPreference:'high-performance',toneMapping:THREE.ACESFilmicToneMapping}} onCreated={({gl})=>{gl.toneMappingExposure=.96}}>
    <color attach="background" args={['#302d34']}/><fog attach="fog" args={['#302d34',5,19]}/>
    <StudioLight/>
    <Suspense fallback={null}><Assembly {...props} atelierRail={selection.rail==='atelier'} onPickLook={preset=>{update({mode:'collection',preset});openFittingRoom()}} mirror={{asset,name,chinese:lang==='zh',onOpen:openFittingRoom}}/><CameraRig {...props}/></Suspense>
  </Canvas>
}
