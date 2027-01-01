const teams=['Blue','Red'],phases=['Command','Fire','Melee'],armies=['France','Britain','Prussia','Custom','American Patriots','New Hampshire','British Crown'],forms=['Line','Attack column','Square','Screen','Deployed','Limbered','March'],maps=['River valley','Highlands','Farmland','Forest','Fortified plain','Mountain pass'],diff=['Cadet','Regular','Veteran']
const traitNames={First:'Opening volley',Brave:'Tenacious',Steady:'Disciplined',Stubborn:'Resolute',Reliable:'Dependable',Wavering:'Uncertain',Ferocious:'Shock assault',Marksman:'Precision fire',Heavy:'Shock cavalry',Green:'Inexperienced',Drilled:'Veteran drill'}
const traitLabel=k=>traitNames[k]||k
const traits={
First:'One extra die on the first volley.',Elite:'Can clear Disorder early on 4+.',Reliable:'Command rating +1.',Unreliable:'An exact command roll fails.',Brave:'May recover one hit when Unsteady beyond 12″.',Steady:'Use the highest result on the first morale test. Melee artillery still breaks.',Stubborn:'Reroll one failed save per attack.',Marksman:'Reroll one missed shot.',Ferocious:'Reroll misses in a charge.',Heavy:'Add 1–3 to the combat score on a charge.',Lance:'On a charge, saves worsen by one for cavalry or two for infantry.',Scout:'Ignore distance penalties for orders.',Green:'First attack gains or loses one die.',Wavering:'Test morale after taking casualties.',Drilled:'One move even on a failed march, except a mishap.'}
// Name, arm, movement, melee, shooting, range, save, stamina, qualities
const types=[
['Line infantry',0,12,6,3,18,4,3,'First'],['Light infantry',0,12,5,3,18,4,3,'Scout'],['Grenadiers',0,12,7,3,18,4,3,'Ferocious Brave'],['Old Guard',0,12,8,4,18,3,4,'Elite Steady'],['Fusiliers',0,12,6,3,18,4,3,'Drilled'],['Riflemen',0,12,4,3,24,4,2,'Marksman Scout'],['Jägers',0,12,4,3,24,4,2,'Marksman'],['Highlanders',0,12,7,3,18,4,3,'Ferocious Stubborn'],['Militia',0,12,4,2,18,5,3,'Green Wavering'],['Landwehr',0,12,5,2,18,5,3,'Unreliable Brave'],['Foot Guards',0,12,7,4,18,3,3,'Elite Reliable'],['Hussars',1,18,6,0,0,4,3,'Scout'],['Dragoons',1,18,7,0,0,4,3,'Reliable'],['Cuirassiers',1,18,8,0,0,3,3,'Heavy'],['Lancers',1,18,7,0,0,4,3,'Lance'],['Chasseurs',1,18,5,0,0,4,3,'Scout Drilled'],['Foot battery',2,9,2,3,36,4,2,'Steady'],['Horse battery',2,15,2,3,30,4,2,'Reliable'],['Heavy battery',2,6,2,4,48,4,2,'Stubborn'],['Howitzers',2,9,2,3,42,4,2,'Drilled'],['Brigadier',3,18,0,0,0,0,0,'']]
// Early American formations use the same role baselines as other armies.
// Preserve profile indices for saved rosters. Small detachments have lower combat strength.
function formation(name,role,changes){
 const profile=types[role].slice()
 Object.assign(profile,changes)
 profile[0]=name
 types.push(profile)
}
formation('New England infantry',8,{3:5,8:'First'})
formation('Patriot veterans',0,{3:5,8:'Steady'})
formation('New Hampshire veterans',0,{3:5,8:'First Reliable'})
formation('Patriot skirmishers',1,{3:2,4:2,7:2,8:'Scout'})
formation('Patriot light guns',16,{3:1,6:5,8:''})
formation('British Foot · small',0,{3:4,4:2,7:2,8:'Drilled'})
formation('British grenadiers · large',2,{7:4,8:'Ferocious Drilled'})
formation('Royal light guns',16,{3:1,8:'Reliable'})
formation('Royal medium guns',18,{5:48,8:'Steady'})
formation('Royal howitzer',19,{8:'Reliable'})
formation('British Marines · large',0,{3:7,7:4,8:'Brave Drilled'})
const lists=[[1,0,2,0,4,3,15,13,16],[5,0,7,0,4,10,11,12,17],[6,9,4,9,0,2,14,11,18],null,[24,21,21,21,23,21,24,22,25],[24,22,21,23,23,22,21,24,25],[26,27,26,26,31,26,28,26,29]]
// Appendix to the existing catalog. Keep earlier numeric IDs stable for saved games.
// A named formation may represent multiple game counters at this scale.
const independenceProfiles={
 line:[0,12,6,3,18,4,3,''], light:[0,12,5,3,18,4,3,'Scout'],
 veteran:[0,12,6,3,18,4,3,'Elite Reliable'], militia:[0,12,6,3,18,4,3,'Unreliable'],
 rifles:[0,12,4,2,24,4,2,'Marksman'], dragoon:[1,18,8,0,0,4,3,'Heavy'],
 scout:[1,18,6,0,0,4,3,'Scout'], lancer:[1,18,7,0,0,4,3,'Lance Scout'],
 grenadier:[1,18,7,0,0,4,3,'Scout Reliable'],
 foot:[2,9,1,3,48,4,2,''], lightGun:[2,12,1,3,36,4,2,'']
}
const independenceUnits=[
 ['Infantería de línea','line'], // 32
 ['Cazadores','light'],
 ['Guardias Valonas','veteran'],
 ['Milicias provinciales','militia'],
 ['Dragones','dragoon'],
 ['Artillería de campaña','foot'], // 37
 ['Infante Don Carlos','veteran'],
 ['Batallón Arequipa','line'],
 ['Dragones de la Frontera','dragoon'],
 ['Lanceros del Rey','lancer'],
 ['Cazadores de Nueva Granada','light'], // 42
 ['1.º de Línea de Nueva Granada','line'],
 ['Rifles de Venezuela','rifles'],
 ['Batallón Barcelona','line'],
 ['Bravo de Páez','veteran'],
 ['Lanceros de Llano Arriba','lancer'],
 ['Guías de Casanare','scout'],
 ['Rifles ingleses','rifles'],
 ['Batallón 7 de los Andes','line'], // 50
 ['Batallón 11 de los Andes','veteran'],
 ['Granaderos a Caballo','grenadier'],
 ['Cazadores a Caballo','scout'],
 ['Cazadores de Coquimbo','light'],
 ['Batallón 1 de Chile','line'],
 ['Infantes de la Patria','line'],
 ['Artillería ligera','lightGun'],
 ['Infantería del Perú','line'], // 58
 ['Húsares del Perú','scout'],
 ['Batallón Vargas','veteran'],
 ['Ligero de Morelos','light'],
 ['Fijo de Puebla','line'],
 ['Primero de la Libertad','line'],
 ['Dragones de Puebla','dragoon'],
 ['Caballería de Izquierdo','scout']
]
for(const [name,profile] of independenceUnits)types.push([name,...independenceProfiles[profile]])
armies.push('Spain','Spanish American Royalists','New Granada & Venezuela','Army of the Andes','Chile','Peru · United Army','Mexico · Ejército Trigarante')
lists.push(
 [33,32,34,32,35,35,36,36,37],
 [33,38,39,32,39,35,40,41,37],
 [42,43,49,44,45,46,47,48,36],
 [33,50,51,50,32,33,52,53,37],
 [54,55,56,55,35,54,53,57,37],
 [33,58,60,58,32,33,59,52,57],
 [61,62,63,32,35,62,64,65,57]
)
const missions=[
['The River Crossing',0,8,'Hold the two bridges.',[[106,291],[294,259]]],
['The Heights',1,7,'Control the ridge. The summit scores double.',[[92,234],[200,260,2],[309,231]]],
['Last Bridge',0,6,'Take the only crossing. Final control earns three extra points.',[[200,275]]],
['The Redoubt',4,8,'Storm the fort. Red begins inside the defences. Scoring starts in round 3.',[[200,219]]],
['Meeting Engagement',2,7,'Seize the village and its two approaches.',[[79,298],[200,275,2],[325,252]]],
['The Rearguard',3,6,'Blue must break through. Only the last three rounds score.',[[116,183],[284,183]]],
['The Mountain Pass',5,8,'Hold the two entrances and the central saddle. Each scores one point per round.',[[200,176],[200,275],[200,374]]],
['Relief Column',2,8,'Hold the isolated farm. Blue starts with a garrison.',[[154,210]]],
['The Flank March',1,7,'Secure the eastern ridge.',[[310,226,2],[115,322]]],
['The Decisive Battle',4,9,'Break enemy brigades. Each routed regiment scores one point. No territorial points.',[]],
['The Grand Battery',4,7,'Red defends three batteries. Blue earns three points per battery destroyed or forced off the field. Red earns two per surviving battery at the end.',[]],
['The Orchard',3,6,'Hold the woodland clearings. Objectives score at the end of rounds 2, 4 and 6.',[[98,253],[302,297]]],
['Forced March',5,7,'Race for the central ridge, worth two points. Each exit is worth one. Blue begins farther forward.',[[200,156],[200,258,2],[200,360]]],
['Two Fronts',2,8,'Control the two farms. The western farm scores double in rounds 1–4 and the eastern farm in rounds 5–8.',[[96,260],[304,290]]],
['High Water',0,7,'Secure the eastern crossing. The western bridge closes after round 3.',[[106,291],[294,259]]],
['Generated battle',0,8,'Hold the marked objectives.',[]]]
// Period rosters are game-scale selections. Keep original IDs for saved games.
const conflicts=[],doctrine={}
const models={l:0,s:1,g:2,e:10,d:4,r:5,m:8,h:11,c:13,v:12,p:14,a:16,b:18,t:17,w:19}
function period(name,rules,rows){
 const ids=rows.split('|').map(row=>{
  if(/^\d+$/.test(row))return +row
  const [title,code,tags='',special='']=row.split('/')
  const id=armies.length
  const list=[...code].map(k=>models[k])
  if(list.length!==9||list.includes(undefined))throw Error(row)
  if(special){
   const [slot,...words]=special.split(' ')
   const stats=types[list[slot]].slice()
   stats[0]=words.join(' ');list[slot]=types.push(stats)-1
  }
  armies.push(title);lists.push(list);doctrine[id]=tags.split(' ')
  return id
 })
 conflicts.push({name,rules,ids})
}
period('War of the Spanish Succession · 1701–1714','Aligned brigades gain 1 Command. Stationary drilled lines reroll a miss. No attack columns. Heavy guns move slowly. Heavy cavalry gains one extra die on its first charge. Grenadiers ignore command distance.',
'Great Britain/ddlgegcva/drill/3 Foot Guards|France/llggleccb/guard/6 Maison du Roi|Dutch Republic/ddlelghva/drill|Habsburg Austria/llsglgcha/horse|Bavaria/llglllvha|Bourbon Spain/llgemlvva/guard/3 Walloon Guards')
period('Great Northern War · 1700–1721','Pike infantry trade one fire die for frontal cavalry protection. Swedish infantry gain a melee die on the charge and 1 Command for charges. Russian guns start behind redoubts. Light horse move faster but lose a die against lines. Optional winter slows movement after round three.',
'Sweden/ddegglcca/pike shock/2 Carolean Guards|Russia/llgeglhab/works/6 Cossacks|Denmark–Norway/lldlgghva|Saxony/llglldcca|Polish–Lithuanian Commonwealth/ssmmlhpph/horse/6 Winged hussars')
period('War of the Austrian Succession · 1740–1748','Stationary Prussian lines reroll a miss. Austrian cavalry gain one melee die. Line groups and changes of formation cost 1 Command each. Veteran and inexperienced troops retain their distinct traits.',
'Prussia/dddegdcva/drill/0 Musketeers|Austria/llsglgcha/horse/2 Hungarian infantry|France/llglegcva/guard/3 Swiss infantry|Great Britain/dldeglvha/drill|Hanover/lldslghva|Spain/llgmglvva|Sardinia–Piedmont/sslglmhva/hill/0 Alpine infantry')
period('Seven Years’ War · 1756–1763','Aligned oblique advances gain 1 Command. Trained lines reroll one stationary miss. Frontier troops cross woods at full pace in screen. Infantry within 6″ of a friendly gun gain one fire die. Horse guns redeploy faster. Victorious cavalry pursue up to 6″ when clear.',
'Prussia/ddgrelcht/drill/1 Fusiliers|Austria/ssllggcha/hill horse/0 Grenzers|Russia/llgelghab/works/6 Cossacks|France/sllgelcva/guard|Great Britain/dldeglcvt/drill/0 Highlanders|Hanover/rsllldhva|Saxony/llgdllcva')
period('French and Indian War · 1754–1763','Visibility falls to 18″. Scouts start Concealed until they move, fire or come within 12″. Ambush grants one extra die. Screens move freely in woods. Regulars lose a die in woods. Each side has a forward stockade and a supply escort that earns two points for reaching the far quarter.',
'British expeditionary forces/sdlmmlrha/forest/0 Rangers|New France/sllmmslsa/forest/0 Compagnies franches|Haudenosaunee contingent/ssrsmsrss/forest local/0 Haudenosaunee scouts|Wendat contingent/sssmsrsss/forest local/0 Wendat scouts')
period('American War of Independence · 1775–1783','Rifles reach 24″ and skip one Fire phase after shooting. Scouts ignore distance. Local screens can ambush. Stationary defenders near the forward works improve saves. Veterans gain 1 Command and militia roll for resolve on deployment.',
'4|6|5|Patriot militia/mrmmsmmha/local|Loyalists/mllsmmsha/local/3 Loyalist Rangers|German auxiliaries/rddglleva/drill/0 Hessian Jägers|French expeditionary army/lldgelvva/guard|Spanish expeditionary forces/llgmmlvha')
period('French Revolutionary Wars · 1792–1802','Volunteer infantry gain one Cohesion and a first-charge die. Nearby veterans improve their orders. French columns move faster. Scouts start dispersed. Command varies by one on deployment.',
'Revolutionary France/smldmgmha/mass/1 National volunteers|Austria/sslglgcha/hill/0 Grenzers|Prussia/ddglddcva/drill|Great Britain/dlelglvha/drill|Spain/llgmmlvha|Russia/llglegcab|Sardinia–Piedmont/sslllmhva/hill')
period('Napoleonic Wars · 1803–1815','Both brigadiers within 18″ give group orders +1 Command. Nearby screens protect lines. Horse guns move faster. Batteries within 6″ gain one fire die. Cavalry can pursue. Brigade B reserves arrive from round two. Officers vary by one Command and risk loss when attached. Emergency squares remain available.',
'0|1|2|7|Austria/lslgldcha/hill/1 Grenzers|Russia/llegglhab/works/6 Cossacks|Portugal/ssldlmvha/hill/0 Caçadores|Duchy of Warsaw/lslgldppa/horse/6 Uhlans|Bavaria/slldglhva|Kingdom of Italy/sllgelhva/guard|Ottoman Empire/llgmmshpa/local/2 Janissaries')
period('Spanish American Wars of Independence · 1808–1826','Llaneros move faster on open ground and gain one charge die. Local screens ignore command distance, move freely in woods and ambush. Mountain troops avoid hill costs. Light guns trade range for speed. Militia resolve varies. Allied groups lose 1 Command. Isolated troops start with three volleys and recover ammunition near commanders. Mountain campaigns start with Fatigue.',
'9|8|10|11|12|13|New Granada/sdlmmlhpa/local/0 Cazadores de Nueva Granada|Venezuela/sllmsppph/plains local/5 Llaneros|Gran Colombia/rldgslppa/plains coalition/2 British Legion|Royalist Llaneros/msmlhppph/plains local|United Provinces of the Río de la Plata/llsmldvha/horse/6 Granaderos a Caballo|Army of the North/smlmmlhva/hill local|Federal and provincial forces/msmmhhphv/local plains/4 Montoneras|Chilean Royalists/lslmglvha/hill/1 Chiloé volunteers|Peruvian Patriots/sllgmlhva/hill/3 Legión Peruana|Royal Army of Peru/ldlgdlvab/hill drill/1 Veteran expeditionaries|Mexican insurgents/mmsmmshpa/local|Mexican Royalists/llgdmlvha/drill')
period('First Carlist War · 1833–1840','Hill movement costs extra for outsiders. Mountain forces and local scouts move more freely. Villages and forts add one defensive combat point. Foreign brigade groups lose 1 Command. Guns have limited ammunition.',
'Carlists/ssllmmsha/hill local/0 Navarrese volunteers|Isabelinos/llgdelvca/drill|British Auxiliary Legion/rdllslhva/coalition|French Foreign Legion/dlslgldva/coalition|Portuguese auxiliaries/ssldlmvha/coalition/0 Caçadores')
period('Anglo-Sikh Wars · 1845–1849','Prepared works improve saves. Deployed heavy batteries gain a fire die and move slowly. Light horse ignore distance. Mixed regular and irregular groups lose 1 Command. Officers vary by one Command.',
'Sikh Khalsa/dlsmlhvab/horse works/5 Ghorchara cavalry|East India Company/llsldlhvt/coalition/0 Bengal infantry|British regulars/dldeglcva/drill')
period('Crimean War · 1853–1856','Rifled infantry reach 24″. Smoothbores retain 18″. Prepared works improve saves. Dense formations are easier to hit. Artillery hits suppress even when saved. Charging prepared infantry costs cavalry two dice.',
'Russia/llgelghab/works/6 Cossacks|Great Britain/dreldgcva/rifle/0 Highlanders|France/sldgsllva/rifle/0 Zouaves|Ottoman Empire/llmsmlhva/works|Sardinia/rsldllhva/rifle/0 Bersaglieri')
period('Indian Rebellion · 1857–1858','Barricades improve saves and garrisons gain a combat point. Brigade B relief troops enter from round two. Command varies by one. Limited ammunition replenishes within 12″ of a commander.',
'Rebel Bengal formations/lllmglvha/local/0 Bengal sepoys|British Army/rdldelcva/rifle|Regional rebel forces/mmssmmhva/local|Company loyalists/sdlrlghva/hill/0 Gurkhas')
period('American Civil War · 1861–1865','Rifled infantry reach 24″. Screens represent extended order. Stationary foot can dig in. Cavalry can dismount. Sharpshooters reroll a miss. Union repeaters use two ammunition per volley. Batteries use canister up close and shell at range. Long marches cause Fatigue. No squares.',
'Union/rdllslhva/rifle repeat/2 Volunteer infantry|Confederacy/rllgslhva/rifle/3 Veteran brigade')
period('Austro-Prussian War · 1866','Prussian breechloaders fire four dice to 30″. Infantry can go Prone. Screens ignore command distance. Dense formations are easier to hit. Coordinated batteries gain a die. No squares.',
'Prussia/drelmdhva/breech/0 Guards|Austria/slldglcab/rifle/0 Kaiserjägers|Italy/sllgdlhva/rifle/0 Bersaglieri|German federal allies/lldslghva/rifle coalition')
period('Franco-Prussian War · 1870–1871','French regular rifles reach 36″. German rifles reach 30″ and their guns reach 60″. Nearby batteries combine fire. Infantry can go Prone or disperse. Cover improves saves. Guns suppress. Cavalry lose two dice against prepared infantry. Mitrailleuses can jam.',
'France · Imperial/delsglhca/long mg/4 Zouaves|Prussia/drelldhab/breech guns|France · Republican/lmsmdlhva/long/1 Garde mobile|German states/ldslglvab/breech guns')
period('Anglo-Zulu War · 1879','Amabutho move rapidly in open or dense order, deploy Concealed and gain 1 Command in groups. Reserves enter from round two. British and colonial troops can defend a camp in square. Rifles require resupply. Zulu forces earn two points for penetrating the opposing rear.',
'Zulu Kingdom/llgesllgs/warband local/3 Veteran ibutho|British Army/dldgdlhva/breech works|Colonial forces/ssmlmlhva/rifle local')
period('Mahdist War · 1881–1898','Desert marches cause Fatigue. Camel units retain full speed. Fatigue still reduces their Command by 1. Objectives supply water and ammunition. Adjacent squares share defensive support. Machine guns jam on a natural 1. Ansar earn two points for reaching the enemy rear.',
'Mahdist forces/llgsrlhpa/warband local/2 Ansar|Egyptian Army/ldlsdlhva/breech mg/1 Sudanese battalion|British Army/dreldlhva/breech mg/6 Camel corps|Allied contingents/ssmlmlhva/local camel/6 Camel riders')
conflicts.push({name:'Open battle',rules:'Standard rules with unrestricted armies.',ids:armies.map((_,i)=>i).filter(i=>i!==3).concat(3)})
const openWar=conflicts.length-1

