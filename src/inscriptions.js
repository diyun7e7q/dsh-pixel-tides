// Restrained Bilingual Inscriptions for all 88 IAU Constellations (100 unique pairs across 3 visual tiers)
// Tone escalates quietly across tiers:
//   Tier 1 (76 non-zodiac) : Quiet nocturnal field notes, understated cosmic poise
//   Tier 2 (12 zodiac)     : Seasonal cadence & elemental clarity
//   Tier 3 (12 natal)      : Deeper inward resonance & homecoming gravity
// Plus ultra-thin monochrome geometric SVG glyphs (never OS colored emoji).

const INSCRIPTIONS_88={
 // --- Tier 2: 12 Zodiac Constellations (Seasonal / Rhythmic Tone) ---
 Ari:{zh:'春分的第一道锋芒，在寂静里点亮起点。',en:'First ember of the equinox, breaking silence into motion.'},
 Tau:{zh:'沉稳的引力落在大地深处，自有恒常节律。',en:'Steady gravity settles deep; patience shapes the enduring.'},
 Gem:{zh:'两缕微风在星轨间交汇，思绪清澈如镜。',en:'Twin currents cross the ecliptic, lucid as still glass.'},
 Cnc:{zh:'潮汐随月影低回，柔和之处藏着韧性。',en:'Tides answer the moon in quiet cadence; softness keeps its hold.'},
 Leo:{zh:'盛夏的光度不必喧哗，核心自会照亮周遭。',en:'High summer needs no clamor; the core illuminates by presence.'},
 Vir:{zh:'细密的星序归于澄明，每一处留白皆有分寸。',en:'Order emerges from fine detail; every margin holds its measure.'},
 Lib:{zh:'昼夜在秋分平分秋色，轻重皆得其衡。',en:'Day and night rest level at the equinox, poise without strain.'},
 Sco:{zh:'深秋星海沉入静水，锋芒敛于无声之处。',en:'Autumn deepens into still water; intensity waits beneath the surface.'},
 Sgr:{zh:'远方的星矢指向开阔天际，视野随行而展。',en:'A distant arrow points past the horizon; clarity widens with distance.'},
 Cap:{zh:'冬至的石阶沉默向上，时间自会雕刻轮廓。',en:'Winter stone ascends in silence; time carves the clean line.'},
 Aqr:{zh:'清冽星流倾注长夜，独立之思不受尘羁。',en:'Cool starlight pours through winter air, unbound and clear.'},
 Psc:{zh:'岁末星海化入微澜，万物在边界处悄然相通。',en:'Year-end waters soften every border; quiet currents meet unseen.'},

 // --- Tier 1: 76 Non-Zodiac Constellations (Understated Nocturnal Tone) ---
 And:{zh:'遥远星云浮于秋夜，静候一阵清风。',en:'A distant spiral rests in autumn air, unhurried.'},
 Ant:{zh:'微弱星点守在南天一隅，气息轻缓。',en:'Faint southern stars keep a quiet rhythm.'},
 Aps:{zh:'极南微光掠过地平，不留尘痕。',en:'Far southern light skims the edge without a trace.'},
 Aql:{zh:'银河岸畔的一线星翼，凌空而稳。',en:'Along the Milky Way, steady wings hold the breeze.'},
 Ara:{zh:'微烟升自南天低处，夜色沉静。',en:'Low in the south, a pale ember steadies the dusk.'},
 Aur:{zh:'冬夜高处的五角微光，从容牵引星途。',en:'High in winter sky, five points hold a calm rein.'},
 Boo:{zh:'暖橙主星守望春野，步履不疾不徐。',en:'An amber beacon watches spring pass at an even pace.'},
 Cae:{zh:'细小星刻落于暗空，笔触克制。',en:'Fine silver strokes mark the dark with restraint.'},
 Cam:{zh:'北天疏星淡如薄雾，静默环绕极点。',en:'Sparse northern stars drift like mist around the pole.'},
 Car:{zh:'南天龙骨载着冷白星光，平稳前行。',en:'A southern keel carries cold starlight across calm dark.'},
 Cas:{zh:'北极旁折出一道银痕，四季常明。',en:'A silver fold beside the pole, legible in every season.'},
 Cen:{zh:'南天双星遥映苍穹，沉厚而宽广。',en:'Twin southern lights span a quiet breadth of sky.'},
 Cep:{zh:'极北高塔默立长夜，轮廓分明。',en:'A quiet northern spire holds its shape through the night.'},
 Cet:{zh:'深海巨影潜行秋空，吐息绵长。',en:'A vast calm presence glides beneath the autumn ecliptic.'},
 Cha:{zh:'极南细星隐于夜幕，须静心辨认。',en:'Fine southern stars appear only when the eye slows.'},
 Cir:{zh:'两道微光丈量暗夜，角度分明。',en:'Two slender points measure silence in the southern dark.'},
 CMa:{zh:'寒夜最清冽的一粒星火，映雪无声。',en:'Winter’s clearest spark burns crisp against the dark.'},
 CMi:{zh:'银河东岸一点孤明，简洁而笃定。',en:'A single bright anchor east of the winter stream.'},
 Col:{zh:'银羽掠过冬末天际，带去轻盈微光。',en:'Pale wings cross late winter, leaving a light trail.'},
 Com:{zh:'散落星纱浮于春夜，柔淡如尘。',en:'A veil of fine starlight drifts softly through spring.'},
 CrA:{zh:'南天半弧星尘环落，轻巧圆融。',en:'A quiet southern arc curves gently in faint light.'},
 CrB:{zh:'七星弯成素银微弧，清雅自持。',en:'Seven stars form a pale silver arc, composed and clear.'},
 Crt:{zh:'春夜微盏盛满星露，澄澈无波。',en:'A faint spring vessel holds still starlight.'},
 Cru:{zh:'四星定准南天方位，简极而明。',en:'Four crisp stars set the southern bearing without excess.'},
 Crv:{zh:'斜悬春空的四点墨星，利落分明。',en:'Four spare points lean cleanly across the spring night.'},
 CVn:{zh:'北斗之下一双微光，静伴长夜。',en:'A quiet pair beneath the Dipper keeps steady watch.'},
 Cyg:{zh:'白银十字舒展于夏夜银河，从容滑行。',en:'A silver cross glides unhurried down the summer stream.'},
 Del:{zh:'跃出夏夜星海的小小菱影，灵动轻盈。',en:'A small diamond leaps lightly from the summer dark.'},
 Dor:{zh:'南天银光斜掠云团，纤细敏捷。',en:'A slender southern gleam passes beside faint clouds.'},
 Dra:{zh:'长线蜿蜒于双熊之间，守护北极沉静。',en:'A winding thread curves gently around the northern quiet.'},
 Equ:{zh:'秋空一隅极简三星，微光清浅。',en:'Three spare stars rest lightly in the autumn sky.'},
 Eri:{zh:'漫长星河自冬夜蜿蜒南去，水声无形。',en:'A long celestial river winds southward without a sound.'},
 For:{zh:'暗夜深处一点温微星火，静静明灭。',en:'A faint warmth breathes softly in the quiet dark.'},
 Gru:{zh:'秋南天际舒展长影，清瘦淡远。',en:'A slender silhouette stretches across the autumn south.'},
 Her:{zh:'夏夜穹顶四星成方，厚重而不张扬。',en:'A quiet keystone rests high in the summer vault.'},
 Hor:{zh:'南天微摆匀速轻移，暗记流光。',en:'A faint pendulum keeps even measure in the south.'},
 Hya:{zh:'最漫长的星线横渡春夜，低缓绵延。',en:'The longest thread crosses spring with unhurried grace.'},
 Hyi:{zh:'南极边缘细流微闪，清冷幽远。',en:'A thin stream glimmers quietly near the southern pole.'},
 Ind:{zh:'秋夜南隅数点疏星，沉稳平缓。',en:'Scattered southern stars hold an even, quiet line.'},
 Lac:{zh:'银河缝隙里的几粒细星，轻巧隐现。',en:'Small sparks trace a delicate zigzag along the Milky Way.'},
 Lep:{zh:'猎户足下一点轻跃星影，灵秀安静。',en:'A light cluster rests softly beneath the winter hunter.'},
 LMi:{zh:'春空微光伏于双星之间，淡泊柔和。',en:'A gentle trace sits quietly between brighter spring lights.'},
 Lup:{zh:'南天星群紧贴银河岸边，轮廓沉静。',en:'Quiet stars gather cleanly along the southern Milky Way.'},
 Lyn:{zh:'北天长弧星火极淡，唯有澄明可见。',en:'A pale northern arc yields only to a patient gaze.'},
 Lyr:{zh:'青白琴星悬于夏夜，清音似水。',en:'Blue-white starlight hangs clear as a plucked note.'},
 Men:{zh:'南极云畔一方平缓微光，沉默安稳。',en:'A flat ridge of faint stars rests calmly near the pole.'},
 Mic:{zh:'细微星点藏于南秋，精巧克制。',en:'Minute points gather in quiet precision in the south.'},
 Mon:{zh:'冬日银河中段微尘细密，清寂无声。',en:'Fine winter stardust drifts quietly between bright shores.'},
 Mus:{zh:'南十字旁一点银尘，轻悬夜空。',en:'A small silver cluster hovers beside the southern cross.'},
 Nor:{zh:'南天星矩划出淡直短线，规整静谧。',en:'A spare right angle sits neatly in the southern stream.'},
 Oct:{zh:'南天极点寂然无声，万物绕之缓转。',en:'Around the silent southern pole, all arcs turn gently.'},
 Oph:{zh:'夏夜宽阔星门立于银心之上，沉静开朗。',en:'A broad summer frame stands calm above the galactic core.'},
 Ori:{zh:'冬夜三连星居中定序，清朗凛然。',en:'Three aligned stars anchor the winter sky with crisp poise.'},
 Pav:{zh:'南空微羽缓缓舒展，星点清雅。',en:'Faint southern stars fan outward in understated grace.'},
 Peg:{zh:'秋夜大四方框出澄澈留白，坦荡宁静。',en:'A wide autumn square frames pure, open dark.'},
 Per:{zh:'银河弧线沿秋夜铺展，星芒清俊。',en:'A clean arc follows the autumn stream in crisp light.'},
 Phe:{zh:'南秋微光自灰烬般暗夜轻升，温润清晰。',en:'A calm spark rises softly out of the southern dark.'},
 Pic:{zh:'南天寥寥三笔星线，简净空灵。',en:'Three sparse strokes sketch silence across the south.'},
 PsA:{zh:'秋南孤星清白独照，水色微凉。',en:'One solitary white star cools the autumn south.'},
 Pup:{zh:'冬南银带星点细碎，似船尾微澜。',en:'Fine stars trail softly like wake along the winter stream.'},
 Pyx:{zh:'三点星针静指航向，简洁不偏。',en:'Three quiet points hold a steady bearing in the dark.'},
 Ret:{zh:'南天一方微小银菱，细致精密。',en:'A tiny silver rhombus keeps crisp symmetry in the south.'},
 Scl:{zh:'南银极畔空旷疏朗，星尘极淡。',en:'Open dark surrounds the south galactic pole in quiet poise.'},
 Sct:{zh:'夏夜银心旁微光成盾，沉实凝练。',en:'A compact knot of starlight rests beside the summer core.'},
 Ser:{zh:'双段星线轻绕夏夜，柔和延展。',en:'Twin quiet threads wind softly through the summer sky.'},
 Sex:{zh:'春夜赤道旁微弧轻落，不争明暗。',en:'A faint equatorial arc rests without asking for notice.'},
 Sge:{zh:'银河间一支精巧短矢，直指清夜。',en:'A fine short arrow flies straight across the summer stream.'},
 Tel:{zh:'南空三点细光望向深处，静而不扰。',en:'Three quiet points look outward into deep stillness.'},
 TrA:{zh:'南天正三微光稳固清晰，简练端正。',en:'A crisp southern triangle holds clean geometric calm.'},
 Tri:{zh:'秋夜一角瘦长银三角，轻盈明了。',en:'A slender silver triangle rests clearly in autumn dark.'},
 Tuc:{zh:'南极光晕伴着疏星缓行，温雅安静。',en:'Quiet stars drift beside pale southern clouds.'},
 UMa:{zh:'七星高悬北夜，随四季缓转指津。',en:'Seven northern stars turn slowly, marking the seasons.'},
 UMi:{zh:'极星稳居不动之处，长夜自此有度。',en:'The pole star holds still; the whole night measures from it.'},
 Vel:{zh:'南天星帆轻承银流，开阔舒缓。',en:'Wide southern sails catch the slow drift of starlight.'},
 Vol:{zh:'极南星影贴水掠过，轻快无声。',en:'A light southern wing skims silently above the horizon.'},
 Vul:{zh:'夏夜银河幽处淡星微闪，安宁隐逸。',en:'Soft sparks rest tucked away in the summer Milky Way.'}
};

