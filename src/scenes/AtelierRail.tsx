import { useLayoutEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Group, Mesh, type Object3D } from 'three'

// The source nodes define the existing hanger positions, rotations and shoulder heights.
const fittings = [
  { hanger:'GARMENT_Dress_Cream', item:'ruby', preset:'ruby-evening' },
  { hanger:'GARMENT_Skirt_Pleated', item:'leather', preset:'mix-blouse-leather' },
  { hanger:'GARMENT_Shirt_White', item:'blouse', preset:'mix-blouse-leather' },
  { hanger:'GARMENT_Knit_Oat', item:'wraptop', preset:'mix-wraptop-skirt' },
  { hanger:'GARMENT_Trousers_Black', item:'midi', preset:'mix-wraptop-midi' }
]
const urls=fittings.map(f=>'models/items/'+f.item+'.glb')

export function AtelierRail({root}:{root:Group}) {
  const files=useGLTF(urls)
  const invalidate=useThree(state=>state.invalidate)
  useLayoutEffect(()=>{
    const mounted:{original:Object3D; addition:Group; parent:Object3D}[]=[]
    for(const [i,fitting] of fittings.entries()) {
      const original=root.getObjectByName(fitting.hanger)
      if(!original?.parent) continue
      const addition=files[i].scene.clone(true)
      addition.position.copy(original.position)
      addition.quaternion.copy(original.quaternion)
      addition.scale.copy(original.scale)
      addition.traverse(node=>{if(node instanceof Mesh){node.castShadow=true;node.receiveShadow=true}})
      addition.userData.outfit=fitting.preset
      const parent=original.parent
      original.removeFromParent()
      parent.add(addition)
      mounted.push({original,addition,parent})
    }
    invalidate()
    return ()=>{for(const {original,addition,parent} of mounted){addition.removeFromParent();parent.add(original)}invalidate()}
  },[root, files, invalidate])
  return null
}

export function pickedLook(object:Object3D) {
  for(let node:Object3D|null=object;node;node=node.parent) {
    if(typeof node.userData.outfit==='string') return node.userData.outfit
  }
}
