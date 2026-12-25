// Complete 88 Modern IAU Constellations Database
// Star coordinates & stick-figure line geometry derived from d3-celestial (ofrohn/d3-celestial, BSD-3-Clause)
// projected via stereographic tangent plane around each constellation's J2000 centroid.
const CONSTELLATIONS_88=[{"id":"And","zh":"仙女座","en":"Andromeda","ra":0.56,"dec":39,"alpha":2,"stars":[[8,30],[31,52],[47,64],[64,68],[36,83],[42,81],[47,68],[48,57],[75,31],[92,30],[74,29],[74,23],[38,45],[42,39],[34,22],[23,17],[70,24]],"edges":[[0,1],[1,2],[2,3],[4,5],[5,6],[6,2],[2,7],[7,8],[8,9],[8,10],[10,11],[1,12],[12,13],[13,14],[14,15],[10,16]]},{"id":"Psc","zh":"双鱼座","en":"Pisces","ra":0.63,"dec":10,"alpha":0,"stars":[[32,34],[34,23],[30,28],[33,40],[23,51],[16,62],[8,74],[12,73],[18,69],[23,68],[31,65],[36,65],[43,66],[66,67],[75,69],[80,67],[84,69],[86,73],[81,77],[74,76],[72,73],[92,72]],"edges":[[0,1],[1,2],[2,0],[0,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,18],[18,19],[19,20],[20,14],[17,21]]},{"id":"Phe","zh":"凤凰座","en":"Phoenix","ra":0.96,"dec":-47,"alpha":1,"stars":[[76,12],[33,37],[8,18],[9,53],[32,88],[92,35]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,1],[1,5],[5,0]]},{"id":"Cas","zh":"仙后座","en":"Cassiopeia","ra":0.99,"dec":60,"alpha":2,"stars":[[8,24],[27,50],[51,48],[66,76],[92,55]],"edges":[[0,1],[1,2],[2,3],[3,4]]},{"id":"Cet","zh":"鲸鱼座","en":"Cetus","ra":2.06,"dec":-2,"alpha":8,"stars":[[18,35],[22,30],[26,24],[17,20],[9,23],[8,33],[20,41],[30,47],[44,63],[48,74],[78,80],[92,61],[66,63],[58,58]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,8]]},{"id":"Tri","zh":"三角座","en":"Triangulum","ra":2.11,"dec":33,"alpha":1,"stars":[[90,92],[35,8],[10,25]],"edges":[[0,1],[1,2],[2,0]]},{"id":"Ari","zh":"白羊座","en":"Aries","ra":2.18,"dec":23,"alpha":1,"stars":[[8,23],[71,50],[90,67],[92,77]],"edges":[[0,1],[1,2],[2,3]]},{"id":"Hyi","zh":"水蛇座","en":"Hydrus","ra":2.23,"dec":-70,"alpha":3,"stars":[[80,92],[20,77],[39,42],[47,43],[60,38],[60,8]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5]]},{"id":"For","zh":"天炉座","en":"Fornax","ra":2.7,"dec":-30,"alpha":1,"stars":[[8,41],[37,59],[92,43]],"edges":[[0,1],[1,2]]},{"id":"Hor","zh":"时钟座","en":"Horologium","ra":3.09,"dec":-54,"alpha":1,"stars":[[15,8],[82,38],[85,45],[82,53],[68,74],[70,92]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5]]},{"id":"Per","zh":"英仙座","en":"Perseus","ra":3.39,"dec":45,"alpha":11,"stars":[[22,91],[15,92],[12,78],[15,63],[24,55],[26,37],[30,36],[37,30],[47,17],[54,8],[53,19],[46,31],[46,47],[48,61],[46,66],[50,68],[54,65],[53,60],[14,27],[8,33],[11,36],[60,31],[92,18]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,13],[18,19],[19,20],[20,5],[11,21],[21,22]]},{"id":"Eri","zh":"波江座","en":"Eridanus","ra":3.56,"dec":-26,"alpha":14,"stars":[[20,12],[28,8],[32,8],[41,13],[47,23],[51,20],[52,17],[56,16],[70,16],[74,24],[73,31],[66,38],[61,35],[56,34],[51,37],[36,49],[40,53],[42,53],[51,56],[55,62],[59,66],[66,62],[71,62],[73,74],[74,81],[79,82],[80,92]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,18],[18,19],[19,20],[20,21],[21,22],[22,23],[23,24],[24,25],[25,26]]},{"id":"Ret","zh":"网罟座","en":"Reticulum","ra":4.07,"dec":-62,"alpha":2,"stars":[[28,56],[22,8],[56,39],[78,92]],"edges":[[0,1],[1,2],[2,3],[3,0]]},{"id":"Tau","zh":"金牛座","en":"Taurus","ra":4.3,"dec":15,"alpha":3,"stars":[[8,31],[46,46],[51,48],[56,48],[54,43],[51,39],[17,12],[68,56],[90,63],[67,74],[92,65],[85,88]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[3,7],[7,8],[8,9],[8,10],[10,11]]},{"id":"Cae","zh":"雕具座","en":"Caelum","ra":4.75,"dec":-40,"alpha":1,"stars":[[79,92],[64,64],[62,22],[21,8]],"edges":[[0,1],[1,2],[2,3]]},{"id":"Cam","zh":"鹿豹座","en":"Camelopardalis","ra":4.77,"dec":66,"alpha":2,"stars":[[42,92],[40,70],[45,50],[62,32],[67,51],[79,67],[21,35],[23,8]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[6,7]]},{"id":"Dor","zh":"剑鱼座","en":"Dorado","ra":5.1,"dec":-60,"alpha":2,"stars":[[90,8],[71,27],[23,71],[19,92],[10,77],[43,40]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,2],[2,5],[5,1]]},{"id":"Men","zh":"山案座","en":"Mensa","ra":5.39,"dec":-74,"alpha":2,"stars":[[60,92],[87,55],[72,14],[13,8]],"edges":[[0,1],[1,2],[2,3]]},{"id":"Aur","zh":"御夫座","en":"Auriga","ra":5.41,"dec":41,"alpha":1,"stars":[[32,38],[56,36],[63,51],[71,77],[51,92],[29,63],[35,8],[65,42],[65,51]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[6,1],[1,7],[7,8]]},{"id":"Ori","zh":"猎户座","en":"Orion","ra":5.43,"dec":7,"alpha":6,"stars":[[25,23],[34,8],[28,8],[22,25],[28,38],[33,44],[54,47],[74,36],[72,60],[75,58],[77,49],[78,45],[77,40],[73,27],[68,22],[64,21],[61,88],[54,72],[49,66],[47,37],[43,70],[38,92],[46,68]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[8,9],[9,10],[10,11],[11,12],[12,7],[7,13],[13,14],[14,15],[16,17],[17,18],[18,6],[6,19],[19,5],[5,20],[20,21],[20,22],[22,18]]},{"id":"Lep","zh":"天兔座","en":"Lepus","ra":5.57,"dec":-17,"alpha":4,"stars":[[8,34],[22,29],[35,33],[55,50],[83,41],[92,78],[61,68],[39,77],[30,68],[83,22],[74,23]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[9,4],[4,10]]},{"id":"Col","zh":"天鸽座","en":"Columba","ra":5.88,"dec":-36,"alpha":1,"stars":[[8,13],[60,30],[79,17],[92,29],[48,87]],"edges":[[0,1],[1,2],[2,3],[1,4]]},{"id":"Pic","zh":"绘架座","en":"Pictor","ra":6.09,"dec":-57,"alpha":1,"stars":[[20,92],[74,46],[80,8]],"edges":[[0,1],[1,2]]},{"id":"CMa","zh":"大犬座","en":"Canis Major","ra":6.9,"dec":-22,"alpha":8,"stars":[[82,36],[58,30],[39,62],[33,74],[40,81],[43,86],[82,92],[18,88],[46,31],[37,25],[48,8]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[7,3],[1,8],[8,9],[9,10],[10,8]]},{"id":"Mon","zh":"麒麟座","en":"Monoceros","ra":6.91,"dec":0,"alpha":2,"stars":[[29,79],[8,59],[50,52],[82,71],[92,69],[68,43],[85,37],[79,29],[73,21]],"edges":[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,7],[7,8]]},{"id":"Gem","zh":"双子座","en":"Gemini","ra":7.04,"dec":23,"alpha":7,"stars":[[92,48],[84,49],[64,39],[39,18],[19,11],[8,26],[16,31],[30,52],[45,58],[71,75],[64,89],[31,74]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[7,11]]},{"id":"CMi","zh":"小犬座","en":"Canis Minor","ra":7.55,"dec":7,"alpha":1,"stars":[[9,92],[91,8]],"edges":[[0,1]]},{"id":"Pup","zh":"船尾座","en":"Puppis","ra":7.72,"dec":-32,"alpha":2,"stars":[[80,81],[57,57],[45,27],[42,21],[34,15],[28,8],[20,13],[26,67],[24,92],[35,18],[39,29]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[4,9],[9,10],[10,2]]},{"id":"Vol","zh":"飞鱼座","en":"Volans","ra":8.04,"dec":-68,"alpha":2,"stars":[[8,38],[37,31],[52,50],[90,48],[92,69]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,2],[2,0]]},{"id":"Lyn","zh":"天猫座","en":"Lynx","ra":8.31,"dec":47,"alpha":2,"stars":[[92,10],[79,17],[72,47],[45,67],[23,70],[11,83],[8,90]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]]},{"id":"Pyx","zh":"罗盘座","en":"Pyxis","ra":8.59,"dec":-34,"alpha":2,"stars":[[82,92],[34,59],[29,45],[18,8]],"edges":[[0,1],[1,2],[2,3]]},{"id":"Cnc","zh":"巨蟹座","en":"Cancer","ra":8.7,"dec":18,"alpha":1,"stars":[[28,81],[42,54],[44,40],[41,8],[72,92]],"edges":[[0,1],[1,2],[2,3],[1,4]]},{"id":"Car","zh":"船底座","en":"Carina","ra":9.36,"dec":-61,"alpha":7,"stars":[[92,35],[84,53],[36,70],[26,71],[17,62],[18,56],[21,55],[36,49],[49,51],[59,41],[59,29],[45,41],[11,60],[10,59],[8,57],[8,54],[12,52]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,7],[4,12],[12,13],[13,14],[14,15],[15,16],[16,5]]},{"id":"Vel","zh":"船帆座","en":"Vela","ra":9.49,"dec":-49,"alpha":6,"stars":[[69,74],[52,73],[36,72],[8,60],[21,33],[48,26],[61,36],[92,54]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]]},{"id":"Sex","zh":"六分仪座","en":"Sextans","ra":10.25,"dec":-3,"alpha":2,"stars":[[58,15],[92,85],[10,37],[8,18]],"edges":[[0,1],[1,2],[2,3]]},{"id":"Hya","zh":"长蛇座","en":"Hydra","ra":10.26,"dec":-11,"alpha":0,"stars":[[90,27],[89,28],[91,30],[92,30],[92,28],[88,28],[83,31],[77,34],[80,41],[74,47],[70,44],[67,48],[62,48],[53,63],[50,66],[29,59],[18,67],[8,73]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,0],[0,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17]]},{"id":"Ant","zh":"唧筒座","en":"Antlia","ra":10.3,"dec":-35,"alpha":1,"stars":[[92,61],[35,35],[8,65]],"edges":[[0,1],[1,2]]},{"id":"LMi","zh":"小狮座","en":"Leo Minor","ra":10.3,"dec":35,"alpha":0,"stars":[[57,50],[37,58],[8,54],[36,43],[92,42]],"edges":[[0,1],[1,2],[2,3],[3,0],[0,4]]},{"id":"Leo","zh":"狮子座","en":"Leo","ra":10.54,"dec":19,"alpha":2,"stars":[[78,70],[79,57],[70,48],[34,45],[8,61],[33,60],[72,38],[87,30],[92,36]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[2,6],[6,7],[7,8]]},{"id":"Cha","zh":"蝘蜓座","en":"Chamaeleon","ra":10.73,"dec":-80,"alpha":1,"stars":[[8,34],[56,57],[64,46],[92,58],[86,66]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,1]]},{"id":"UMa","zh":"大熊座","en":"Ursa Major","ra":10.91,"dec":53,"alpha":2,"stars":[[37,31],[55,26],[56,35],[41,39],[28,30],[20,28],[8,33],[42,50],[48,78],[48,81],[52,57],[68,62],[70,59],[74,21],[89,19],[72,29],[74,38],[80,41],[92,44],[91,46]],"edges":[[0,1],[1,2],[2,3],[3,0],[0,4],[4,5],[5,6],[3,7],[7,8],[8,9],[7,10],[10,11],[10,12],[1,13],[13,14],[14,15],[15,2],[2,16],[16,17],[17,18],[19,17]]},{"id":"Crt","zh":"巨爵座","en":"Crater","ra":11.45,"dec":-17,"alpha":2,"stars":[[36,9],[55,16],[63,40],[92,63],[74,91],[57,65],[55,58],[25,63],[8,56]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[2,6]]},{"id":"Crv","zh":"乌鸦座","en":"Corvus","ra":12.33,"dec":-21,"alpha":1,"stars":[[80,92],[77,70],[64,18],[29,8],[20,79]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,1]]},{"id":"Mus","zh":"苍蝇座","en":"Musca","ra":12.48,"dec":-69,"alpha":2,"stars":[[92,19],[53,30],[31,44],[20,32],[8,76],[37,81]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,2]]},{"id":"Cru","zh":"南十字座","en":"Crux","ra":12.5,"dec":-60,"alpha":0,"stars":[[21,45],[79,32],[58,92],[50,8]],"edges":[[0,1],[2,3]]},{"id":"CVn","zh":"猎犬座","en":"Canes Venatici","ra":12.75,"dec":40,"alpha":1,"stars":[[8,80],[92,20]],"edges":[[0,1]]},{"id":"Com","zh":"后发座","en":"Coma Berenices","ra":12.94,"dec":25,"alpha":1,"stars":[[13,92],[12,12],[88,8]],"edges":[[0,1],[1,2]]},{"id":"Vir","zh":"室女座","en":"Virgo","ra":13.27,"dec":0,"alpha":4,"stars":[[92,37],[90,46],[76,51],[66,53],[53,60],[46,70],[22,61],[10,61],[56,30],[59,44],[41,51],[29,47],[8,46]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[8,9],[9,3],[4,10],[10,11],[11,12]]},{"id":"Cen","zh":"半人马座","en":"Centaurus","ra":13.4,"dec":-50,"alpha":4,"stars":[[92,71],[79,57],[71,54],[67,50],[44,60],[37,45],[39,34],[39,32],[29,20],[18,36],[8,39],[52,19],[28,80],[38,77],[76,60],[84,81]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[7,11],[12,4],[4,13],[2,14],[14,15]]},{"id":"Boo","zh":"牧夫座","en":"Boötes","ra":14.46,"dec":32,"alpha":2,"stars":[[72,83],[68,81],[56,80],[48,55],[48,38],[36,33],[28,48],[42,62],[43,92],[55,21],[55,8],[51,8]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,2],[2,8],[4,9],[9,10],[10,11],[11,9]]},{"id":"Cir","zh":"圆规座","en":"Circinus","ra":15.16,"dec":-61,"alpha":1,"stars":[[29,8],[81,92],[19,15]],"edges":[[0,1],[1,2]]},{"id":"Lib","zh":"天秤座","en":"Libra","ra":15.34,"dec":-21,"alpha":1,"stars":[[59,73],[73,36],[47,8],[29,30],[29,85],[27,92]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[1,3]]},{"id":"Lup","zh":"豺狼座","en":"Lupus","ra":15.48,"dec":-42,"alpha":9,"stars":[[28,8],[39,11],[56,19],[56,39],[74,52],[85,73],[61,92],[57,72],[54,58],[44,42],[21,30],[15,24]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[3,9]]},{"id":"CrB","zh":"北冕座","en":"Corona Borealis","ra":15.73,"dec":28,"alpha":3,"stars":[[79,20],[92,45],[75,73],[55,78],[37,80],[17,71],[8,36]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]]},{"id":"UMi","zh":"小熊座","en":"Ursa Minor","ra":15.76,"dec":80,"alpha":0,"stars":[[30,57],[15,54],[8,85],[27,85],[46,33],[70,21],[92,15]],"edges":[[0,1],[1,2],[2,3],[3,0],[0,4],[4,5],[5,6]]},{"id":"TrA","zh":"南三角座","en":"Triangulum Australe","ra":16,"dec":-67,"alpha":1,"stars":[[8,81],[59,19],[92,77]],"edges":[[0,1],[1,2],[2,0]]},{"id":"Aps","zh":"天燕座","en":"Apus","ra":16.13,"dec":-79,"alpha":1,"stars":[[8,89],[63,24],[92,12],[64,11]],"edges":[[0,1],[1,2],[2,3]]},{"id":"Nor","zh":"矩尺座","en":"Norma","ra":16.24,"dec":-48,"alpha":1,"stars":[[76,8],[16,49],[38,92],[84,77]],"edges":[[0,1],[1,2],[2,3],[3,0]]},{"id":"Ser","zh":"巨蛇座","en":"Serpens","ra":16.77,"dec":3,"alpha":0,"stars":[[87,28],[89,20],[86,23],[83,27],[92,36],[88,43],[86,46],[76,60],[53,80],[42,79],[33,70],[31,67],[23,58],[8,46]],"edges":[[0,1],[1,2],[2,3],[3,0],[0,4],[4,5],[5,6],[6,7],[8,9],[9,10],[10,11],[11,12],[12,13]]},{"id":"Sco","zh":"天蝎座","en":"Scorpius","ra":16.81,"dec":-34,"alpha":1,"stars":[[90,31],[90,19],[87,8],[72,28],[66,31],[60,37],[49,59],[48,72],[46,88],[35,91],[18,92],[10,83],[12,78],[18,71]],"edges":[[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13]]},{"id":"Dra","zh":"天龙座","en":"Draco","ra":16.82,"dec":66,"alpha":5,"stars":[[20,77],[16,89],[26,89],[26,82],[10,44],[24,41],[37,58],[49,68],[56,74],[67,70],[81,48],[86,23],[92,11],[25,38],[8,35]],"edges":[[0,1],[1,2],[2,3],[3,0],[0,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[5,13],[4,14]]},{"id":"Oph","zh":"蛇夫座","en":"Ophiuchus","ra":16.97,"dec":-9,"alpha":8,"stars":[[25,53],[29,28],[32,24],[36,8],[54,14],[67,29],[75,40],[73,42],[64,54],[48,64],[67,66],[68,69],[70,72],[69,79],[43,82],[41,92]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[4,8],[8,10],[10,11],[11,12],[12,13],[2,9],[9,14],[14,15]]},{"id":"Her","zh":"武仙座","en":"Hercules","ra":17.03,"dec":33,"alpha":8,"stars":[[77,79],[71,73],[63,47],[62,28],[65,19],[71,8],[77,11],[85,16],[53,49],[45,34],[24,31],[41,33],[44,65],[27,56],[21,51],[15,52],[44,92]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[2,8],[3,9],[10,11],[11,9],[9,8],[8,12],[12,13],[13,14],[14,15],[16,1]]},{"id":"Ara","zh":"天坛座","en":"Ara","ra":17.25,"dec":-56,"alpha":3,"stars":[[37,58],[33,92],[73,80],[66,55],[66,33],[27,8],[37,52]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]]},{"id":"Tel","zh":"望远镜座","en":"Telescopium","ra":18.37,"dec":-47,"alpha":1,"stars":[[90,8],[16,8],[10,92]],"edges":[[0,1],[1,2]]},{"id":"Sct","zh":"盾牌座","en":"Scutum","ra":18.64,"dec":-9,"alpha":2,"stars":[[57,38],[31,8],[42,45],[69,92]],"edges":[[0,1],[1,2],[2,3],[3,0]]},{"id":"Lyr","zh":"天琴座","en":"Lyra","ra":18.81,"dec":37,"alpha":0,"stars":[[59,32],[59,8],[77,18],[35,41],[23,92],[46,84]],"edges":[[0,1],[1,2],[2,0],[0,3],[3,4],[4,5],[5,0]]},{"id":"CrA","zh":"南冕座","en":"Corona Austrina","ra":19,"dec":-40,"alpha":5,"stars":[[35,11],[16,11],[9,21],[8,39],[12,53],[25,72],[55,89],[92,77]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]]},{"id":"Sgr","zh":"人马座","en":"Sagittarius","ra":19.06,"dec":-28,"alpha":15,"stars":[[76,70],[73,63],[76,50],[72,36],[83,24],[39,92],[37,81],[50,49],[61,40],[20,86],[15,67],[15,40],[27,35],[34,33],[41,35],[54,38],[85,53],[47,42],[48,25],[45,23],[39,17],[36,14],[36,8],[53,23],[55,28]],"edges":[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8],[8,3],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,8],[8,2],[2,16],[16,1],[1,7],[7,17],[17,15],[15,18],[18,19],[19,20],[20,21],[21,22],[18,23],[23,24],[24,15]]},{"id":"Pav","zh":"孔雀座","en":"Pavo","ra":19.45,"dec":-66,"alpha":1,"stars":[[23,21],[24,58],[37,54],[68,39],[81,39],[85,49],[92,56],[66,74],[44,79],[8,61]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,1],[1,9]]},{"id":"Aql","zh":"天鹰座","en":"Aquila","ra":19.65,"dec":5,"alpha":5,"stars":[[42,23],[37,31],[32,42],[14,74],[35,66],[65,56],[86,8],[86,92]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1],[1,5],[5,7]]},{"id":"Sge","zh":"天箭座","en":"Sagitta","ra":19.78,"dec":18,"alpha":1,"stars":[[92,59],[59,49],[8,31],[88,69]],"edges":[[0,1],[1,2],[3,1]]},{"id":"Vul","zh":"狐狸座","en":"Vulpecula","ra":19.78,"dec":25,"alpha":2,"stars":[[92,70],[73,50],[38,54],[28,31],[8,30]],"edges":[[0,1],[1,2],[2,3],[3,4]]},{"id":"Cyg","zh":"天鹅座","en":"Cygnus","ra":20.16,"dec":41,"alpha":2,"stars":[[13,82],[33,72],[50,53],[73,37],[79,14],[84,8],[40,36],[67,70],[87,92]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[6,2],[2,7],[7,8]]},{"id":"Del","zh":"海豚座","en":"Delphinus","ra":20.67,"dec":15,"alpha":1,"stars":[[78,92],[60,35],[51,12],[22,8],[35,26]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,1]]},{"id":"Oct","zh":"南极座","en":"Octans","ra":20.97,"dec":-84,"alpha":1,"stars":[[44,92],[38,20],[62,8]],"edges":[[0,1],[1,2],[2,0]]},{"id":"Cap","zh":"摩羯座","en":"Capricornus","ra":21.01,"dec":-19,"alpha":9,"stars":[[92,23],[88,31],[80,43],[64,71],[59,77],[28,60],[8,37],[15,39],[31,39],[46,40]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0]]},{"id":"Mic","zh":"显微镜座","en":"Microscopium","ra":21.06,"dec":-37,"alpha":2,"stars":[[72,19],[71,92],[28,69],[30,8],[55,8]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,0]]},{"id":"Ind","zh":"印第安座","en":"Indus","ra":21.1,"dec":-53,"alpha":4,"stars":[[92,12],[82,43],[69,88],[8,68],[45,53]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,0]]},{"id":"Equ","zh":"小马座","en":"Equuleus","ra":21.23,"dec":8,"alpha":1,"stars":[[38,92],[44,10],[62,8]],"edges":[[0,1],[1,2]]},{"id":"Cep","zh":"仙王座","en":"Cepheus","ra":21.84,"dec":64,"alpha":9,"stars":[[79,64],[73,70],[58,70],[47,86],[31,92],[34,88],[24,86],[21,55],[22,8],[51,40]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,2],[9,7]]},{"id":"Aqr","zh":"宝瓶座","en":"Aquarius","ra":22.39,"dec":-8,"alpha":8,"stars":[[92,50],[90,49],[71,42],[54,31],[46,33],[42,30],[39,31],[31,45],[19,49],[24,72],[53,58],[48,46],[44,28],[17,71],[8,67]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[2,10],[3,11],[5,12],[13,8],[8,14]]},{"id":"Gru","zh":"天鹤座","en":"Grus","ra":22.41,"dec":-45,"alpha":2,"stars":[[18,92],[28,83],[32,59],[43,41],[64,59],[44,40],[58,28],[68,19],[82,8]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,2],[5,6],[6,7],[7,8]]},{"id":"Lac","zh":"蝎虎座","en":"Lacerta","ra":22.42,"dec":46,"alpha":2,"stars":[[53,8],[46,19],[47,34],[56,41],[46,61],[36,54],[52,24],[64,80],[62,92]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,2],[2,6],[6,0],[4,7],[7,8]]},{"id":"PsA","zh":"南鱼座","en":"Piscis Austrinus","ra":22.46,"dec":-32,"alpha":5,"stars":[[28,33],[8,48],[11,63],[15,65],[39,61],[65,65],[92,67],[90,55]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,5],[5,0]]},{"id":"Peg","zh":"飞马座","en":"Pegasus","ra":22.73,"dec":21,"alpha":2,"stars":[[74,19],[58,26],[48,31],[15,25],[8,58],[46,60],[56,68],[59,71],[77,81],[92,72],[55,39],[57,42],[77,37],[89,35]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[5,2],[2,10],[10,11],[11,12],[12,13]]},{"id":"Tuc","zh":"杜鹃座","en":"Tucana","ra":23.46,"dec":-63,"alpha":1,"stars":[[92,47],[54,30],[8,60],[17,68],[29,70],[80,70]],"edges":[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]},{"id":"Scl","zh":"玉夫座","en":"Sculptor","ra":23.92,"dec":-32,"alpha":1,"stars":[[8,39],[67,31],[92,49],[79,69]],"edges":[[0,1],[1,2],[2,3]]}];

