type Language = 'en' | 'zh'
type Copy = readonly [en: string, zh: string]
const categories = {
  tailoring: ['Tailoring','西装'], shirting: ['Shirting','衬衫'], knitwear: ['Knitwear','针织'],
  dresses: ['Dresses','连衣裙'], separates: ['Separates','半裙与上衣'], outerwear: ['Outerwear','外套'],
  accessories: ['Accessories','配饰'], footwear: ['Footwear','鞋履'], storage: ['Storage','收纳']
} satisfies Record<string, Copy>
const locations = {
  railA: ['Section A / Rail 01','A 区 / 01 号挂杆'], railB: ['Section B / Rail 02','B 区 / 02 号挂杆'],
  shelf1: ['Section C / Shelf 01','C 区 / 01 号搁板'], shelf2: ['Section C / Shelf 02','C 区 / 02 号搁板'],
  drawer: ['Section C / Drawer 01','C 区 / 01 号抽屉'], shoes: ['Shoe shelf','鞋架'], top: ['Top shelf','顶层搁板']
} satisfies Record<string, Copy>

interface PieceSpec {
  id: number; key: string; name: Copy; type: keyof typeof categories; tone: Copy; material: Copy;
  location: keyof typeof locations; wears: number; days: number | null; aliases?: string[]
}
const wardrobe: PieceSpec[] = [
  {id:128,key:'blazer',name:['Tailored navy blazer','海军蓝西装外套'],type:'tailoring',tone:['Midnight navy','午夜蓝'],material:['Wool twill','羊毛斜纹布'],location:'railA',wears:12,days:6},
  {id:129,key:'formal',name:['White formal shirt','白色正装衬衫'],type:'shirting',tone:['Porcelain white','瓷白'],material:['Cotton poplin','纯棉府绸'],location:'railA',wears:19,days:28},
  {id:130,key:'sweater',name:['Beige knit sweater','米色针织衫'],type:'knitwear',tone:['Oat beige','燕麦色'],material:['Merino knit','美利奴羊毛针织'],location:'railA',wears:14,days:8},
  {id:131,key:'trousers',name:['Black tailored trousers','黑色西装长裤'],type:'tailoring',tone:['Carbon black','炭黑'],material:['Wool blend','羊毛混纺'],location:'railA',wears:23,days:3},
  {id:132,key:'creamdress',name:['Cream evening dress','奶油色晚礼服'],type:'dresses',tone:['Soft cream','奶油白'],material:['Silk satin','真丝缎'],location:'railB',wears:4,days:21},
  {id:133,key:'blackdress',name:['Black minimalist dress','极简黑裙'],type:'dresses',tone:['Ink black','墨黑'],material:['Crepe','绉纱'],location:'railB',wears:7,days:45},
  {id:134,key:'skirt',name:['Pleated skirt','百褶半裙'],type:'separates',tone:['Taupe','灰褐色'],material:['Woven twill','斜纹织物'],location:'railB',wears:11,days:9},
  {id:135,key:'coat',name:['Long camel coat','驼色长大衣'],type:'outerwear',tone:['Camel','驼色'],material:['Brushed wool','磨毛羊毛'],location:'railB',wears:9,days:4},
  {id:136,key:'casual',name:['White casual shirt','白色休闲衬衫'],type:'shirting',tone:['Chalk white','粉笔白'],material:['Washed cotton','水洗棉'],location:'railB',wears:21,days:2},
  {id:137,key:'cardigan',name:['Light gray cardigan','浅灰色开衫'],type:'knitwear',tone:['Dove gray','鸽灰色'],material:['Wool knit','羊毛针织'],location:'railA',wears:8,days:32},
  {id:138,key:'bag',name:['Structured handbag','立体手提包'],type:'accessories',tone:['Chestnut','栗棕色'],material:['Calf leather','小牛皮'],location:'shelf2',wears:29,days:2},
  {id:139,key:'belt',name:['Leather belt','皮带'],type:'accessories',tone:['Espresso','浓咖色'],material:['Grained leather','粒面皮革'],location:'drawer',wears:16,days:4},
  {id:140,key:'scarf',name:['Woven scarf','梭织围巾'],type:'accessories',tone:['Sand','沙色'],material:['Cashmere blend','羊绒混纺'],location:'shelf1',wears:6,days:18},
  {id:141,key:'sneakers',name:['White sneakers','白色运动鞋'],type:'footwear',tone:['Warm white','暖白色'],material:['Leather and rubber','皮革与橡胶'],location:'shoes',wears:22,days:2},
  {id:142,key:'blackheels',name:['Black heels','黑色高跟鞋'],type:'footwear',tone:['Black','黑色'],material:['Polished leather','亮面皮革'],location:'shoes',wears:6,days:6},
  {id:143,key:'nudeheels',name:['Nude heels','裸色高跟鞋'],type:'footwear',tone:['Blush beige','裸粉色'],material:['Suede','绒面革'],location:'shoes',wears:4,days:21},
  {id:144,key:'folded',name:['Folded knit pullover','折叠针织套衫'],type:'knitwear',tone:['Cream','奶油色'],material:['Ribbed knit','罗纹针织'],location:'shelf1',wears:11,days:14},
  {id:145,key:'box',name:['Linen storage box','亚麻收纳盒'],type:'storage',tone:['Natural linen','亚麻原色'],material:['Linen and leather','亚麻与皮革'],location:'top',wears:0,days:null},
  {id:146,key:'ruby',aliases:['红裙','红色裙子','红色连衣裙','红色礼服','red dress'],name:['Ruby Drape Dress','宝石红垂褶礼裙'],type:'dresses',tone:['Ruby red','宝石红'],material:['Silk satin','真丝缎'],location:'railB',wears:2,days:17},
  {id:147,key:'leather',aliases:['皮裙','黑色皮裙','皮革短裙','黑皮裙','leather skirt'],name:['Leather Mini Skirt','皮革迷你裙'],type:'separates',tone:['Jet black','乌黑色'],material:['Lambskin','小羊皮'],location:'railB',wears:5,days:10},
  {id:148,key:'blouse',aliases:['丝质衬衫','蝴蝶结衬衫','系带衬衫','silk blouse'],name:['Tie-neck Blouse','系带领衬衫'],type:'shirting',tone:['Warm ivory','暖象牙白'],material:['Silk crêpe','真丝绉纱'],location:'railA',wears:6,days:8},
  {id:149,key:'wraptop',aliases:['粉色上衣','裹身衣','wrap shirt'],name:['Rose Wrap Top','玫瑰色裹身上衣'],type:'separates',tone:['Dusty rose','烟粉玫瑰色'],material:['Silk jersey','真丝针织'],location:'railA',wears:4,days:12},
  {id:150,key:'midi',aliases:['蓝色半裙','中长裙','斜裁裙','blue skirt'],name:['Bias-cut Midi Skirt','斜裁中长半裙'],type:'separates',tone:['Mineral blue','矿蓝色'],material:['Silk satin','真丝缎'],location:'railB',wears:5,days:15}
]
interface LookSpec {
  key: string; name: Copy; occasion: Copy; desc: Copy; reason: Copy; items: string[]; palette: string[]; swatches: Copy[]
}
const styling: LookSpec[] = [
  {
    key:'business', name:['Business Essentials','商务经典'], occasion:['Business meeting','商务会议'],
    desc:['A crisp white collar against midnight wool. Precise tailoring carries the look from the commute to the boardroom.','挺括的白衬衫衬出午夜蓝羊毛的质感。利落的剪裁，从早间通勤一直穿到会议室。'],
    reason:['A cooler morning calls for wool. Your neutral palette and recent wear history bring the navy blazer back into rotation.','微凉的早晨适合羊毛。结合你偏爱的中性色和近期穿着记录，今天可以再穿一次海军蓝西装。'],
    items:['blazer','formal','trousers','blackheels'],palette:['#293242','#efede5','#282728'],swatches:[['Midnight navy','午夜蓝'],['Porcelain','瓷白'],['Ink','墨黑']]
  },
  {
    key:'elegance', name:['Effortless Elegance','从容晚装'], occasion:['Evening reception','晚间酒会'],
    desc:['Cream satin falls in one unbroken line. A structured bag and suede heels bring quiet definition to the silhouette.','奶油色缎面顺着裙身垂落。立体手提包与绒面高跟鞋，让柔和的轮廓更显利落。'],
    reason:['For an evening reception, cream satin carries your preference for warm neutrals into a more formal silhouette.','奶油色缎面呼应你喜爱的暖中性色，也足够正式，适合今晚的酒会。'],
    items:['creamdress','nudeheels','bag'],palette:['#e1d2b3','#bf9676','#644637'],swatches:[['Champagne','香槟色'],['Suede','暖驼色'],['Chestnut','栗棕色']]
  },
  {
    key:'casual', name:['Modern Casual','自在周末'], occasion:['Weekend in the city','城市周末'],
    desc:['Soft knitwear meets a sharp pleat. White leather sneakers give the layers an easy, everyday finish.','柔软的针织搭配利落的裙褶。一双白色运动鞋，让整身造型轻松自在。'],
    reason:['Light layers suit an 18°C afternoon. The oat knit and pleated skirt echo the tonal combinations you reach for most.','18°C 的午后适合轻薄叠穿。燕麦色针织衫和百褶半裙，正好呼应你常穿的同色系组合。'],
    items:['sweater','skirt','sneakers'],palette:['#c7b498','#928573','#f0ece1'],swatches:[['Oat','燕麦色'],['Taupe','灰褐色'],['Chalk','粉笔白']]
  },
  {
    key:'ruby-evening', name:['Ruby Evening','红宝石之夜'], occasion:['Gala dinner','正式晚宴'],
    desc:['Ruby satin gathers into sculpted folds. Simple black heels leave the drape and color in focus.','宝石红缎面自然垂褶。搭配简洁的黑色高跟鞋，让裙身的线条与光泽成为焦点。'],
    reason:['For a formal dinner indoors, the ruby dress brings color to your evening rotation. Your black heels are already a familiar pairing.','室内晚宴适合穿上宝石红礼裙。搭配你常穿的黑色高跟鞋，给晚装添一抹亮色。'],
    items:['ruby','blackheels'],palette:['#901f36','#582236','#211d21'],swatches:[['Ruby','宝石红'],['Burgundy','酒红'],['Black','黑色']]
  },
  {
    key:'mix-blouse-leather', name:['City Leather','都市皮革'], occasion:['Gallery opening','画廊开幕'],
    desc:['An ivory tie sits softly against a sharp black leather mini. Polished heels echo the finish of the skirt.','象牙白系带自然垂落，与挺括的黑色皮裙形成对比。亮面高跟鞋呼应裙身的光泽。'],
    reason:['Your neutral palette works after hours. Pair soft ivory silk with the leather mini for a gallery opening.','画廊开幕之夜，依然可以穿你喜欢的中性色。让柔软的象牙白真丝衬出黑色皮裙的质感。'],
    items:['blouse','leather','blackheels'],palette:['#f4e7cc','#343033','#19181c'],swatches:[['Ivory','象牙白'],['Graphite','石墨灰'],['Jet','乌黑']]
  },
  {
    key:'mix-wraptop-midi', name:['Rose Midi','玫瑰与矿蓝'], occasion:['Dinner date','晚餐约会'],
    desc:['The rose wrap top defines the waist above a mineral-blue bias-cut skirt. Black heels keep the silhouette clean.','烟粉色裹身上衣勾勒腰线，矿蓝色斜裁半裙顺势垂落。黑色高跟鞋为造型收尾。'],
    reason:['Dusty rose and mineral blue offer a soft contrast for dinner. Both fabrics drape easily through a seated evening.','烟粉与矿蓝的柔和对比适合晚餐约会。两件真丝单品自然垂坠，落座时也舒展。'],
    items:['wraptop','midi','blackheels'],palette:['#b67984','#637c94','#262226'],swatches:[['Dusty rose','烟粉色'],['Mineral blue','矿蓝色'],['Ink','墨黑']]
  },
  {
    key:'mix-wraptop-skirt', name:['Soft Pleats','柔褶午后'], occasion:['Afternoon recital','午后音乐会'],
    desc:['A rose wrap neckline draws the eye to the waist. Taupe pleats bring movement below the hem of the top.','玫瑰色交叠领口引出腰线。灰褐色裙褶从上衣下摆铺开，行走间自然摆动。'],
    reason:['Bring the familiar pleated skirt back to a matinee with a softer neckline. Its taupe shade works with your warm neutrals.','为午后音乐会重新搭配百褶半裙。灰褐色延续你喜欢的暖中性色，裹身领口则让轮廓更柔和。'],
    items:['wraptop','skirt','blackheels'],palette:['#ba8590','#998779','#2d282c'],swatches:[['Rose','玫瑰粉'],['Taupe','灰褐色'],['Ink','墨黑']]
  }
]

