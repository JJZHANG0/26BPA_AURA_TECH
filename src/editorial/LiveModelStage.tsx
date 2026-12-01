import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useLoader, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { gsap } from 'gsap'
import { scanned } from './catalog'
import type { View } from './ModelStage'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
function Lens({ rail }: { rail: boolean }) {
  const { camera, size, invalidate } = useThree()
  useLayoutEffect(() => {
    const ortho = camera as THREE.OrthographicCamera
    ortho.zoom = Math.min(size.width / (rail ? 5.65 : 2.85), size.height / (rail ? 3.35 : 3.22))
    ortho.updateProjectionMatrix()
    invalidate()
  }, [size, camera, rail, invalidate])
  return null
}
function StudioLight() {
  const { gl, scene, invalidate } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const map = pmrem.fromScene(room, .04)
    const previous = scene.environment
    scene.environment = map.texture
    scene.environmentIntensity = .32
    room.dispose()
    pmrem.dispose()
    invalidate()
    return () => { scene.environment = previous; map.dispose() }
  }, [gl, scene, invalidate])
  return <>
    <ambientLight intensity={.35} color="#ebe9f2"/>
    <directionalLight position={[-3, 3.8, 2.2]} color="#ffedda" intensity={2.05}/>
    <directionalLight position={[2.7, .4, 3]} color="#d5dfef" intensity={.66}/>
    <directionalLight position={[1.5, 2, -3]} color="#faebd9" intensity={1.55}/>
  </>
}
function Asset({ url, height, maxWidth, entering, glowing = false, onPick }: {
  url: string; height: number; maxWidth: number; entering?: boolean; glowing?: boolean; onPick?: () => void
}) {
  const { scene } = useLoader(GLTFLoader, url)
  const invalidate = useThree(s => s.invalidate)
  const animated = useRef<THREE.Group>(null!)
  const { object, scale, offset } = useMemo(() => {
    const object = scene.clone(true)
    const bounds = new THREE.Box3().setFromObject(object, true)
    const size = bounds.getSize(new THREE.Vector3())
    const center = bounds.getCenter(new THREE.Vector3())
    const scale = Math.min(height / Math.max(.001, size.y), maxWidth / Math.max(.001, size.x))
    return { object, scale, offset: center.multiplyScalar(-scale) }
  }, [scene, height, maxWidth])
  const outline = useMemo(() => {
    if (!glowing) return null
    const shell = object.clone(true)
    const material = new THREE.MeshBasicMaterial({ color: '#cab9ff', transparent: true, opacity: .62, side: THREE.BackSide, depthWrite: false })
    shell.traverse(node => { if (node instanceof THREE.Mesh) node.material = material })
    return { shell, material }
  }, [object, glowing])
  useEffect(() => () => outline?.material.dispose(), [outline])
  useLayoutEffect(() => {
    const group = animated.current
    if (!entering || reduced()) return
    const timeline = gsap.timeline({ onUpdate: invalidate })
    timeline.fromTo(group.rotation, { y: -.48 }, { y: .035, duration: .86, ease: 'power3.out' }, 0)
      .fromTo(group.position, { x: .18, y: -.13 }, { x: 0, y: 0, duration: .74, ease: 'power2.out' }, 0)
    return () => { timeline.kill() }
  }, [object, entering, invalidate])
  return <group ref={animated} onClick={onPick ? event => {
    if (event.delta < 8) { event.stopPropagation(); onPick() }
  } : undefined}>
    <primitive object={object} position={offset} scale={scale} dispose={null}/>
    {outline && <group scale={1.018}><primitive object={outline.shell} position={offset} scale={scale} dispose={null}/></group>}
  </group>
}
function Rod({ from, to, radius, color }: { from: [number,number,number]; to: [number,number,number]; radius: number; color: string }) {
  const a = new THREE.Vector3(...from)
  const b = new THREE.Vector3(...to)
  const delta = b.clone().sub(a)
  const orient = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), delta.clone().normalize())
  return <mesh position={a.addScaledVector(delta,.5)} quaternion={orient}>
    <cylinderGeometry args={[radius,radius,delta.length(),16]}/><meshStandardMaterial color={color} metalness={.78} roughness={.3}/>
  </mesh>
}
function ScanWave({ revision }: { revision: number }) {
  const ref = useRef<THREE.Group>(null!)
  const invalidate = useThree(s => s.invalidate)
  useEffect(() => {
    if (!revision || reduced()) return
    const target = ref.current
    const wave = gsap.timeline({ onUpdate: invalidate, onComplete: () => { target.visible = false; invalidate() } })
    target.visible = true
    wave.fromTo(target.position, { y: .97 }, { y: -.98, duration: 1.05, ease: 'sine.inOut' })
    return () => { wave.kill() }
  }, [revision, invalidate])
  return <group ref={ref} visible={false} scale={[1,.65,.44]}>
    <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.78,.009,8,90]}/><meshBasicMaterial color="#d3c6ff" toneMapped={false}/></mesh>
    {Array.from({length: 18}, (_, i) => <mesh key={i} position={[Math.cos(i*2.4)*.80,(i%4)*.035,Math.sin(i*2.4)*.8]}>
      <sphereGeometry args={[.013,5,4]}/><meshBasicMaterial color="#c8b9ff" toneMapped={false}/>
    </mesh>)}
  </group>
}
function Rail({ view }: { view: Extract<View, {kind: 'rail'}> }) {
  return <group position={[0, -.04, 0]}>
    <Rod from={[-3.4,1.23,-.13]} to={[3.4,1.23,-.13]} radius={.032} color="#ae9b80"/>
    {scanned.map(({ key }, i) => <group key={key} position={[(i-1)*1.68,0,0]} rotation={[0, -.17+(i-1)*.06,0]}>
      <Rod from={[0,1.24,-.12]} to={[0,.83,-.02]} radius={.013} color="#a78c70"/>
      <Rod from={[0,.93,-.03]} to={[-.53,.64,-.02]} radius={.039} color="#776047"/>
      <Rod from={[0,.93,-.03]} to={[.53,.64,-.02]} radius={.039} color="#776047"/>
      <group position={[0,i===2?-.27:0,-.02]}><Asset url={'models/items/'+key+'.glb'} height={i===2?2.33:1.89} maxWidth={1.47} glowing={view.index===i && view.pulse>0} onPick={() => view.onPick(i)}/></group>
      {view.index===i && <ScanWave revision={view.pulse}/>}
    </group>)}
  </group>
}
function Content({ view, onReady }: { view: View; onReady: () => void }) {
  useEffect(onReady, [onReady])
  return <>
    <Lens rail={view.kind==='rail'}/><StudioLight/>
    {view.kind==='rail' ? <Rail view={view}/> : <Asset key={view.asset} url={'models/'+view.kind+'/'+view.asset+'.glb'} entering height={2.79} maxWidth={2.53}/>}
    {view.kind!=='rail' && <OrbitControls makeDefault enablePan={false} enableZoom={false} enableDamping={false} rotateSpeed={.57} minPolarAngle={Math.PI*.33} maxPolarAngle={Math.PI*.65}/>}
  </>
}

export default function LiveModelStage({ view, onReady }: { view: View; onReady: () => void }) {
  return <Canvas orthographic frameloop="demand" dpr={[1,1.6]} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    camera={{ position: [0,.06,5], near:.01, far:50 }}>
    <Suspense fallback={null}><Content view={view} onReady={onReady}/></Suspense>
  </Canvas>
}