const ZODIAC_SIGNS=[
 {id:'Ari',index:0,zh:'白羊座',en:'Aries',element:'fire',modality:'cardinal',ruler:'Mars',startLon:0,midLon:15,startMonth:3,startDay:21,endMonth:4,endDay:19},
 {id:'Tau',index:1,zh:'金牛座',en:'Taurus',element:'earth',modality:'fixed',ruler:'Venus',startLon:30,midLon:45,startMonth:4,startDay:20,endMonth:5,endDay:20},
 {id:'Gem',index:2,zh:'双子座',en:'Gemini',element:'air',modality:'mutable',ruler:'Mercury',startLon:60,midLon:75,startMonth:5,startDay:21,endMonth:6,endDay:21},
 {id:'Cnc',index:3,zh:'巨蟹座',en:'Cancer',element:'water',modality:'cardinal',ruler:'Moon',startLon:90,midLon:105,startMonth:6,startDay:22,endMonth:7,endDay:22},
 {id:'Leo',index:4,zh:'狮子座',en:'Leo',element:'fire',modality:'fixed',ruler:'Sun',startLon:120,midLon:135,startMonth:7,startDay:23,endMonth:8,endDay:22},
 {id:'Vir',index:5,zh:'室女座',en:'Virgo',element:'earth',modality:'mutable',ruler:'Mercury',startLon:150,midLon:165,startMonth:8,startDay:23,endMonth:9,endDay:22},
 {id:'Lib',index:6,zh:'天秤座',en:'Libra',element:'air',modality:'cardinal',ruler:'Venus',startLon:180,midLon:195,startMonth:9,startDay:23,endMonth:10,endDay:23},
 {id:'Sco',index:7,zh:'天蝎座',en:'Scorpius',element:'water',modality:'fixed',ruler:'Mars',startLon:210,midLon:225,startMonth:10,startDay:24,endMonth:11,endDay:22},
 {id:'Sgr',index:8,zh:'人马座',en:'Sagittarius',element:'fire',modality:'mutable',ruler:'Jupiter',startLon:240,midLon:255,startMonth:11,startDay:23,endMonth:12,endDay:21},
 {id:'Cap',index:9,zh:'摩羯座',en:'Capricornus',element:'earth',modality:'cardinal',ruler:'Saturn',startLon:270,midLon:285,startMonth:12,startDay:22,endMonth:1,endDay:19},
 {id:'Aqr',index:10,zh:'宝瓶座',en:'Aquarius',element:'air',modality:'fixed',ruler:'Saturn',startLon:300,midLon:315,startMonth:1,startDay:20,endMonth:2,endDay:18},
 {id:'Psc',index:11,zh:'双鱼座',en:'Pisces',element:'water',modality:'mutable',ruler:'Jupiter',startLon:330,midLon:345,startMonth:2,startDay:19,endMonth:3,endDay:20}
];

