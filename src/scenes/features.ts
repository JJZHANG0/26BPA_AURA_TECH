export type Triple = [number, number, number]
export type Focus = { title: string; zhTitle: string; text: string; zhText: string; point: Triple; eye: Triple; match: RegExp }
export const focusPoints: Focus[] = [
  {zhTitle:'智能挂衣杆', zhText:'独立衣架让每件衣物都清晰可见，也让数字档案与挂放位置一一对应。', title:'Intelligent Garment Rail', text:'Individual hangers keep each piece visible and pair its digital record with a place on the rail.', point:[-.68,1.99,.03], eye:[-1.05,1.7,2.24], match:/rail|hanger/i},
  {zhTitle:'RFID 衣物识别', zhText:'衣物入柜时，内置读写器识别标签，更新对应的衣物档案。', title:'RFID Identification System', text:'A discreet reader recognizes a tagged garment as it enters the wardrobe and updates its record.', point:[.343,1.25,.312], eye:[.48,1.33,1.05], match:/SmartPanel|rfid|sensor|scanner/i},
  {zhTitle:'智能收纳隔层', zhText:'分隔抽屉和开放式层板，为配饰与折叠针织衫各留一处位置。', title:'Smart Storage Compartments', text:'Divided drawers and open shelves give delicate accessories and folded knitwear a dedicated home.', point:[.05,.74,.04], eye:[.37,1.1,1.94], match:/storage|drawer|organizer|shelf/i},
  {zhTitle:'内置氛围照明', zhText:'柜门开启时，暖光渐亮，照亮挂杆、层板与织物纹理。', title:'Integrated Ambient Lighting', text:'Warm light follows the opening doors and softly illuminates the rails, shelves and garment finishes.', point:[-1.10,1.70,-.164], eye:[-.69,1.67,2.13], match:/AmbientLighting|led|lightstrip|diffuser/i},
  {zhTitle:'智能试衣镜', zhText:'轻触镜面即可进入试衣间，预览精选造型，或分别更换上衣和半身裙。', title:'Intelligent Mirror', text:'Touch the full-height mirror to preview a curated outfit or mix a top with your choice of skirt.', point:[1.76,1.2,.04], eye:[2.07,1.38,3.35], match:/mirror/i},
  {zhTitle:'数字衣橱应用', zhText:'在手机里浏览衣橱、查看穿着记录，也可以搜索任何一件衣物的位置。', title:'Digital Wardrobe Interface', text:'The companion app connects your inventory, wear history and saved locations in one personal archive.', point:[1.61,.75,.8], eye:[1.66,.78,1.38], match:/phone|handset|mobile/i}
]