// Civil War studies. Coordinates are schematic, with Blue at the bottom.
const civil={}
function civilBattle(id,title,date,map,n,goal,labels,markers,flags={}){
 civil[id]={date,labels:labels.split('|'),...flags}
 missions[id]=[title,map,n,goal,markers]
}
function civilStudy(id,title,date,map,n,goal,locations,flags={}){
 const labels=locations.map(l=>l[0])
 const x=civil[id]={field:true,date,labels,features:locations.map(l=>l[4]||null),...flags}
 const rules=[goal]
 if(x.wave)rules.push(teams[x.wave[0]]+' reinforcements enter from the '+x.wave[2]+' in round '+x.wave[1]+'.')
 if(x.bonus)rules.push('Hold '+labels[x.bonus[0]]+' at the end of round '+x.bonus[1]+' for 2 extra points.')
 if(x.pair)rules.push('Hold '+x.pair.map(i=>labels[i]).join(' and ')+' for 3 extra points at the finish.')
 missions[id]=[title,map,n,rules.join(' '),locations.map(l=>l.slice(1,4))]
}
civilStudy(16,'Shiloh · The Hornets’ Nest','6 April 1862',3,7,'Protect the landing and guard the orchard.',[['Peach orchard',84,246,3],['Sunken road',201,294,3,'Woods'],['Landing road',302,367,4]],{forward:1,bonus:[1,4],wave:[0,3,'south']})
civilStudy(17,'Shiloh · The counterattack','7 April 1862',2,8,'Advance from the landing and cut the Corinth road.',[['Shiloh Church',119,195,4,'Village'],['Corinth road',248,245,3],['Duncan field',311,334,2]],{pair:[0,1],forward:0,late:1})
civilStudy(18,'Antietam · The cornfield','17 September 1862 · Morning',3,6,'Cross the cornfield between the woods.',[['West Woods',79,218,3,'Woods'],['Cornfield',182,280,3],['East Woods',312,318,2,'Woods'],['Dunker Church',224,156,3,'Village']],{bonus:[1,3],forward:0})
civilStudy(29,'Antietam · The sunken lane','17 September 1862 · Midday',2,7,'Red defends a bent line. Blue can split it by taking the lane.',[['Orchard',90,298,2],['Sunken lane',202,222,4],['Piper farm',302,163,3,'Village']],{works:1,pair:[1,2]})
civilStudy(24,'Antietam · Lower Bridge','17 September 1862 · Afternoon',0,8,'Take the bridge or outflank the heights via the ford.',[['Lower Bridge',105,291,3],['Snavely’s ford',295,259,2],['Sharpsburg road',172,164,5,'Hill']],{wave:[1,5,'west'],bonus:[0,4]})
civilStudy(20,'Gettysburg · Seminary Ridge','1 July 1863',1,7,'Screen the town and guard the turnpike.',[['McPherson Ridge',102,218,2,'Hill'],['Turnpike',279,264,3],['Seminary Ridge',168,350,5,'Hill']],{bonus:[0,3],wave:[0,3,'south']})
civilStudy(22,'Gettysburg · The southern flank','2 July 1863',1,8,'Hold Little Round Top against an advance through the Wheatfield.',[['Peach orchard',78,207,2],['Wheatfield',161,298,3],['Devil’s Den',292,250,3,'Woods'],['Little Round Top',310,376,5,'Hill']],{forward:1,bonus:[1,4]})
civilStudy(27,'Gettysburg · Cemetery Ridge','3 July 1863',2,7,'Red crosses the road under fire. Blue must keep the centre intact.',[['Emmitsburg road',115,223,2],['The Angle',175,334,5,'Hill'],['Copse of trees',285,316,3,'Woods']],{works:0,battery:1,pair:[1,2],open:true})
civilStudy(30,'Gettysburg · East Cavalry Field','3 July 1863',2,6,'Mounted columns compete for the roads behind the Union line.',[['Rummel farm',110,186,3,'Village'],['Hanover road',275,297,4],['Low Dutch road',140,358,3]],{mounted:true,bonus:[1,3]})
civilStudy(19,'Fair Oaks','31 May 1862',0,7,'Hold Fair Oaks across the river. The western crossing closes in round 4.',[['West bridge',96,291,1],['East bridge',292,259,3],['Fair Oaks',158,188,4,'Village'],['Nine Mile Road',290,181,2]],{bridgehead:0,bonus:[2,3]})
civilStudy(37,'Beaver Dam Creek','26 June 1862',0,7,'Red must prise Blue from the mill road.',[['Mechanicsville',99,291,2],['Mill crossing',296,259,4],['Ellerson’s Mill',223,366,3,'Village']],{works:0,pair:[1,2]})
civilStudy(21,'Gaines’s Mill','27 June 1862',1,8,'Defend the road to the river.',[['Boatswain’s Swamp',117,240,2,'Woods'],['Watt house',217,318,4,'Village'],['River road',330,369,3]],{works:0,wave:[1,3,'east'],bonus:[1,5]})
civilStudy(38,'Savage’s Station','29 June 1862',2,7,'Cover the evacuation along the railway.',[['Station',155,289,4,'Village'],['Orchard road',276,337,2],['Rail cutting',284,197,2]],{wave:[1,3,'north'],bonus:[0,4]})
civilStudy(39,'Glendale','30 June 1862',3,8,'Escort three Union wagons south through the junction.',[['Charles City Road',127,235,3],['Willis Church Road',270,329,4]],{train:0,wave:[1,3,'east']})
civilStudy(40,'Malvern Hill','1 July 1862',1,7,'Blue has a reinforced gun line. Red must take the crest.',[['Western spur',83,316,3,'Hill'],['Crest',211,342,4,'Hill'],['Quaker road',319,210,2]],{battery:0,pair:[0,1],open:true})
civilStudy(23,'The Wilderness','5 May 1864',3,7,'Follow the roads through the woods. Visibility is 12″. Command penalties begin at 8″.',[['Orange Turnpike',115,226,3],['Brock Road',286,272,4],['Plank road',175,353,3]],{fog:true,bonus:[1,4]})
civilStudy(25,'Laurel Hill','8 May 1864',1,6,'Take the ridge before the reserves arrive. Cavalry starts ahead of the infantry. No digging in.',[['Brock Road',126,337,2],['Laurel Hill',230,246,4,'Hill'],['Spindle farm',322,195,3,'Village']],{wave:[1,4,'north'],bonus:[1,3]})
civilStudy(26,'Spotsylvania · The salient','12 May 1864',4,8,'Blue assaults the tip of the salient. Red can fall back on a second line.',[['West shoulder',96,206,2,'Fort'],['Bloody Angle',191,280,4,'Fort'],['East shoulder',296,227,2,'Fort'],['Rear line',210,130,3]],{works:1,bonus:[1,4]})
civilStudy(28,'North Anna','23–24 May 1864',0,8,'Reunite the Union wings across the river. Blue loses 1 Command on brigade orders.',[['Jericho Mills',95,291,3],['Chesterfield Bridge',305,259,3],['Ox Ford road',180,176,4]],{works:1,pair:[0,1]})
civilStudy(41,'Cold Harbor','3 June 1864',4,7,'Red holds two strongpoints. Blue can outflank them along the road.',[['Northern works',111,197,4,'Fort'],['Crossroads',214,290,2],['Southern works',309,238,4,'Fort']],{works:1,bonus:[1,3]})
civilStudy(42,'The James pontoons','June 1864',0,7,'Secure a route across the James. Blue earns 5 extra points for holding the landing and either crossing at the finish.',[['West pontoon',101,291,2],['East pontoon',299,259,2],['Landing',223,175,4]],{link:true})
civilStudy(43,'Bermuda Hundred','May 1864',2,6,'Cut the supply route between the river and the turnpike.',[['Landing',112,322,3],['Turnpike',269,236,4],['Road junction',164,197,2]],{forward:1,bonus:[1,4]})
civilStudy(44,'Newton Station','24 April 1863',2,8,'Raid the railway and return south.',[['Freight yard',108,267,3],['Depot',198,195,4,'Village'],['Rail junction',310,236,3]],{raid:0,late:1})
civilStudy(45,'Petersburg · The outer line','June 1864',4,8,'Blue must secure the railway before the defenders regroup.',[['Depot',102,190,4,'Village'],['Redoubt',200,268,3,'Fort'],['Railway',313,241,3]],{works:1,bonus:[2,4]})
const campaigns=[
 ['Two days at Shiloh','1862',[16,17]],
 ['From Fair Oaks to Malvern Hill','1862',[19,37,21,38,39,40]],
 ['Through the Virginia woods','1864',[23,25,26,28,41]],
 ['The road to Petersburg','1864',[43,42,45]],
 ['A day at Antietam','1862',[18,29,24]],
 ['The Gettysburg ridges','1863',[20,22,30,27]]
]
campaigns.forEach(([title,year,seq],i)=>missions[31+i]=[title,1,seq.length,'Linked campaign · '+year,[]])
// Historical battle groups. Each side uses nine representative formations.
const theatres=[
 ['Central Europe','1805–1807',[46,47,48,49]],
 ['The Danube','1809',[50,51]],
 ['The Peninsular War','1808–1813',[52,53,54,55]],
 ['The Russian Campaign','1812',[56,57,58]],
 ['The German Campaign','1813',[59,60]],
 ['The Hundred Days','1815',[61,62,63]]
]
const napIds=conflicts[7].ids
const napArmies=ids=>ids.map(i=>armies[napIds[i]]).join(' / ')
function fieldBattle(id,title,date,allies,map,rounds,goal,locations,flags={}){
 const labels=locations.map(p=>p[0]).join('|')
 const rules=[]
 if(flags.mist)rules.push('Visibility falls to 12″ for the first '+flags.mist+' rounds.')
 if(flags.wave)rules.push((flags.wave[0]?'Red':'Blue')+' reinforcements enter from the '+flags.wave[2]+' in round '+flags.wave[1]+'.')
 if(flags.close)rules.push('The western bridge closes at the start of round '+flags.close+'.')
 if(flags.bonus)rules.push('Holding '+locations[flags.bonus[0]][0]+' at the end of round '+flags.bonus[1]+' earns 2 extra points.')
 if(flags.pair)rules.push('Hold both '+locations[flags.pair[0]][0]+' and '+locations[flags.pair[1]][0]+' at the end for 3 extra points.')
 if(flags.snow)rules.push('Snow costs 2″ per move.')
 civilBattle(id,title,date,map,rounds,[goal,...rules].join(' '),labels,locations.map(p=>p.slice(1,4)),{...flags,field:true,nap:!flags.forces,allies,features:locations.map(p=>p[4]||null)})
}
fieldBattle(46,'Austerlitz','2 December 1805',[5,4],1,8,'Contest the central heights while the southern villages remain exposed.',[['Telnitz',77,329,2,'Village'],['Pratzen',199,253,6,'Hill'],['Sokolnitz',166,370,2,'Village'],['Santon',320,226,2,'Hill']],{mist:2,bonus:[1,4],wave:[0,3,'west']})
fieldBattle(47,'Jena','14 October 1806',[2],1,7,'Bring the French army off the heights and secure the plateau.',[['Closewitz',94,253,3,'Village'],['Vierzehnheiligen',218,207,5,'Village'],['Landgrafenberg',256,335,2,'Hill']],{mist:2,wave:[1,4,'north'],pair:[0,1]})
fieldBattle(48,'Eylau','7–8 February 1807',[5,2],2,8,'Hold the town through the snowstorm. Prussian support arrives late.',[['Eylau',174,310,5,'Village'],['Cemetery',234,226,3,'Hill'],['Schloditten',84,190,2,'Village']],{mist:3,snow:true,wave:[1,5,'west'],bonus:[0,4]})
fieldBattle(49,'Friedland','14 June 1807',[5],0,8,'Red begins across the Alle. Protect the route back to Friedland.',[['West bridge',100,291,2],['East bridge',300,259,3],['Friedland',220,189,4,'Village'],['Sortlack',291,365,2,'Woods']],{pair:[1,2],bridgehead:1,wave:[0,3,'south']})
fieldBattle(50,'Aspern–Essling','21–22 May 1809',[4],0,9,'A French bridgehead must hold two villages as the Danube crossings fail.',[['West bridge',105,291,1],['Lobau',288,259,3],['Aspern',95,184,4,'Village'],['Essling',302,158,4,'Village']],{bridgehead:0,close:4,pair:[2,3],late:0})
fieldBattle(51,'Wagram','5–6 July 1809',[4],1,9,'Blue fields a second battery. Contest the plateau and the village line.',[['Aderklaa',119,235,4,'Village'],['Wagram',215,173,5,'Hill'],['Markgrafneusiedl',324,254,3,'Village']],{battery:0,bonus:[0,4],wave:[0,3,'east']})
fieldBattle(52,'Vimeiro','21 August 1808',[1,6],1,7,'Red occupies the ridge. Blue must contest the village and the eastern heights.',[['Vimeiro',134,256,4,'Village'],['Eastern ridge',302,222,4,'Hill'],['Vineyards',216,333,2,'Woods']],{forward:1,wave:[0,3,'east'],pair:[0,1]})
fieldBattle(53,'Talavera','27–28 July 1809',[1,3],1,8,'The British and Spanish hold separate sectors. Blue must contest the hill before daylight.',[['Medellín',83,225,5,'Hill'],['Redoubt',203,266,3,'Fort'],['Talavera',328,208,3,'Village']],{mist:2,bonus:[0,3],works:1})
fieldBattle(54,'Salamanca','22 July 1812',[1,6,3],1,7,'The French line is extended. Hold the two Arapiles against a flanking attack.',[['Miranda',74,318,2,'Village'],['Greater Arapile',202,319,4,'Hill'],['Lesser Arapile',248,209,4,'Hill']],{forward:0,wave:[1,3,'west'],pair:[1,2]})
fieldBattle(55,'Vitoria','21 June 1813',[1,6,3],2,9,'Escort the French baggage south through the valley. Allied troops threaten the flank.',[['Puebla',74,251,2,'Hill'],['Vitoria',228,294,4,'Village'],['Exit road',320,411,2]],{train:0,wave:[1,3,'east']})
fieldBattle(56,'Smolensk','16–18 August 1812',[5],4,8,'Hold the city gates and the road toward Moscow.',[['West gate',101,242,3,'Fort'],['Old town',202,181,5,'Village'],['East road',321,234,3]],{works:1,pair:[1,2]})
fieldBattle(57,'Borodino','7 September 1812',[5],4,10,'Contest the fieldworks. A second French battery faces the Russian redoubts.',[['Flèches',94,244,4,'Fort'],['Great Redoubt',219,228,6,'Fort'],['Borodino',321,194,2,'Village'],['Utitsa',80,361,2,'Woods']],{works:1,battery:0,bonus:[0,5]})
fieldBattle(58,'The Berezina','26–29 November 1812',[5],0,9,'Secure the pontoon crossings and keep a route to the far bank.',[['West pontoon',94,291,3],['East pontoon',290,259,4],['Brill',227,160,4,'Village'],['Studienka',171,365,2,'Village']],{snow:true,close:7,pair:[1,2],wave:[1,4,'east']})
fieldBattle(59,'Dresden','26–27 August 1813',[4,5,2],4,8,'Blue defends Dresden until French reserves reach the suburbs.',[['West works',82,280,3,'Fort'],['Dresden',201,361,5,'Village'],['East works',316,283,3,'Fort']],{works:0,mist:2,wave:[0,3,'south'],bonus:[1,3]})
fieldBattle(60,'Leipzig','16–19 October 1813',[5,4,2],0,10,'French troops defend the city and their escape route over the Elster.',[['Elster bridge',99,291,4],['Leipzig',200,185,6,'Village'],['Lindenau',100,395,3,'Village']],{bridgehead:0,wave:[1,4,'east'],pair:[0,1]})
fieldBattle(61,'Quatre Bras','16 June 1815',[1],3,7,'Take the crossroads before the Allied reserves arrive.',[['Bossu Wood',91,263,2,'Woods'],['Quatre Bras',205,229,6],['Gemioncourt',220,347,2,'Village']],{wave:[1,4,'north'],bonus:[1,3]})
fieldBattle(62,'Ligny','16 June 1815',[2],2,8,'Hold the central village and one of the Prussian approaches.',[['Saint-Amand',79,247,3,'Village'],['Ligny',210,256,5,'Village'],['Brye',266,144,3,'Hill']],{forward:1,pair:[1,2]})
fieldBattle(63,'Waterloo','18 June 1815',[1,2],1,10,'Blue must break the Allied ridge. Prussian troops enter from the east.',[['Hougoumont',75,279,3,'Fort'],['La Haye Sainte',197,274,4,'Village'],['Mont-Saint-Jean',201,163,5,'Hill'],['Plancenoit',320,373,3,'Village']],{forward:1,wave:[1,5,'east'],bonus:[1,4],pair:[1,2]})
theatres.forEach(([title,years,seq],i)=>{
 campaigns.push([title,years,seq])
 missions[64+i]=[title,1,seq.length,'Linked campaign · '+years,[]]
})
// Historical scenarios use existing army IDs. A second contingent supplies the second wing.
const independence={
 5:[['New England','1775',[70,71]],['New Jersey','1776–1777',[72,73]],['Philadelphia','1777',[74,75]],['Saratoga','1777',[76,77]],['Gulf Coast','1780–1781',[78,79]],['Southern states and Virginia','1780–1781',[80,81,82,83,84]]],
 8:[['Mexico','1810–1812',[85,86,87]],['Army of the North','1812–1813',[88,89]],['Chile','1817–1818',[90,91,92]],['New Granada and Venezuela','1819–1821',[93,94,95]],['Quito and Peru','1822–1824',[96,97,98]]]
}
const linkedByWar={5:[],8:[]},routeIds={}
for(const [war,series] of Object.entries(independence))for(const entry of series){
 const id=99+campaigns.length-12
 linkedByWar[war].push(id)
 routeIds[id]=campaigns.push(entry)-1
 missions[id]=[entry[0],1,entry[2].length,'Linked campaign · '+entry[1],[]]
}
function freedom(id,title,date,blue,red,map,n,brief,sites,rules={}){
 const forces=[blue,red].map(v=>[v].flat())
 const flags={...rules,forces,war:id<85?5:8}
 if(flags.depth)brief+=' Blue deploys in three successive lines.'
 if(flags.works!=null)brief+=' '+teams[flags.works]+' begins Entrenched at the front.'
 fieldBattle(id,title,date,[],map,n,brief,sites,flags)
}
const militia=[24,8,8,5,8,8,24,8,5],regulars=[1,0,22,0,8,5,12,22,25],crown=[26,27,26,26,1,26,12,26,29]
freedom(70,'Concord · North Bridge','19 April 1775',43,6,0,6,'Drive the British guard from the bridge and secure the road back to Concord.',[['North Bridge',191,277,5],['Barrett road',109,359,2],['Concord',287,179,3,'Village']],{roster:[militia,[26,1,26,26,1,26,26,1,26]],bonus:[0,3],wave:[1,3,'north']})
freedom(71,'Bunker Hill','17 June 1775',[4,5],6,4,8,'Blue defends the redoubt on Breed’s Hill and the rail fence. Red can turn the line along the shore.',[['Redoubt',135,325,5,'Fort'],['Rail fence',263,309,3,'Hill'],['Shore',349,235,2]],{works:0,pair:[0,1]})
freedom(72,'Trenton','26 December 1776',4,45,2,7,'Converge on the Hessian garrison before it can escape across Assunpink Creek.',[['King St',115,273,3,'Village'],['Queen St',249,255,3,'Village'],['Bridge road',202,157,4]],{mist:2,wave:[0,2,'west'],bonus:[2,4],roster:[regulars,[6,4,4,4,2,4,6,4,16]]})
freedom(73,'Princeton','3 January 1777',4,6,2,7,'Take the orchard and open the road past the Clarke farm. Hold until Washington arrives.',[['Orchard',114,294,4,'Woods'],['Clarke farm',235,240,3,'Village'],['Post road',313,163,3]],{wave:[0,3,'south'],pair:[0,2],roster:[regulars,crown]})
freedom(74,'Brandywine','11 September 1777',4,[6,45],0,9,'Blue must guard Chadds Ford while the British column turns the right flank toward Birmingham.',[['Chadds Ford',97,291,4],['Upper ford',294,259,2],['Birmingham',285,364,5,'Village']],{wave:[1,3,'east'],bonus:[0,4],roster:[regulars]})
freedom(75,'Germantown','4 October 1777',4,6,2,8,'Pass Cliveden under cover of fog and seize the market square before British reserves arrive.',[['Cliveden',160,314,3,'Fort'],['Market Sq',210,192,5,'Village'],['Mill road',316,251,2]],{mist:3,wave:[1,4,'north'],pair:[0,1],roster:[regulars,crown]})
freedom(76,'Freeman’s Farm','19 September 1777',[4,5],[6,45],3,8,'Contest the clearing. Block the German relief column on the river road.',[['Farm',187,266,5,'Village'],['Woodlot',81,306,2,'Woods'],['River road',322,223,3]],{wave:[1,4,'east'],bonus:[0,4]})
freedom(77,'Bemis Heights','7 October 1777',4,[6,45],4,8,'Drive the British from the wheatfield and break into the fortified camp.',[['Wheatfield',208,325,2],['Balcarres',97,209,3,'Fort'],['Breymann',284,208,5,'Fort']],{works:1,bonus:[0,3],pair:[1,2]})
freedom(78,'Fort Charlotte · Mobile','March 1780',47,6,4,8,'Bring the Spanish siege line within reach of the breach. Red must keep access to the fort.',[['Battery',92,302,2,'Hill'],['Breach',200,247,4],['Fort',253,156,5,'Fort']],{works:1,pair:[0,1],roster:[[0,0,2,8,8,0,16,1,18]]})
freedom(79,'Pensacola','8 May 1781',[47,46],6,4,9,'Capture the outer redoubt and advance through the inner works to Fort George.',[['Crescent',138,315,3,'Fort'],['Sombrero',247,238,3,'Fort'],['Fort George',163,148,5,'Fort']],{works:1,bonus:[0,3],pair:[1,2],roster:[[0,0,2,0,2,0,16,1,18]]})
freedom(80,'Kings Mountain','7 October 1780',43,44,1,7,'Close around the Loyalists on the ridge. Red must keep a route down the spur.',[['Spur',78,244,3,'Woods'],['Summit',197,220,5,'Hill'],['Camp',309,195,2,'Hill']],{forward:1,wave:[0,2,'west'],roster:[militia,[8,0,8,8,0,8,1,8,8]],pair:[0,1]})
freedom(81,'Cowpens','17 January 1781',[4,43],[6,44],2,7,'Screen the militia with riflemen. Stop Tarleton on the second rise and counterattack with cavalry.',[['Skirmish line',181,243,2],['First rise',109,322,3,'Hill'],['Second rise',263,387,5,'Hill']],{depth:true,bonus:[0,3],roster:[[5,24,5,8,8,8,22,12,22],[1,26,26,0,0,11,12,27,28]]})
freedom(82,'Guilford Courthouse','15 March 1781',[4,43],6,3,9,'Delay the British at the fence and in the woods. Preserve the Continental line near the courthouse.',[['Fence',124,239,2],['Wood line',236,306,3,'Woods'],['Courthouse',179,391,5,'Village']],{depth:true,bonus:[1,5],roster:[[8,8,5,8,1,8,22,0,25],crown]})
freedom(83,'Eutaw Springs','8 September 1781',4,6,2,8,'Press through the British camp and take the brick house before the defenders regroup.',[['Camp',171,290,3],['Brick house',248,194,5,'Fort'],['Spring',95,176,2]],{bonus:[0,4],pair:[0,1],roster:[regulars,crown]})
freedom(84,'Yorktown · The Redoubts','14 October 1781',[4,46],6,4,7,'Launch a night assault. The American left on screen targets No. 10 and the French right targets No. 9. Hold both to extend the siege line.',[['No. 10',102,221,5,'Fort'],['No. 9',295,221,5,'Fort'],['Parallel',203,336,2]],{mist:2,works:1,pair:[0,1],roster:[[1,22,1,0,2,0,16,0,18],[26,27,26,26,26,26,28,26,29]]})
freedom(85,'Monte de las Cruces','30 October 1810',72,73,5,8,'Force the mountain road toward Mexico City. Red must stop the insurgents at the crest.',[['Ascent',169,354,2],['Crest',208,267,5,'Hill'],['Mexico road',236,177,3]],{forward:1,pair:[1,2]})
freedom(86,'Puente de Calderón','17 January 1811',72,73,0,8,'Hold the crossing and protect the insurgent ammunition park from a flanking attack.',[['Bridge',124,290,4],['Ford',307,259,2],['Powder park',185,372,5]],{works:0,bonus:[0,4],pair:[1,2]})
freedom(87,'Cuautla','19 February 1812',72,73,4,8,'Repel the first Royalist assault. Guard the approaches to San Diego and the town centre.',[['San Diego',106,298,4,'Fort'],['Plaza',228,369,4,'Village'],['Street',293,253,2,'Village']],{works:0,pair:[0,1]})
freedom(88,'Tucumán','24 September 1812',67,71,2,8,'Defend the approaches to the city and use the open field to turn the Royalist flank.',[['Las Carreras',191,270,4],['City gate',122,380,4,'Village'],['Baggage',311,179,3]],{bonus:[0,4],forward:0})
freedom(89,'Salta','20 February 1813',67,71,1,8,'Attack from Castañares across the Campo de la Cruz. Seal the retreat into Salta.',[['Castañares',93,358,2,'Village'],['Campo',196,267,4],['Salta',278,168,5,'Village']],{pair:[1,2],forward:1})
freedom(90,'Chacabuco','12 February 1817',10,69,5,8,'Push down the slope while Soler approaches on the flank. Block the road beyond the hacienda.',[['Cuesta',168,355,2,'Hill'],['Hacienda',218,250,5,'Village'],['Road',182,149,3]],{wave:[0,3,'west'],pair:[1,2]})
freedom(91,'Cancha Rayada','19 March 1818',[11,10],69,2,7,'Survive a night attack near Talca. Keep the camp connected to the withdrawal road.',[['Camp',142,302,4],['North road',274,390,4],['Talca',251,159,2,'Village']],{mist:3,forward:1,bonus:[0,3],pair:[0,1]})
freedom(92,'Maipú','5 April 1818',[10,11],69,1,9,'Break the Royalist position on the heights and cut the retreat to the farm at Lo Espejo.',[['Heights',111,248,4,'Hill'],['Central rise',242,277,3,'Hill'],['Lo Espejo',296,153,4,'Village']],{forward:1,bonus:[1,4],pair:[0,2]})
freedom(93,'Pantano de Vargas','25 July 1819',9,8,1,8,'Pin the Royalists on the heights until Rondón’s lancers can counterattack from the flank.',[['Cangrejo',98,230,4,'Hill'],['Picacho',263,236,4,'Hill'],['Valley',187,345,2]],{forward:1,wave:[0,4,'east'],roster:[[42,43,49,47,48,47,44,45,46]],pair:[0,1]})
freedom(94,'Boyacá','7 August 1819',9,8,0,7,'Separate the Royalist vanguard from the main body. Take the bridge and block the road to Santafé.',[['Puente',191,277,5],['Casa de Teja',108,183,4,'Village'],['Santafé',284,369,3]],{bridgehead:1,bonus:[0,3],pair:[0,1]})
freedom(95,'Carabobo','24 June 1821',[64,63],8,1,8,'Fix the Royalists along the road while Páez turns their right. Secure the exit toward Valencia.',[['Gully',95,235,3,'Woods'],['Savanna',204,282,4],['Valencia road',272,164,4]],{wave:[0,3,'west'],roster:[[1,0,2,95,94,14,14,14,16]],pair:[0,2]})
freedom(96,'Pichincha','24 May 1822',[64,70],71,5,8,'Hold the narrow trail above Quito until the Peruvian contingent reaches the line.',[['Trail',177,351,3],['High slope',203,265,5,'Hill'],['Quito road',238,171,3]],{wave:[0,3,'south'],bonus:[1,4],roster:[[1,0,5,99,0,1,0,1,0],[0,100,0,2,4,0,1,0,0]]})
freedom(97,'Junín','6 August 1824',[64,12],71,2,6,'Cavalry only. Hold the mouth of the defile until the Peruvian hussars countercharge from the flank.',[['Defile',120,354,4],['Pampa',210,258,5],['Lake road',306,188,2]],{open:true,wave:[0,3,'east'],bonus:[1,4],roster:[[14,14,12,59,59,59,12,14,14],[40,41,40,41,40,41,40,41,40]]})
freedom(98,'Ayacucho','9 December 1824',[12,64],71,1,9,'Stop the Royalist descent from Condorcunca. Secure the pampa and the approach to Quinua.',[['Condorcunca',206,162,3,'Hill'],['Pampa',164,275,5],['Quinua',285,371,3,'Village'],['Ravine',74,342,2]],{forward:1,bonus:[1,4],pair:[1,2]})
// The numbers in each force refer to the order of armies in that conflict.
// Explicit scenario and campaign IDs keep previous saved battles compatible.
const theatres23={},routeWar={},campaignSides={}
function series(war,id,title,years,sides,battles){
 const seq=battles.map(row=>row[0])
 ;(theatres23[war]??=[]).push([title,years,seq])
 if(id){
  routeWar[id]=war
  campaignSides[campaigns.length]=sides.split('/')
  ;(linkedByWar[war]??=[]).push(id)
  routeIds[id]=campaigns.push([title,years,seq])-1
  missions[id]=[title,1,seq.length,'Linked campaign · '+years,[]]
 }
 for(const [m,name,year,armiesCode,map,n,goal,sites,flags] of battles){
  const forces=armiesCode.split('/').map(side=>[...side].map(i=>conflicts[war].ids[+i]))
  const places=sites.map(([name,x,y,w,k])=>[name,x,y,w,({h:'Hill',v:'Village',f:'Fort',w:'Woods'})[k]])
  const x={...flags,forces,war,extended:true}
  fieldBattle(m,name,String(year),[],map,n,goal+' '+brief23(x,places),places,x)
 }
}
function brief23(x,p){
 let rules=[]
 if(x.works!=null)rules.push(teams[x.works]+' starts with forward entrenchments.')
 if(x.costly)rules.push('Each regiment routed gives its opponent 2 points.')
 if(x.escape!=null)rules.push(teams[x.escape]+' earns 3 per steady regiment reaching the far edge. Two such regiments earn another 3.')
 if(x.fog)rules.push('Scouts spot to 24″ and other troops to 12″. Hollow markers show last sightings.')
 if(x.dark)rules.push('From round '+x.dark+', visibility falls to 12″.')
 if(x.road!=null)rules.push('If the enemy holds '+p[x.road][0]+' before arrival, reserves lose one round.')
 if(x.assault)rules.push('Blue earns '+x.assault+' points the first time it controls each position at round end. Both sides also score final control.')
 if(x.hold)rules.push('Each round, control of '+p[x.hold-1][0]+' earns 1 extra point.')
 if(x.breach)rules.push('Two artillery hits on a fort open a breach and remove its cover.')
 if(x.rain)rules.push('Rain reduces shooting by one die in rounds 1–2, minimum one.')
 if(x.strain)rules.push('Long moves cause Fatigue next turn.')
 if(x.urban)rules.push('Enter blocks through the marked gaps. Garrisons fire along the street axes.')
 if(x.box!=null)rules.push(teams[x.box]+' infantry starts in square.')
 if(x.march!=null&&!x.advanceGuard)rules.push(teams[x.march]+' starts in march columns.')
 if(x.horns)rules.push('Zulu wings approach from both flanks.')
 if(x.train!=null)rules.push(teams[x.train]+' escorts the convoy toward its home edge.')
 return rules.join(' ')
}
series(0,181,'The Danube Campaign','1704','Grand Alliance/Bourbons',[
 [110,'Schellenberg',1704,'02/41',1,7,'Storm the hill before the Bavarian relief column reaches the rampart.',[['Rampart',106,232,4,'f'],['Summit',228,176,5,'h'],['Donauwörth',318,305,2,'v']],{wave:[1,4,'north'],bonus:[0,3],works:1}],
 [111,'Blenheim',1704,'03/14',0,9,'Force the Nebel and split the Franco-Bavarian line between the villages.',[['Upper ford',88,291,2],['Nebel',260,262,3],['Blenheim',315,151,4,'v'],['Oberglau',151,181,4,'v']],{pair:[1,3],forward:1}]
])
series(0,182,'The War in Flanders','1706–1709','Grand Alliance/Bourbons',[
 [112,'Ramillies',1706,'02/14',2,8,'Pin the village and bring cavalry around the open southern flank.',[['Taviers',74,286,3,'v'],['Ramillies',213,222,5,'v'],['Plateau',315,328,3,'h']],{fog:true,wave:[0,3,'west'],pair:[0,1],horse:0}],
 [113,'Oudenarde',1708,'02/1',0,8,'Expand the bridgehead before the French columns unite.',[['Scheldt',101,291,3],['Crossing',298,259,2],['Eyne',178,170,5,'v']],{bridgehead:0,wave:[1,3,'north'],bonus:[2,4]}],
 [114,'Malplaquet',1709,'03/1',3,9,'Capture the French works without trading away the army.',[['Sars',83,218,3,'w'],['Redans',203,246,6,'f'],['Lanière',318,198,3,'w']],{costly:true,works:1,pair:[0,2]}]
])
series(1,183,'The Swedish Offensive','1700–1702','Sweden/Coalition',[
 [115,'Narva',1700,'0/1',4,7,'Use the snowstorm to cut the Russian siege line in two.',[['North works',102,180,3,'f'],['Siege line',199,264,5,'f'],['Narva',302,352,3,'v']],{snow:true,mist:2,works:1,bonus:[1,3]}],
 [116,'Düna',1701,'0/3',0,8,'Land on the far bank and hold the landing ground against Saxon counterattacks.',[['Landing',116,291,4],['Ferry',302,259,2],['Bank',214,158,4,'h']],{bridgehead:0,mist:1,pair:[0,2]}],
 [117,'Kliszów',1702,'0/34',2,8,'Anchor the Swedish line on the ridge as Polish cavalry arrives.',[['Marsh edge',81,306,2,'w'],['Ridge',199,318,5,'h'],['Kliszów',279,188,4,'v']],{wave:[1,3,'east'],hold:2,horse:1}]
])
series(1,184,'The Invasion of Russia','1708–1709','Sweden/Russia',[
 [118,'Lesnaya',1708,'0/1',3,8,'Bring the Swedish wagons through the forest. Each lost wagon weakens the next deployment at Poltava.',[['Lesnaya',102,234,3,'v'],['Trail',218,318,3],['Rear guard',319,379,2,'w']],{train:0,wave:[1,3,'east'],strain:true}],
 [119,'Poltava',1709,'0/1',4,9,'Pass the redoubts and break into the Russian camp.',[['West work',123,310,3,'f'],['East work',269,274,3,'f'],['Camp',188,142,6,'f']],{works:1,battery:1,bonus:[0,3],pair:[1,2]}]
])
series(2,185,'The Silesian Wars','1741–1745','Prussia/Austria',[
 [120,'Mollwitz',1741,'0/1',2,8,'Hold the Prussian infantry line against Austrian horse and take Mollwitz.',[['Left wing',92,349,3],['Centre',214,264,4],['Mollwitz',288,157,5,'v']],{snow:true,horse:1,hold:2}],
 [121,'Chotusitz',1742,'0/1',2,8,'Protect the village until the Prussian relief column turns the Austrian flank.',[['Pond road',102,278,3],['Chotusitz',223,307,5,'v'],['Ridge',304,179,3,'h']],{wave:[0,3,'west'],bonus:[1,3]}],
 [122,'Hohenfriedberg',1745,'0/1',1,8,'Seize the gap before the allied wings can join.',[['Pilgramshain',86,232,4,'v'],['Gap',199,287,4],['Striegau',302,356,3,'h']],{mist:2,wave:[1,4,'east'],bonus:[1,3],pair:[0,1]}]
])
series(2,186,'The Western Campaigns','1743–1745','Allies/France',[
 [123,'Dettingen',1743,'34/2',5,8,'Push the Allied column past the French blocking force and clear the road out.',[['Defile',168,342,2],['Dettingen',218,234,5,'v'],['Exit',179,112,3]],{escape:0,forward:1}],
 [124,'Fontenoy',1745,'34/2',4,9,'Pass between the French redoubt and Fontenoy, then hold the ridge.',[['Redoubt',97,259,3,'f'],['Fontenoy',291,279,4,'v'],['Ridge',195,155,5,'h']],{works:1,pair:[0,2],battery:1}]
])
series(3,187,'Frederick’s Campaign','1757','Prussia/Coalition',[
 [125,'Prague',1757,'0/1',1,8,'Capture the heights and sever the Austrian route into Prague.',[['Sterboholy',93,334,3,'v'],['Heights',198,224,5,'h'],['Prague road',316,152,3]],{forward:1,pair:[1,2]}],
 [126,'Kolín',1757,'0/1',1,8,'Turn the Austrian right before the reserves reach the ridge.',[['Křečhoř',310,233,4,'v'],['Oak wood',188,179,3,'w'],['Ridge',89,276,4,'h']],{fog:true,wave:[0,3,'east'],works:1,bonus:[0,4]}],
 [127,'Rossbach',1757,'0/3',1,7,'Strike the marching column as it passes the Janus hill.',[['Janus',104,316,4,'h'],['Road',211,240,4],['Reichardtswerben',302,163,3,'v']],{march:1,horse:0,fog:true,bonus:[1,3]}],
 [128,'Leuthen',1757,'0/1',2,8,'Mask the advance behind the ridge and roll up the Austrian left.',[['Sagschütz',309,299,4,'v'],['Leuthen',185,204,5,'v'],['Ridge',104,362,2,'h']],{fog:true,wave:[0,2,'east'],pair:[0,1]}]
])
series(3,188,'The Eastern Front','1758–1759','Prussia/Russia and allies',[
 [129,'Zorndorf',1758,'0/2',2,9,'Keep both wings intact on opposite sides of the ravine.',[['West bank',85,270,4],['Ravine',196,227,2,'w'],['East bank',317,286,4]],{costly:true,pair:[0,2]}],
 [130,'Kunersdorf',1759,'0/21',1,9,'Take the Mühlberg first and conserve strength for the main heights.',[['Mühlberg',88,325,3,'h'],['Kunersdorf',192,236,3,'v'],['Spitzberg',316,167,6,'h']],{strain:true,bonus:[0,3],works:1,wave:[1,5,'east']}]
])
series(4,189,'The Ohio Valley','1754–1755','British expedition/New France and allies',[
 [131,'Fort Necessity',1754,'0/1',3,7,'Defend the exposed stockade in driving rain against fire from the trees.',[['Stockade',205,348,5,'f'],['Tree line',92,237,3,'w'],['Meadow',303,271,2]],{rain:true,works:0,hold:1,fog:true}],
 [132,'Monongahela',1755,'0/13',3,8,'Extract the expedition from a forest ambush. Two units screen the marching column. The Wendat wing threatens the trail.',[['Trail',153,311,3],['Bluff',276,237,4,'h'],['Clearing',139,157,3]],{march:0,advanceGuard:true,fog:true,wave:[1,2,'west'],escape:0}]
])
series(4,190,'The Conquest of Canada','1755–1760','British expedition/New France and allies',[
 [133,'Lake George',1755,'02/1',3,8,'Protect the camp and keep the Mohawk route open through the forest.',[['Trail',98,226,4,'w'],['Camp',220,374,5,'f'],['Lake road',315,260,2]],{pair:[0,1],fog:true,works:0}],
 [134,'Carillon',1758,'0/1',4,8,'Cross the obstructed approaches to the French breastworks.',[['Abatis',117,309,3,'w'],['Breastwork',199,202,6,'f'],['Track',322,246,2]],{works:1,breach:true,costly:true}],
 [135,'Plains of Abraham',1759,'0/1',2,7,'Deploy on the plateau and hold the firing line outside Québec.',[['Foulon',97,363,2,'h'],['Plains',196,264,5],['Québec road',301,164,4]],{forward:0,open:true,bonus:[1,3]}],
 [136,'Sainte-Foy',1760,'0/1',2,8,'Deny the French the mill and the road back into Québec.',[['Mill',111,248,5,'v'],['Sainte-Foy',252,189,3,'v'],['Québec road',290,357,3]],{rain:true,pair:[0,2],forward:1}]
])
series(6,191,'The Revolutionary Republic','1792–1794','Republic/Coalition',[
 [137,'Valmy',1792,'0/2',1,7,'Hold the windmill under the Prussian cannonade.',[['Mill',172,314,5,'h'],['Battery',258,180,3,'h'],['Road',78,214,2]],{battery:1,hold:1,mist:1}],
 [138,'Jemappes',1792,'0/1',4,8,'Send the volunteers up the slopes and capture the fortified village.',[['Cuesmes',90,278,3,'v'],['Redoubt',202,237,4,'f'],['Jemappes',316,187,4,'v']],{works:1,pair:[1,2],bonus:[0,3]}],
 [139,'Fleurus',1794,'0/1',2,9,'Keep the perimeter intact against converging columns.',[['Gosselies',83,288,4,'v'],['Fleurus',293,303,4,'v'],['Rear road',191,406,3]],{wave:[1,3,'east'],pair:[0,1],depth:true}]
])
series(6,192,'The Italian Campaign','1796–1797','Republic/Austria',[
 [140,'Lodi',1796,'0/1',0,7,'Rush the bridge and silence the guns on the opposite bank.',[['Bridge',190,278,5],['Battery',264,166,4,'h'],['Lodi',107,370,2,'v']],{battery:1,pair:[0,1]}],
 [141,'Arcole',1796,'0/1',0,9,'Split the attack between two causeways and enter Arcole.',[['Causeway',87,291,3],['Bridge',289,259,4],['Arcole',247,150,5,'v']],{rain:true,bonus:[1,4],pair:[1,2]}],
 [142,'Rivoli',1797,'0/1',5,9,'Keep the plateau and the gorge open as the columns close in.',[['Gorge',222,341,3],['Plateau',179,240,6,'h'],['Rivoli',246,144,3,'v']],{wave:[1,4,'west'],hold:2,forward:0}]
])
series(9,193,'Zumalacárregui’s Mountain Campaign','1834–1835','Carlists/Isabelinos',[
 [143,'Alsasua',1834,'0/1',5,7,'Ambush the column in the pass before it reaches open ground.',[['Track',175,351,3],['Pass',216,258,5],['Alsasua',181,143,3,'v']],{march:1,fog:true,forward:0,bonus:[1,3]}],
 [144,'Artaza',1835,'0/1',5,8,'Close the valley exits on the Isabelinos. Red must break out to the south.',[['Ridge',227,195,3,'h'],['Valley',179,290,4],['Exit',238,406,5]],{escape:1,wave:[0,3,'east'],fog:true}]
])
series(9,194,'The Northern War','1835–1837','Carlists/Isabelinos and allies',[
 [145,'Mendigorría',1835,'0/1',0,8,'Keep a withdrawal route across the Arga while defending the village.',[['Bridge',109,291,5],['Ford',304,259,3],['Village',221,367,4,'v']],{pair:[0,2],forward:0}],
 [146,'Luchana',1836,'0/1',0,9,'Deny Red the crossing and the relief road to Bilbao.',[['Bridge',197,276,5],['Battery',89,362,3,'f'],['Bilbao road',296,396,4]],{works:0,dark:3,pair:[0,2]}],
 [147,'Oriamendi',1837,'0/21',1,8,'Counterattack the British Auxiliary Legion and take the ridge.',[['Fort',151,216,5,'f'],['Oriamendi',282,258,4,'h'],['Lane',89,347,2]],{works:1,wave:[0,3,'east'],pair:[0,1]}]
])
series(10,195,'First Anglo-Sikh War','1845–1846','Khalsa/Company and British',[
 [148,'Mudki',1845,'0/12',2,7,'Disrupt the approaching column before dusk conceals its deployment.',[['Scrub',82,274,3,'w'],['Road',201,218,4],['Mudki',314,161,4,'v']],{march:1,dark:4,bonus:[1,3]}],
 [149,'Ferozeshah',1845,'0/12',4,9,'Defend the Khalsa batteries through the night and counterattack with the reserve.',[['Guns',97,312,4,'f'],['Camp',229,368,5,'f'],['Village',315,250,3,'v']],{works:0,battery:0,wave:[0,5,'south'],dark:5,breach:true}],
 [150,'Sobraon',1846,'0/12',0,9,'Protect the Sikh bridgehead. Secure the eastern crossing before the western span fails.',[['Pontoon',96,291,3],['East bank',310,259,4],['Works',183,167,5,'f']],{bridgehead:0,close:6,bonus:[0,5],pair:[1,2]}]
])
series(10,196,'Second Anglo-Sikh War','1848–1849','Khalsa/Company and British',[
 [151,'Chillianwala',1849,'0/12',3,8,'Isolate the attacking brigades in the scrub and keep the gun line intact.',[['Scrub',88,230,3,'w'],['Gun line',178,349,5,'h'],['Track',299,276,3]],{fog:true,battery:0,hold:2}],
 [152,'Gujrat',1849,'0/12',2,9,'Win the artillery duel and keep a retreat corridor through Gujrat.',[['Battery',91,299,4,'h'],['Gujrat',211,373,4,'v'],['Road',311,232,3]],{battery:1,open:true,pair:[0,1]}]
])
series(11,197,'The Siege of Sevastopol','1854–1855','Allies/Russia',[
 [153,'Alma',1854,'12/0',0,8,'Cross the Alma below the Russian guns and take the Great Redoubt.',[['Ford',111,291,3],['Bridge',283,260,3],['Redoubt',207,151,6,'f']],{battery:1,works:1,pair:[1,2]}],
 [154,'Balaklava',1854,'13/0',1,8,'Save the port road and retake the redoubts before attacking the battery.',[['Redoubts',112,250,4,'f'],['Port road',218,376,5],['Guns',301,154,3,'h']],{horse:0,battery:1,bonus:[0,4],pair:[0,1]}],
 [155,'Inkerman',1854,'12/0',1,9,'Hold the ridge until French relief arrives. Protect both approaches.',[['Sandbag',83,273,3,'f'],['Ridge',206,347,5,'h'],['Ravine',316,224,3]],{mist:3,wave:[0,4,'south'],pair:[0,2]}],
 [156,'Chernaya',1855,'24/0',0,8,'Block the Russian crossings and keep the heights above the canal.',[['Bridge',83,290,4],['Canal',281,260,3],['Heights',172,379,5,'h']],{works:0,bonus:[0,4],pair:[1,2]}],
 [157,'Sevastopol',1855,'21/0',4,10,'Commit the French to the Malakoff and the British to the Redan.',[['Malakoff',101,195,5,'f'],['Redan',288,228,5,'f'],['Trenches',202,347,2]],{battery:0,works:1,breach:true,pair:[0,1]}]
])
series(12,198,'The Siege of Delhi','1857','Rebels/British and Company',[
 [158,'Badli-ki-Serai',1857,'0/13',1,7,'Protect the fortified inn and deny the approaching force a position on Delhi Ridge.',[['Serai',138,263,4,'f'],['Ridge',258,353,5,'h'],['Road',308,184,2]],{works:0,pair:[0,1]}],
 [159,'Delhi',1857,'02/13',4,10,'Defend the gates and contain any breach before Red reaches the city centre.',[['Kashmir Gate',107,234,4,'f'],['Bastion',290,226,3,'f'],['Chowk',198,373,5,'v']],{urban:true,breach:true,battery:1,works:0}]
])
series(12,199,'Lucknow and Central India','1857–1858','Rebels/British and Company',[
 [160,'First Relief of Lucknow',1857,'02/13',2,9,'Keep Red from linking the relief column to the Residency.',[['Bridge road',94,198,3],['Palace',224,273,4,'v'],['Residency',294,394,5,'f']],{urban:true,pair:[1,2],wave:[1,3,'north']}],
 [161,'Second Relief of Lucknow',1857,'02/13',2,10,'Intercept the evacuation. Red must escort the three columns north.',[['Bagh',104,268,4,'f'],['Palace',221,337,3,'v'],['Park',314,191,3]],{train:1,urban:true,breach:true,battery:1}],
 [162,'Jhansi',1858,'2/13',4,9,'Break out through the siege lines while holding the citadel.',[['Fort',177,368,5,'f'],['Gate',266,249,4,'f'],['Exit road',104,144,3]],{urban:true,escape:0,breach:true,battery:1}]
])
series(14,200,'The Bohemian Campaign','1866','Prussia/Austria and allies',[
 [163,'Náchod',1866,'0/1',5,8,'Take the pass exit to secure the approach of the next Prussian column.',[['Pass',180,322,3],['Vysokov',226,213,5,'v'],['Road',151,128,3]],{wave:[0,4,'south'],road:0,bonus:[1,4]}],
 [164,'Trautenau',1866,'0/1',1,8,'Secure the town and withstand the Austrian counterattack from the heights.',[['Town',165,303,5,'v'],['Kapellenberg',278,190,4,'h'],['Lane',79,202,2]],{wave:[1,4,'east'],road:1,hold:1}],
 [165,'Gitschin',1866,'0/13',2,8,'Cut the road junction before the Austrian and Saxon wings can concentrate.',[['West road',82,262,3],['Gitschin',202,187,5,'v'],['East road',312,301,3]],{wave:[1,3,'east'],road:2,pair:[0,2]}],
 [166,'Königgrätz',1866,'0/13',1,10,'Hold the centre until the Second Army reaches Chlum from the flank.',[['Swiepwald',99,236,3,'w'],['Centre',202,321,4],['Chlum',290,177,6,'h']],{wave:[0,5,'east'],road:1,bonus:[1,4],pair:[0,2]}]
])
series(15,201,'The Collapse of the Second Empire','1870','France/German armies',[
 [167,'Wörth',1870,'0/13',1,8,'Defend the French ridge against converging attacks.',[['Frœschwiller',111,347,5,'v'],['Ridge',217,278,4,'h'],['Wörth',309,165,3,'v']],{works:0,wave:[1,3,'east'],hold:2}],
 [168,'Mars-la-Tour',1870,'0/1',2,9,'Keep the road to Verdun open and march French regiments through the screen.',[['Vionville',106,305,3,'v'],['Crossroads',225,222,5],['Verdun road',315,116,3]],{escape:0,horse:1,bonus:[1,4]}],
 [169,'Gravelotte–Saint-Privat',1870,'0/13',4,9,'Hold the fortified villages against German massed batteries.',[['Gravelotte',87,283,4,'v'],['Farm',202,356,3,'f'],['Saint-Privat',313,277,5,'v']],{works:0,battery:1,breach:true,pair:[0,2]}],
 [170,'Sedan',1870,'0/13',1,8,'Open a corridor past Floing before the encirclement closes.',[['Bazeilles',88,336,3,'v'],['Floing',226,202,5,'v'],['North road',292,103,3]],{escape:0,wave:[1,4,'west'],bonus:[1,3]}]
])
series(15,0,'Republican France','1870','',[
 [171,'Loigny–Poupry',1870,'2/31',2,8,'Keep the newly raised French brigades connected between the two villages.',[['Loigny',91,246,4,'v'],['Road',207,313,3],['Poupry',315,204,4,'v']],{pair:[0,2],mist:2}]
])
series(16,202,'The Invasion of Zululand','1879','Zulu Kingdom/British and colonial',[
 [172,'Isandlwana',1879,'0/12',1,8,'Envelop the camp and cut the escape route behind the tents.',[['Spur',93,241,3,'h'],['Camp',205,193,5],['Trail',303,103,4]],{horns:true,fog:true,pair:[1,2]}],
 [173,'Rorke’s Drift',1879,'0/1',4,9,'Capture the hospital and storehouse. Blue regiments have +1 Cohesion.',[['Hospital',133,223,4,'v'],['Storehouse',254,214,5,'f'],['Yard',204,318,2]],{works:1,assault:4,dark:4,wave:[0,3,'south'],post:true}],
 [174,'Kambula',1879,'0/12',4,9,'Coordinate both wings against the wagon enclosure and its covering fort.',[['Laager',113,236,5,'f'],['Fort',260,165,4,'f'],['Kraal',311,290,3]],{horns:true,works:1,pair:[0,1]}],
 [175,'Ulundi',1879,'0/12',2,8,'Break the defensive square before it advances. Blue regiments have +1 Cohesion.',[['West face',102,241,3],['Square',212,195,5],['East face',321,243,3]],{horns:true,box:1,open:true,assault:2}]
])
series(17,203,'The Relief Expeditions','1884–1885','Anglo-Egyptian forces/Mahdists',[
 [176,'El Teb',1884,'2/0',4,8,'Cross the exposed plain and clear the wells beyond the trenches.',[['Trenches',101,247,4,'f'],['Wells',226,159,5],['Track',312,274,2]],{works:1,open:true,pair:[0,1]}],
 [177,'Tamai',1884,'2/0',1,8,'Hold formation while crossing the ravine. Protect the water point.',[['Ravine',109,250,4],['Water',214,354,4],['Rise',302,181,3,'h']],{box:0,wave:[1,3,'west'],open:true,bonus:[0,4]}],
 [178,'Abu Klea',1885,'23/0',2,8,'Keep the square intact on the march to the wells.',[['Wells',212,194,6],['Track',112,315,3],['Ridge',320,266,3,'h']],{box:0,open:true,wave:[1,3,'east'],hold:1}]
])
series(17,204,'The Reconquest of Sudan','1898','Anglo-Egyptian forces/Mahdists',[
 [179,'Atbara',1898,'12/0',4,8,'Breach the perimeter and take the fortified camp.',[['Stockade',107,241,4,'f'],['Camp',230,170,5,'f'],['Wells',317,341,3]],{battery:0,breach:true,works:1,pair:[0,1],open:true}],
 [180,'Omdurman',1898,'12/0',2,10,'Hold the river base against successive waves and advance toward the city.',[['Base',114,369,4,'f'],['Kerreri',207,255,3,'h'],['City road',302,138,5]],{works:0,wave:[1,4,'north'],open:true,bonus:[0,4],pair:[1,2]}]
])
const theatreRules={
 2:'A mixed brigade loses 1 Command if the two brigadiers are more than 18″ apart.',
 6:'Newly captured objectives inspire volunteers next round, giving +1 Command and one extra melee die.',
 9:'Local Carlist infantry can cross woods off the road at full pace.',
 10:'A gun hit by artillery loses its next Fire phase.',
 11:'Beyond 12″ from a commander, subtract an additional Command point.',
 15:'A gun hit on any target causes suppression through its next Fire phase if another deployed battery is within 6″ of the shooter.',
 16:'A Zulu charge supported by an attack from a different quarter adds 1 combat point.',
 17:'Start more than 6″ from every objective and gain Fatigue, including in round one.'
}
function recordSightings(){
 if(!scenario()?.fog)return
 G.sightings??={}
 const observer=G.ai?0:G.s
 for(const u of troops(1-observer))if(!concealed(u))G.sightings[u.id]={x:u.x,y:u.y}
}
const expandedWar=war=>!!theatres23[war]
function newDeployment(x,u,j){
 if(x.march===u.s&&j<6){u.f=6;u.x=143+114*(j%2);u.y=u.s?90+56*Math.floor(j/2):460-56*Math.floor(j/2)}
 if(x.horse===u.s&&(j===3||j===4)){u.i=12;u.f=0}
 if(x.box===u.s&&j<6&&!cav(u)&&!gun(u)){
  u.f=2;u.x=143+(j%3)*57;u.y=(u.s?158:336)+Math.floor(j/3)*56
 }
 if(x.horns&&!u.s){
  if([0,1,3,4].includes(j)){u.at=2;u.x=j<3?32:368;u.y=181+j%3*68;u.a=j<3?0:Math.PI}
  if(j===7||j===8)u.at=3
 }
 if(x.post&&u.s){
  u.i=j===6?1:0;u.f=0;u.x=120+80*(j%3);u.y=112+47*Math.floor(j/3);u.dug=j<6
 }
 if(x.advanceGuard&&!u.s&&[4,5].includes(j))u.f=3
 if(G.war===4&&cav(u)){u.i=1;u.f=3}
 if(x.extended&&G.war===4&&j<6&&T(u)[1]===0&&has(u,'Scout')&&u.f!==6)u.f=3
}
function prepareTheatre(x){
 if(!x?.extended)return
 G.sightings={}
 if(x.urban){
  for(const [x,y] of [[64,135],[329,136],[64,383],[332,381],[199,146],[202,405]]){
   if(G.obj.every(b=>D(b,{x,y})>78)){
    G.land=G.land.filter(b=>D(b,{x,y})>b.r+28)
    G.land.push({x,y,k:'Village',r:27})
   }
  }
 }
 for(const u of G.u){
  if(G.route?.replacements?.includes(u.id)){u.staff--;u.replacement=true}
  if(off(u))continue
  if(G.route?.experience?.includes(u.id))u.veteran=true
  if(u.band&&G.war===16){
   u.stats[0]=u.i===lists[u.origin][3]?'Veteran ibutho':has(u,'Scout')?'Zulu scouts':'Zulu ibutho'
  }
  if(G.route?.empty?.includes(u.id)&&u.ammo!=null)u.ammo=1
  if(G.route?.shortage&&!u.s){
   u.short=true
   if(T(u)[4])u.ammo=Math.max(1,3-G.route.shortage)
   if([3,4,5].includes(u.id))u.at+=G.route.shortage
  }
 }
 if(G.route?.shortage)G.goal+=' Lost wagons · '+G.route.shortage+'. Blue starts short of ammunition, moves 2″ less in rounds 1–2 and waits one extra round per lost wagon for the second wing.'
}
function theatreResult(){
 if(!scenario()?.extended)return {}
 const experience=[],replacements=[],empty=[]
 for(const u of G.u){
  if(off(u)){
   if(u.broken)replacements.push(u.id)
  }else{
   if(u.proven&&!u.dead&&!shaken(u)&&!u.broken)experience.push(u.id)
   if(u.ammo===0)empty.push(u.id)
  }
 }
 return {experience,replacements,empty,shortage:G.m===118?G.wagons.filter(w=>!w.delivered).length:0}
}
function theatreRound(x){
 if(x.assault)for(const b of G.obj){
  if(!b.taken&&control(b)>0){b.taken=true;G.score[0]+=x.assault;note(b.name+' · first capture · Blue +'+x.assault)}
 }
 if(x.hold){
  const b=G.obj[x.hold-1],c=control(b)
  if(c){G.score[+(c<0)]++;note(b.name+' · '+teams[+(c<0)]+' +1')}
 }
 if(x.road!=null&&!G.delayed&&x.wave[1]===G.t+1){
  const b=G.obj[x.road],s=x.wave[0]
  if(control(b)===(s?1:-1)){
   for(const u of G.u)if(u.s===s&&u.at===G.t+1)u.at++
   G.delayed=true;note(b.name+' lost · '+teams[s]+' reserves delayed one round')
  }
 }
 if(x.escape!=null){
  const s=x.escape
  for(const u of troops(s))if(!u.escaped&&!shaken(u)&&!u.broken&&!engaged(u)&&(s?u.y>=484:u.y<=66)){
   u.escaped=true;G.crossed=(G.crossed||0)+1
   const award=G.crossed===2?6:3;G.score[s]+=award;note(label(u)+' cleared the line · +'+award)
  }
 }
 if(era(6)){
  G.inspired=G.obj.some(b=>control(b)>0&&b.prior!==1)
  for(const b of G.obj)b.prior=control(b)
  if(G.inspired)note('New position taken · Volunteers inspired next round')
 }
}
function lostInMist(u){
 if(!scenario()?.fog||u.revealedByFire||off(u)||engaged(u))return false
 return !troops(1-u.s).some(w=>D(w,u)<=96||((has(w,'Scout')||w.f===3)&&D(w,u)<=192&&sight(w,u)))
}
function theatreHit(u,v,a){
 const x=scenario()
 if(x?.extended&&a.h)u.proven=true
 if(!gun(u)||!a.saves.length)return
 if(x?.extended&&x.breach){
  const b=G.land.find(b=>b.k==='Fort'&&D(b,v)<b.r)
  if(b){
   b.hits=(b.hits||0)+a.saves.length
   if(b.hits>=2){b.k='Breach';v.dug=false;note('Fort breached · cover removed')}
  }
 }
 if(era(11)||x?.extended&&(era(10)&&gun(v)||era(15)&&nearFriend(u,w=>gun(w)&&w.f===4))){
  a.suppressed=true;v.suppressed=true;v.dis=true;note(label(v)+' Suppressed · misses next Fire phase')
 }
}
function streetArc(u,v){return !scenario()?.urban||!hard(u)||Math.abs(Math.sin(2*angle(u,v)))<=.8661}