const ZODIAC_IDS=ZODIAC_SIGNS.map(z=>z.id);
const ZODIAC_BY_ID=Object.fromEntries(ZODIAC_SIGNS.map(z=>[z.id,z]));

// Classical Western elemental affinity for the 76 non-zodiac IAU constellations
const NON_ZODIAC_ELEMENT={
 Phe:'fire',For:'fire',Per:'fire',Aur:'fire',Ori:'fire',CMa:'fire',CMi:'fire',LMi:'fire',Dra:'fire',Her:'fire',
 Ara:'fire',Sge:'fire',Aql:'fire',Cen:'fire',Lup:'fire',Sct:'fire',Ind:'fire',Cep:'fire',Cas:'fire',
 Cam:'earth',Men:'earth',Lep:'earth',UMa:'earth',UMi:'earth',Boo:'earth',Cru:'earth',CVn:'earth',Lyn:'earth',Cha:'earth',
 Vul:'earth',Cae:'earth',Scl:'earth',Nor:'earth',Cir:'earth',Tel:'earth',Mic:'earth',Oct:'earth',Hor:'earth',Sex:'earth',
 Tri:'air',Ret:'air',Col:'air',Pic:'air',Mon:'air',Ant:'air',Crv:'air',Mus:'air',Com:'air',CrB:'air',
 TrA:'air',Aps:'air',Lyr:'air',CrA:'air',Pav:'air',Cyg:'air',Peg:'air',Equ:'air',Gru:'air',Tuc:'air',
 And:'water',Cet:'water',Hyi:'water',Eri:'water',Dor:'water',Pup:'water',Vol:'water',Pyx:'water',Car:'water',Vel:'water',
 Hya:'water',Crt:'water',Ser:'water',Oph:'water',Del:'water',Lac:'water',PsA:'water'
};