// --- Tier 3: 12 Dedicated Natal Inscriptions (Elevated Resonance, Restrained & Deep) ---
const NATAL_INSCRIPTIONS_12={
 Ari:{zh:'你生于星火初燃之际——无须借光，本心即是航标。',en:'Born where the first spark wakes—your own clarity sets the course.'},
 Tau:{zh:'你的本命星沉静如磐，纵使潮汐更迭，步履始终从容。',en:'Your natal star rests unshaken; tides shift, yet your ground holds.'},
 Gem:{zh:'双星在你命宫对望，思辨与微光总在静处彼此照见。',en:'Twin stars answer in your house; thought and light mirror each other in stillness.'},
 Cnc:{zh:'月潮在你本命处回响，柔软的深处自有最稳的锚。',en:'Lunar tides echo in your sign; beneath gentleness lies the surest anchor.'},
 Leo:{zh:'本命之光恒定不移，静默守中时，整片星海自会向你汇聚。',en:'A fixed inner radiance—quietly centered, the vault gathers around it.'},
 Vir:{zh:'你的星宫以澄明立序，在纷繁之处总能辨出最纯的一线。',en:'Your house keeps quiet precision, finding the cleanest line through noise.'},
 Lib:{zh:'本命天衡悬于中空，进退皆留余韵，不偏不倚。',en:'Your natal scale hangs level in open sky—measure, grace, and room to breathe.'},
 Sco:{zh:'你的本命星藏光于深处，愈是静夜，愈见其沉澈与定力。',en:'Your natal star keeps depth over glare; the quieter the night, the clearer its hold.'},
 Sgr:{zh:'远空在你本命处敞开，每一次凝望，都是向更阔处出发。',en:'Open sky widens from your sign; each pause is already a further horizon.'},
 Cap:{zh:'你的本命星经冬愈明，沉默积累的每一刻，终成清晰坐标。',en:'Your natal star sharpens in winter air—quiet endurance turned to true north.'},
 Aqr:{zh:'星流自你本命倾注，保持清冷的独立，本身就是星海的回声。',en:'Starlight flows freely from your sign; clear solitude is its own resonance.'},
 Psc:{zh:'你的本命星与深海相通，无需急切边界，直觉自会领航。',en:'Your natal star meets the deep tide—unhurried intuition finds the crossing.'}
};