const warFor=m=>civil[m]?.war??routeWar[m]??(linkedByWar[5].includes(m)?5:linkedByWar[8].includes(m)?8:m>=46?7:13)
const forceNames=x=>x.forces.map(side=>side.map(id=>armies[id]).join(' + '))
const campaignIndex=m=>routeIds[m]??(m>=64&&m<=69?m-58:m>=31&&m<=36?m-31:-1)
function startHistorical(cfg){
 const index=campaignIndex(cfg.m),route=index<0?null:{index,stage:0,totals:[0,0],loss:[0,0]}
 init({...cfg,route,m:route?campaigns[index][2][0]:cfg.m})
}
function fieldDeployment(x,u,j){
 if(x.extended)newDeployment(x,u,j)
 if(x.depth&&!u.s){
  u.x=100+j%3*100;u.y=273+Math.floor(j/3)*74
 }
 const wing=[3,4,5].includes(j)
 if(x.forward===u.s&&j<6)u.y+=u.s?53:-53
 if(x.bridgehead===u.s&&j<3){u.x=98+j*95;u.y=u.s?343:184}
 if(x.wave&&x.wave[0]===u.s&&wing){
  const [,round,edge]=x.wave
  u.at=round
  if(edge==='west'||edge==='east'){
   u.x=G.map===5?(edge==='west'?169:231):edge==='west'?31:369;u.y=195+(j-3)*65;u.a=edge==='west'?0:Math.PI
  }else u.y=edge==='north'?44:506
 }
 if(x.battery===u.s&&j===6){u.i=18;u.f=4}
}
function fieldRound(x,last){
 if(x.bonus&&G.t===x.bonus[1]){
  const b=G.obj[x.bonus[0]],s=control(b)
  if(s){G.score[+(s<0)]+=2;note(b.name+' · +2')}
 }
 if(last&&x.pair){
  const [a,b]=x.pair.map(i=>control(G.obj[i]))
  if(a&&a===b){G.score[+(a<0)]+=3;note('Linked objectives · +3')}
 }
}
const sightLimit=()=>G.m===23||G.t>=scenario()?.dark||G.t<=scenario()?.mist?12:era(4)?18:Infinity