// Convert J2000 equatorial (RA hours, Dec degrees) to ecliptic coordinates { lon: 0..360, lat: -90..90 }
function equatorialToEcliptic(raHours,decDeg){
 const eps=23.4392911*Math.PI/180
 const ra=(raHours*15)*Math.PI/180
 const dec=Math.max(-89.5,Math.min(89.5,decDeg))*Math.PI/180
 const y=Math.sin(ra)*Math.cos(eps)+Math.tan(dec)*Math.sin(eps)
 const x=Math.cos(ra)
 const lon=((Math.atan2(y,x)*180/Math.PI)%360+360)%360
 const sinLat=Math.max(-1,Math.min(1,Math.sin(dec)*Math.cos(eps)-Math.cos(dec)*Math.sin(eps)*Math.sin(ra)))
 const lat=Math.asin(sinLat)*180/Math.PI
 return {lon,lat}
}

// Derive normalized relative star brightness weights [0.35..1.0] per star for tiered magnitude rendering
function computeStarMags(con){
 const n=con.stars.length
 const deg=new Array(n).fill(0)
 for(const [a,b] of con.edges){
  if(a>=0&&a<n)deg[a]++
  if(b>=0&&b<n)deg[b]++
 }
 const maxDeg=Math.max(1,...deg)
 return con.stars.map((_,i)=>{
  if(i===con.alpha)return 1
  const hub=deg[i]/maxDeg
  const harmonic=((i*37+Math.round(con.ra*10))%11)/11
  return Number((0.36+hub*0.34+harmonic*0.18).toFixed(3))
 })
}

