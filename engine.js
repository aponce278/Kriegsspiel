const teams=['Blue','Red'],phases=['Command','Fire','Melee'],armies=['France','Britain','Prussia','Custom','American Patriots','New Hampshire','British Crown'],forms=['Line','Column','Square','Screen','Deployed','Limbered'],maps=['River valley','Highlands','Farmland','Forest','Fortified plain','Mountain pass'],diff=['Cadet','Regular','Veteran']
const traits={
First:'One extra die on the first volley.',Elite:'Can clear disorder early on 4+.',Reliable:'Staff rating +1.',Unreliable:'An exact command roll fails.',Brave:'May recover one hit when shaken beyond 12″.',Steady:'Pass the first break test automatically.',Stubborn:'Reroll one failed save per attack.',Marksman:'Reroll one missed shot.',Ferocious:'Reroll misses in a charge.',Heavy:'Add two dice on a charge.',Lance:'Enemy saves at −1 against a charge.',Scout:'Ignore distance penalties for orders.',Green:'First attack gains or loses one die.',Wavering:'Test morale whenever hit.',Drilled:'One move even on a failed march, except a blunder.'}
// Name, arm, movement, melee, shooting, range, save, stamina, qualities
const types=[
['Line infantry',0,12,6,3,18,4,3,'First'],['Light infantry',0,12,5,3,18,4,3,'Scout'],['Grenadiers',0,12,7,3,18,4,3,'Ferocious Brave'],['Old Guard',0,12,8,4,18,3,4,'Elite Steady'],['Fusiliers',0,12,6,3,18,4,3,'Drilled'],['Riflemen',0,12,4,3,24,4,2,'Marksman Scout'],['Jägers',0,12,4,3,24,4,2,'Marksman'],['Highlanders',0,12,7,3,18,4,3,'Ferocious Stubborn'],['Militia',0,12,4,2,18,5,3,'Green Wavering'],['Landwehr',0,12,5,2,18,5,3,'Unreliable Brave'],['Foot Guards',0,12,7,4,18,3,3,'Elite Reliable'],['Hussars',1,18,6,0,0,4,3,'Scout'],['Dragoons',1,18,7,0,0,4,3,'Reliable'],['Cuirassiers',1,18,8,0,0,3,3,'Heavy'],['Lancers',1,18,7,0,0,4,3,'Lance'],['Chasseurs',1,18,5,0,0,4,3,'Scout Drilled'],['Foot battery',2,9,2,3,36,4,2,'Steady'],['Horse battery',2,15,2,3,30,4,2,'Reliable'],['Heavy battery',2,6,2,4,48,4,2,'Stubborn'],['Howitzers',2,9,2,3,42,4,2,'Drilled'],['Brigadier',3,18,0,0,0,0,0,'']]
// Bunker Hill. Preserve IDs 0–20 for existing games.
types.push(
['New England infantry',0,12,3,2,18,5,3,'First'],
['Patriot veterans',0,12,3,2,18,4,3,'First'],
['New Hampshire veterans',0,12,4,3,18,4,4,'First'],
['Patriot skirmishers',0,12,1,1,18,5,1,''],
['Patriot light guns',2,9,1,3,36,6,2,'Unreliable Wavering'],
['British Foot · small',0,12,4,2,18,4,2,'Brave Elite Stubborn Drilled'],
['British grenadiers · large',0,12,8,4,18,4,4,'Brave Elite Stubborn Drilled'],
['Royal light guns',2,9,1,3,36,4,2,''],
['Royal medium guns',2,6,1,3,60,4,2,''],
['Royal howitzer',2,6,1,3,60,4,2,''],
['British Marines · large',0,12,8,4,18,4,4,'Brave Elite Stubborn Drilled'])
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
['The Heights',1,7,'Control the ridge. The summit counts twice.',[[92,234],[200,260,2],[309,231]]],
['Last Bridge',0,6,'Take the only crossing. Final control earns three extra points.',[[200,275]]],
['The Redoubt',4,8,'Storm the fort. Red begins inside the defenses. Scoring starts in round three.',[[200,219]]],
['Meeting Engagement',2,7,'Seize the village and its two approaches.',[[79,298],[200,275,2],[325,252]]],
['The Rearguard',3,6,'Blue must break through. Only the last three rounds score.',[[116,183],[284,183]]],
['The Mountain Pass',5,8,'Hold both entrances to the pass.',[[200,201],[200,349]]],
['Relief Column',2,8,'Hold the isolated farm. Blue starts with a garrison. Reserves arrive in round three.',[[154,210]]],
['The Flank March',1,7,'Secure the eastern ridge. Blue cavalry arrives from the east in round two.',[[310,226,2],[115,322]]],
['The Decisive Battle',4,9,'Break enemy brigades. Each routed regiment scores one point. No territorial points.',[]],
['The Grand Battery',4,7,'Red defends three batteries. Blue earns three points per battery destroyed. Red earns two per surviving battery at the end.',[]],
['The Orchard',3,6,'Hold the woodland clearings. Only control at the end of rounds two, four and six scores.',[[98,253],[302,297]]],
['Forced March',5,7,'The north exit scores triple. Blue begins closer to the pass.',[[200,179,3],[200,372]]],
['Two Fronts',2,8,'The western farm scores double through round four. The eastern farm scores double thereafter.',[[96,260],[304,290]]],
['High Water',0,7,'The western bridge closes after round three. Only the eastern crossing then scores.',[[106,291],[294,259]]],
['Generated battle',0,8,'Hold the marked objectives on a seeded map.',[]]]
let G
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),arc=(a,b)=>Math.cos(angle(a,b)-a.a),die=()=>1+Math.floor(Math.random()*6),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),T=u=>types[u.i],has=(u,k)=>T(u)[8].split(' ').includes(k),off=u=>u.i===20,gun=u=>T(u)[1]===2,cav=u=>T(u)[1]===1,shaken=u=>u.h>=T(u)[7]&&!off(u),label=u=>u.b+' · '+T(u)[0],live=()=>G.u.filter(u=>!u.dead&&u.at<=G.t),side=s=>live().filter(u=>u.s===s),troops=s=>side(s).filter(u=>!off(u)),enemy=u=>troops(1-u.s),chief=u=>side(u.s).find(v=>off(v)&&v.b===u.b),river=x=>275+16*Math.sin(x*Math.PI/200)
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function init(cfg,custom){
let [title,m,n,goal,objs]=missions[cfg.m],rand=random(cfg.seed),gen=cfg.m===15
G={...cfg,title,map:gen?cfg.map:m,n:gen?cfg.n:n,goal,t:1,p:0,s:0,u:[],land:[],score:[0,0],log:[],win:'',obj:objs.map(([x,y,w])=>({x,y,w:w||1}))}
if(gen)G.obj=[90,205,315].slice(0,cfg.count).map((x,j)=>{x=(j+1)*400/(cfg.count+1)+rand()*32-16;return{x,y:G.map===0?river(x):215+rand()*120,w:1}})
let add=(k,x,y,r)=>G.land.push({k,x,y,r})
if([1,2,4].includes(G.map))for(let b of G.obj)add(['','Hill','Village','','Fort'][G.map],b.x,b.y,36)
if(G.map===5)for(let x of [47,353])add('Cliff',x,275,99)
if(G.map===0)add('Village',217,184,27)
for(let i=0;i<(G.map===3?14:7);i++){let x=rand()*384+8,y=rand()*375+85,r=23+rand()*25;if(G.obj.concat(G.land).every(b=>D(b,{x,y})>r+(b.r||37))&&(G.map!==0||Math.abs(y-river(x))>r+14))add(G.map===1||i%4===3?'Hill':'Woods',x,y,r)}
if(cfg.m===11)for(let b of G.obj)add('Woods',b.x,b.y,36)
for(let s of [0,1]){
let list=[...(lists[s?cfg.red:cfg.blue]||custom),20,20]
if(s&&cfg.m===10){let guns=cfg.red>=7?[57,37,37]:cfg.red===6?[28,29,30]:[4,5].includes(cfg.red)?[25,25,25]:[16,18,19];[list[1],list[4],list[8]]=guns;for(let j of [0,2,3,5,6,7])if(types[list[j]][1]===2)list[j]=cfg.red>=7?32:0}
list.forEach((i,j)=>{let x=[40,104,168,232,296,360,47,353,200,115,285][j],y=j<6?407:j<9?482:446,at=1;if(s)y=550-y
if(cfg.m===12&&!s)y-=34
if(cfg.m===3&&s&&j===2){x=200;y=219}
if(cfg.m===7&&!s){if(j===1){x=154;y=210}else if(j>=6&&j<9)at=3}
if(cfg.m===8&&!s&&[6,7].includes(j)){at=2;x=373;y=j===6?270:329}
G.u.push({id:G.u.length,s,x,y,a:s?Math.PI/2:-Math.PI/2,i,b:[0,1,2,6,9].includes(j)?'A':'B',at,dis:false,h:0,f:[24,44,49].includes(i)?3:types[i][1]===2?4:0,staff:j===9?8:9})})}
}
const closedBridge=b=>G.m===14&&G.t>3&&b.x<200,points=b=>closedBridge(b)||G.m===11&&G.t%2?0:G.m===13?((b.x<200)===(G.t<=4)?2:1):b.w+(G.m===2&&G.t===G.n?3:0)
const ground=p=>G.land.find(b=>D(b,p)<b.r)?.k||'Open',water=p=>G.map===0&&Math.abs(p.y-river(p.x))<12&&!G.obj.some(b=>!closedBridge(b)&&Math.abs(p.x-b.x)<16),coverAt=u=>['Woods','Village','Fort'].includes(ground(u)),support=u=>troops(u.s).some(v=>v!==u&&!v.dis&&!shaken(v)&&D(u,v)<56),control=b=>Math.sign([0,1].map(s=>troops(s).filter(u=>D(b,u)<=48&&!shaken(u)).length).reduce((a,b)=>a-b))
function sight(u,v){let a=ground(u),b=ground(v)
if(u.i===19||u.i===30)return true
for(let i=5;i<D(u,v)-5;i+=4){let t=i/D(u,v),p={x:u.x+t*(v.x-u.x),y:u.y+t*(v.y-u.y)},k=ground(p)
if(k==='Cliff'||k==='Hill'&&a!=='Hill'&&b!=='Hill'||['Woods','Fort','Village'].includes(k)&&i>32&&D(p,v)>32)return false}
return !live().some(w=>w!==u&&w!==v&&!off(w)&&D(u,w)+D(w,v)<D(u,v)+1.3&&a!=='Hill')}
const speed=u=>off(u)?18:gun(u)&&u.f===4?0:T(u)[2]*(u.f===2?.5:u.f===1?1.25:1),close=u=>enemy(u).some(v=>D(u,v)<=96),rating=u=>clamp(chief(u).staff-(has(u,'Scout')?0:Math.floor(D(u,chief(u))/96))-Number(close(u))+Number(u.f===1||u.f===5)+Number(has(u,'Reliable'))-Number(!!u.dis),5,10)
function path(u,d,group=[u]){
let n=D(u,d),cost=0,out=[]
for(let j=1;j<=Math.ceil(n);j++){let t=Math.min(1,j/n),p={x:u.x+t*(d.x-u.x),y:u.y+t*(d.y-u.y)},k=ground(p)
if(p.x<12||p.x>388||p.y<12||p.y>538||water(p)||k==='Cliff'||live().some(v=>!group.includes(v)&&D(v,p)<(off(v)||off(u)?19:27)))break
cost+=['Woods','Village','Fort'].includes(k)&&u.f!==3?2:1;out.push({...p,cost})}return out}
const targets=u=>enemy(u).filter(v=>G.p===2?D(u,v)<=40:!cav(u)&&u.f!==5&&!enemy(u).some(w=>D(u,w)<=40)&&D(u,v)<=T(u)[5]*8&&(u.f===2||u.f===3||arc(u,v)>=.707)&&sight(u,v))
const ready=u=>!u.done&&!u.dead&&u.s===G.s&&(G.p?!off(u)&&targets(u).length:off(u)||!chief(u)?.closed)
function note(s){G.log.unshift(G.t+' · '+teams[G.s]+' · '+s);G.log.length=Math.min(140,G.log.length)}
function rout(u){if(u.dead)return;u.dead=true;if(G.m===10&&u.s&&gun(u))G.score[0]+=3;if(G.m===9)G.score[1-u.s]++;note(label(u)+' routed')}
function check(){
for(let s of [0,1])for(let c of side(s).filter(off)){let a=G.u.filter(u=>!off(u)&&u.s===s&&u.b===c.b);if(a.filter(u=>u.dead||shaken(u)).length>a.length/2){a.forEach(rout);c.dead=true;note(teams[s]+' brigade '+c.b+' broke')}}
let alive=[0,1].map(s=>G.u.some(u=>u.s===s&&!off(u)&&!u.dead))
if(!alive[0]||!alive[1])G.win=alive[0]===alive[1]?'Draw':teams[+alive[1]]+' wins'
}
function hit(v,n,u,lost=false){
let excess=Math.max(0,v.h+n-T(v)[7]);v.h=Math.min(T(v)[7],v.h+n)
if(!lost&&!excess&&!(n&&has(v,'Wavering')))return shaken(v)?'Shaken':''
if(has(v,'Steady')&&!v.steady){v.steady=true;return 'Steady · holds'}
let r=die()+die()-excess-Number(!!v.dis)-Number(shaken(v))+Number(support(v))
if(r<=4){rout(v);return 'Break '+r+' · routed'}
if(r<=7){let a=angle(u,v),p=path(v,{x:v.x+60*Math.cos(a),y:v.y+60*Math.sin(a)});if(p.length<20){rout(v);return 'Break '+r+' · trapped'}Object.assign(v,p.at(-1));v.dis=true;return 'Break '+r+' · retreats'}
return 'Break '+r+' · holds'}
function batteryDice(u,v){return D(u,v)<=48?3:D(u,v)<=T(u)[5]*4?2:1}
function roll(u,v,melee,charge=false){
let flank=melee&&arc(v,u)<.3&&v.f!==2,first=!u.fired&&has(u,'First'),n=melee?T(u)[3]+Number(support(u))+2*Number(flank)+(charge?(has(u,'Heavy')?2:1):0):T(u)[4]+Number(first)-Number(u.f===1||u.f===2)+Number(gun(u)&&D(u,v)<=96)
if(!melee&&gun(u)&&u.i>=25)n=batteryDice(u,v)
if(!melee)u.fired=true
if(melee&&cav(u)&&v.f===2)n=2
if(!u.used&&has(u,'Green'))n+=die()>3?1:-1
u.used=true;n=Math.max(1,n-Number(!!u.dis)-Number(shaken(u)));let h=0,re=has(u,'Marksman')&&!melee,save=has(v,'Stubborn'),six=false
for(let j=0;j<n;j++){let d=die();if(d<4&&(re||charge&&has(u,'Ferocious'))){d=die();re=false}
if(d===6)six=true
if(d>=4){let goal=T(v)[6]+Number(charge&&has(u,'Lance'))-Number(!melee&&(coverAt(v)||v.f===3));if(die()<goal){if(save){save=false;if(die()>=goal)continue}h++}}}
return {n,h,six}}
function fight(u,v,melee=G.p===2,charge=false){
let a=roll(u,v,melee,charge),b=melee?roll(v,u,true):{h:0};if(!melee&&a.six)v.dis=true
let msg=label(u)+' · '+a.n+' dice · '+a.h+' damage to '+T(v)[0]+' '+hit(v,a.h,u,b.h<a.h&&melee)
if(melee)msg+='<br>Return · '+b.h+' damage '+hit(u,b.h,v,a.h<b.h)
u.done=true;if(melee){u.fought=v.fought=true}return msg}
function resolve(title,msg,dice=[]){note(title+' '+msg);check();return {title,msg,dice}}
function groupFor(u){return troops(u.s).filter(v=>v.b===u.b&&ready(v)&&D(u,v)<=110&&speed(v)>0&&!v.dis)}
function order(u,d,kind='move',arg){
let group=kind==='group'?groupFor(u):[u],r=Math.min(...group.map(rating)),a=die(),b=die(),sum=a+b,m=sum>r||sum===r&&group.some(v=>has(v,'Unreliable'))?0:clamp(r-sum+1,1,3),dice=[a,b],msg=label(u)+' · Staff '+r
if(off(u)||kind==='initiative'){m=1;dice=[];msg=label(u)}
let failed=!m,dx=d.x-u.x,dy=d.y-u.y
if(failed){chief(u).closed=true;msg+=' · Brigade orders closed';if(sum===12){u.dis=true;msg+=' · Disorder'}else if(has(u,'Drilled')&&kind==='move')m=1}
for(let w of group){w.done=true;if(!m)continue
if(kind==='form'){w.f=arg;msg+=' · '+forms[arg];continue}
if(kind==='face'){w.a=angle(u,d);continue}
if(kind==='rally'){arg.h=Math.max(0,arg.h-1);arg.dis=false;msg+=' · '+label(arg)+' rallied';continue}
let end={x:w.x+dx,y:w.y+dy},p=path(w,end),q=p.filter(z=>z.cost<=m*speed(w)*8).at(-1)
if(q){w.a=angle(w,end);Object.assign(w,q)}
if(kind==='charge'&&D(u,d)<=40){
if(cav(u)&&T(d)[1]===0&&!d.dis&&!shaken(d)&&die()>=4){d.f=2;msg+='<br>Defender formed square'}
else if(!cav(d)&&d.f!==5&&arc(d,u)>.7){let volley=roll(d,u,false);msg+='<br>Closing fire · '+volley.h+' '+hit(u,volley.h,d)}
if(!u.dead&&!shaken(u)&&D(u,d)<=40)msg+='<br>'+fight(u,d,true,true)
}else if(kind==='charge')msg+=' · Charge fell short'
}
return resolve(failed?(sum===12?'Blunder':'Order failed'):kind==='group'?group.length+' ordered':kind==='charge'?'Charge':kind==='form'?'Reformed':kind==='face'?'Turned':kind==='rally'?'Rally':m+' move'+(m===1?'':'s'),msg,dice)}
function next(){
G.p++;if(G.p===3){G.p=0;for(let u of side(G.s)){if(!u.fought)u.dis=false;u.fought=false}
G.s=1-G.s
if(!G.s){if((G.m!==3||G.t>=3)&&(G.m!==5||G.t>=4))for(let b of G.obj){let c=control(b);if(c)G.score[+(c<0)]+=points(b)}
if(G.m===10&&G.t===G.n)G.score[1]+=2*troops(1).filter(gun).length;note('Score '+G.score.join(' – '));if(G.t===G.n)G.win=G.score[0]===G.score[1]?'Draw':teams[+(G.score[1]>G.score[0])]+' wins';else {G.t++;if(G.m===14&&G.t===4)for(let u of live())if(water(u)){let y=river(u.x)+(u.s?-23:23);let q=Array.from({length:18},(_,i)=>({x:clamp(u.x+(i%2?1:-1)*Math.ceil(i/2)*30,15,385),y:y+(u.s?-1:1)*Math.floor(i/7)*35})).find(p=>!water(p)&&live().every(v=>u===v||D(p,v)>27));if(q)Object.assign(u,q);else u.y=y}}}
for(let u of side(G.s)){u.closed=false;if(has(u,'Elite')&&die()>=4)u.dis=false;if(has(u,'Brave')&&shaken(u)&&!close(u)&&die()>=4)u.h--}}
for(let u of side(G.s))u.done=G.p===2&&!!u.fought
}
function bot(){
let units=side(G.s).filter(ready),veteran=G.level===2
if(!units.length){next();return}
let u=units.sort((a,b)=>Number(off(a))-Number(off(b)))[0]
if(G.p){let v=targets(u).sort((a,b)=>G.level?(D(u,a)-D(u,b))*.01+b.h-a.h:Math.random()-.5)[0];return resolve(G.p===2?'Melee':'Volley',fight(u,v))}
let foe=enemy(u).sort((a,b)=>D(a,u)-D(b,u))[0]
if(!foe){u.done=true;return}
if(off(u)){let hurt=troops(u.s).find(v=>v.b===u.b&&(v.h||v.dis)&&D(u,v)<=96);if(hurt)return order(u,hurt,'rally',hurt)
let f=troops(u.s).filter(v=>v.b===u.b).sort((a,b)=>D(a,foe)-D(b,foe))[0];if(f)return order(u,{x:f.x+23,y:f.y+(u.s?-39:39)})}
let objectives=G.obj.length?G.obj.filter(b=>!closedBridge(b)):[foe],base=objectives.slice().sort((a,b)=>D(u,a)-D(u,b)+40*(b.w-a.w))[0]
if(veteran&&G.obj.length>1&&cav(u))base=objectives.find(b=>control(b)!==(u.s?-1:1))||base
if(gun(u)&&u.f===4){if(D(u,foe)>T(u)[5]*8&&G.level)return order(u,u,'form',5);return order(u,foe,'face')}
if(u.f===5&&D(u,foe)<T(u)[5]*8)return order(u,u,'form',4)
if(!shaken(u)&&!u.dis&&D(u,foe)<(cav(u)?127:62)&&foe.f!==2&&D(u,foe)>40)return order(u,foe,'charge')
if(D(u,base)<42||shaken(u)||veteran&&u.id%11===5&&G.t===1)return order(u,foe,'face')
let best,score=-Infinity
for(let j=0;j<[3,9,17][G.level];j++){
let a=angle(u,base)+(j%2?1:-1)*Math.ceil(j/2)*.29,n=Math.min(D(u,base),speed(u)*12),d={x:u.x+n*Math.cos(a),y:u.y+n*Math.sin(a)},p=path(u,d).at(-1)
if(!p)continue
let value=-D(p,base)+(G.level?Number(coverAt(p))*14:Math.random()*100)+(veteran?Number(arc(foe,p)<.3)*22-Number(D(foe,p)<55&&!cav(u))*18:0)
if(value>score){best=p;score=value}}
return order(u,best||foe,best?'move':'face')
}
