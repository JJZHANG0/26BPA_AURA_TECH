export type Triple = [number, number, number]
export type Focus = { title: string; text: string; point: Triple; eye: Triple; match: RegExp }
export const focusPoints: Focus[] = [
  {title:'Intelligent Garment Rail', text:'Individual hangers keep each piece visible and pair its digital record with a place on the rail.', point:[-.68,1.99,.03], eye:[-1.05,1.7,2.24], match:/rail|hanger/i},
  {title:'RFID Identification System', text:'A discreet reader recognizes a tagged garment as it enters the wardrobe and updates its record.', point:[.343,1.25,.312], eye:[.48,1.33,1.05], match:/SmartPanel|rfid|sensor|scanner/i},
  {title:'Smart Storage Compartments', text:'Divided drawers and open shelves give delicate accessories and folded knitwear a dedicated home.', point:[.05,.74,.04], eye:[.37,1.1,1.94], match:/storage|drawer|organizer|shelf/i},
  {title:'Integrated Ambient Lighting', text:'Warm light follows the opening doors and softly illuminates the rails, shelves and garment finishes.', point:[-1.10,1.70,-.164], eye:[-.69,1.67,2.13], match:/AmbientLighting|led|lightstrip|diffuser/i},
  {title:'Intelligent Mirror', text:'The full-height mirror brings a suggested look, its garment details and styling notes into view.', point:[1.76,1.2,.04], eye:[2.07,1.38,3.35], match:/mirror/i},
  {title:'Digital Wardrobe Interface', text:'The companion app connects your inventory, wear history and saved locations in one personal archive.', point:[1.61,.75,.8], eye:[1.66,.78,1.38], match:/phone|handset|mobile/i}
]