for(const con of CONSTELLATIONS_88){
 const z=ZODIAC_BY_ID[con.id]||null
 const eq=equatorialToEcliptic(con.ra,con.dec)
 const lon=z?z.midLon:Number(eq.lon.toFixed(2))
 const lat=z?0:Number(eq.lat.toFixed(2))
 const sectorIdx=Math.floor(lon/30)%12
 con.zodiac=Boolean(z)
 con.zodiacIndex=z?z.index:null
 con.eclipticLon=lon
 con.eclipticLat=lat
 con.eclipticBelt=Number(Math.cos(lat*Math.PI/180).toFixed(4))
 con.clarity=Number(Math.min(1,0.74+Math.min(con.stars.length,14)/14*0.26).toFixed(3))
 con.zodiacSector=sectorIdx
 con.element=z?z.element:(NON_ZODIAC_ELEMENT[con.id]||ZODIAC_SIGNS[sectorIdx].element)
 con.ruler=z?z.ruler:ZODIAC_SIGNS[sectorIdx].ruler
 con.mags=computeStarMags(con)
}

const CONSTELLATION_BY_ID=Object.fromEntries(CONSTELLATIONS_88.map(c=>[c.id,c]));

function formatRaDec(con){
 if(!con)return 'RA 00h 00m  DEC +00°'
 const h=Math.floor(con.ra)
 const m=Math.floor((con.ra-h)*60)
 const sign=con.dec>=0?'+':''
 return `RA ${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m  DEC ${sign}${con.dec}°`
}