// Setup has a separate random stream from map generation and combat.
function battleSetup(hist){
 if(!G.variation)return null
 G.battleSeed=G.battleSeed||1+Math.floor(Math.random()*999999)
 const rng=random(Math.imul(G.battleSeed,2654435761)^Math.imul(G.m+1,2246822519)^(G.route?.stage||0))
 const shift=()=>G.variation===1&&rng()<.5?0:rng()<.5?-1:1
 if(hist?.wave||hist?.mist){
  const v=G.variant={...hist}
  if(hist.wave){
   const [s,t,edge]=hist.wave
   const round=clamp(t+shift(),2,G.n-(hist.road!=null?2:1))
   v.wave=[s,round,edge]
   G.goal=G.goal.replace('from the '+edge+' in round '+t+'.','from the '+edge+' in round '+round+'.')
  }
  if(hist.mist){
   v.mist=clamp(hist.mist+shift(),1,G.n-1)
   G.goal=G.goal.replace('first '+hist.mist+' rounds.',v.mist===1?'first round.':'first '+v.mist+' rounds.')
  }
 }
 return rng
}
function varyForces(rng){
 const x=scenario()||{},pick=a=>a[Math.floor(rng()*a.length)]
 const regular=new Set([0,1,4,5,6,8,9,11,12,14,15,32,33,35,72,76,86,111,117])
 for(const s of [0,1]){
  const force=G.u.filter(u=>u.s===s&&!off(u)&&!gun(u))
  const origin=u=>u.origin??(s?G.red:G.blue)
  const pool=force.filter(u=>regular.has(u.i)&&!u.dug&&!u.raider&&u.at===1&&u.f===0&&origin(u)!==3&&lists[origin(u)]?.includes(u.i))
  const changed=new Set()
  if(!x.roster?.[s]&&x.horse!==s&&G.war!==4&&!x.post&&!x.horns&&x.raid==null&&x.bridgehead!==s)
   for(let k=0;k<G.variation;k++){
    const matches=u=>pool.filter(w=>origin(u)===origin(w)&&cav(u)===cav(w))
    const choices=pool.filter(u=>!changed.has(u)&&matches(u).some(w=>u!==w&&w.i===u.i)&&matches(u).some(w=>w.i!==u.i))
    if(!choices.length)break
    const u=pick(choices),to=pick(matches(u).filter(w=>w.i!==u.i))
    u.previousType=u.i;u.i=to.i;changed.add(u);changed.add(to)
    for(const w of pool)if(w.i===to.i)changed.add(w)
   }
  const available=force.filter(u=>u.at===1&&!u.veteran)
  for(let k=0;k<G.variation&&available.length>=2;k++){
   for(const value of [1,-1]){
    const u=pick(available)
    u.readiness=value;available.splice(available.indexOf(u),1)
   }
  }
 }
}
function varyPositions(rng){
 const x=scenario()||{}
 for(const u of live()){
  if(off(u)||gun(u)||u.dug||hard(u)||u.f===6||u.f===2||x.bridgehead===u.s||x.depth&&!u.s||G.obj.some(b=>D(b,u)<56))continue
  const p=project(u,rng()*Math.PI*2,(4+rng()*4)*G.variation)
  const v={...u,...p}
  if(fits(v)&&!hard(v)&&G.obj.every(b=>D(b,v)>=56))Object.assign(u,p)
 }
}
const scenario=()=>G?.variant||civil[G?.m]
function prepareCivil(){
 const x=scenario()
 if(!x)return
 G.obj.forEach((b,i)=>b.name=x.labels[i])
 G.goal+=x.raid!=null?' Blue scores each target once at round end. Each raider who visits a captured target and returns earns 2 points. Red scores untouched targets.':' Objectives score in the final round.'
 if(x.train!=null){
  G.goal+=' Keep more steady troops than the enemy within 6″ to move a wagon 7″ per round. Each delivery earns 3 points. Each captured or stranded wagon gives the enemy 3 points.'
  G.wagons=[105,200,295].map(x0=>({x:x0,y:x.train?355:195}))
  G.land=G.land.filter(b=>b.k!=='Woods'||G.wagons.every(w=>Math.abs(w.x-b.x)>b.r))
 }
 for(const u of G.u){
  const j=u.id%11
  if(off(u))continue
  if(x.field)fieldDeployment(x,u,j)
  if(x.raid===u.s||x.mounted){
   if(j<8){u.i=j%2?11:12;u.f=0;u.raider=x.raid===u.s}
   else{u.i=17;u.f=4}
  }
  if(x.works===u.s&&j<6){u.dug=true;u.y+=u.s?49:-49}
  if(x.late===u.s&&[5,7,8].includes(j))u.at=3
  if(x.flank===u.s&&[3,4,5].includes(j)){u.at=3;u.x=u.s?370:30;u.y=215+(j-3)*57;u.a=u.s?Math.PI:0}
  if(x.train===u.s&&j<6)u.y=x.train?319:231

  if(G.m===21&&!u.s&&[6,7,8].includes(j))u.at=4

  if(G.m===25&&cav(u))u.y=u.s?209:341
  if(G.m===26&&u.s&&j===2){u.x=190;u.y=281}
  if(G.m===28&&!u.s&&j<6)u.x=[38,84,130,270,316,362][j]
 }
 if(G.route){
  const {loss,stock,base}=G.route
  for(const [s,count] of loss.entries()){
   for(let j=0;j<count;j++)G.u[11*s+j].h=1
  }
  if(base&&[38,39].includes(G.m)){
   const b=G.obj[base===1?0:1];b.w+=3;G.goal+=' Supply base bonus included at '+b.name+'.'
  }
 }
}
function civilRound(){
 const x=scenario(),last=G.t===G.n
 if(x.field)fieldRound(x,last)
 if(x.extended)theatreRound(x)
 const fitSide=s=>troops(s).filter(u=>!u.broken&&!shaken(u))
 if(x.train!=null)for(const w of G.wagons){
  if(w.done)continue
  const count=s=>fitSide(s).filter(u=>D(u,w)<=48).length
  const s=x.train,a=count(s),b=count(1-s)
  if(b>a){w.done=true;G.score[1-s]+=3;note('Wagon captured')}
  else if(a>b){w.y+=s?-56:56;if(w.y<=45||w.y>=505){w.done=w.delivered=true;G.score[s]+=3;note('Wagon delivered')}}
  if(last&&!w.done){G.score[1-s]+=3;w.done=true;note('Wagon stranded')}
 }
 if(x.raid!=null){
  const s=x.raid
  for(const b of G.obj){
   if(control(b)===(s?-1:1)){
    if(!b.hit){b.hit=true;G.score[s]+=b.w;note(b.name+' raided')}
    for(const u of fitSide(s))if(u.raider&&D(u,b)<=48)u.visited=true
   }
   if(last&&!b.hit)G.score[1-s]+=b.w+(x.guardBonus||0)
  }
  for(const u of fitSide(s))if(u.visited&&!u.returned&&(s?u.y<=66:u.y>=484)){
   u.returned=true;G.score[s]+=2;note(label(u)+' returned')
  }
 }else if(last){
  for(const b of G.obj){const c=control(b);if(c)G.score[+(c<0)]+=points(b)}
  if(x.link&&control(G.obj[2])>0&&G.obj.slice(0,2).some(b=>control(b)>0))G.score[0]+=5
 }
}
function civilTarget(u,base){
 const x=scenario()
 if(!x)return base
 if(x.extended&&x.escape===u.s&&!u.escaped&&u.id%11<6)return {x:G.m===132?u.x:200,y:u.s?510:40}
 if(x.extended&&x.hold&&u.id%11<3)return G.obj[x.hold-1]
 if(x.field&&!G.wagons&&x.raid==null){
  const goals=G.obj.filter(b=>!closedBridge(b))
  const priority=x.bonus&&G.t<=x.bonus[1]?G.obj[x.bonus[0]]:null
  if(priority&&u.id%11<3)return priority
  if(x.pair&&u.id%11<6)return G.obj[x.pair[u.id%2]]
  return goals[u.id%goals.length]
 }
 if(x.raid!=null){
  if(u.s===x.raid&&u.visited&&!u.returned)return {x:u.x,y:u.s?39:511}
  const fresh=G.obj.filter(b=>!b.hit)
  if(fresh.length)return fresh[u.id%fresh.length]
 }
 const wagons=G.wagons?.filter(w=>!w.done)
 if(wagons?.length&&u.id%11<6)return wagons[u.id%wagons.length]
 return base
}
function startCivil(cfg){
 const campaign=campaigns[campaignIndex(cfg.m)]
 if(cfg.war!==13||cfg.m<16)return init(cfg)
 const [blue,red]=conflicts[13].ids
 const route=campaign?{index:cfg.m-31,stage:0,totals:[0,0],loss:[0,0],base:cfg.base||1}:null
 init({...cfg,blue,red,m:campaign?campaign[2][0]:cfg.m,route})
}
function campaignResult(){
 const r=G.route,seq=routeInfo(r)[2],totals=r.totals.slice()
 for(let s=0;s<2;s++)totals[s]+=G.win==='Draw'?1:G.win===teams[s]+' wins'?2:0
 const loss=[0,1].map(s=>Math.min(3,Math.floor(G.u.filter(u=>u.s===s&&!off(u)&&(u.dead||shaken(u))).length/2)))
 return {...r,...theatreResult(),totals,loss,stage:r.stage+1,finished:r.stage+1>=seq.length}
}
function nextBattle(){
 if(!G.win||!G.route)return
 const route=campaignResult()
 if(route.finished)return
 const {blue,red,ai,level,seed,morale,specific,war,winter,variation,battleSeed,style}=G
 init({blue,red,ai,level,seed,morale,specific,war,winter,variation,battleSeed,style,route,m:routeInfo(route)[2][route.stage]})
}

