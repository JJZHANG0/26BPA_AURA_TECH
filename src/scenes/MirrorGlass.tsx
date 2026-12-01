import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { still } from '../editorial/catalog'

interface Props { asset:string; name:string; chinese:boolean; onOpen:()=>void }

/** An illuminated portrait display sits directly on the glTF mirror's glass. */
export default function MirrorGlass({asset,name,chinese,onOpen}:Props) {
  const invalidate=useThree(state=>state.invalidate)
  const screen=useMemo(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=384; canvas.height=1256
    const texture=new CanvasTexture(canvas)
    texture.colorSpace=SRGBColorSpace
    return {canvas,texture}
  },[])
  useEffect(()=>()=>screen.texture.dispose(),[screen])
  useEffect(()=>{
    const ctx=screen.canvas.getContext('2d')
    if(!ctx) return
    let active=true
    function paint(photo?:HTMLImageElement) {
      if(!ctx || !active) return
      const {width:w,height:h}=screen.canvas
      ctx.clearRect(0,0,w,h)
      ctx.save()
      ctx.beginPath();ctx.roundRect(0,0,w,h,53);ctx.clip()
      const glass=ctx.createLinearGradient(0,0,w,h)
      glass.addColorStop(0,'rgba(58,54,67,.93)')
      glass.addColorStop(.43,'rgba(90,83,98,.76)')
      glass.addColorStop(1,'rgba(28,25,36,.93)')
      ctx.fillStyle=glass;ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#f8f0fa';ctx.font='500 23px sans-serif';ctx.fillText('A U R A',33,88)
      ctx.font='19px sans-serif';ctx.fillStyle='#d6c8e2';ctx.fillText(chinese?'智能试衣镜':'FITTING MIRROR',33,131)
      if(photo){
        const scale=Math.min((w-22)/photo.naturalWidth,800/photo.naturalHeight)
        const pw=photo.naturalWidth*scale,ph=photo.naturalHeight*scale
        ctx.drawImage(photo,(w-pw)/2,570-ph/2,pw,ph)
      }
      ctx.font='18px sans-serif';ctx.fillStyle='#d5c2df';ctx.fillText(chinese?'当前搭配':'CURRENT LOOK',32,982)
      ctx.fillStyle='#fff8ff';ctx.font='500 27px sans-serif'
      let line='',y=1030
      for(const token of chinese?[...name]:name.split(/(?<= )/)){
        if(line && ctx.measureText(line+token).width>w-64){ctx.fillText(line.trim(),32,y);line='';y+=36}
        line+=token
      }
      ctx.fillText(line.trim(),32,y)
      ctx.fillStyle='#dac9e8';ctx.fillRect(32,1145,w-64,1)
      ctx.font='19px sans-serif';ctx.fillText(chinese?'轻触镜面 · 更换搭配':'Touch to style',32,1190)
      ctx.restore()
      screen.texture.needsUpdate=true;invalidate()
    }
    paint()
    const photo=new Image()
    photo.onload=()=>paint(photo)
    photo.src=still('looks',asset)
    return ()=>{active=false;photo.onload=null}
  },[screen,asset,name,chinese,invalidate])
  return <group position={[1.80,.024,-.04]} rotation={[0,.055,0]}>
    <mesh name="Interactive mirror display" position={[0,.968,.052]} onClick={e=>{if(e.delta<6){e.stopPropagation();onOpen()}}}>
      <planeGeometry args={[.561,1.846]}/>
      <meshBasicMaterial map={screen.texture} transparent depthWrite={false} toneMapped={false}/>
    </mesh>
  </group>
}
