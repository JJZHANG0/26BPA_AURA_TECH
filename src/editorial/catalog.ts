export const pieces = [
  { key: 'blazer', name: 'Tailored navy blazer', type: 'Tailoring', tone: 'Midnight navy', material: 'Wool twill', location: 'Section A / Rail 01', wears: 12, days: 6 },
  { key: 'formal', name: 'White formal shirt', type: 'Shirting', tone: 'Porcelain white', material: 'Cotton poplin', location: 'Section A / Rail 01', wears: 19, days: 28 },
  { key: 'sweater', name: 'Beige knit sweater', type: 'Knitwear', tone: 'Oat beige', material: 'Merino knit', location: 'Section A / Rail 01', wears: 14, days: 8 },
  { key: 'trousers', name: 'Black tailored trousers', type: 'Tailoring', tone: 'Carbon black', material: 'Wool blend', location: 'Section A / Rail 01', wears: 23, days: 3 },
  { key: 'creamdress', name: 'Cream evening dress', type: 'Dresses', tone: 'Soft cream', material: 'Silk satin', location: 'Section B / Rail 02', wears: 4, days: 21 },
  { key: 'blackdress', name: 'Black minimalist dress', type: 'Dresses', tone: 'Ink black', material: 'Crepe', location: 'Section B / Rail 02', wears: 7, days: 45 },
  { key: 'skirt', name: 'Pleated skirt', type: 'Separates', tone: 'Taupe', material: 'Woven twill', location: 'Section B / Rail 02', wears: 11, days: 9 },
  { key: 'coat', name: 'Long camel coat', type: 'Outerwear', tone: 'Camel', material: 'Brushed wool', location: 'Section B / Rail 02', wears: 9, days: 4 },
  { key: 'casual', name: 'White casual shirt', type: 'Shirting', tone: 'Chalk white', material: 'Washed cotton', location: 'Section B / Rail 02', wears: 21, days: 2 },
  { key: 'cardigan', name: 'Light gray cardigan', type: 'Knitwear', tone: 'Dove gray', material: 'Wool knit', location: 'Section A / Rail 01', wears: 8, days: 32 },
  { key: 'bag', name: 'Structured handbag', type: 'Accessories', tone: 'Chestnut', material: 'Calf leather', location: 'Section C / Shelf 02', wears: 29, days: 2 },
  { key: 'belt', name: 'Leather belt', type: 'Accessories', tone: 'Espresso', material: 'Grained leather', location: 'Section C / Drawer 01', wears: 16, days: 4 },
  { key: 'scarf', name: 'Woven scarf', type: 'Accessories', tone: 'Sand', material: 'Cashmere blend', location: 'Section C / Shelf 01', wears: 6, days: 18 },
  { key: 'sneakers', name: 'White sneakers', type: 'Footwear', tone: 'Warm white', material: 'Leather and rubber', location: 'Shoe shelf', wears: 22, days: 2 },
  { key: 'blackheels', name: 'Black heels', type: 'Footwear', tone: 'Black', material: 'Polished leather', location: 'Shoe shelf', wears: 6, days: 6 },
  { key: 'nudeheels', name: 'Nude heels', type: 'Footwear', tone: 'Blush beige', material: 'Suede', location: 'Shoe shelf', wears: 4, days: 21 },
  { key: 'folded', name: 'Folded knit pullover', type: 'Knitwear', tone: 'Cream', material: 'Ribbed knit', location: 'Section C / Shelf 01', wears: 11, days: 14 },
  { key: 'box', name: 'Linen storage box', type: 'Storage', tone: 'Natural linen', material: 'Linen and leather', location: 'Top shelf', wears: 0, days: null }
] as const

export type Piece = typeof pieces[number]
export const garmentId = (piece: Piece) => 'AURA-' + String(128 + pieces.indexOf(piece)).padStart(5, '0')
export const scanned = [pieces[0], pieces[1], pieces[7]] as const
export const idle = [pieces[5], pieces[9], pieces[1]] as const
export const looks = [
  { key: 'business', name: 'Business Essentials', occasion: 'Business meeting', desc: 'A crisp white collar against midnight wool. Precise tailoring carries the look from the commute to the boardroom.', items: ['blazer', 'formal', 'trousers', 'blackheels'], palette: ['#293242', '#efede5', '#282728'], swatches: ['Midnight navy', 'Porcelain', 'Ink'] },
  { key: 'elegance', name: 'Effortless Elegance', occasion: 'Evening reception', desc: 'Cream satin falls in one unbroken line. A structured bag and suede heels bring quiet definition to the silhouette.', items: ['creamdress', 'nudeheels', 'bag'], palette: ['#e1d2b3', '#bf9676', '#644637'], swatches: ['Champagne', 'Suede', 'Chestnut'] },
  { key: 'casual', name: 'Modern Casual', occasion: 'Weekend in the city', desc: 'Soft knitwear meets a sharp pleat. White leather sneakers give the layers an easy, everyday finish.', items: ['sweater', 'skirt', 'sneakers'], palette: ['#c7b498', '#928573', '#f0ece1'], swatches: ['Oat', 'Taupe', 'Chalk'] }
] as const
export const itemName = (key: string) => pieces.find(item => item.key === key)?.name ?? key
export const still = (kind: 'items' | 'looks', key: string) => 'images/catalog/' + kind + '/' + key + '.webp'