function getConstellationInscription(conId,tier=1){
 if(tier===3&&NATAL_INSCRIPTIONS_12[conId])return NATAL_INSCRIPTIONS_12[conId]
 return INSCRIPTIONS_88[conId]||{zh:'群星循轨缓行，长夜自明。',en:'Stars keep their quiet course across the night.'}
}

// Ultra-thin monochrome geometric SVG glyphs (16x16, stroke-width=1.15, never OS colored emoji)
const ZODIAC_GLYPH_PATHS={
 Ari:'M4 6.5C4 4.2 5.8 3 7.3 4.3C8 4.9 8 6.4 8 13M12 6.5C12 4.2 10.2 3 8.7 4.3C8 4.9 8 6.4 8 13',
 Tau:'M4.2 3.2C4.8 5.2 6.2 6.2 8 6.2C9.8 6.2 11.2 5.2 11.8 3.2M8 6.2A3.3 3.3 0 1 0 8 12.8A3.3 3.3 0 1 0 8 6.2',
 Gem:'M4 3.5C6.2 4.4 9.8 4.4 12 3.5M4 12.5C6.2 11.6 9.8 11.6 12 12.5M6.2 4.1V11.9M9.8 4.1V11.9',
 Cnc:'M5.5 6A1.7 1.7 0 1 0 5.5 9.4A1.7 1.7 0 1 0 5.5 6M10.5 6.6A1.7 1.7 0 1 0 10.5 10A1.7 1.7 0 1 0 10.5 6.6M5.5 6C8.2 4.6 10.7 5.1 12.5 6.6M10.5 10C7.8 11.4 5.3 10.9 3.5 9.4',
 Leo:'M5.5 9.2A1.8 1.8 0 1 0 5.5 12.8A1.8 1.8 0 1 0 5.5 9.2M6.8 9.8C6.6 6.2 8.2 3.6 10.2 3.8C11.9 4 12.2 6 11.2 8.4C10.5 10.1 10.6 11.8 11.9 12.2',
 Vir:'M3.5 4.2V11.5M3.5 6.5C4.4 4.7 6 4.7 6.5 6.5V11.5M6.5 6.5C7.4 4.7 9 4.7 9.5 6.5V11.5M9.5 6.5C10.8 4.9 12.4 5.8 11.8 8.2C11.2 10.5 9.6 11.9 8.2 12.8M9.5 9.8L12.6 12.6',
 Lib:'M3 12.2H13M3 9.4H5.6A2.6 2.6 0 1 1 10.4 9.4H13',
 Sco:'M3.4 4.2V11.2M3.4 6.5C4.3 4.8 5.8 4.8 6.3 6.5V11.2M6.3 6.5C7.2 4.8 8.7 4.8 9.2 6.5V10.8C9.2 12.2 10.7 12.6 12.3 11.3M10.8 11.1L12.5 11.2L12.1 12.8',
 Sgr:'M4 12L12 4M7.8 4H12V8.2M5.2 7.5L8.5 10.8',
 Cap:'M3.4 4.4L5.6 11.2L8.2 5.4C9.2 4.4 10.4 5 10.2 6.8C10 8.8 10.8 12.2 12.6 11.5C13.6 11.1 13.6 9.6 12.4 9.2C11 8.7 9.9 10.2 9.4 12.6',
 Aqr:'M2.8 6.8L4.9 5L7 6.8L9.1 5L11.2 6.8L13.2 5M2.8 10.6L4.9 8.8L7 10.6L9.1 8.8L11.2 10.6L13.2 8.8',
 Psc:'M4.5 3.4C6.6 6.2 6.6 9.8 4.5 12.6M11.5 3.4C9.4 6.2 9.4 9.8 11.5 12.6M3.4 8H12.6'
};

// Restrained classical Western element hairline glyphs for Tier 1 non-zodiac constellations
const ELEMENT_GLYPH_PATHS={
 fire:'M8 3.2L12.6 11.8H3.4Z',
 earth:'M3.4 4.2H12.6L8 12.8ZM5.4 9.2H10.6',
 air:'M8 3.2L12.6 11.8H3.4ZM5.4 6.8H10.6',
 water:'M3.4 4.2H12.6L8 12.8Z'
};

function constellationGlyphSVG(conId,element='air'){
 const isZodiac=Boolean(ZODIAC_GLYPH_PATHS[conId])
 const d=isZodiac?ZODIAC_GLYPH_PATHS[conId]:(ELEMENT_GLYPH_PATHS[element]||ELEMENT_GLYPH_PATHS.air)
 return `<svg class="tide-glyph-svg${isZodiac?' is-zodiac':' is-element'}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
}