let G
const era=(...ids)=>!!G?.specific&&ids.includes(G.war)
const tag=(u,k)=>!!u.tags?.includes(k)
const swedishCharge=u=>era(1)&&tag(u,'shock')&&T(u)[1]===0
const nearFriend=(u,test,r=48)=>troops(u.s).some(w=>w!==u&&D(w,u)<=r&&!w.broken&&test(w))
const irregular=u=>has(u,'Scout')||u.f===3
const concealed=u=>lostInMist(u)||u.hidden&&!u.fired&&!u.marched&&!engaged(u)&&!close(u)
const visibleCounter=u=>u.s===(G.ai?0:G.s)||!concealed(u)
const stocked=u=>!u.suppressed&&!u.jam&&!u.reload&&(u.ammo==null||u.ammo>=(u.repeat?2:1))
const allowSquare=u=>!era(0,1,2,3,4,13,14,15)&&!tag(u,'warband')
// Both camel contingents have a dedicated roster type. Slot 6 also holds ordinary cavalry.
const camelTypes=new Set(conflicts[17].ids.slice(2,4).map(id=>lists[id][6]))
function configurePeriod(setupDie=die){
 if(G.m===173||G.m===175){
  for(const u of G.u)if(!off(u)&&!u.s){
   u.stats=types[u.i].slice();u.stats[7]++
  }
 }
 if(!G.specific||G.war===openWar)return
 for(const u of G.u){
  const id=u.origin??(u.s?G.red:G.blue),j=u.id%11
  u.tags=doctrine[id]||({7:['local'],8:['drill'],9:['local','plains','coalition'],10:['hill','coalition'],11:['hill'],12:['coalition'],13:['coalition'],4:['local'],5:['local']}[id]||[])
  if(off(u)){
   if(era(6,7,10,12))u.staff+=Math.ceil(setupDie()/2)-2
   continue
  }
  const t=u.stats=u.stats||types[u.i].slice(),foot=t[1]===0
  if(era(7,12,16)&&[7,8].includes(j)&&!(G.m===10&&u.s))u.at=Math.max(u.at,2)
  if(era(4)&&j===4)u.escort=true
  if(era(4,5,6,8,9,14,15)&&foot&&u.f!==6&&has(u,'Scout'))u.f=3
  if((era(4)||era(5,8)&&tag(u,'local'))&&irregular(u)||era(16)&&tag(u,'warband'))u.hidden=true
  if(era(0,1)&&foot)t[4]=Math.max(1,t[4]-1)
  if(era(1)&&tag(u,'pike')&&foot){t[4]=Math.max(1,t[4]-1);u.pikes=true}
  if(era(5,8)&&has(u,'Green')||era(5,8)&&[21,35].includes(u.i))u.resolve=Math.ceil(setupDie()/2)-2
  if(tag(u,'mass')&&has(u,'Green')){t[7]++;u.volunteer=true}
  if(era(8)&&G.map===5){u.fatigue=true;u.tired=!!u.s}
  if(era(8)&&gun(u)&&(u.i===57||tag(u,'hill'))){t[5]=30;u.mobile=true}
  if(t[4]&&(era(8,12,13,16,17)||era(9)&&gun(u)))u.ammo=3
  if(era(11,13,14,15,16,17)&&foot&&!has(u,'Green')){
   if(tag(u,'long')||tag(u,'breech')){t[4]=4;t[5]=tag(u,'long')?36:30}
   else if(tag(u,'rifle'))t[5]=24
  }
  if(era(13)&&foot&&tag(u,'repeat')&&j===2){t[4]=5;u.repeat=true;u.ammo=6;t[0]='Repeating rifles'}
  if(tag(u,'guns')&&gun(u))t[5]=60
  if(tag(u,'mg')&&j===8&&gun(u)){
   t[0]=era(15)?'Mitrailleuse':'Machine gun';t[5]=era(15)?36:48;t[4]=era(15)?6:8;u.mg=true
  }
  if(tag(u,'warband')&&foot&&!has(u,'Marksman')){
   t[2]=16;t[3]+=2;t[4]=t[5]=0;delete u.ammo;u.band=true
   if(has(u,'Scout'))u.f=3
  }
  if(era(17)&&camelTypes.has(u.i))u.camel=true
  if(era(1)&&tag(u,'works')&&gun(u)||era(4,5,10,11,12,16)&&[1,4].includes(j))u.dug=true
 }
}
function periodStaff(group,kind){
 const u=group[0],multi=group.length>1
 let n=(!multi&&u.readiness||0)+(u.resolve||0)+Number(!!u.veteran)
 if(scenario()?.extended){
  if(era(2)&&multi&&group.some(w=>w.origin!==u.origin)&&D(chief(u),side(u.s).find(w=>off(w)&&w!==chief(u))||chief(u))>144)n--
  if(era(11)&&D(u,chief(u))>96)n--
  if(era(6)&&G.inspired&&u.volunteer)n++
 }
 if(era(0,3)&&multi&&group.every(w=>w.f===0&&arc(w,{x:w.x+Math.cos(u.a),y:w.y+Math.sin(u.a)})>.96))n++
 if(kind==='charge'&&swedishCharge(u))n++
 if(era(2)&&(kind==='form'||multi&&u.f===0))n--
 if(era(5,8)&&(has(u,'Elite')||[22,23].includes(u.i)))n++
 if(era(6)&&u.volunteer&&nearFriend(u,w=>!has(w,'Green')&&!gun(w),96))n++
 if(era(7)&&multi&&side(u.s).some(w=>off(w)&&w.b!==u.b&&D(chief(u),w)<=144))n++
 if(multi&&tag(u,'coalition')&&era(8,9))n--
 if(era(10)&&multi&&group.some(w=>has(w,'Green'))&&group.some(w=>!has(w,'Green')))n--
 if(era(16)&&multi&&tag(u,'warband'))n++
 return n-Number(!!u.fatigue)
}
function periodSpeed(u,n){
 if((u.short&&G.t<=2)||(scenario()?.snow&&!off(u)))n=Math.max(3,n-2)
 if(!G.specific||off(u))return scenario()?.strain&&u.fatigue?Math.max(3,n-2):n
 if(era(0,10)&&u.i===18)n-=2
 if(era(1)&&G.winter&&G.t>3)n-=2
 if(era(1)&&cav(u)&&has(u,'Scout')||era(3,7)&&u.i===17||u.mobile)n+=3
 if(era(6)&&tag(u,'mass')&&u.f===1)n+=3
 if(era(8)&&tag(u,'plains')&&cav(u)&&ground(u)==='Open')n+=3
 if(era(17)&&u.camel)return n
 if(era(17))n-=2
 return Math.max(3,n-(u.fatigue?2:0))
}
function periodPool(u,v,melee,charge,n,need,goal,retries,dist){
 if(n&&!melee&&scenario()?.rain&&G.t<=2)n=Math.max(1,n-1)
 if(!G.specific||!n)return {n,need,goal:goal-Number(!!scenario()&&!melee&&!!v.dug),retries}
 if(melee){
  if(scenario()?.extended&&era(6)&&G.inspired&&u.volunteer)n++
  if(charge&&!u.firstCharge&&(era(0)&&has(u,'Heavy')||u.volunteer))n++
  if(charge&&swedishCharge(u))n++
  if(cav(u)&&era(2)&&tag(u,'horse'))n++
  if(cav(u)&&charge&&era(8)&&tag(u,'plains'))n++
  if(cav(u)&&v.pikes&&arc(v,u)>.707)need++
  if(era(1)&&cav(u)&&has(u,'Scout')&&v.f===0)n--
  if(era(11,15)&&cav(u)&&charge&&!v.dis&&!shaken(v)&&!cav(v)&&!gun(v))n-=2
 }else{
  if(u.mg)n+=T(u)[4]-batteryDice(u,v)
  if(!u.marched&&u.f===0&&tag(u,'drill')&&era(0,2,3))retries++
  if(concealed(u))n++
  if(era(4)&&ground(u)==='Woods'&&u.f!==3)n--
  if(era(3)&&!gun(u)&&nearFriend(u,w=>gun(w)&&w.f===4))n++
  if(era(7,14,15)&&gun(u)&&nearFriend(u,w=>gun(w)&&w.f===4))n++
  if(era(10)&&u.i===18)n++
  if(era(7)&&v.f===0&&nearFriend(v,w=>w.f===3&&arc(v,w)>.707))need++
  if(era(11,14,15)&&[1,2,6].includes(v.f))need--
  if(v.dug||v.prone||era(15)&&coverAt(v))goal--
  if(era(13)&&gun(u)&&dist<=48)n++
 }
 return {n:Math.max(1,n),need,goal,retries}
}
function fieldActions(u){
 if(!G.specific||G.lead||G.p||off(u)||u.dis||u.broken||!ready(u))return []
 if(era(13)&&cav(u)&&u.f===0)return ['Dismount']
 if(u.mount)return ['Remount']
 if(T(u)[1]!==0||u.f===2)return []
 if(era(13)&&G.m!==25&&!u.dug)return ['Dig in']
 return era(14,15)?[u.prone?'Stand':'Go prone']:[]
}
function fieldAction(u,k){
 if(k==='Dismount'){if(!fits({...u,f:3}))return invalid('No space to dismount.');u.ammo??=3;u.mount=u.stats;u.stats=['Dismounted cavalry',0,12,4,3,18,4,3,'Scout'];u.f=3}
 if(k==='Remount'){
  if(!fits({...u,stats:u.mount,f:0}))return invalid('No room to remount.')
  u.stats=u.mount;u.mount=null;u.f=0;u.prone=u.dug=false
 }
 if(k==='Dig in')u.dug=true
 if(k==='Go prone'||k==='Stand')u.prone=k==='Go prone'
 u.done=true
 return resolve(k,label(u))
}
const nearWaterObjective=u=>G.obj.some(b=>D(u,b)<=48)
function periodTurn(){
 if(!G.specific&&!scenario()?.extended)return
 for(const u of troops(G.s)){
  u.jam=u.jamAt===G.t
  u.reload=u.loadAt===G.t
  const waterPoint=nearWaterObjective(u)
  if(u.ammo!=null&&(!u.short||G.t>2)&&(era(17)?waterPoint:D(u,chief(u))<=96))u.ammo=u.repeat?6:3
  if(era(17))u.tired=!waterPoint&&(scenario()?.extended||u.tired)
  u.fatigue=!!u.tired;u.tired=false;u.marched=false
 }
}
function periodEnd(){
 if(!G.specific)return
 for(const u of troops(G.s)){
  if(!u.broken&&(u.escort||tag(u,'warband'))&&(u.s?u.y>412:u.y<138)&&!G.raid?.[u.s]){
   G.raid??=[false,false];G.raid[u.s]=true;G.score[u.s]+=2;note(label(u)+' reached the rear · +2')
  }
  if(era(7)&&chief(u).attached===u.id&&shaken(u)&&die()===6){
   const c=chief(u);c.staff=Math.max(5,c.staff-2);c.attached=null;note('Replacement commander · Command '+c.staff)
  }
 }
}
function statusPeriod(u){
 return [u.readiness===1&&'Eager +1 order',u.readiness===-1&&'Hesitant −1 order',u.suppressed&&'Suppressed',u.veteran&&'Veteran +1 Command',u.replacement&&'Replacement commander',u.escaped&&'Crossed',u.short&&G.t<=2&&'Short supply',u.volunteer&&G.inspired&&'Inspired',u.returned?'Returned':u.visited?'Return to home edge':'',u.hidden&&concealed(u)&&'Concealed',u.dug&&'Entrenched',u.prone&&'Prone',u.escort&&'Supply escort',u.fatigue&&'Fatigue',u.jam&&'Jammed',u.reload&&'Reloading',u.ammo!=null&&'Ammo '+u.ammo,u.pikes&&'Pikes',u.camel&&'Camel corps'].filter(Boolean).join(' · ')
}
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),arc=(a,b)=>Math.cos(angle(a,b)-a.a),die=()=>G?.lessonDice?.shift()??(1+Math.floor(Math.random()*6)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),T=u=>u.stats||types[u.i],has=(u,k)=>T(u)[8].split(' ').includes(k),off=u=>u.i===20,gun=u=>T(u)[1]===2,cav=u=>T(u)[1]===1,shaken=u=>u.h>=T(u)[7]&&!off(u),label=u=>u.b+' · '+unitName(u),live=()=>G.u.filter(u=>!u.dead&&u.at<=G.t),side=s=>live().filter(u=>u.s===s),troops=s=>side(s).filter(u=>!off(u)),enemy=u=>troops(1-u.s),chief=u=>G.u.find(v=>v.s===u.s&&off(v)&&v.b===u.b),river=x=>275+16*Math.sin(x*Math.PI/200)
// Localise labels without changing profile IDs, arm, traits or saved rosters.
const civilNames={0:'Line infantry',1:'Skirmishers',2:'Veteran infantry',4:'Regular infantry',5:'Sharpshooters',11:'Light cavalry',12:'Cavalry',16:'Field battery'}
function unitName(u){
 const name=T(u)[0]
 return G.war===13&&name===types[u.i][0]?civilNames[u.i]||name:name
}
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function init(cfg,custom){
const hist=civil[cfg.m]
if(hist?.forces)cfg={...cfg,blue:hist.forces[0][0],red:hist.forces[1][0]}
if(hist?.nap)cfg={...cfg,blue:0,red:napIds[hist.allies[0]]}
let [title,m,n,goal,objs]=missions[cfg.m],rand=random(cfg.seed),gen=cfg.m===15
G={morale:0,...cfg,edition:34,turnAssignment:true,links:[],title,map:gen?cfg.map:m,n:gen?cfg.n:n,goal,t:1,p:0,s:0,u:[],land:[],score:[0,0],log:[],win:'',obj:objs.map(([x,y,w])=>({x,y,w:w||1}))}
if(gen)G.obj=[90,205,315].slice(0,cfg.count).map((x,j)=>{x=(j+1)*400/(cfg.count+1)+rand()*32-16;return{x,y:G.map===0?river(x):215+rand()*120,w:1}})
placePassObjectives();G.passFixed=true
let add=(k,x,y,r)=>G.land.push({k,x,y,r})
if(hist?.field)G.obj.forEach((b,i)=>{if(hist.features[i])add(hist.features[i],b.x,b.y,36)})
else if([1,2,4].includes(G.map))for(let b of G.obj)add(['','Hill','Village','','Fort'][G.map],b.x,b.y,36)
if(G.map===5)for(let x of [47,353])add('Cliff',x,275,99)
if(G.map===0&&!hist?.field)add('Village',217,184,27)
for(let i=0;i<(hist?.open?0:G.map===3?14:7);i++){let x=rand()*384+8,y=rand()*375+85,r=23+rand()*25;if(G.obj.concat(G.land).every(b=>D(b,{x,y})>r+(b.r||37))&&(G.map!==0||Math.abs(y-river(x))>r+14))add(G.map===1||i%4===3?'Hill':'Woods',x,y,r)}
if(cfg.m===11)for(let b of G.obj)add('Woods',b.x,b.y,36)
for(let s of [0,1]){
let list=[...(lists[s?cfg.red:cfg.blue]||custom),20,20]
if(s&&cfg.m===10&&cfg.war!=null){for(let j of [1,4,8])list[j]=[16,18,16][[1,4,8].indexOf(j)];for(let j of [0,2,3,5,6,7])if(types[list[j]][1]===2)list[j]=0}
else if(s&&cfg.m===10){let guns=cfg.red>=7?[57,37,37]:cfg.red===6?[28,29,30]:[4,5].includes(cfg.red)?[25,25,25]:[16,18,19];[list[1],list[4],list[8]]=guns;for(let j of [0,2,3,5,6,7])if(types[list[j]][1]===2)list[j]=cfg.red>=7?32:0}
list.forEach((i,j)=>{let x=[40,104,168,232,296,360,47,353,200,115,285][j],y=j<6?407:j<9?482:446,at=1;if(s)y=550-y
if(cfg.m===12&&!s)y-=34
if(cfg.m===3&&s&&j===2){x=200;y=219}
if(cfg.m===7&&!s){if(j===1){x=154;y=210}else if(j>=6&&j<9)at=3}
if(cfg.m===8&&!s&&[6,7].includes(j)){at=2;x=373;y=j===6?270:329}
let origin
if(hist?.forces&&j<9){
 const ids=hist.forces[s]
 origin=ids[1]!=null&&[3,4,5].includes(j)?ids[1]:ids[0]
 i=hist.roster?.[s]?.[j]??lists[origin][j]
}
if(hist?.nap&&s&&j<9){
 const allies=hist.allies
 const role=[3,4,5].includes(j)?1:j===7?2:0
 origin=napIds[allies[role]??allies[0]]
 i=lists[origin][j]
}
G.u.push({origin,id:G.u.length,s,x,y,a:s?Math.PI/2:-Math.PI/2,i,b:[0,1,2,6,9].includes(j)?'A':'B',at,dis:false,h:0,f:[24,44,49].includes(i)?3:types[i][1]===2?4:0,staff:j===9?8:9})})}
const rng=battleSetup(hist)
prepareCivil()
if(rng)varyForces(rng)
configurePeriod(rng?()=>1+Math.floor(rng()*6):G.variation===0?()=>3:die)
prepareTheatre(scenario());G.chart=true;roads();deploy()
if(rng)varyPositions(rng)
beginTurn()
// The opening side skips the end-of-turn handover.
if(era(17)&&scenario()?.extended)periodTurn()
if(G.style===5)G.doctrine=armyStyle()
startReview()
}
// Leave a walkable approach to each marker in the narrow pass.
function placePassObjectives(){
 if(G.m!==15||G.map!==5||G.obj.length===1)return
 G.obj.forEach((b,i)=>{
  const side=i===0?-1:i===G.obj.length-1?1:0
  b.x=200+side*46
  if(side)b.y=(side<0?194:356)+clamp((b.y-275)/5,-12,12)
  else b.y=clamp(b.y,263,287)
 })
}
const closedBridge=b=>scenario()?.close&&G.t>=scenario().close&&b.x<150&&Math.abs(b.y-river(b.x))<15||(G.m===19&&Math.abs(b.y-river(b.x))<15||G.m===14)&&G.t>3&&b.x<200,points=b=>G.m===3&&G.t<3||G.m===5&&G.t<4||closedBridge(b)||G.m===11&&G.t%2?0:G.m===13?((b.x<200)===(G.t<=4)?2:1):b.w+(G.m===2&&G.t===G.n?3:0)
const ground=p=>G.land.find(b=>D(b,p)<b.r)?.k||'Open',water=p=>G.map===0&&Math.abs(p.y-river(p.x))<12&&!G.obj.some(b=>!closedBridge(b)&&(!scenario()||Math.abs(b.y-river(b.x))<15)&&Math.abs(p.x-b.x)<16),coverAt=u=>['Woods','Village','Fort'].includes(ground(u)),support=u=>troops(u.s).some(v=>v!==u&&!v.dis&&!shaken(v)&&D(u,v)<56),control=b=>Math.sign([0,1].map(s=>G.withdrawn?.[s]?0:troops(s).filter(u=>D(b,u)<=48&&!u.broken&&!shaken(u)).length).reduce((a,b)=>a-b))
function sight(u,v){let a=ground(u),b=ground(v)

for(let i=5;i<D(u,v)-5;i+=4){let t=i/D(u,v),p={x:u.x+t*(v.x-u.x),y:u.y+t*(v.y-u.y)},k=ground(p)
if(k==='Cliff'||k==='Hill'&&a!=='Hill'&&b!=='Hill'||['Woods','Fort','Village'].includes(k)&&i>32&&D(p,v)>32)return false}
return !live().some(w=>w!==u&&w!==v&&!off(w)&&D(u,w)+D(w,v)<D(u,v)+1.3&&a!=='Hill')}
const assisted=u=>!!G.ai&&G.level===0&&u.s===0
const width=u=>[37,19,25,40,29,17,14][u.f],depth=u=>[21,30,25,16,21,30,38][u.f]
const project=(p,a,n)=>({x:p.x+n*Math.cos(a),y:p.y+n*Math.sin(a)})
const front=u=>project(u,u.a,depth(u)/2)
function edge(p,u){
 const d=D(p,u),a=angle(u,p)-u.a
 return Math.hypot(Math.max(0,Math.abs(Math.cos(a))*d-depth(u)/2),Math.max(0,Math.abs(Math.sin(a))*d-width(u)/2))
}
const rangeTo=(u,v)=>edge(front(u),v)
function gap(u,v){
 const r=(p,a)=>(Math.abs(Math.cos(p.a-a))*depth(p)+Math.abs(Math.sin(p.a-a))*width(p))/2
 const d=D(u,v),theta=angle(u,v)
 return Math.max(...[u.a,v.a,u.a+Math.PI/2,v.a+Math.PI/2].map(a=>Math.abs(Math.cos(theta-a))*d-r(u,a)-r(v,a)))
}
const contact=(u,v)=>!u.dead&&!v.dead&&G.links.some(([a,b])=>a===u.id&&b===v.id||b===u.id&&a===v.id)
const engaged=u=>G.links.some(e=>e.includes(u.id))
function detach(u){
 const former=G.links.filter(e=>e.includes(u.id)).flat()
 G.links=G.links.filter(e=>!e.includes(u.id))
 for(const id of former)if(!engaged(G.u[id]))G.u[id].won=false
 u.charged=false;u.won=false
}
const close=u=>enemy(u).some(v=>D(u,v)<=96)
const pinned=u=>u.f===2&&enemy(u).some(v=>cav(v)&&D(v,u)<=96)
const hard=p=>['Village','Fort'].includes(ground(p))
const speed=u=>periodSpeed(u,off(u)?48:gun(u)?u.f===4?6:u.i===17?18:12:T(u)[2]*(u.f===2?.5:1))
const limit=u=>off(u)||u.f===2||u.f===4?1:3
const trained=u=>T(u)[1]===0&&![8,9,21,22,23,24,26,27,31,35].includes(u.i)
// Both the pen strokes and the engine sample the same road segments.
function roadCurves(){
 const curves=[]
 if(G.map===0){
  // Only bridge approaches span both banks. Finish perpendicular to the river.
  for(const b of G.obj){
   const delta=b.y-river(b.x),crossing=!scenario()||Math.abs(delta)<15
   for(const north of [true,false]){
    if(!crossing&&north!==(delta<0))continue
    const edge=north?0:550,dy=edge-b.y
    const shift=clamp(45*Math.sin(G.m+b.x+edge),14-b.x,386-b.x)
    const k=[b.x,b.y,b.x,b.y+dy*.36,b.x+shift,b.y+dy*.74,b.x+shift,edge]
    if(Array.from({length:181},(_,i)=>roadPoint(k,i/180)).some(water)){
     k[4]=k[6]=b.x
     if(Array.from({length:181},(_,i)=>roadPoint(k,i/180)).some(water))continue
    }
    curves.push(k)
   }
  }
  return curves
 }
 if(!G.chart)return G.obj.flatMap(b=>[[b.x-45,-160,b.x+140,171,b.x,b.y-60,b.x,b.y],[b.x,b.y,b.x,430,b.x-114,480,b.x+60,780]])
 const rng=random(Math.imul(G.m+23,2654435761)^G.seed)
 function connect(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1
  let best,score=Infinity
  const bend=(rng()-.5)*50
  for(const offset of [bend,0,55,-55,98,-98]){
   const k=[a.x,a.y,a.x+dx*.33-offset*dy/n,a.y+dy*.33+offset*dx/n,b.x-dx*.26-offset*dy/n,b.y-dy*.26+offset*dx/n,b.x,b.y]
   let cost=Math.abs(offset-bend)
   for(let j=1;j<12;j++){
    const p=roadPoint(k,j/12)
    if(p.x<0||p.x>400||p.y<0||p.y>550)cost+=100
    for(const f of G.land)if(D(p,f)<f.r)cost+=f.k==='Cliff'?200:f.k==='Woods'?18:f.k==='Hill'?3:0
   }
   if(cost<score){best=k;score=cost}
  }
  curves.push(best)
 }
 const places=G.obj.slice().sort((a,b)=>a.x-b.x)
 if(!places.length)return curves
 if(G.map!==0&&G.map!==5)for(let j=1;j<places.length;j++)connect(places[j-1],places[j])
 for(let i=0;i<places.length;i++){
  const b=places[i],x=()=>G.map===5?170+rng()*60:clamp(b.x+(rng()-.5)*190,18,382)
  if(G.map===0||G.map===5||i%2===0||places.length===1)connect({x:x(),y:0},b)
  if(G.map===0||G.map===5||i%2===1||places.length===1||i===places.length-1)connect(b,{x:x(),y:550})
 }
 return curves
}
function roadPoint(k,t){
 const q=1-t,f=j=>k[j]*q**3+3*k[j+2]*t*q*q+3*k[j+4]*q*t*t+k[j+6]*t**3
 return {x:f(0),y:f(1)}
}
function roads(){
 G.curves=roadCurves()
 G.roads=G.curves.flatMap(k=>Array.from({length:91},(_,i)=>roadPoint(k,i/90)))
}
const road=p=>!water(p)&&G.roads.some(r=>Math.abs(p.y-r.y)<8&&Math.abs(p.x-r.x)<7)
function passable(p){
 if(p.x<10||p.x>390||p.y<10||p.y>540||water(p)||ground(p)==='Cliff')return false
 if(off(p))return true
 if(ground(p)==='Woods'&&!(era(9)&&tag(p,'local')&&T(p)[1]===0)&&p.f!==3&&!road(p)&&!(era(4)&&T(p)[1]===0))return false
 return !hard(p)||T(p)[1]===0||road(p)
}
function overlaps(p,v){
 if(v.id===p.id||D(p,v)>51)return false
 return off(p)||off(v)?D(p,v)<17:gap(p,v)<-.001
}
function fits(p,all=live()){
 if(!passable(p))return false
 const building=!off(p)&&hard(p)?G.land.find(b=>D(b,p)<b.r):null
 return !all.some(v=>overlaps(p,v)||building&&v.id!==p.id&&!off(v)&&D(v,building)<building.r)
}
function deploy(){
 let placed=[]
 for(let u of live().sort((a,b)=>(a.at||1)-(b.at||1))){
  if(!fits(u,placed)){
   let found=false
   for(let r=4;r<600&&!found;r+=5)for(let j=0;j<32;j++){
    let p=project(u,j*Math.PI/16,r)
    if(fits({...u,...p},placed)){Object.assign(u,p);found=true;break}
   }
   detach(u)
  }
  placed.push(u)
 }
}
function beginTurn(){
 for(const u of side(G.s))delete u.revealedByFire
 G.generalWing=null;G.active=null;G.ordered=false;G.usedSupport=[];G.general=true
 for(let u of live()){u.done=false;u.closed=false;u.reacted=false;u.charged=false;u.attached=null;u.initial=!off(u)&&close(u)}
}
// Keep resolved positions and special scoring in pre-revision saves.
// Continue old campaigns on the closest surviving Virginia route.
function routeInfo(r){
 return r.continuation||campaigns[r.index]
}
function migrateCivil(){
 const extras={17:{train:1},20:{raid:1},22:{train:0},23:{fog:true},24:{link:true},27:{raid:0,guardBonus:1},30:{raid:0},39:{train:0},42:{link:true}}
 G.variant={labels:G.obj.map(b=>b.name),...extras[G.m]}
 const r=G.route
 if(!r)return
 const ids=r.index<2?[19,37,21,38,39,40]:[23,43,25,26,28,41,42,45]
 const lengths=[5,11,10,4,13,6]
 const order=[16,17,18,19,20,37,21,38,39,22,40,24,23,43,25,26,27,28,44,29,41,30,42,45]
 const next=ids.filter(id=>order.indexOf(id)>order.indexOf(G.m)).slice(0,Math.max(0,lengths[r.index]-r.stage-1))
 r.continuation=['Virginia · saved campaign',r.index<2?'1862':'1864',[...Array(r.stage).fill(null),G.m,...next]]
}
function clearSpentFirePenalties(w,round){
 if(w.jamAt<=round){w.jam=false;delete w.jamAt}
 if(w.loadAt<=round){w.reload=false;delete w.loadAt}
}
function upgrade(){
 if(!G)return
 if(era(17)){
  for(const u of G.u)u.camel=camelTypes.has(u.i)
  // Repair only unplayed opening orders in saves from before the water check.
  if(scenario()?.extended&&G.t===1&&!G.s&&!G.p&&!G.log?.length){
   for(const u of troops(0))u.fatigue=!nearWaterObjective(u)
  }
 }
 if(!G.edition){
  if(G.war===13&&G.m>=16&&G.m<=45)migrateCivil()
  G.edition=34
 }
 // Older saves can retain a penalty after the unit missed its Fire phase.
 for(const w of G.u){
  const completed=w.s<G.s||w.s===G.s&&G.p===2
  clearSpentFirePenalties(w,completed?G.t:G.t-1)
 }
 const legacy=!G.links
 if(!G.turnAssignment){G.generalWing=null;G.turnAssignment=true}
 if(G.m===10)G.goal=missions[10][3]
 G.morale??=1
 if(!G.passFixed){
  if(G.map===5&&G.obj.some(b=>ground(b)==='Cliff'))placePassObjectives()
  G.passFixed=true
 }
 G.links??=[]
 for(const u of G.u)if(!engaged(u)||u.charged)u.won=false
 G.usedSupport??=[];roads()
 if(legacy){G.general=false;G.ordered=true;G.active=null;deploy()}
 // Older completed battles marked a withdrawing army's entire roster broken.
 // Only the review's recorded brigade breaks establish actual replacements.
 if(G.win&&G.review&&!G.withdrawn&&/collapsed$/.test(G.reason)){
  G.withdrawn=teams.map(team=>G.reason==='Both armies collapsed'||G.reason===team+' army collapsed')
  if(G.morale===0)for(const u of G.u){
   if(G.withdrawn[u.s]&&u.broken&&!G.review.events.some(([,event])=>event===teams[u.s]+' brigade '+u.b+' broke'))delete u.broken
  }
  recordRound()
 }
}
function rating(u){return groupRating([u])}
function groupRating(group,kind='move'){
 const c=chief(group[0])
 const distance=Math.max(...group.map(u=>has(u,'Scout')||era(0)&&u.i===2||era(10)&&u.i===11||u.f===3&&(era(14,15)||era(8)&&tag(u,'local'))?0:Math.floor(D(u,c)/(G.m===23?64:96))))
 const bonus=u=>[5,6].includes(u.f)?road(u)?2:1:Number(u.f===1)
 return clamp(c.staff-Number(G.m===28&&!c.s&&group.length>1)+periodStaff(group,kind)+Number(assisted(c))-distance-Number(group.some(close))+Math.min(...group.map(bonus))+Number(group.every(u=>has(u,'Reliable'))),5,10)
}
function path(u,d,charge=null,retreat=false){
 const n=D(u,d),out=[],all=live(),foes=all.filter(v=>!off(v)&&v.s!==u.s)
 const a=angle(u,d),cos=Math.cos(a-u.a),back=retreat||cos<-.707
 let cost=0,inside=hard(u)
 for(let j=1;j<=Math.ceil(n);j++){
  const p={...u,...project(u,a,Math.min(n,j)),a:back?u.a:a}
  if(!passable(p))break
  if(!off(u)&&!retreat&&Math.abs(cos)<.707&&foes.some(v=>D(p,v)<=96||D(u,v)<=96))break
  if(charge&&gap(p,charge)<=0)break
  if(!off(u)&&foes.some(v=>v!==charge&&overlaps(p,v)))break
  cost+=Math.min(1,n-j+1)*(ground(p)==='Woods'&&!road(p)&&!(era(9)&&tag(u,'local'))&&!(irregular(u)&&(era(4)||tag(u,'hill')||tag(u,'local')))||era(8,9)&&ground(p)==='Hill'&&!tag(u,'hill')?2:1)
  if(!inside&&hard(p)&&!off(u)){
   if(scenario()?.urban){
    const b=G.land.find(b=>D(b,p)<b.r)
    if(Math.min(Math.abs(p.x-b.x),Math.abs(p.y-b.y))>15)break
   }
   cost+=48
  }
  inside=hard(p)
  if(fits(p,all))out.push({x:p.x,y:p.y,a:p.a,cost})
 }
 return out
}
function sight(u,v){
 const p=front(u),n=D(p,v),a=angle(p,v),lob=[19,30].includes(u.i),high=ground(u)==='Hill'
 for(let i=3;i<n-3;i+=3){
  let k=ground(project(p,a,i))
  if(k==='Cliff'||!lob&&(k==='Hill'&&!high&&ground(v)!=='Hill'||['Woods','Village','Fort'].includes(k)&&i>32&&n-i>32))return false
 }
 return !live().some(w=>{
  if(w===u||w===v||off(w))return false
  const t=D(p,w)*Math.cos(angle(p,w)-a)
  return t>0&&t<n&&edge(project(p,a,t),w)<1&&!(lob||high&&gun(u)&&t>48&&n-t>48)
 })
}
const unclear=v=>v.f===3||v.f===4||coverAt(v)
function firingArc(u,v){return streetArc(u,v)&&([2,3].includes(u.f)||hard(u)||arc(u,v)>=.707)}
function targets(u){
 if(off(u)||u.dead)return []
 if(G.p===2)return enemy(u).filter(v=>contact(u,v))
 if(!stocked(u)||engaged(u)||!T(u)[4]||[5,6].includes(u.f))return []
 const choices=enemy(u).filter(v=>!concealed(v)&&firingArc(u,v)&&rangeTo(u,v)<=sightLimit()*8&&!engaged(v)&&rangeTo(u,v)<=8*T(u)[5]&&sight(u,v)).sort((a,b)=>rangeTo(u,a)-rangeTo(u,b))
 let first=choices.find(v=>!unclear(v))
 if(!first||gun(u)&&rangeTo(u,first)>T(u)[5]*4)return choices
 return choices.filter(v=>rangeTo(u,v)<=rangeTo(u,first)+.01)
}
function ready(u){
 if(G.win||u.dead||u.done||u.s!==G.s||u.at>G.t)return false
 if(G.p)return targets(u).length>0
 if(G.lead)return G.lead.id===u.id
 if(off(u))return !u.broken
 if(u.broken)return !engaged(u)&&!pinned(u)&&u.f!==2&&!hard(u)&&!close(u)
 return !u.broken&&!engaged(u)&&!pinned(u)&&(!u.dis||u.initial&&!G.ordered)&&!chief(u).closed
}
function note(s){G.log.unshift(G.t+' · '+teams[G.s]+' · '+s);G.log.length=Math.min(140,G.log.length)}
function resolve(title,msg,dice=[]){note(title+' '+msg);return {title,msg,dice}}
function rout(u){if(u.dead)return;detach(u);u.dead=true;if(scenario()?.costly&&!off(u))G.score[1-u.s]+=2;if(G.m===10&&u.s&&gun(u))G.score[0]+=3;if(G.m===9&&!off(u))G.score[1-u.s]++;note(label(u)+' routed')}
function check(final=false){
 for(let c of (final?live():side(G.s)).filter(off)){
  const reg=G.u.filter(u=>!off(u)&&u.s===c.s&&u.b===c.b&&u.at<=G.t)
  let counted=reg.filter(u=>!gun(u)&&T(u)[7]>1)
  if(counted.length*2<reg.length)counted=reg
  const depleted=counted.filter(u=>u.dead||shaken(u)).length
  const exhausted=G.morale===2
   ? depleted*4>=3*counted.length && counted.filter(u=>u.dead).length*2>=counted.length && !G.u.some(u=>u.s===c.s&&u.b===c.b&&!off(u)&&u.at>G.t&&!u.dead)
   : depleted>=(counted.length===2?2:Math.ceil(counted.length/2))
  if(counted.length&&exhausted){
   if(!c.broken)G.review?.events.push([G.t,teams[c.s]+' brigade '+c.b+' broke'])
   if(!c.broken)note('Brigade '+c.b+' breaks and withdraws')
   c.broken=true
   G.u.filter(u=>u.s===c.s&&u.b===c.b).forEach(u=>u.broken=true)
  }
 }
 const intact=[0,1].map(s=>{
  const army=G.u.filter(u=>u.s===s),leaders=army.filter(off)
  if(!G.morale&&leaders.filter(c=>c.broken).length*2>=leaders.length){
   return false
  }
  return army.some(u=>!off(u)&&!u.dead&&!u.broken)
 })
 if(!intact.every(Boolean)&&!(G.morale===2&&G.t===G.n)){
  // Army withdrawal ends objective control without breaking intact brigades.
  G.withdrawn=intact.map(ok=>!ok)
  G.win=intact[0]===intact[1]?'Draw':teams[+intact[1]]+' wins'
  G.reason=intact[0]===intact[1]?'Both armies collapsed':teams[+intact[0]]+' army collapsed'
  recordRound()
 }
}
function withdraw(u,dir=u.a+Math.PI,clean=false){
 const n=8*speed(u)
 for(let f of [1,2]){
  const last=path(u,project(u,dir,n*f),null,true).at(-1)
  if(last&&D(last,u)>=n*f-.01){detach(u);u.dug=u.prone=u.hidden=false;u.x=last.x;u.y=last.y;if(u.f===6&&fits({...u,f:0})){u.f=0;u.dis=true}if(!clean||f===2)u.dis=true;return true}
 }
 rout(u);return false
}
function harm(v,n){
 if(G.review&&!off(v))G.review.loss[v.s][gun(v)?2:cav(v)?1:0]+=n
 const max=T(v)[7]
 v.excess=(v.excess||0)+Math.max(0,v.h+n-max)
 v.h=Math.min(max,v.h+n)
}
function testMorale(v,reason,art=false,dir=retirementDirection(v)){
 const excess=v.excess||0;v.excess=0
 const steady=has(v,'Steady')&&!v.steady
 if(steady)v.steady=true
 const r=steady?12:die()+die()-excess-Number(!!v.dis)-Number(art)
 let melee=reason!=='fire',out='holds'
 if(r<=4||gun(v)&&(melee||r<=6)){rout(v);out='routs'}
 else if(r===5||melee&&(r===6||cav(v))){
  if(v.f===2||hard(v))out='holds position'
  else out=withdraw(v,dir,r>=7&&cav(v))?'retires':'trapped and routed'
 }
 const msg=label(v)+(steady?' · Disciplined':'')+' · '+reason+' '+r+' · '+out;note(msg);return msg
}
function settleFire(){
 let msgs=[]
 for(let v of troops(1-G.s)){
  if(v.excess||v.waver)msgs.push(testMorale(v,'fire',v.artHit))
  v.waver=v.artHit=false
 }
 return msgs
}
const batteryDice=(u,v)=>rangeTo(u,v)<=48?3:rangeTo(u,v)<=T(u)[5]*4?2:1
function enfilading(u,v){
 const long=gun(u)&&rangeTo(u,v)>T(u)[5]*4
 return u.f!==3&&![19,30].includes(u.i)&&[0,1,6].includes(v.f)&&!hard(v)&&(v.f===6?Math.abs(arc(v,u))>.707:Math.abs(arc(v,u))<.707)&&!long
}
function attackPool(u,v,melee,charge=false,green=0){
 const dist=rangeTo(u,v),art=gun(u),long=art&&dist>T(u)[5]*4
 const enfilade=!melee&&enfilading(u,v)
 const anglePenalty=melee&&u.f!==2&&!hard(u)&&arc(u,v)<.707
 let n=melee?T(u)[3]:art?batteryDice(u,v):T(u)[4]
 if(u.f===2||hard(u))n=melee?2:Math.min(n,u.f===2?1:2)
 if(!melee&&u.f===1||melee&&u.f===6)n=1
 if(!melee&&!u.fired&&has(u,'First'))n++
 n=Math.max(1,n+green)+Number(assisted(u))
 if(u.f===5||!melee&&(!T(u)[4]||u.f===6))n=0
 let need=4+Number(!!u.dis||shaken(u))
 if(melee)need+=Number(anglePenalty)+Number(u.f===3)-Number(charge)-Number(!charge&&!!u.won&&contact(u,v))
 else need+=Number(v.f===3||v.f===4)+Number(long)-Number(dist<=48||u.f===3)-Number(art&&[1,2,6].includes(v.f))
 let goal=T(v)[6]+2*Number(v.f===6)-Number(v.f===1&&!art)
 if(!melee)goal+=(art?(long?1:2):0)-(hard(v)?2:Number(ground(v)==='Woods'))
 if(charge&&has(u,'Lance'))goal+=cav(v)?1:2
 let retries=enfilade||charge&&has(u,'Ferocious')?n:Number(assisted(u))+Number(has(u,'Marksman')&&!melee)
 ;({n,need,goal,retries}=periodPool(u,v,melee,charge,n,need,goal,retries,dist))
 return {n,goal:clamp(goal,2,6),need:clamp(need,2,6),retries,stubborn:has(v,'Stubborn')}
}
function zeroChance({n,goal,need,retries,stubborn}){
 // Track only branches with no damage. A successful save preserves Stubborn.
 const miss=(need-1)/6, save=(7-goal)/6
 const memo=new Map()
 function zero(left,re,st){
  if(!left)return 1
  let key=[left,re,st].join()
  if(memo.has(key))return memo.get(key)
  function onHit(r){return save*zero(left-1,r,st)+(st?(1-save)*save*zero(left-1,r,false):0)}
  let onMiss=re?miss*zero(left-1,re-1,st)+(1-miss)*onHit(re-1):zero(left-1,re,st)
  let z=miss*onMiss+(1-miss)*onHit(re)
  memo.set(key,z);return z
 }
 return zero(n,retries,stubborn)
}
function strikeForecast(u,v,melee){
 const shifts=!u.used&&has(u,'Green')?[-1,1]:[0]
 const pools=shifts.map(g=>attackPool(u,v,melee,melee&&u.charged===v.id+1,g))
 const odds=1-pools.reduce((sum,p)=>sum+zeroChance(p),0)/pools.length
 const {need,goal}=pools[0]
 return [...new Set(pools.map(p=>p.n))].join(' or ')+' dice · Hit '+need+'+ · Save '+goal+'+<br>'+Math.round(100*odds)+'% chance of damage'
}
function roll(u,v,melee,charge=false){
 const green=!u.used&&has(u,'Green')?(die()>3?1:-1):0
 let {n,goal,need,retries,stubborn}=attackPool(u,v,melee,charge,green)
 if(charge)u.firstCharge=true
 u.hidden=false
 if(!melee){
  if(scenario()?.fog)u.revealedByFire=true
  u.fired=true
  if(u.ammo!=null)u.ammo=Math.max(0,u.ammo-(u.repeat?2:1))
  if(era(5)&&T(u)[5]===24){u.loadAt=G.t+Number(u.s===G.s||u.s===0);u.reload=true}
 }
 u.used=true
 let h=0,six=false,attacks=[],saves=[]
 function test(target,retry,record){
  const initial=die(),again=initial<target&&retry
  const final=again?die():initial
  record.push(again?initial+'→'+final:String(final))
  return {again,final}
 }
 for(let j=0;j<n;j++){
  let a=test(need,retries>0,attacks)
  if(a.again)retries--
  if(a.final===6)six=true
  if(a.final<need)continue
  let b=test(goal,stubborn,saves)
  if(b.again)stubborn=false
  if(b.final<goal)h++
 }
 if(!melee&&u.mg&&attacks.some(x=>x.startsWith('1'))){u.jam=true;u.jamAt=G.t+Number(u.s===G.s||u.s===0);note(label(u)+' jammed')}
 if(!melee&&gun(u)&&era(11,15)&&saves.length)six=true
 return {n,h,six,need,goal,attacks,saves}
}
function summary(a){
 const hits=a.saves.length
 return a.h+' damage · '+hits+' hit'+(hits===1?'':'s')+' · '+(hits-a.h)+' saved<br>Hit '+a.need+'+ &nbsp; '+a.attacks.join(' ')+(hits?'<br>Save '+a.goal+'+ &nbsp; '+a.saves.join(' '):'')+(a.suppressed?'<br>Suppressed · misses next Fire phase':'')
}
let lastVolley=null
function shoot(u,v){
 if(G.p!==1||!ready(u)||!targets(u).includes(v))return {title:'Unavailable',msg:'No legal shot.'}
 lastVolley=[u.id,v.id]
 const a=roll(u,v,false);u.done=true
 const fresh=a.six&&!v.dis
 theatreHit(u,v,a)
 if(a.six)v.dis=true
 harm(v,a.h)
 if(a.h&&gun(u))v.artHit=true
 if(a.h&&has(v,'Wavering'))v.waver=true
 return resolve('Volley',unitName(u)+' vs '+unitName(v)+'<br>'+summary(a)+(a.six?fresh?'<br>Disordered · no normal orders':'<br>Already Disordered':'')+(v.excess||v.waver?'<br>Morale test after fire':shaken(v)?'<br>Unsteady':''))
}
function engagement(u){
 let ids=new Set([u.id])
 for(let id of ids)for(let e of G.links)if(e.includes(id))e.forEach(x=>ids.add(x))
 return [...ids].map(i=>G.u[i])
}
// Quarters are relative to the regiment's facing, not the screen.
function quarter(u,w){
 const f=arc(u,w)
 return f>.707?'front':f<-.707?'rear':Math.sin(angle(u,w)-u.a)>0?'right':'left'
}
function retirementDirection(u){
 const sectors=new Set(enemy(u).filter(v=>contact(u,v)).map(v=>quarter(u,v)))
 const only=sectors.size===1?[...sectors][0]:'front'
 return u.a+({rear:0,left:Math.PI/2,right:-Math.PI/2,front:Math.PI})[only]
}
function supportPlan(units){
 const potential=new Map(),slots=[]
 for(const u of units){
  if(gun(u)||[2,3].includes(u.f)||hard(u)||enemy(u).some(v=>contact(u,v)&&quarter(u,v)!=='front'))continue
  const covered=new Set(units.filter(v=>v!==u).map(v=>quarter(u,v)))
  const zones=new Map()
  for(const w of troops(u.s)){
   if(w===u||units.includes(w)||engaged(w)||w.broken||[5,6].includes(w.f)||gap(u,w)>48)continue
   const zone=quarter(u,w)
   if(zone==='front'||zone!=='rear'&&covered.has(zone))continue
   if(!potential.has(w.id))potential.set(w.id,[])
   potential.get(w.id).push(u)
   if(G.usedSupport.includes(w.id))continue
   if(!zones.has(zone))zones.set(zone,[])
   zones.get(zone).push(w.id)
  }
  slots.push(...zones.values())
 }
 // Choose distinct supporters without wasting one that can cover two sectors.
 const assigned=new Map()
 function fill(slot,seen){
  for(const id of slot){
   if(seen.has(id))continue
   seen.add(id)
   if(!assigned.has(id)||fill(assigned.get(id),seen)){assigned.set(id,slot);return true}
  }
  return false
 }
 for(const slot of slots)fill(slot,new Set())
 return {ids:[...assigned.keys()],potential}
}
function supports(units){return supportPlan(units).ids}
function meleeRound(u,v){
 if(G.p!==2||!ready(u)||!contact(u,v))return {title:'Unavailable',msg:'No pending contact.'}
 const units=engagement(u),groups=[0,1].map(s=>units.filter(w=>w.s===s)),plans=groups.map(supportPlan),sup=plans.map(p=>p.ids)
 const away=new Map(units.map(w=>[w,retirementDirection(w)]))
 let score=sup.map(x=>x.length),loss={},details=[]
 for(let w of units){
  const choices=enemy(w).filter(x=>contact(w,x))
  const target=w===u?v:choices.sort((a,b)=>arc(w,b)-arc(w,a))[0]
  const charge=w.charged===target.id+1
  const a=roll(w,target,true,charge)
  if(a.h&&scenario()?.extended)w.proven=true
  loss[target.id]=(loss[target.id]||0)+a.h
  score[w.s]+=a.h
  if(era(16)&&scenario()?.extended&&w.band&&charge&&units.some(t=>t!==w&&t.s===w.s&&contact(t,target)&&quarter(target,t)!==quarter(target,w)))score[w.s]++
  if(charge&&has(w,'Heavy'))score[w.s]+=Math.ceil(die()/2)
  if(w.f===2&&choices.some(cav)&&!choices.some(x=>T(x)[1]===0))score[w.s]+=3
  if(hard(w))score[w.s]+=era(9,12)?3:2
  if(era(17)&&w.f===2&&nearFriend(w,x=>x.f===2))score[w.s]++
  details.push(teams[w.s]+' '+unitName(w)+' · '+summary(a))
 }
 for(let w of units){w.done=true;w.charged=false;harm(w,loss[w.id]||0)}
 for(let s of [0,1]){
  G.usedSupport.push(...sup[s])
  const won=score[s]>score[1-s],lost=score[s]<score[1-s]
  for(let w of groups[s]){
   w.won=won&&engaged(w)
   if(w.f===5){rout(w);details.push(label(w)+' lost in transport')}
   else if(lost||!won&&shaken(w)||loss[w.id]&&has(w,'Wavering'))details.push(testMorale(w,'melee',false,away.get(w)))
   else {
    w.excess=0
    if(!won&&cav(w))details.push(label(w)+(withdraw(w,away.get(w),true)?' retires on draw':' trapped and routed'))
   }
  }
  for(const [id,friends] of plans[s].potential){
   const unit=G.u[id]
   if(friends.some(w=>w.dead&&(T(unit)[7]===1||gun(unit)||!gun(w)&&T(w)[7]>1)))
    details.push(testMorale(unit,'support'))
  }
 }
 if(era(3,7))for(const w of units)if(score[w.s]>score[1-w.s]&&!w.dead&&!engaged(w)&&cav(w)&&!shaken(w)&&!w.dis){
  const q=path(w,project(w,w.a,48)).at(-1)
  if(q){w.x=q.x;w.y=q.y;details.push(label(w)+' pursued')}
 }
 return resolve('Blue '+score[0]+' · Red '+score[1],'Support · Blue +'+sup[0].length+' / Red +'+sup[1].length+'<br>'+details.join('<br>'))
}
function groupFor(u){
 let g=[u]
 for(let a of g)for(let v of troops(u.s))if(!g.includes(v)&&v.b===u.b&&ready(v)&&gap(a,v)<=48&&!v.dis&&v.f!==2&&v.f!==4)g.push(v)
 return g
}
function moveCount(total,staff,unreliable=false){
 if(total>staff||unreliable&&total===staff)return 0
 return clamp(staff-total,1,3)
}
function allowance(total,staff,u,kind){
 let earned=moveCount(total,staff,has(u,'Unreliable'))
 if(total>staff&&total!==12&&['move','group'].includes(kind)&&([2,5,6].includes(u.f)||has(u,'Drilled')))earned=1
 return Math.min(limit(u),earned)
}
function odds(group,kind,need){
 const r=groupRating(group,kind)
 let count=0,rerolls=0
 for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){
  if(kind==='follow'||kind==='rally'?a+b<=r:allowance(a+b,r,group[0],kind)>=need)count++
  if(a+b>r&&a+b<12&&G.general&&G.generalWing===group[0].b)rerolls++
 }
 const first=Number(!['follow','rally'].includes(kind)&&allowance(r+1,r,group[0],kind)>=need)
 return Math.round(100*(count+rerolls*(count/36-first))/36)
}
function formsFor(u){
 return (gun(u)?[4,5]:cav(u)?[0,6]:[0,1,2,3,6]).filter(f=>(f!==1||!era(0,1,2,3,4)&&!u.band)&&(f!==2||allowSquare(u))&&f!==u.f&&fits({...u,f}))
}
function canRally(c,u){
 return off(c)&&!c.closed&&ready(c)&&u.b===c.b&&u.s===c.s&&!off(u)&&!u.done&&!u.dead&&u.at<=G.t&&!u.dis&&!engaged(u)&&!u.broken&&u.h>=2&&D(c,u)<=96
}
function canLead(u){
 const c=chief(u)
 return !off(u)&&ready(u)&&!G.lead&&!u.dis&&!u.broken&&!c.done&&!c.closed&&!gun(u)&&u.f!==2&&D(c,u)<=96
}
function join(c,u){
 c.attached=u.id
 let a=angle(u,c)
 for(let j=0;j<16;j++){
  let p=project(u,a+j*Math.PI/8,24)
  if(fits({...c,...p})){Object.assign(c,p);break}
 }
}
function screenTarget(u,d){
 if(d.f===3||d.f===6||gun(d)||hard(d))return true
 return arc(d,u)<.707&&enemy(d).some(w=>contact(d,w)&&arc(d,w)>=.707)
}
// A defended building can be attacked at its perimeter without occupying it.
function chargeGap(u,d){
 const g=gap(u,d)
 if(!hard(d))return g
 const b=G.land.find(b=>D(b,d)<b.r)
 return Math.min(g,D(b,u)-b.r)
}
function chargeRoute(u,d){
 if(!d||concealed(d)||off(d)||u.s===d.s||gun(u)||off(u)||u.dis||shaken(u)||engaged(u)||[2,6].includes(u.f)||u.f===3&&!screenTarget(u,d)||cav(u)&&hard(d)||arc(u,d)<.707||rangeTo(u,d)>sightLimit()*8||!sight(u,d))return null
 const q=path(u,d,d).at(-1)
 if(!q||chargeGap({...u,...q},d)>1.1||q.cost>speed(u)*24)return null
 for(let j=1;j<D(q,d);j++){
  const test=project(q,angle(q,d),j)
  if(water(test)||ground(test)==='Cliff')return null
 }
 return q
}
function responses(u,v){
 if(engaged(v))return ['Hold']
 if(!v.broken&&cav(u)&&T(v)[1]===0&&allowSquare(v)&&trained(v)&&arc(v,u)>.707&&!hard(v)&&v.f!==2&&fits({...v,f:2},live().filter(w=>w!==u)))return ['Square']
 const options=[]
 if(stocked(v)&&firingArc(v,u)&&!v.reacted&&T(v)[4]&&![5,6].includes(v.f))options.push('Fire')
 if(!v.dis&&!v.reacted&&!shaken(v)&&!v.broken&&![5,6].includes(v.f)){
  if(cav(v)&&arc(v,u)>.707)options.push('Countercharge')
  if(!hard(v)&&(cav(v)||v.f===3))options.push('Evade')
  if(v.f!==2&&!hard(v)&&arc(v,u)<.707&&!gun(v)&&fits({...v,a:angle(v,u)}))options.push('Turn')
 }
 return [...options,'Hold']
}
function reaction(choice){
 let {att,def,msg,dice}=G.pending,u=G.u[att],v=G.u[def]
 G.pending=null
 if(!responses(u,v).includes(choice))choice='Hold'
 if(choice==='Square'){
  v.reacted=true
  const total=die()+die()
  if(total!==2){
   // A deeper square can push the charging counter into its own second rank.
   const prior=v.f
   v.f=2
   let pos=null
   for(let n=0;n<=12&&!pos;n++){
    const candidate={...u,...project(u,angle(v,u),n)}
    if(gap(candidate,v)>=0&&fits(candidate))pos=candidate
   }
   if(pos)Object.assign(u,pos)
   else v.f=prior
  }
  if(total===2||total===12)v.dis=true
  msg+='<br>Square roll '+total+(total===2?' · Failed':v.f===2?' · Formed':' · No room to form')
 }else if(choice!=='Hold'){
  v.reacted=true;msg+='<br>'+choice
  if(choice==='Fire'){
   const wasDisordered=u.dis,a=roll(v,u,false);theatreHit(v,u,a);harm(u,a.h);if(a.six){msg+=wasDisordered?'<br>Already Disordered':'<br>Disordered by defensive fire';u.dis=true}
   msg+='<br>'+summary(a)
   if(shaken(u)||gun(v)&&a.h||a.h&&has(u,'Wavering'))msg+='<br>'+testMorale(u,'defensive fire',gun(v))
  }else if(choice==='Evade'){
   let q=path(v,project(v,angle(u,v),speed(v)*8),null,true).at(-1)
   if(q&&D(q,v)>16){v.x=q.x;v.y=q.y;v.dug=v.prone=v.hidden=false;v.dis=true;return resolve('Evaded',msg,dice)}
  }else if(choice==='Turn')v.a=angle(v,u)
 }
 if(u.dead||chargeGap(u,v)>2||cav(u)&&v.f===2&&!v.dis&&!shaken(v)){
  const stop=path(u,project(u,angle(v,u),24),null,true).at(-1)
  if(!u.dead&&stop&&gap(u,v)<2){u.x=stop.x;u.y=stop.y}
  return resolve('Charge stopped',msg,dice)
 }
 G.links.push([u.id,v.id]);u.charged=v.id+1
 if(choice==='Countercharge'){
  v.charged=u.id+1
  if(!cav(u)){u.dis=true;u.charged=false;msg+='<br>Infantry Disordered by countercharge'}
 }
 if(cav(u)&&v.f===2)u.charged=false
 return resolve('In contact',msg+'<br>Combat resolves in Melee.',dice)
}
function invalid(msg){return {title:'Order unavailable',msg,invalid:true}}
function order(u,d,kind='move',arg){
 if(G.p||!ready(u)||G.pending)return invalid('Select a ready unit.')
 if(fieldActions(u).includes(kind))return fieldAction(u,kind)
 if(u.broken){
  if(kind!=='retire'&&kind!=='hold')return invalid('Hold or retire.')
  u.done=true
  if(kind==='retire')retireBroken(u)
  return resolve('Broken brigade',label(u)+(u.dead?' left the field':kind==='hold'?' holds':' · retirement attempted'))
 }
 const led=!!G.lead
 if(led&&kind==='finish'){G.lead=null;u.done=true;return resolve('Lead',label(u)+' halted')}
 if(led&&!['move','face','form','charge'].includes(kind))return invalid('Finish this order first.')
 const follow=kind==='follow',rally=kind==='rally',charge=kind==='charge',form=kind==='form',face=kind==='face',brigade=kind==='group'
 const free=led||off(u)&&!rally||kind==='initiative'||!G.ordered&&u.initial&&(form||charge&&chargeRoute(u,d)?.cost<=8*speed(u))
 if(off(u)&&!rally&&kind!=='move'||rally&&!canRally(u,arg)||kind==='initiative'&&(!u.initial||G.ordered))return invalid('This action is unavailable.')
 if(follow&&!canLead(u))return invalid('The officer must be free and within 12″.')
 if(u.dis&&kind!=='initiative'||form&&!formsFor(u).includes(arg)||brigade&&(u.f===2||u.f===4))return invalid('Check formation and Disorder.')
 if(led&&charge&&chargeRoute(u,d)?.cost>G.lead.left*8*speed(u))return invalid('Too far to charge.')
 if(charge&&!chargeRoute(u,d))return invalid('No clear charge route.')
 if((face||charge)&&shaken(u))return invalid('Unsteady troops cannot turn or charge.')
 if(face&&(!fits({...u,a:angle(u,d)})||u.f===2))return invalid('No room to turn.')
 if(!form&&!face&&!rally&&(u.f===2||u.dis)&&arc(u,d)>-.707)return invalid('Retire through the rear sector.')
 const group=brigade?groupFor(u):[u],r=groupRating(rally?[arg]:group,kind)
 if(!free){
  if(G.active&&G.active!==u.b){let prev=side(u.s).find(c=>off(c)&&c.b===G.active);if(prev)prev.closed=true}
  G.active=u.b;G.ordered=true
 }
 const dice=free?[]:[die(),die()]
 let sum=free?0:dice[0]+dice[1],msg=label(u)
 if(!free&&sum>r&&sum!==12&&G.general&&G.generalWing===u.b){
  G.general=false;msg+=' · General rerolls '+sum;dice.splice(0,2,die(),die());sum=dice[0]+dice[1]
 }
 if(!free)msg+=' · '+sum+' vs '+r
 if(G.review&&!free)G.review.orders[u.s][Number(sum>r)]++
 if(G.assessment&&!u.s&&!free){G.assessment.orders++;if(sum<=r)G.assessment.passed++}
 const failed=sum>r,blunder=sum===12,c=chief(u)
 if(failed&&(!assisted(u)||blunder))c.closed=true
 if(rally){
  c.closed=c.done=true;arg.done=true
  if(!failed){arg.h--;join(c,arg);msg+='<br>'+label(arg)+' recovered one casualty'}
  return resolve(failed?'Rally failed':'Rallied',msg,dice)
 }
 if(follow){
  c.done=c.closed=true
  if(failed){u.done=true;return resolve('Lead failed',msg,dice)}
  G.lead={id:u.id,left:3}
  join(c,u)
  return resolve('Lead',msg+' · Three moves available',dice)
 }
 if(off(u))c.closed=true
 const dx=d.x-u.x,dy=d.y-u.y
 let title=form?'Reformed':face?'Turned':brigade?'Brigade move':'Advance',moved=0
 let blunderRoll=blunder?die():0
 if(blunder)msg+='<br>Mishap '+blunderRoll+' · '+(blunderRoll<3?'Fall back':blunderRoll<5?'Halt':'Surge forward')
 group.sort((a,b)=>(b.x-a.x)*dx+(b.y-a.y)*dy)
 const start=group.map(w=>({...w}))
 for(let w of group){
  w.done=true
  let m=led?Math.min(G.lead.left,limit(w)):free?1:allowance(sum,r,w,kind)
  if(blunder){w.dis=true;m=blunderRoll<3||blunderRoll>=5?1:0}
  if(!m)continue
  if(form&&!blunder){w.f=arg;msg+=' · '+forms[arg];moved++;continue}
  if(face&&!blunder){w.a=angle(w,d);moved++;continue}
  const end=blunder?project(w,w.a+(blunderRoll<3?Math.PI:0),speed(w)*8):{x:w.x+dx,y:w.y+dy}
  const q=path(w,end,charge&&!blunder?d:null).filter(p=>p.cost<=m*speed(w)*8).at(-1)
  if(!q)continue
  if(kind==='initiative'&&w.dis)w.retreating=true
  if(G.specific||scenario()){w.marched=true;w.dug=w.hidden=w.prone=false
   if((era(13,17)||scenario()?.strain)&&q.cost>speed(w)*8&&!w.camel)w.tired=true}
  let length=D(w,q);w.a=q.a;w.x=q.x;w.y=q.y;moved++
  if(!brigade){
   msg+='<br>'+m+' move'+(m===1?'':'s')+' available · '+(length/8).toFixed(1)+'″ traveled'
   title=D(w,end)<.001?'Arrived':'Partial move'
  }
  if(led){
   G.lead.left-=Math.max(0,Math.ceil(q.cost/(8*speed(w)))-1)
   join(c,u)
  }
  if(charge&&!blunder&&chargeGap(w,d)<=1.1){
   G.lead=null;G.pending={att:u.id,def:d.id,msg,dice}
   const opts=responses(u,d)
   if(!G.interactive||opts.length===1||G.ai&&d.s===1)return reaction(defensiveChoice(u,d,opts))
   return {pending:true}
  }
 }
 if(brigade){
  let connected=[group[0]]
  for(let a of connected)for(let b of group)if(!connected.includes(b)&&gap(a,b)<=48)connected.push(b)
  if(connected.length!==group.length){group.forEach((w,i)=>{Object.assign(w,start[i]);w.done=true;if(blunder)w.dis=true});moved=0;msg+='<br>Held to preserve cohesion'}
  msg+='<br>'+moved+' of '+group.length+' advanced'
 }
 if(led){
  if(moved)G.lead.left--
  if(G.lead.left<=0||pinned(u))G.lead=null
  else {u.done=false;msg+='<br>Lead · Moves left '+G.lead.left}
 }
 if(c.closed)msg+='<br>Brigade orders closed'
 const outcome=resolve(blunder?'Mishap':!moved?(failed?'Order failed':'Held'):failed?'Free move':charge?'Charge fell short':title,msg,dice)
 if(blunder)outcome.mishap=true
 return outcome
}
function retireBroken(u){
 const mandatory=close(u)
 if(gun(u)&&u.f===4){
  if(!fits({...u,f:5})){
   if(mandatory){note(label(u)+' abandoned');rout(u)}
   return
  }
  u.f=5
 }
 u.done=true;u.dug=u.prone=u.hidden=false
 const a=u.s?-Math.PI/2:Math.PI/2,n=8*speed(u),edgeDist=u.s?u.y:550-u.y
 const q=path(u,project(u,a,n),null,true).at(-1)
 if(edgeDist<=n&&(edgeDist<=11||q&&(u.s?q.y:550-q.y)<=11)){
  if(G.m===10&&u.s&&gun(u))rout(u)
  else {u.dead=true;note(label(u)+' left the field')}
 }else if(q){u.x=q.x;u.y=q.y}
}
function endSide(){
 periodEnd()
 for(let u of side(G.s)){
  if(!engaged(u)&&!u.broken&&!u.retreating)u.dis=false
  u.retreating=false
 }
 G.s=1-G.s;G.p=0
 if(!G.s){
  if(G.t===G.n){check(true);if(G.win)return}
  if(scenario())civilRound()
  else for(let b of G.obj){let c=control(b);if(c)G.score[+(c<0)]+=points(b)}
  if(G.m===10&&G.t===G.n)G.score[1]+=2*troops(1).filter(gun).length
  recordRound()
  note('Score '+G.score.join(' – '))
  if(G.t===G.n){G.reason='Final objective score';G.win=G.score[0]===G.score[1]?'Draw':teams[+(G.score[1]>G.score[0])]+' wins';return}
  G.t++
 }
 deploy();beginTurn();check()
 if(G.win)return
 periodTurn()
 for(let u of side(G.s)){
  if(u.broken&&!engaged(u)&&u.f!==2&&!hard(u)){
   if(close(u))retireBroken(u)
  }
  if(u.broken)continue
  if(has(u,'Elite')&&u.dis&&die()>=4)u.dis=false
  if(has(u,'Brave')&&u.h>1&&shaken(u)&&!close(u)&&die()>=4)u.h--
 }
}
function next(){
 if(G.pending||G.win||G.lead)return []
 if(G.p===2){
  const msgs=[]
  for(let u of side(G.s))if(ready(u)){let o=meleeRound(u,targets(u)[0]);msgs.push(o.title+' · '+o.msg)}
  endSide();return msgs
 }
 let msgs=G.p===1?settleFire():[]
 if(G.p===1)for(const w of side(G.s)){
  if(w.suppressed)w.suppressed=false
  // Only clear the penalty after the scheduled missed Fire phase.
  clearSpentFirePenalties(w,G.t)
 }
 G.p++
 for(let u of side(G.s))u.done=false
 return msgs
}
const styles=['Balanced','Cautious','Aggressive','Methodical','Opportunistic','Historical']
const styleNotes=[
 'Weighs nearby threats against the value of objectives.',
 'Favours cover and short advances. Evades when safe and charges weakened enemies.',
 'Closes quickly and favours countercharges.',
 'Fires guns first and countercharges with support.',
 'Seeks open flanks and counterattacks weakened units.',
 'Uses tactics based on the conflict, army and troop type.'
]
// Each entry sets an opening plan. Allied contingents use their own army's plan.
const plans=[
 ['Linear advance',3],['Shock assault',2],['Defence in depth',1],['Mounted flanking',4],
 ['Woodland screen',4],['Combined arms',3],['Reverse slope',1],['Rifle line',3],
 ['Envelopment',4],['Dispersed defence',1],['Mobile columns',2],['Fieldworks',1]
]
const theatrePlans=[0,1,0,0,4,0,10,5,3,9,5,7,9,7,10,7,8,8]
const armyPlans=[
 {15:5,17:3,18:2},{20:1,21:11,22:0,23:0,24:3},{25:10,26:3,28:0,31:6},
 {32:8,33:6,34:11,35:5},{39:0,40:4,41:4,42:4},{4:9,5:4,43:9,44:4,46:5,47:5},
 {48:10,49:6,50:0,51:0,52:9,53:1,54:6},{0:5,1:6,2:10,7:9,55:0,56:11,57:6,58:3,61:3},
 {8:0,9:8,10:6,11:6,12:5,13:0,62:9,67:6,69:6,70:6,71:0,72:9,73:0},
 {74:9,75:10,76:0,77:0,78:5},{79:11,80:5,81:0},{82:11,85:11},
 {87:11,88:10,89:9,90:6},{91:7,92:8},{93:10,94:1,95:7,96:0},
 {97:2,98:5,99:9,100:10},{101:8,102:7,103:3},{104:8,105:11,106:7,107:5}
]
function armyPlan(id=G.red){
 if(G.war===openWar||G.war==null){
  const war=conflicts.findIndex(c=>c.ids.includes(id))
  return armyPlans[war]?.[id]??theatrePlans[war]??5
 }
 return armyPlans[G.war]?.[id]??theatrePlans[G.war]??5
}
function armyStyle(){return plans[armyPlan()][1]}
function disposition(side=G.s,u){
 if(!G.ai||side!==1)return 0
 if(G.style!==5)return G.style||0
 const plan=armyPlan(u?.origin)
 if(u){
  if(gun(u))return 3
  if(cav(u)&&[1,3,5,8,10].includes(plan))return plan===1?2:4
  if(has(u,'Scout')||u.f===3)return 4
  if(plan===8&&u.id%11<3)return 2
 }
 return plans[plan][1]
}
function defensiveChoice(u,v,opts=responses(u,v)){
 if(opts.length===1||!G.ai||v.s!==1)return opts[0]
 const style=disposition(v.s,v)
 const support=nearFriend(v,w=>!shaken(w)&&!engaged(w),96)
 const exposed=u.dis||shaken(u)||u.h>v.h
 const guard=G.obj.some(b=>!closedBridge(b)&&D(v,b)<=48&&control(b)<=0)
 const favour=style===2||style===3&&support||style===4&&exposed||!style&&(!v.h||support)
 if(favour&&opts.includes('Countercharge'))return 'Countercharge'
 if(opts.includes('Evade')&&!guard&&!favour&&(style===1||!support||v.h>u.h)){
  const q=path(v,project(v,angle(u,v),speed(v)*8),null,true).at(-1)
  if(q&&D(q,v)>16)return 'Evade'
 }
 if(opts.includes('Fire'))return 'Fire'
 if(opts.includes('Turn'))return 'Turn'
 if(opts.includes('Countercharge')&&(!cav(u)||guard||support))return 'Countercharge'
 return 'Hold'
}
// Scenario-specific priorities for Red. Preserve live bonus objectives.
function historicalGoal(u,base){
 const j=u.id%11, objective=i=>G.obj[i]||base
 if(G.m===46&&G.t<=3&&u.origin===55)return objective(j===4?2:0)
 if(G.m===57&&j>=3&&j<=5)return objective(j===5?3:1)
 if(G.m===63){
  if(u.origin===2)return objective(j===4&&control(objective(2))>=0?2:3)
  if(j<3)return objective(j===0?0:1)
  if(gun(u))return objective(2)
 }
 return base
}
function historicalMove(u,p,foe){
 const plan=armyPlan(u.origin),flank=arc(foe,p)<.3
 const nearby=troops(u.s).filter(w=>w!==u&&!w.broken&&D(w,p)<=96)
 const terrain=ground(p)
 switch(plan){
  case 0:return 22*nearby.filter(w=>!gun(w)&&Math.abs(p.y-w.y)<34).length
  case 1:return -D(p,foe)*.35
  case 2:return 32*Number(coverAt(p))+18*Number(nearby.length>0)
  case 3:return cav(u)?60*Number(flank):24*Number(nearby.some(cav))
  case 4:return 55*Number(terrain==='Woods')+20*Number(flank)
  case 5:return 35*Number(nearby.some(w=>T(w)[1]!==T(u)[1]))
  case 6:return 55*Number(terrain==='Hill')+22*Number(coverAt(p))
  case 7:return 34*Number(coverAt(p))+20*Number(D(p,foe)<=T(u)[5]*8)
  case 8:return u.id%11<3?-D(p,foe)*.25:55*Number(flank)+.16*Math.abs(p.x-foe.x)
  case 9:return 45*Number(coverAt(p))-9*nearby.length
  case 10:return 24*Number(nearby.some(w=>Math.abs(w.x-p.x)<35))
  case 11:return 65*Number(terrain==='Fort')+30*Number(coverAt(p))
 }
}
function startReview(){
 G.review={orders:[[0,0],[0,0]],loss:[[0,0,0],[0,0,0]],events:[],held:G.obj.map(b=>control(b)),score:[0,0]}
}
function recordRound(){
 const r=G.review
 if(!r)return
 const swing=(G.score[0]-r.score[0])-(G.score[1]-r.score[1])
 if(swing&&Math.abs(swing)>Math.abs(r.swing||0)){r.swing=swing;r.peak=G.t}
 const notes=[]
 G.obj.forEach((b,i)=>{
  const now=control(b)
  if(now!==r.held[i])notes.push((b.name||'Objective '+(i+1))+' · '+(now>0?'Blue control':now<0?'Red control':'No control'))
  r.held[i]=now
 })
 if(G.score.some((n,i)=>n!==r.score[i]))notes.push('Score '+G.score.join(' – '))
 r.score=G.score.slice()
 if(notes.length)r.events.push([G.t,notes.join('<br>')])
}