// Renders a clean, frameless pixel-art star chart SVG for any of the 88 IAU constellations.
// Strictly NO outer circular astrolabe rings, NO animal silhouettes, NO AI 4-point sparkles.
function renderConstellationSVG(con,opts={}){
 if(!con)return ''
 const animate=opts.animate!==false
 const step=opts.step||4
 const px=opts.px||2
 const edgeRects=[]
 const starRects=[]
 const edges=con.edges||[]
 for(let ei=0;ei<edges.length;ei++){
  const [ai,bi]=edges[ei]
  const a=con.stars[ai],b=con.stars[bi]
  if(!a||!b)continue
  const dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.hypot(dx,dy)
  const n=Math.max(2,Math.floor(dist/step))
  const delay=animate?Math.min(1200,220+ei*40):0
  let pts=''
  for(let i=1;i<n;i++){
   const t=i/n
   const x=Math.round((a[0]+dx*t)/px)*px
   const y=Math.round((a[1]+dy*t)/px)*px
   pts+=`<rect x="${x}" y="${y}" width="1" height="1"/>`
  }
  edgeRects.push(`<g class="tide-con-edge"${animate?` style="animation-delay:${delay}ms"`:''}>${pts}</g>`)
 }
 const stars=con.stars||[]
 for(let si=0;si<stars.length;si++){
  const [sx,sy]=stars[si]
  const x=Math.round(sx/px)*px
  const y=Math.round(sy/px)*px
  const isAlpha=si===con.alpha
  const delay=animate?Math.min(720,si*34):0
  if(isAlpha){
   starRects.push(
    `<g class="tide-con-star alpha"${animate?` style="animation-delay:${delay}ms"`:''}>`+
    `<rect x="${x-1}" y="${y-1}" width="3" height="3"/>`+
    `<rect x="${x-4}" y="${y}" width="2" height="1"/>`+
    `<rect x="${x+3}" y="${y}" width="2" height="1"/>`+
    `<rect x="${x}" y="${y-4}" width="1" height="2"/>`+
    `<rect x="${x}" y="${y+3}" width="1" height="2"/>`+
    `</g>`
   )
  }else{
   starRects.push(
    `<g class="tide-con-star"${animate?` style="animation-delay:${delay}ms"`:''}>`+
    `<rect x="${x-1}" y="${y-1}" width="2" height="2"/>`+
    `</g>`
   )
  }
 }
 return `<svg class="tide-con-svg${animate?' is-anim':''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" shape-rendering="crispEdges" role="img" aria-label="${con.zh} ${con.en} 星图">`+
  edgeRects.join('')+starRects.join('')+`</svg>`
}