export const scanKeys = ['blazer','formal','coat']
const idleKeys = ['blackdress','cardigan','formal']
export const still = (kind: 'items' | 'looks', key: string) => 'images/catalog/'+kind+'/'+key+'.webp'
export const garmentId = (piece: {id: number}) => 'AURA-'+String(piece.id).padStart(5,'0')

function localize(language: Language) {
  const read = (copy: Copy) => copy[language==='en'?0:1]
  const pieces = wardrobe.map(p => ({
    key:p.key,id:p.id,name:read(p.name),category:p.type,type:read(categories[p.type]),tone:read(p.tone),
    material:read(p.material),location:read(locations[p.location]),wears:p.wears,days:p.days,
    search:[...p.name,...p.tone,...p.material,...categories[p.type],...(p.aliases??[]),garmentId(p)].join(' ').toLowerCase()
  }))
  const byKey = new Map(pieces.map(p=>[p.key,p]))
  const looks = styling.map(l=>({...l,name:read(l.name),occasion:read(l.occasion),desc:read(l.desc),reason:read(l.reason),swatches:l.swatches.map(read)}))
  return {pieces,looks,scanned:scanKeys.map(k=>byKey.get(k)!),idle:idleKeys.map(k=>byKey.get(k)!),itemName:(key:string)=>byKey.get(key)?.name??key,garmentId}
}
const catalogs = {en:localize('en'),zh:localize('zh')}
export const getCatalog = (language: Language) => catalogs[language]
export type Piece = ReturnType<typeof getCatalog>['pieces'][number]