function bot(){
 let style=disposition()

 if(G.pending){let {att,def}=G.pending;return reaction(defensiveChoice(G.u[att],G.u[def]))}
 const units=side(G.s).filter(ready)
 if(!units.length)return next()
 if(G.level>0&&!G.p&&!G.ordered&&!G.generalWing)G.generalWing='A'
 const veteran=G.level===2
 if(G.p){
  if(style===3&&G.p===1)units.sort((a,b)=>Number(gun(b))-Number(gun(a)))
  const u=units[0]
  const priority=v=>v.h-D(u,v)*.01+(style===4?2*v.h+3*Number(arc(v,u)<.3):style===3?2*Number(gun(v)):style===2?D(u,v)*-.02:0)
  const v=targets(u).sort((a,b)=>G.level||style?priority(b)-priority(a):Math.random()-.5)[0]
  return G.p===2?meleeRound(u,v):shoot(u,v)
 }
 const rally=units.filter(off).find(c=>units.some(v=>canRally(c,v)))
 if(rally)return order(rally,rally,'rally',units.find(v=>canRally(rally,v)))
 let u=units.sort((a,b)=>Number(off(a))-Number(off(b))||Number(b.b===G.active)-Number(a.b===G.active)||Number(b.initial)-Number(a.initial))[0]
 style=disposition(G.s,u)
 if(u.broken)return order(u,u,'hold')
 function doIt(d,k='move',arg){
  if(k==='face'||k==='form'&&!formsFor(u).includes(arg)){
   // Try the nearest useful legal facing before taking a step back.
   const desired=angle(u,d)
   if(!shaken(u)&&u.f!==2)for(let offset of [0,.18,-.18,.38,-.38,.65,-.65]){
    const a=desired+offset
    if(Math.cos(a-u.a)>.9999)continue
    if(fits({...u,a})&&Math.cos(desired-a)>arc(u,d)+.001)
     return order(u,project(u,a,40),'face')
   }
   if(shaken(u)||k==='face'&&arc(u,d)>.707){u.done=true;return}
   for(let a of [Math.PI,0,Math.PI-.45,Math.PI+.45]){
    if(u.f===2&&a!==Math.PI)continue
    let step=path(u,project(u,u.a+a,28)).at(-1)
    if(step&&D(step,u)>10)return order(u,step,'move')
   }
   u.done=true;return
  }
  return order(u,d,k,arg)
 }
 const enemies=enemy(u).filter(w=>!concealed(w)).sort((a,b)=>D(a,u)-D(b,u)),foe=enemies[0]
 if(u.f===6&&!off(u)&&!u.dis&&formsFor(u).includes(0))return doIt(u,'form',0)
 if(!foe){
  if(!off(u)&&!u.dis&&u.f!==2)return doIt(civilTarget(u,G.obj[0]||{x:200,y:275}))
  u.done=true;return
 }
 if(off(u)){
  const friend=troops(u.s).filter(v=>v.b===u.b).sort((a,b)=>D(a,foe)-D(b,foe))[0]
  if(friend)return doIt({x:friend.x+24,y:friend.y+(u.s?-40:40)})
  u.done=true;return
 }
 if(u.dis)return doIt(project(u,u.a+Math.PI,70),'initiative')
 if(u.f===2)return doIt(foe,'form',0)
 if(!u.visited&&!G.wagons&&G.specific&&G.level&&targets(u).length&&G.t>1){
  const act=fieldActions(u).find(k=>k==='Dig in'||k==='Go prone')
  if(act)return order(u,u,act)
 }
 if(veteran&&trained(u)&&enemies.some(v=>cav(v)&&D(u,v)<140)&&formsFor(u).includes(2))return doIt(u,'form',2)
 const reach=(cav(u)?160:85)*[1,.7,1.45,.85,1.15][style]
 const weak=v=>v.dis||shaken(v)||v.h>0
 const candidates=style===4?[...enemies].sort((a,b)=>Number(weak(b))-Number(weak(a))):enemies
 const target=candidates.find(v=>D(u,v)<reach&&!(cav(u)&&v.f===2)&&
  (style!==1||weak(v))&&(style!==4||weak(v)||arc(v,u)<.3)&&
  (style!==3||nearFriend(u,w=>!off(w)&&!w.broken,96))&&chargeRoute(u,v))
 if(target&&!shaken(u)&&!u.visited&&!(u.raider&&scenario()?.raid===u.s&&G.obj.some(b=>!b.hit)&&D(u,target)>80))return doIt(target,'charge')
 if(gun(u)){
  if(u.f===4)return D(u,foe)>T(u)[5]*8&&G.level?doIt(foe,'form',5):doIt(foe,'face')
  if(D(u,foe)<T(u)[5]*8)return doIt(foe,'form',4)
 }
 let objs=G.obj.filter(b=>!closedBridge(b)),base=objs.sort((a,b)=>D(u,a)-D(u,b)+40*(points(b)-points(a)))[0]||foe
 if(veteran&&cav(u))base=objs.find(b=>control(b)!==(u.s?-1:1))||base
 base=civilTarget(u,base)
 if(G.ai&&u.s===1&&G.style===5)base=historicalGoal(u,base)
 if((G.m===6||G.m===12)&&G.obj.length===3){
  // Keep one garrison near home. Send the main force through the saddle.
  const home=G.obj[u.s?0:2],middle=G.obj[1]
  if(home&&middle)base=u.id%11===2?home:middle
 }
 if(style===1&&targets(u).length&&coverAt(u)&&G.t<G.n-1){u.done=true;return}
 if(D(u,base)<38||shaken(u)||veteran&&u.id%11===5&&G.t===1)return doIt(foe,'face')
 let best,score=-Infinity
 for(let j=0;j<[3,7,11][G.level];j++){
  let a=angle(u,base)+(j%2?1:-1)*Math.ceil(j/2)*.36,n=Math.min(D(u,base),speed(u)*[10,7,15,8,11][style])
  let p=path(u,project(u,a,n)).at(-1)
  if(!p)continue
  let val=-D(p,base)+(G.level?Number(coverAt(p))*12:Math.random()*65)+(veteran&&arc(foe,p)<.3?18:0)
  if(style===1)val+=45*Number(coverAt(p))+.25*D(p,foe)
  if(style===2)val-=.6*D(p,foe)
  if(style===3)val+=18*troops(u.s).filter(w=>w!==u&&!w.broken&&D(w,p)<96).length
  if(style===4)val+=50*Number(arc(foe,p)<.3)-30*arc(foe,p)
  if(G.ai&&u.s===1&&G.style===5)val+=historicalMove(u,p,foe)
  if(D(u,p)>3&&val>score){best=p;score=val}
 }
 if(!best)return doIt(foe,'face')
 if(u.initial&&!G.ordered&&best.cost<=8*speed(u))return doIt(best,'initiative')
 if(veteran&&!close(u)&&groupFor(u).length>=3&&G.t===1)return doIt(best,'group')
 return doIt(best)
}
