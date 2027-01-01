let school=null
const $=id=>document.getElementById(id),cv=$("map"),ctx=cv.getContext("2d"),cover=$("cover"),colors=["#10339d","#c5282b"],blue=colors[0],red=colors[1]
function button(label,fn,c=''){return '<button class="'+c+'" onclick="'+fn+'">'+label+'</button>'}
function page(html,c='paper'){cover.innerHTML='<section class="page '+c+'">'+html+'</section>';cover.scrollTop=0}
function home(){if($('notice'))$('notice').innerHTML='';if(school)leaveLesson();clearTimeout(aiTimer);page('<div><h1>Kriegsspiel</h1><i>The Art of War, 1700–1900</i></div><div>'+button('New battle','setup()')+(G?button(G.win?'Battle result':'Continue','resume()'):'')+button('Learn to play','learn()')+button('Army builder','builder()')+button('Field guide','guide()')+'</div>','home')
cover.insertAdjacentHTML('afterbegin','<canvas id="contours"></canvas>');let a=$('contours'),c=a.getContext('2d');a.width=innerWidth*2;a.height=innerHeight*2;c.scale(2,2);c.strokeStyle='#7397fa55';c.lineWidth=.7
for(let [x,y] of [[.12,.36],[.93,.9]])for(let r=32;r<innerWidth*.6+190;r+=16){c.beginPath();for(let i=0;i<=400;i++){let t=i*Math.PI/200,k=r*(1+.14*Math.sin(3*t+r/190)+.08*Math.sin(5*t));c.lineTo(x*innerWidth+k*Math.cos(t),y*innerHeight+.75*k*Math.sin(t))}c.stroke()}}
function result(title,note,dice=[]){
 if(!G.win&&!G.pending&&!school?.done&&!note.includes('Pass')&&['Arrived','Advance','Order failed','Turned','Reformed','Partial move','Held','Free move','Brigade move'].includes(title)){
  play();notifyAction(title,note);return
 }
 if(title==='Volley'){
  const [pair,score,...rolls]=note.split('<br>')
  note='<b>'+pair+'</b><br>'+score+'<details><summary>Dice and effects</summary>'+rolls.filter(x=>/^(Hit |Save )/.test(x)).join('<br>')+'</details>'+rolls.filter(x=>! /^(Hit |Save )/.test(x)).join('<br>')
 }
 page('<div class="dice">'+dice.map(d=>'<div class="die">'+Array.from({length:9},(_,i)=>'<i style="background:'+(['','4','08','048','0268','02468','023568'][d].includes(i)?blue:'white')+'"></i>').join('')+'</div>').join('')+'</div><h2>'+title+'</h2><p>'+note+'</p>'+button('Continue','play()','primary'),note.includes('Pass')?'result':'report')}
function fit(){Z=1;X=200;Y=275;draw()}
function scaleBy(z){Z=clamp(Z*z,1,4);draw()}
let pts=new Map,moved=false
// Selection can move a panel button under the finger before the synthetic click.
cv.ontouchend=e=>{if(e.cancelable)e.preventDefault()}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=pts.size>1}
cv.onpointermove=e=>{let a=pts.get(e.pointerId);if(!a)return;let b={x:e.clientX,y:e.clientY};if(!moved&&dist(a,b)<6)return;moved=true;let other=[...pts.values()].find(p=>p!==a);if(other)scaleBy(dist(other,b)/Math.max(1,dist(other,a)));else{X=clamp(X-(b.x-a.x)/S,0,400);Y=clamp(Y-(b.y-a.y)/S,0,550);draw()}pts.set(e.pointerId,b)}
cv.onpointerup=e=>{pts.delete(e.pointerId);if(!moved)tap({x:X+(e.offsetX-W/2)/S,y:Y+(e.offsetY-H/2)/S})}
cv.onpointercancel=e=>pts.delete(e.pointerId);cv.onwheel=e=>{e.preventDefault();scaleBy(e.deltaY>0?.9:1.1)}
let sel,dest,ruler,first,last,Z=1,X=200,Y=275,W,H,S,aiTimer,mode='',layer=0,custom=[...lists[0]],cfg={style:0,variation:1,battleSeed:0,base:1,winter:0,war:7,specific:0,morale:2,m:0,blue:0,red:1,ai:1,level:1,map:0,seed:1815,count:2,n:8},saved=true
try{G=JSON.parse(localStorage.atlas2||'null');custom=JSON.parse(localStorage.force2||'null')||custom}catch{}
upgrade();if(G)G.interactive=true
function save(){marchPreview=null;recordSightings();if(school)return;try{localStorage.atlas2=JSON.stringify(G)}catch{saved=false}}
const armyOptions=armies.map((name,id)=>[id,name]).sort((a,b)=>Number(a[1]==='Custom')-Number(b[1]==='Custom'))
function chooseWar(id){
 cfg.war=id
 ;[cfg.blue,cfg.red]=conflicts[id].ids
 if(id===openWar)cfg.specific=0
 setup()
}
function armyName(id,war){
 if(war!==openWar||id<14)return armies[id]
 return armies[id]+' · '+conflicts.find(c=>c.ids.includes(id)).name.split(' · ').at(-1)
}
function warMenu(){
 const c=conflicts[cfg.war]
 return '<label class="war">Conflict<select onchange="chooseWar(+this.value)">'+conflicts.map((w,i)=>'<option value="'+i+'" '+(cfg.war===i?'selected':'')+'>'+w.name+'</option>').join('')+'</select></label>'+
 (cfg.war===openWar?'':('<label class="line">Specific rules<input type="checkbox" '+(cfg.specific?'checked':'')+' onchange="cfg.specific=+this.checked;setup()"></label>'+(cfg.specific&&cfg.war===1?pick('Weather','winter',['Fair','Winter']):'')+(cfg.specific?'<details class="brief"><summary>Rules for this conflict</summary><p>'+c.rules+(cfg.m>=110?' '+(theatreRules[cfg.war]||''):'')+'</p></details>':'')))
}
function warBrief(){
 if(G.war==null)return ''
 const c=conflicts[G.war]
 return '<div class="brief"><strong>'+c.name+'</strong><p>'+(G.specific?'Specific rules · '+c.rules+(scenario()?.extended?' '+(theatreRules[G.war]||''):''):'Standard rules')+'</p></div>'
}
const pick=(name,key,options,base=0)=>'<label class="line">'+name+'<select onchange="cfg.'+key+'=+this.value;'+'setup()">'+(options===armies?conflicts[cfg.war].ids.map(i=>[i,armyName(i,cfg.war)]):Object.entries(options)).map(([i,v])=>'<option value="'+(base+Number(i))+'" '+(cfg[key]===base+Number(i)?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
function missionPicker(options){
 if(cfg.war===openWar)return pick('Scenario','m',options)
 const group=(name,ids)=>'<optgroup label="'+name+'">'+ids.map(i=>'<option value="'+i+'" '+(cfg.m===i?'selected':'')+'>'+missions[i][0]+'</option>').join('')+'</optgroup>'
 return '<label class="war">Scenario<select onchange="cfg.m=+this.value;setup()">'+
 ((theatres23[cfg.war]||independence[cfg.war])?(theatres23[cfg.war]||independence[cfg.war]).map(([name,years,ids])=>group(name+' · '+years,ids)).join('')+group('Linked campaigns',linkedByWar[cfg.war]):
 cfg.war===7?theatres.map(([name,years,ids])=>group(name+' · '+years,ids)).join('')+group('Linked campaigns',[64,65,66,67,68,69]):
 group('Shiloh · 1862',[16,17])+group('Richmond · 1862',[19,37,21,38,39,40])+group('Antietam · 1862',[18,29,24])+
 group('Mississippi · 1863',[44])+group('Gettysburg · 1863',[20,22,30,27])+group('Virginia · 1864',[23,25,26,43,28,41,42,45])+
 group('Linked campaigns',[31,32,35,36,33,34]))+
 group('General scenarios',Object.keys(options).map(Number).filter(i=>i<16))+'</select></label>'
}
// Group actual arrivals, including period reserves and changes to the opening seed.
function arrivals(){
 const x=scenario(),groups=new Map()
 for(const u of G.u){
  if(off(u)||u.dead||!u.at||u.at<=G.t)continue
  const slot=u.id%11
  let edge=u.s?'north':'south'
  if(x?.flank===u.s&&slot>=3&&slot<=5)edge=u.s?'east':'west'
  else if(x?.wave?.[0]===u.s&&slot>=3&&slot<=5)edge=x.wave[2]
  else if(x?.horns&&!u.s&&slot<5)edge=slot<3?'west':'east'
  else if(G.m===8&&!u.s&&[6,7].includes(slot))edge='east'
  const key=[u.at,u.s,edge].join('/')
  if(!groups.has(key))groups.set(key,{round:u.at,side:u.s,edge,count:0})
  groups.get(key).count++
 }
 return [...groups.values()].sort((a,b)=>a.round-b.round||a.side-b.side)
}
function briefing(){
 if(school&&school.id<4&&G!==school.prior)return '<p class="objectiveText">'+G.goal+'</p>'
 const sections={objective:[],conditions:[],scoring:[]}
 // Saved battles may still have arrival text from their opening turn.
 for(const line of G.goal.split(/(?<=[.!?])\s+(?=[A-Z])/)){
  if(/^(Blue|Red) (reinforcements enter from the|reserves (arrive|enter))|^Reserves arrive in round three|^Zulu wings enter from both sides|^The reserve follows in round 3/.test(line))continue
  const key=!sections.objective.length?'objective':/\b(points?|scores?|scoring|earns?|worth)\b/i.test(line)?'scoring':'conditions'
  sections[key].push(line)
 }
 if(sections.scoring.at(-1)==='Objectives score in the final round.')sections.scoring.unshift(sections.scoring.pop())
 const block=(title,lines)=>lines.length?'<section class="briefPart"><b>'+title+'</b><p>'+lines.join(' ')+'</p></section>':''
 const rows=arrivals().map(({round,side,count,edge})=>'Round '+round+' · '+teams[side]+' · '+count+(count===1?' unit':' units')+(edge?' from the '+edge:''))
 return '<p class="objectiveText">'+sections.objective.join(' ')+'</p>'+
  block('Conditions',sections.conditions)+block('Scoring',sections.scoring)+block('Reinforcements',rows.length?[rows.join('<br>')]:[])
}
function missionBrief(m){
 const c=campaigns[campaignIndex(cfg.m)]
 if(c)return '<div class="brief"><b>'+c[1]+' · '+c[2].length+' battles</b><p>'+c[2].map(i=>missions[i][0]).join(' → ')+'</p><p>Win 2 points, draw 1. Every two routed or Unsteady regiments leave one casualty in the next battle, up to three per side.</p>'+(expandedWar(cfg.war)?'<p>Surviving steady troops that inflicted damage earn +1 Command next battle. Broken brigades receive a replacement commander at −1 Command. Empty magazines start with one shot.</p>':'')+'</div>'+(cfg.m===32?pick('Supply base','base',['Railway','Road'],1)+'<small>Railway adds 3 points to the first objective at Savage’s Station and Glendale. Road adds 3 to the second.</small>':'')
 if(civil[cfg.m]?.extended){
  const x=civil[cfg.m]
  return '<details class="brief" open><summary>'+x.date+' · '+maps[m[1]]+' · '+m[2]+' rounds</summary><p>'+m[3]+'</p><strong>Final objectives</strong><p>'+x.labels.map((label,i)=>label+' +'+m[4][i][2]).join(' · ')+'</p></details>'
 }
 return '<div class="brief"><b>'+(civil[cfg.m]?civil[cfg.m].date+' · ':'')+maps[cfg.m===15?cfg.map:m[1]]+' · '+(cfg.m===15?cfg.n:m[2])+' rounds</b><p>'+m[3]+'</p></div>'
}
function campaignBanner(){
 if(!G.route)return ''
 const r=G.route,c=routeInfo(r)
 return '<p>'+c[0]+' · Battle '+(r.stage+1)+' of '+c[2].length+' · '+r.totals.join(' – ')+'</p>'
}
function commanderName(){
 const plan={46:'Allied southern advance',57:'Kutuzov’s redoubts',63:'Wellington’s ridge and Prussian flank'}[G.m]||plans[armyPlan()][0]
 return styles[G.style||0]+(G.style===5?' · '+plan:'')
}
function reviewMap(){
 const map=$('finalField')
 if(!map)return
 const c=map.getContext('2d')
 c.scale(2,2);c.fillStyle='#fff6e5';c.fillRect(0,0,400,550)
 terrainInk(c,random(G.m===15?G.seed:1815+G.m),()=>{},()=>{},true)
 G.obj.forEach((b,i)=>{
  c.beginPath();c.arc(b.x,b.y,47,0,tau);c.strokeStyle='#775f46';c.setLineDash([5,4]);c.stroke();c.setLineDash([])
 })
 for(const u of live().filter(w=>!off(w))){
  c.save();c.translate(u.x,u.y);c.rotate(u.a+Math.PI/2)
  c.fillStyle=colors[u.s];c.strokeStyle='white';c.lineWidth=2
  c.fillRect(-14,-8,28,16);c.strokeRect(-14,-8,28,16)
  c.beginPath()
  if(gun(u))c.arc(0,0,3,0,tau)
  else{c.moveTo(-13,7);c.lineTo(13,-7);if(!cav(u)){c.moveTo(-13,-7);c.lineTo(13,7)}}
  c.stroke();c.restore()
 }
 G.obj.forEach((b,i)=>{
  const side=control(b)
  c.fillStyle=closedBridge(b)||!side?'#66573f':colors[+(side<0)]
  c.beginPath();c.arc(b.x,b.y,12,0,tau);c.fill();c.strokeStyle='white';c.stroke()
  c.fillStyle='white';c.textAlign='center';c.font='bold 16px sans-serif';c.fillText(i+1,b.x,b.y+5)
 })
}
function afterAction(campaign=''){
 const r=G.review
 const row=(title,values)=>'<tr><th scope="row">'+title+'</th>'+values.map(n=>'<td>'+n+'</td>').join('')+'</tr>'
 const both=f=>[0,1].map(f)
 const broken=both(s=>G.u.filter(u=>u.s===s&&off(u)&&u.broken).length)
 const loss=r&&r.loss.map(a=>a.reduce((n,v)=>n+v,0))
 const table='<table'+(r?' class="withLoss"':'')+'><thead><tr><th>Battle record</th><th>Blue</th><th>Red</th></tr></thead><tbody>'+
 row('Victory points',G.score)+(r?row('Orders passed',r.orders.map(a=>a[0]))+row('Orders failed',r.orders.map(a=>a[1])):'')+
 row('Broken brigades',broken)+row('Units on field',both(s=>troops(s).length))+
 (r?row('Casualties taken',loss)+['Infantry','Cavalry','Artillery'].map((name,i)=>row(name,r.loss.map(a=>a[i]))).join(''):'')+'</tbody></table>'
 const field=G.obj.map((b,i)=>'<li>'+(b.name||'Objective '+(i+1))+' · '+(closedBridge(b)?'Closed':b.hit?'Raided':control(b)>0?'Blue':control(b)<0?'Red':'Uncontrolled')+'</li>').join('')
 const events=r?.events.slice()||[]
 if(r&&G.win&&G.reason!=='Final objective score')events.push([G.t,G.reason||G.win])
 let insight=''
 if(r){
  const lead=Math.sign(G.score[0]-G.score[1])
  if(r.swing&&G.reason==='Final objective score'){
   const n=Math.abs(r.swing)
   insight='Round '+r.peak+' had the largest scoring margin. '+teams[+(r.swing<0)]+' outscored '+teams[+(r.swing>0)]+' by '+n+(n===1?' point.':' points.')
  }
  else if(lead&&(loss[0]-loss[1])*lead>0)insight=teams[+(lead<0)]+' led on points despite taking more casualties.'
  else if(r.orders[0][1]>r.orders[0][0])insight='Blue failed more orders than it passed. Keep brigades close to their commanders to reduce distance penalties.'
  else if(broken[0]!==broken[1])insight=teams[+(broken[1]>broken[0])]+' lost more brigades to collapse. Broken units cannot hold objectives.'
 }
 page('<div class="small">After-action review · Round '+G.t+'</div><h2>'+G.title+'</h2><h3>'+G.win+'</h3><p>'+(G.reason||'')+'</p>'+
 (G.ai&&G.style!=null?'<small>Opponent strategy · '+commanderName()+'</small>':'')+
 (insight?'<div class="brief">'+insight+'</div>':'')+table+
 (r?'<small>Orders count Command tests. Casualties include hits recovered by rallying and excess hits.</small>':'<small>Detailed statistics were unavailable for this save.</small>')+
 '<details open><summary>Final battlefield</summary><canvas width="800" height="1100" id="finalField" aria-label="Final troop positions and numbered objectives"></canvas><ol>'+field+'</ol></details>'+
 (events.length?'<details><summary>Key events</summary>'+events.map(([turn,line])=>'<p><b>Round '+turn+'</b><br>'+line+'</p>').join('')+'</details>':'')+
 campaign+button('Home','home()','line'),'paper debrief')
 reviewMap()
}
function campaignEnd(){
 const r=campaignResult(),c=routeInfo(r),a=r.totals
 const names=campaignSides[r.index]||(G.war===5?['Allies','Crown']:G.war===8?['Patriots','Royalists']:G.war===7?['France','Coalition']:['Union','Confederacy'])
 const next=r.finished?'<h3>'+(a[0]===a[1]?'Campaign drawn':names[+(a[1]>a[0])]+' wins the campaign')+'</h3>':button('Next · '+missions[c[2][r.stage]][0],'nextBattle();G.interactive=true;save();resume()','primary')
 afterAction('<h3>'+c[0]+'</h3><p>'+r.stage+'/'+c[2].length+' battles · '+names[0]+' '+a[0]+' / '+names[1]+' '+a[1]+'</p>'+next)
}
function availableScenarios(){
 if(cfg.m>=16&&cfg.war!==warFor(cfg.m))cfg.m=0
 const canBattery=cfg.red===3||lists[cfg.red].some(i=>types[i][1]===2)
 if(!canBattery&&cfg.m===10)cfg.m=0
 return Object.fromEntries(missions.map(([title],i)=>[i,title]).filter(([i])=>i<16&&(i!==10||canBattery)))
}
function historicalSides(){
 const route=campaigns[campaignIndex(cfg.m)]
 const names=forceNames(civil[route?route[2][0]:cfg.m])
 return '<p>'+(route?'Opening battle<br>':'')+'Blue · '+names[0]+'<br>Red · '+names[1]+'</p>'
}
const variationNames=['Fixed','Moderate','Extensive']
function variationControls(){
 return (cfg.variation?'<label class="line">Battle seed<input type="number" inputmode="numeric" placeholder="Random" min="1" max="999999" value="'+(cfg.battleSeed||'')+'" oninput="cfg.battleSeed=this.value?clamp(Math.round(+this.value),1,999999):0;atlasPreview()" onchange="this.value=cfg.battleSeed||&quot;&quot;"></label><small>Leave blank for a fresh setup. Find the seed in the battle menu.</small>':'')
}
function setupReport(){
 if(!G.variation)return ''
 const notes=G.u.filter(u=>u.s===(G.ai?0:G.s)&&u.previousType!=null).map(u=>u.b+' · '+unitName({i:u.previousType})+' → '+unitName(u))
 return '<small>'+variationNames[G.variation]+' variation · Battle seed '+G.battleSeed+(notes.length?'<br>'+notes.join('<br>'):'')+'</small>'
}
function setup(){
 const scenarioOptions=availableScenarios(),m=missions[cfg.m]
 const pos=cover.querySelector('select')&&!cover.innerText.includes('Army builder\nChoose')?cover.scrollTop:0
 const armiesPanel=(cfg.m>=16?(expandedWar(cfg.war)||independence[cfg.war])?historicalSides():cfg.war===7?'<p>Blue · France<br>Red · '+(civil[cfg.m]?napArmies(civil[cfg.m].allies):'Coalition armies by battle')+'</p>':'<p>Blue · Union &nbsp; / &nbsp; Red · Confederacy</p>':pick('Blue army','blue',armies)+pick('Red army','red',armies))
 const terrainPanel=(cfg.m===15?pick('Landscape','map',maps)+pick('Objectives','count',[1,2,3],1)+pick('Rounds','n',[5,6,7,8,9,10,11,12],5)+'<label class="line">Map seed<input type=number min=1 max=999999 value="'+cfg.seed+'" onchange="cfg.seed=clamp(Math.round(+this.value),1,999999);this.value=cfg.seed;atlasPreview()"></label>':'')
 const war=warMenu(),cut=war.indexOf('</label>')+8
 page('<div class="row">'+button('‹ Home','home()')+button('Army builder','builder(true)')+'</div><h2>New battle</h2>'+
 '<div class="sectionTitle">I &nbsp; Historical setting</div>'+war.slice(0,cut)+missionPicker(scenarioOptions)+
 '<div class="atlas"><canvas id="preview" aria-label="Opening terrain and objective values"></canvas><strong>'+m[0]+'</strong>'+missionBrief(m)+'</div>'+terrainPanel+
 '<div class="sectionTitle">II &nbsp; Armies</div>'+armiesPanel+pick('Historical variation','variation',variationNames)+war.slice(cut)+
 '<div class="sectionTitle">III &nbsp; Battle settings</div>'+pick('Army morale','morale',['Half of brigades','All brigades','Objective play'])+(cfg.morale===2?'<small>Brigades hold longer. Once the last round begins, points decide the battle.</small>':'')+pick('Opponent','ai',['Pass and play','Computer'])+(cfg.ai?pick('Difficulty','level',diff)+pick('Opponent strategy','style',styles)+'<small>'+styleNotes[cfg.style||0]+'</small>'+(cfg.level===0?'<small>Cadet gives Blue +1 Command, one extra attack die and one miss reroll. Only a mishap closes brigade orders.</small>':''):'')+'<details class="brief"><summary>Advanced settings</summary>'+variationControls()+tempoButton()+'</details>'+button('Begin battle','begin()','primary')+(G?'<small>Starting replaces your saved battle.</small>':''));atlasPreview();cover.scrollTop=pos}
function builder(back=false){page(button('‹ Back',back?'setup()':'home()')+'<h2>Army builder</h2><p>Choose nine regiments for your custom roster. Each brigade has its own commander. This sandbox has no points cap.</p><div class="row">'+'<label class="war">Copy army<select onchange="custom=lists[+this.value].slice();builder('+back+')"><option disabled selected>Choose an army</option>'+conflicts.slice(0,-1).map(c=>'<optgroup label="'+c.name+'">'+c.ids.map(i=>'<option value="'+i+'">'+armies[i]+'</option>').join('')+'</optgroup>').join('')+'</select></label>'+'</div>'+custom.map((k,j)=>'<label class="line">'+([0,1,2,6].includes(j)?'A':'B')+' · '+(j+1)+'<select onchange="custom['+j+']=+this.value">'+types.map((t,i)=>i===20?'':'<option value="'+i+'" '+(k===i?'selected':'')+'>'+t[0]+'</option>').join('')+'</select></label>').join('')+button('Use as Blue army','useArmy()','primary'))}
function useArmy(){try{localStorage.force2=JSON.stringify(custom)}catch{}cfg.war=openWar;cfg.specific=0;cfg.blue=3;setup()}
function profile(u){
 const t=T(u),range=Math.min(t[5],sightLimit())
 const movement='Move '+speed(u)+'″'+(gun(u)?' '+forms[u.f].toLowerCase():'')
 const fire=t[4]?(gun(u)&&!u.mg?'3/2/1':t[4])+' at '+range+'″':'—'
 return '<p>'+movement+' · Melee '+t[3]+' · Fire '+fire+' · Save '+t[6]+'+ · Cohesion '+t[7]+'</p>'+t[8].split(' ').filter(Boolean).map(k=>'<p><b>'+traitLabel(k)+'</b> · '+traits[k]+'</p>').join('')}
const fieldSections=[
['Quick start',[
 ['Historical variation','Fixed keeps the standard setup. Moderate and Extensive vary positions by up to 1″ or 2″ and can replace one or two duplicate units with troops of the same arm and contingent. Scheduled waves and morning mist may shift one round.'],
 ['Battle seed','Leave blank for a new setup. To repeat an opening, use the seed from the battle menu with the same settings and map seed. Combat rolls stay random.'],
 ['Readiness','Eager adds 1 to the Command target for individual orders. Hesitant subtracts 1. Brigade orders ignore both. Each side receives equal numbers of each.'],
 ['Play a round','Blue goes first. Each side completes Command, Fire and Melee. Tap End phase to advance. After Red finishes, the round ends.'],
 ['Choose armies','Select a conflict for its army lists. Historical battles assign both sides. For a custom force, use Army builder and select Open battle.'],
 ['Give an order','Tap a ready unit, then a destination or enemy. Check the preview and tap Issue order. Use Form to change formation or Face to turn.'],
 ['Fire and fight','In Fire, select a shooter and an outlined target. Tap Resolve attack. In Melee, select a linked enemy. End phase resolves any remaining fights automatically.'],
 ['Read the map','Crossed lines mark infantry, a slash cavalry, a dot artillery and a circle an officer. The white triangle points forward. A and B identify brigades. A8 means Brigade A has Command 8.'],
 ['Map controls','Drag to pan and pinch to zoom. Measure uses two points. Tap Layers for map symbols, command distances, movement, fire, tactics and visibility. Tap the conditions strip to change views. Units opens the roster.'],
 ['Choose rules','Enable Specific rules in New battle for conflict bonuses and restrictions. Historical objectives, deployments and weather apply either way.'],
 ['Win a battle','Open the battle menu for Scenario objective. Break the opposing army or finish with more points. Equal scores at the round limit give a draw.'],
 ['Difficulty','Against the computer, Cadet gives Blue +1 Command, one extra attack die and one miss reroll. Only a mishap closes orders on failure. Regular, Veteran and pass and play use equal dice rules.'],
 ['Save and resume','Play saves automatically in this browser. Use the upper-right menu for Home or Field guide. Continue restores the battle. Starting another battle replaces the save.']
]],
['Unit conditions',[
 ['D · Disordered','A final shooting roll of 6 causes D even if saved. Retreats, evasion, mishaps and emergency squares can also cause D.','−1 to hit and −1 on morale tests. No normal orders, Rally, charge, countercharge, turn or evade. Support, defensive fire and emergency square remain possible.','D clears at the end of your turn if out of melee and in an intact brigade. A disorderly retreat delays recovery by one turn.'],
 ['U · Unsteady','Casualties have reached Cohesion. Apply −1 to hit. The unit counts toward brigade collapse and cannot control objectives, charge, countercharge, turn or evade.','It can still move, shoot, fight and support. Rally or Tenacious can remove a casualty. Passing a morale test does not heal the unit.'],
 ['DU · Both conditions','Apply −1 to hit only once. D still reduces the morale roll. U still counts toward collapse. Clear D before using Rally.'],
 ['R · Broken brigade','No orders, Rally, support or objective control. Shooting and melee remain possible. Within 12″ of the enemy, retire unless Engaged, in square or in a building. Farther away, hold or retire. Guns forced to retire without room to limber are lost.'],
 ['Gold dots · Casualties','Each dot is one unsaved hit. At 2/3 hits, a unit has two casualties and Cohesion 3. Extra hits beyond Cohesion reduce its next morale roll, then clear.'],
 ['Grey · Spent','The unit has acted this phase. A failed order can spend it. Movement usually leaves it free to shoot in Fire.'],
 ['Amber · Engaged','Linked units fight together in Melee. They cannot move normally, shoot or support another fight. Retreat or rout ends contact.'],
 ['Fatigue','Lose 2″ per move and 1 Command. Camel units lose only Command. Long marches, mountain deployments or lack of water can cause Fatigue where those rules apply.'],
 ['Suppressed, Jammed or Reloading','These conditions block shooting, including defensive fire. Suppression ends after the next friendly Fire phase. Jams and reloads clear at the end of the missed Fire phase.'],
 ['Ammunition','Each volley costs one shot, or two with repeaters. Start within 12″ of your brigadier to resupply. In Sudan, use a water objective within 6″ instead.']
]],
['Stats and dice',[
 ['Unit cards','Cards show base values. Details shows current movement and range.'],
 ['Move and range','Move is the distance per move on open ground. Range is measured from the front of the shooter to the nearest edge of the target. The ruler uses inches (″).'],
 ['Fire and Melee','Fire gives dice per volley. Melee gives dice in close combat. Artillery normally rolls three shooting dice within 6″, two through half range and one beyond.'],
 ['Hit and Save','D6 means one six-sided die. Roll one per attack. A 4+ normally hits. Roll a Save for each hit. A save at or above the target cancels one hit. Lower thresholds are better. An arrow shows a reroll. Only the second result counts.'],
 ['Cohesion and Command','Cohesion is the casualty limit before a regiment becomes Unsteady. Command is the target for order rolls. A morale test checks whether a regiment holds, retires or routs.'],
 ['Damage forecast','The percentage is the chance of at least one casualty. At Hit 4+ and Save 4+, each die has a 25% chance of damage. Three dice still have a 42% chance of zero damage before rerolls.']
]],
['Command and movement',[
 ['Command · Effective rating','Roll 2D6 against Command. Match it or roll one below for one move, two below for two moves, three or more below for three. Higher totals fail. At Command 8, rolls of 2–5 give three moves, 6 gives two and 7–8 give one.'],
 ['Command modifiers','Subtract 1 per full 12″ from the brigadier and 1 for an enemy within 12″. Attack column adds 1. March and limbered formations add 1, or 2 on a road. Effective Command stays between 5 and 10.'],
 ['Initiative','Before normal orders, a unit starting within 12″ of an enemy can make one automatic move. Eligible formation changes and charges within one move also need no roll. A Disordered unit can only retreat to its rear.'],
 ['Brigade orders','Brigade moves connected troops within 6″ of one another. Squares and deployed guns stay out. Use the longest applicable command distance, lowest formation bonus and any enemy proximity penalty. If the group would split, it stays put. Disorder from a mishap still applies.'],
 ['General and closed orders','Assign the general to one brigade before normal orders. Reroll its first failed command except a 12. Keep the second result. Moving a brigadier or switching brigades closes the previous command.'],
 ['Failed orders and mishaps','A failed order usually ends that brigade’s orders. Units with Veteran drill, squares, march columns and limbered guns can still get one ordinary move.','A 12 closes orders. For movement mishaps, roll a D6. On 1–2 fall back, 3–4 halt, 5–6 advance. All affected troops become Disordered.'],
 ['Lead','Choose a ready regiment within 12″ of its free brigadier. Guns, squares and Disordered units cannot use this order. Success allows up to three moves, turns or formation changes. A charge or Finish ends the sequence. The brigadier gives no more orders.'],
 ['Rally','Select an unused brigadier, then an unused regiment of the same brigade within 12″. It needs at least two casualties and must be orderly, unengaged and in an intact brigade. Success removes one casualty. The attempt ends brigade orders.']
]],
['Formations',[
 ['Line and attack column','Line uses the unit’s normal values. Attack column adds 1 Command, improves Save by one against non-artillery attacks and reduces base Fire to one die.'],
 ['March column','Cannot shoot or charge. Roll one base melee die and worsen Save by two. A forced retirement changes the column to line if space permits and causes Disorder.'],
 ['Deployed and limbered guns','Deploy to fire. Deployed guns can move once up to 6″. Limbered foot guns move 12″ and horse guns 18″. Limbered guns cannot fire and are lost in melee.'],
 ['Square · Pinned','Fire one base die in any direction and fight with two. Gain 3 combat points against cavalry alone. Hold instead of retiring. A square can move once rearward at half speed but cannot charge. Enemy cavalry within 12″ pins it in place and prevents formation changes.'],
 ['Screen · Skirmish','Screens can enter woods off-road, fire in any direction (including defensive fire) and gain +1 to shoot, including at close range only once. They take −1 to hit in melee and cannot receive support. They can charge screens, guns, march columns, garrisons or the exposed flank of an enemy already Engaged to its front.']
]],
['Weather and visibility',[
 ['Mist and nightfall','When the briefing sets visibility to 12″, both shooting and charges stop at that range. Morning mist lifts after the stated rounds. Nightfall starts in the round shown.'],
 ['Fog of war · Last sightings','In reconnaissance battles, troops spot enemies within 12″. Scouts and screens can spot to 24″ with a clear view. Firing reveals a unit until its next turn, even on a miss. A hollow circle marks its last sighting. Spotting an enemy does not extend weapon range.'],
 ['Concealment and ambush','Concealed troops cannot be targeted. Moving, firing, entering melee or coming within 12″ of the enemy reveals them. With Specific rules, a Concealed shooter gains one attack die.'],
 ['Rain and snow','Rain removes one shooting die during the first two rounds, to a minimum of one. Snow reduces each move by 2″.'],
]],
['Terrain',[
 ['Woods and hills','Use a road or screen to enter woods unless a unit has a movement exception. Off-road movement usually costs double. Woods improve shooting saves by one. Hills, buildings, woods and intervening units can block sight.'],
 ['Rivers, bridges and cliffs','Cross water at marked crossings. Closed bridges block passage and stop scoring. Cliffs are impassable.'],
 ['Buildings and forts','Entering costs 6″. A garrison improves shooting saves by two, uses up to two base fire dice and two melee dice, and gains 2 combat points. It holds instead of retiring. Cavalry cannot charge it.'],
 ['Breaches and urban streets','Where breaches apply, two artillery hits on a garrison remove the fort’s protection even if saved. A broken outline marks the breach. In urban battles enter through the gaps and fire within 30° of a street axis.']
]],
['Fire and melee',[
 ['Choose a target','Shoot at the nearest clear target in the front arc, about 45° either side of facing. You can bypass screens, deployed guns and covered troops. Artillery can choose freely if the first clear target is beyond half range.'],
 ['Shooting modifiers','Gain +1 to hit within 6″ or in screen, once. Lose 1 against screens or deployed guns. Artillery gains 1 against columns and squares, loses 1 beyond half range and worsens enemy saves by two through half range or one beyond.'],
 ['Enfilade','Reroll misses when firing along a line or attack column from its flank, or down a march column from the front or rear. Screens, howitzers and long-range guns cannot enfilade. Garrisons are protected.'],
 ['Charge and defensive fire','Charge a visible enemy in front along a clear path. Falling short leaves the units separate. Engaged defenders hold. An eligible defender can fire once before contact. Test the charger immediately if Unsteady or damaged by artillery.'],
 ['Other reactions','Hold accepts contact. Turn faces a flank or rear threat. Evade moves eligible cavalry or screens away and causes Disorder. Countercharging cavalry gains a charge bonus and disorders charging infantry, cancelling its bonus.'],
 ['Emergency square','Eligible infantry facing a frontal cavalry charge must attempt square if space permits outside a garrison. This uses the defensive fire reaction. Roll 2D6. On 2 the attempt fails and causes D. On 12 the square forms with D. Otherwise it forms normally.','A square stops cavalry unless Unsteady or Disordered. Cavalry never gains a charge bonus against a square.'],
 ['Melee score','Charging or winning the previous round of continuing combat gives +1 to hit. Attacking outside the front usually costs 1. Add casualties inflicted, support and combat bonuses. Higher score wins. Bonuses do not inflict casualties.'],
 ['Support','Gain 1 point for each supported outer flank and rear within 6″. Each supporter scores once per phase. Unsteady or Disordered units can support. Engaged, Broken, limbered or marching units cannot. Guns, squares, screens, garrisons and flank-engaged troops cannot receive support.']
]],
['Morale tests',[
 ['When to test','After Fire, test for excess casualties. Against defensive fire, test immediately if Unsteady or damaged by artillery. In melee, test all losers and Unsteady units on a draw. Uncertain units also test after taking casualties.'],
 ['Supporting units','When a friend breaks, each eligible supporter tests once per fight even if it scored no bonus. Infantry and cavalry above Cohesion 1 ignore losses of artillery and Cohesion 1 units.'],
 ['Calculate the result','Roll 2D6. Subtract one per excess casualty, one for Disorder and one for any artillery casualties from shooting or defensive fire. Discard excess casualties after the test.'],
 ['Morale test results','TABLE','Use Melee for defensive fire and support. Squares and garrisons hold instead of retiring.'],
 ['Hold, retire or rout','Hold keeps the unit in place. Retire one full move back, or away from a sole flank or rear attack. Try two moves if blocked. If both fail, rout and remove the unit. Retirement normally causes Disorder. Cavalry retiring on 7+ stays orderly if the first move succeeds.'],
 ['Drawn melee','Steady cavalry retires. Other steady troops normally stay in contact. An amber link means the fight continues next Melee.']
]],
['Objectives and victory',[
 ['Control an objective','Count steady regiments within 6″ of the marker. Officers never count. Disorder alone does not prevent control. A tie gives neither side control.'],
 ['Scoring and timing','General scenarios normally score each round. Historical battles normally score marked objectives in the final round. Check Scenario objective for exceptions, timed bonuses and linked positions.'],
 ['Objective play','The default for new battles. A brigade breaks when at least half its counted regiments are lost and at least three quarters are lost or Unsteady. Pending reinforcements keep their brigade in play. Losing both brigades ends the battle early. Once the last round starts, finish it and compare points.'],
 ['Breaking a brigade','Check at the start of each side’s turn and for both sides at the end. Count arrived troops. Exclude guns and Cohesion 1 troops unless fewer than half remain to count. In either classic mode, half lost or Unsteady breaks a brigade. With two regiments, both must qualify.'],
 ['Classic morale','Half of brigades ends the battle when one of two breaks. All brigades lets the remaining brigade fight on. At the round limit, check both armies before comparing points. Simultaneous collapse is a draw.'],
 ['Reinforcements and roads','An arrow marked R and a number shows the entry edge and round. In Bohemia, enemy control of the named approach at the end of the preceding round delays reinforcements by one round.'],
 ['Wagons and raids','Outnumber the enemy within 6″ of a wagon to advance it 7″ each round. Enemy superiority captures it. Each delivery earns 3 points. Captured or stranded wagons give the enemy 3.','In raids, control a target to score it once. Return a raider that visited a captured target to the home strip for 2 points. Defenders score untouched targets.'],
 ['Exits and losses','In breakout battles, each steady regiment free of melee in the exit strip scores 3 once at round end. The second earns 3 extra. Where the briefing specifies casualty points, each routed regiment gives the enemy 2.']
]],
['Campaigns',[
 ['Start and continue','Select a conflict in New battle. Under Scenario, choose Linked campaigns. After each battle, select Next. From Home, Battle result reopens the last result.'],
 ['Campaign points','A win earns 2 points and a draw earns 1 per side. The higher total after the last battle wins. Equal totals give a draw.'],
 ['Carrying losses','Each pair of routed or Unsteady regiments gives one starting casualty in the next battle, up to three per side. The penalty follows the side even when its army changes.'],
 ['Experience and supply','Where the briefing allows carryover, a steady survivor that inflicted casualties gives its slot +1 Command next battle. A Broken brigade gets a replacement commander at −1 Command. Empty ammunition stores start with one shot if the new unit uses ammunition.'],
 ['Lesnaya to Poltava','Each lost Swedish wagon delays the second wing by one round and reduces starting ammunition by one, to a minimum of one. Losing any wagons also costs 2″ per move for the first two rounds at Poltava.']
]],
["Unit traits", [["Opening volley", "Add one shooting die to the first volley of the battle, including defensive fire. It is spent even when the volley inflicts nothing."],
["Elite", "At the start of the side’s turn, roll 4+ on one die to clear D early. This cannot restore order in a Broken brigade."],
["Dependable", "+1 Command for a single unit or a group made entirely of Dependable troops. The effective rating still cannot exceed 10."],
["Unreliable", "Matching Command exactly gives no standard movement to this unit. Other members may move if cohesion permits. An exact match alone does not trigger a general reroll or close the brigade."],
["Tenacious", "If Unsteady with no enemy within 12″, recover one casualty on 4+. Check at the start of your turn after brigade morale. Broken brigades cannot recover through Tenacious or Elite."],
["Disciplined", "Use the highest result on the first morale test. Cavalry can still retire and artillery can still break in melee."],
["Resolute", "Reroll one failed save per incoming attack. The second roll stands."],
["Precision fire", "Reroll one missed shooting die per attack. This does not reroll a save or a melee attack."],
["Shock assault", "Reroll failed attack dice on the charge against the charged opponent. No continued bonus in later rounds."],
["Shock cavalry", "Add D3 to melee score on the charge. A D6 of 1–2 adds one, 3–4 adds two and 5–6 adds three. No extra casualties."],
["Lance", "On a charge make the defender’s save threshold worse by one against cavalry or two against infantry. The same two-step penalty applies to other non-cavalry defenders."],
["Scout", "Ignore the command distance penalty for this unit. Proximity to the enemy still matters. Scout does not automatically put the unit in Screen."],
["Inexperienced", "On the first attack, shooting or melee, roll a D6. On 1–3 remove one attack die, keeping at least one. On 4–6 add one attack die."],
["Uncertain", "Taking a casualty requires a test even below Cohesion. Ordinary fire checks once at phase end. Test immediately after defensive fire. Melee checks even if the unit won. Several triggers in one resolution do not mean several tests."],
["Veteran drill", "A failed ordinary move or group move can still grant one move unless the roll is a mishap. It does not guarantee a charge, formation change, Lead or Rally."]]]
]
const breakChart=`<table><caption>Modified morale test</caption><thead><tr><th>Cause</th><th>Roll</th><th>Foot</th><th>Horse</th><th>Guns</th></tr></thead><tbody>
<tr><td>Either</td><td>≤4</td><td>Rout</td><td>Rout</td><td>Rout</td></tr>
<tr><td>Either</td><td>5</td><td>Retire</td><td>Retire</td><td>Rout</td></tr>
<tr><td>Fire</td><td>6</td><td>Hold</td><td>Hold</td><td>Rout</td></tr>
<tr><td>Fire</td><td>7+</td><td>Hold</td><td>Hold</td><td>Hold</td></tr>
<tr><td>Melee</td><td>6</td><td>Retire</td><td>Retire</td><td>Rout</td></tr>
<tr><td>Melee</td><td>7+</td><td>Hold</td><td>Retire</td><td>Rout</td></tr></tbody></table>`
function guideBook(){
 const units=types.map(([name,arm,move,melee,fire,range,save,stamina,skills],i)=>{
  if(i===20)return [name+' · Officer','Base move 48″ · Command 8 in A and 9 in B. Select the brigadier to assign the general or rally a regiment. Officers have no separate attacks, saves or casualty track.']
  const alias=civilNames[i]!==name&&civilNames[i]
  const names=armies.filter((_,j)=>(lists[j]||custom).includes(i))
  return [name+' · '+['Infantry','Cavalry','Artillery'][arm],
   alias?'Civil War · '+alias:'',
   'Base move '+(arm===2?'6″ deployed / '+(i===17?18:12)+'″ limbered':move+'″')+' · Melee '+melee+' · Fire '+(arm===2?'3/2/1':fire)+(range?' at '+range+'″':'')+' · Save '+save+'+ · Cohesion '+stamina,
   ...skills.split(' ').filter(Boolean).map(k=>traitLabel(k)+' · '+traits[k]),trained({i})?'Can form emergency square against frontal cavalry.':'',names.length?'Army lists · '+[...new Set(names)].join(', '):'']
 }).sort((a,b)=>a[0].localeCompare(b[0]))
 const byName=(a,b)=>a[0].localeCompare(b[0])
 const warName=i=>conflicts[warFor(i)].name.split(' · ')[0]
 const routes=[],scenarios=[]
 missions.forEach(([name,map,rounds,goal,objs],i)=>{
  const route=campaigns[campaignIndex(i)]
  if(route){
   routes.push([name+' · '+route[1],warName(i),route[2].map(j=>missions[j][0]).join(' → ')])
   return
  }
  const x=civil[i]
  const location=x?[warName(i),x.date]:['General']
  const info=i===15?'Choose terrain, objectives, rounds and a map seed.':maps[map]+' · '+rounds+' rounds'
  const markers=x?.labels.map((title,j)=>title+' +'+(objs[j]?.[2]||1)).join(' · ')
  scenarios.push([name,location.join(' · ')+' · '+info,goal,markers|| (i===4?'The village scores double.':i===8?'The eastern ridge scores twice.':'')])
 })
 const rosters=armyOptions.map(([id,name])=>{
  const ids=lists[id]||custom
  const wing=slots=>slots.map(n=>(conflicts[13].ids.includes(id)&&civilNames[ids[n]])||types[ids[n]][0]).join(', ')
  const war=id===3?'Open battle':conflicts.find(c=>c.ids.includes(id)).name
  const duplicate=armies.filter(n=>n===name).length>1
  return [duplicate?name+' · '+war.split(' · ')[1]:name,war,'Brigade A · Command 8 · '+wing([0,1,2,6]),'Brigade B · Command 9 · '+wing([3,4,5,7,8])]
 })
 const chapters=fieldSections.map(([name,rows])=>[name,name==='Campaigns'?[...rows,...routes.sort(byName)]:name==='Unit traits'?[...rows].sort(byName):rows])
 return [...chapters,
  ['Specific rules',conflicts.slice(0,-1).map((c,i)=>[c.name,c.rules,theatreRules[i]?'Historical scenarios · '+theatreRules[i]:''])],
  ['Unit cards',units],['Army lists',rosters],['Scenario objectives',scenarios.sort(byName)]]
}
function fieldText(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/distressed/g,'disordered').replace(/\bshaken\b/g,'unsteady').replace(/\bstaff\b/g,'command').replace(/\bstamina\b/g,'cohesion').replace(/break test/g,'morale test').trim()}
function guideResults(book,topic,search){
 const q=fieldText(search),words=q.split(/\s+/)
 const sections=book.map(([name,rows],i)=>{
  if(!q&&topic!==i)return ''
  const found=rows.filter(row=>{const text=fieldText(name+' '+row.join(' '));return words.every(w=>text.includes(w))})
  if(!found.length)return ''
  if(q)found.sort((a,b)=>Number(fieldText(b[0]).includes(q))-Number(fieldText(a[0]).includes(q)))
  const entry=([title,...body],j)=>'<details'+(found.length===1||!q&&(body.includes('TABLE')||!j&&rows.length<16)?' open':'')+'><summary>'+title+'</summary>'+body.filter(Boolean).map(t=>t==='TABLE'?breakChart:'<p>'+t+'</p>').join('')+'</details>'
  const heading='<h3>'+name+'</h3>'
  if(q||rows.length<30)return heading+found.map(entry).join('')
  const groups=new Map(),intro=[]
  for(const row of found){
   if(name==='Campaigns'&&row.length===2){intro.push(row);continue}
   const key=name==='Unit cards'?row[0].split(' · ').at(-1):row[1].split(' · ')[0]
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(row)
  }
  return heading+intro.map(entry).join('')+[...groups].sort(([a],[b])=>a.localeCompare(b)).map(([title,items])=>
   '<details class="guideGroup"><summary>'+title+'</summary>'+items.map(entry).join('')+'</details>').join('')
 }).join('')
 return sections||'<p>No entries found. Try a shorter term or a unit name.</p>'
}
function about(back){
 page('<div>'+button('‹ Field guide','guide('+back+')')+'</div>'+
 '<div><h2>Kriegsspiel</h2><i>The Art of War, 1700–1900</i></div>'+
 '<p>A historical wargame by APDL.</p>'+
 '<p>The game draws on the tradition of military simulation and historical wargaming. Its scenarios offer simplified interpretations of historical engagements.</p>'+
 '<p>An independent, noncommercial project.</p>'+
 '<small>© 2026 APDL · Original text and artwork licensed under <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC 4.0</a>. Code and fonts are licensed separately.</small>','paper about')
}
function guide(back=false){
 const book=guideBook()
 page('<div class="guideTop">'+button(back?'‹ Battle menu':'‹ Home',back?'battleMenu()':'home()')+
 button('About','about('+back+')')+'<button id="guideIndex">Contents</button></div><h2>Field guide</h2>'+
 '<input type="search" id="guideFind" aria-label="Search the field guide" placeholder="Search">'+
 '<div id="guideBody"></div>','paper fieldGuide')
 const find=$('guideFind'),body=$('guideBody')
 function index(){
  find.value='';cover.scrollTop=0
  body.innerHTML='<div class="guideGrid">'+book.map(([name],i)=>'<button data-topic="'+i+'">'+name+'</button>').join('')+'</div>'
 }
 function show(i){
  body.innerHTML=guideResults(book,i,find.value)
  cover.scrollTop=0
 }
 body.onclick=e=>{const b=e.target.closest('[data-topic]');if(b){find.value='';show(+b.dataset.topic)}}
 find.oninput=()=>{if(find.value.trim())show(-1);else index()}
 $('guideIndex').onclick=index
 index()
}
function resetPick(){sel=dest=first=last=null;ruler=false;mode=''}
let pendingSeed
function openingSettings(){
 if(!pendingSeed)pendingSeed=1+Math.floor(Math.random()*999999)
 return {...cfg,battleSeed:cfg.variation?(cfg.battleSeed||pendingSeed):0}
}
function begin(){const settings=openingSettings();pendingSeed=null
 if(cfg.m>=46)startHistorical(settings);else if(cfg.war===13&&cfg.m>=16)startCivil(settings);else init(settings,custom);G.interactive=true;save();resume()}
function resume(){resetPick();layer=0;fit();play()}
function battleMenu(){if(school)return lessonMenu();
 clearTimeout(aiTimer)
 page('<div class="small">Battle menu</div><h2>'+G.title+'</h2>'+campaignBanner()+
  '<div class="brief"><strong>Scenario objective</strong>'+briefing()+'</div>'+setupReport()+
  (G.ai&&G.style!=null?'<small>Opponent strategy · '+commanderName()+'</small>':'')+button('Resume battle','play()','line')+button('Map layers & symbols','viewMenu()','line')+button('Field guide','guide(true)','line')+
  tempoButton()+button('Home','home()','line')+warBrief()+
  '<div class="brief"><p>'+(scenario()?.forces?forceNames(scenario()).join(' / '):armies[G.blue]+' / '+(scenario()?.nap?napArmies(scenario().allies):armies[G.red]))+' · '+maps[G.map]+(G.m===15?' · Seed '+G.seed:'')+'</p></div>'+
  '<small>Army morale · '+(['Half of brigades','All brigades','Objective play'][G.morale]||'All brigades')+'</small>'+
  '<small>'+(saved?'Saved on this device':'Storage unavailable')+'</small>'+
  '<details><summary>Battle log</summary>'+(G.log||[]).map(v=>'<div class="line">'+v+'</div>').join('')+'</details>')
}
const battleStatus=document.createElement('div'),menuButton=document.createElement('button')
battleStatus.style.display='contents'
menuButton.type='button'
menuButton.textContent='☰'
menuButton.setAttribute('aria-label','Battle menu')
menuButton.style.cssText='min-width:46px;font-size:21px'
menuButton.addEventListener('click',battleMenu)
$('bar').append(battleStatus,menuButton)
function roster(){page(button('‹ Battle','play()')+'<h2>'+armies[G.s?G.red:G.blue]+'</h2>'+G.u.filter(u=>u.s===G.s&&!u.dead).map(u=>button(label(u)+'<span>'+(u.at>G.t?'Round '+u.at:ready(u)?'Ready':'Idle')+'</span>',u.at>G.t?'':'focusUnit('+u.id+')','line')).join(''))}
function focusUnit(id){resetPick();sel=G.u[id];X=sel.x;Y=sel.y;Z=1.4;play()}
function respond(){
 const u=G.u[G.pending.att],v=G.u[G.pending.def]
 page('<div class="small">'+teams[v.s]+' · Charge response</div><h2>'+unitName(v)+'</h2><p>'+unitName(u)+' is charging. Choose a response for '+teams[v.s]+'.</p>'+responses(u,v).map(k=>button(k,"answer('"+k+"')",'line')).join(''))
}
function answer(k){
 const before=still(),o=reaction(k);animateTurn(before);save();render();result(o.title,o.msg,o.dice)
}
function play(){if(school&&lessonPlay())return;
 clearTimeout(aiTimer);cover.innerHTML='';if(G.lead)sel=G.u[G.lead.id];render()
 if(G.win&&G.route)return campaignEnd()
 if(G.win)return afterAction()
 if(G.pending)return respond()
 if(G.ai&&G.s)aiTimer=setTimeout(()=>{const before=still();bot();animateTurn(before);save();play()},tempo===1?210:490)
}
function advance(){
 if(G.lead||G.pending||G.ai&&G.s||G.win)return
 resetPick()
 const before=still(),p=G.p,msgs=next();animateTurn(before)
 save();render()
 if(msgs.length)return result(p===1?'Morale tests':'Melee resolved',msgs.join('<br><br>')+(!G.ai&&!G.p&&!G.win?'<br>Pass to '+teams[G.s]:''))
 if(!G.ai&&!G.p&&!G.win)return result(teams[G.s]+' to play','Round '+G.t+' · Pass the device')
 play()
}
function act(k,arg){
 if(school)school.hits=dest?.h
 const before=still(),shot=G.p===1&&dest?[sel,dest]:null
 const o=k==='attack'?(G.p===1?shoot(sel,dest):meleeRound(sel,dest)):order(sel,dest||sel,k,arg)
 animateTurn(before,shot)
 if(school)lessonAction(k,arg,o,before)
 resetPick();save();render()
 if(o.pending)return respond()
 result(o.title,o.msg,o.dice)
}
function assignGeneral(){
 G.generalWing=sel.b;save();render()
}
function setMode(k){mode=mode===k?'':k;dest=null;render()}
function inspect(){page(button('‹ Battle','play()')+'<h2>'+label(sel)+'</h2>'+profile(sel)+'<p>'+statusPeriod(sel)+'</p>'+warBrief()+'<p>'+ground(sel)+' · '+sel.h+(sel.h===1?' hit':' hits')+'</p>')}
function commandSummary(group,kind){
 const staff=chief(group[0]).staff,r=groupRating(group,kind)
 return 'Command '+r+(staff===r?'':' (Staff '+staff+(r>staff?' + ':' − ')+Math.abs(r-staff)+')')
}
function confirmLead(){
 page('<h2>Lead</h2><p>'+label(sel)+' · '+commandSummary([sel],'follow')+' · '+odds([sel],'follow',1)+'% success</p><p>Roll once for up to three moves, including formation changes and a charge. This ends brigade orders even if the roll fails.</p>'+button('Roll order',"act('follow')",'primary')+button('Cancel','play()'))
}
function preview(u,k){
 if(G.lead)return '<p>Lead · '+G.lead.left+' moves left · No further roll</p>'
 if(k==='attack')return '<p><small>'+strikeForecast(u,dest,G.p===2)+(G.p===1&&coverAt(dest)?' · Cover':'')+(G.p===2?' · '+engagement(u).length+' in this fight':'')+'</small></p>'
 if(off(u)&&k!=='rally'||k==='initiative')return '<small>No command roll</small>'
 const g=k==='group'?groupFor(u):[k==='rally'?dest:u]
 const cost=k==='charge'?chargeRoute(u,dest)?.cost:['face','rally'].includes(k)?0:path(u,dest).at(-1)?.cost
 const need=Math.max(1,Math.ceil(cost/(8*speed(u))))
 if(k==='charge'&&u.initial&&!G.ordered&&need===1)return '<p>Initiative · Defender can react</p>'
 return '<p><small>'+odds(g,k,need)+'% '+(k==='charge'?'to reach before reaction':k==='group'?'roll for lead unit':k==='face'?'to turn':k==='rally'?'to rally':'to reach destination')+' · '+commandSummary(g,k)+'</small></p>'
}
function reason(u){
 if(u.done)return 'Already acted.'
 if(G.p===2)return 'No pending melee.'
 if(G.p===1&&!stocked(u))return u.suppressed?'Suppressed until the end of Fire.':u.jam?'Jammed. Miss one Fire phase.':u.reload?'Reloading.':'Out of ammunition. Resupply near '+(era(17)?'an objective.':'your brigadier.')
 if(G.p)return engaged(u)?'In melee. No shooting.':'No legal shot. Check range, facing and visibility.'
 if(engaged(u))return 'In contact. Fight in Melee.'
 if(u.broken)return 'Brigade withdrawing.'
 if(pinned(u))return 'Square pinned by cavalry.'
 if(u.dis)return 'Disordered. No normal orders.'
 return 'Brigade orders closed.'
}
function availableCharge(u,v){
 const route=chargeRoute(u,v)
 return route&&(!G.lead||route.cost<=G.lead.left*8*speed(u))
}
function orderWarning(message){
 dest=null
 render()
 const prompt=$('panel').querySelector('article .orderPrompt')
 if(prompt){prompt.setAttribute?.('data-warning','');prompt.textContent=message;prompt.scrollIntoView?.({block:'nearest'})}
}
function render(){
let ai=G.ai&&G.s,u=sel,score='<b style="color:'+blue+'">'+G.score[0]+'</b> – <b style="color:'+red+'">'+G.score[1]+'</b>'
battleStatus.innerHTML='<span style="color:'+colors[G.s]+'">'+teams[G.s]+' · '+G.t+'/'+G.n+'</span><b>'+phases[G.p]+'</b><span class="score">'+score+'</span><span class="battleName">'+G.title+'</span>'
const report=[layer?views[layer][0]:'',layer===5&&!u?'Select a regiment':'',conditions()].filter(Boolean).join(' · ')
if(report)battleStatus.innerHTML+=button(report,'viewMenu()','weather')
let count=side(G.s).filter(ready).length,h='<b>'+count+' ready</b><p>'+(ai?'Red is playing…':count?(G.p===2?'Resolve linked fights or tap End phase to resolve them automatically.':(G.goal.split('. ')[0].replace(/\.$/,'')+'.')):'No actions remaining.')+'</p>'
if(school&&!ai&&!u)h=lessonAdvice()||h
if(ai&&G.log[0])h+='<small>'+G.log[0]+'</small>'
if(ruler)h='<h2>'+(last?(D(first,last)/8).toFixed(1)+'″':'Measure')+'</h2><p>Tap two points.</p>'
if(u){let g=mode==='group'?groupFor(u):[u],r=off(u)?u.staff:groupRating(g,mode||'move')
const chargeHint=!G.p&&ready(u)&&!off(u)&&enemy(u).some(v=>visibleCounter(v)&&availableCharge(u,v))
h='<div class="row unitTitle"><h3>'+label(u)+'</h3>'+(!off(u)?button('Details','inspect()'):'')+(G.lead?button('Finish',"act('finish')"):button('✕','resetPick();render()'))+'</div><small>'+ground(u)+' · '+(off(u)?'Command '+u.staff+(u.closed?' · Orders closed':''):forms[u.f]+(u.dis?' · Disordered':'')+(shaken(u)?' · Unsteady':''))+'</small>'
let opt=(l,k)=>button(l,"setMode('"+k+"')",mode===k?'tag':'')
if(!off(u))h+=unitFacts(u,isFinite(r)?r:rating(u))
const details=u.origin!=null?[armies[u.origin]]:[]
if(layer===2&&!G.p&&dest&&u&&dest.id==null&&mode!=='face'){
 const cost=path(u,dest).at(-1)?.cost
 if(cost)details.push('Movement cost · '+(cost/8).toFixed(1)+'″')
}
const status=statusPeriod(u)
if(status)details.push(status)
if(details.length)h+='<small>'+details.join(' · ')+'</small>'
if(!ready(u))h+='<p>'+reason(u)+'</p>'
else if(!G.p&&u.broken)h+='<p>Broken brigade · Outside 12″</p>'+button('Hold',"act('hold')")+button('Retire',"act('retire')")
else if(dest){
let k=mode||'move',n=((G.p===1?rangeTo(u,dest):D(u,dest))/8).toFixed(1),name=k==='attack'?'Attack '+unitName(dest):k==='rally'?'Rally '+unitName(dest):k==='charge'?'Charge '+unitName(dest):k==='face'?'Change facing':off(u)?'Relocate officer · Ends brigade orders':k==='follow'?'Lead':k==='group'?'Move '+g.length+' units':'Advance'
h+='<p>'+name+' · '+n+'″'+(k==='move'||k==='group'?' · '+ground(dest):'')+'</p>'+preview(u,k)+button(G.p?'Resolve attack':'Issue order',"act('"+k+"'"+(k==='rally'?',dest':'')+")",'primary')
}else if(G.p)h+=G.p===2?'<p>Tap a linked enemy to resolve this fight.</p>':'<p>Tap an outlined target · Front to edge · '+Math.min(T(u)[5],sightLimit())+'″</p>'
else if(off(u))h+='<p class="orderPrompt" role="status">'+(troops(u.s).some(w=>canRally(u,w))?'Tap a wounded regiment to rally. ':'')+'Moving this officer ends brigade orders.</p>'+(!G.ordered&&G.general?button(G.generalWing===u.b?'General assigned':'Assign general','assignGeneral()','tag'):'')
else if(mode==='form')h+='<p><small>'+(G.lead?'Lead · No further roll':u.initial&&!G.ordered?'Initiative · No command roll':odds([u],'form',1)+'% to reform · '+commandSummary([u],'form'))+'</small></p><div class="row">'+formsFor(u).map(i=>button(forms[i],"act('form',"+i+")",'tag')).join('')+opt('Back','form')+'</div>'
else h+='<p class="orderPrompt" role="status">'+(mode==='face'?'Tap a direction.':G.lead?'Lead · '+G.lead.left+' moves left. '+(chargeHint?'Tap ground or a foe.':'Tap ground.'):mode==='group'?g.length+' troops · Choose destination.':u.dis?'Tap behind to retire.':u.f===2?'Retire up to '+speed(u)+'″.':mode==='initiative'?'One move without rolling.':'Move '+speed(u)+'″ per move'+(chargeHint?' or tap a foe to charge.':'.'))+'</p><div class="row">'+(!u.dis?(formsFor(u).length?opt('Form','form'):'')+(u.f!==2&&!shaken(u)?opt('Face','face'):'')+(!G.lead&&![2,4].includes(u.f)&&groupFor(u).length>1?opt('Brigade','group'):'')+(canLead(u)?button('Lead','confirmLead()'):'')+(u.initial&&!G.ordered?opt('Initiative','initiative'):''):'')+'</div>'
if(!dest&&!mode)for(const k of fieldActions(u))h+=button(k,"act('"+k+"')",'tag')
if(G.lead&&dest)h+=button('Cancel action',"dest=null;mode='';render()")
if(!G.p&&G.active&&G.active!==u.b&&!chief(u).closed)h+='<small>Normal orders here close brigade '+G.active+'.</small>'
}
const overview='<aside class="overview"><div class="small">Scenario objective</div>'+briefing()+G.obj.map((b,i)=>'<div><strong>'+(b.name||'Objective '+(i+1))+'</strong><span>'+(closedBridge(b)?'Closed':b.hit?'Raided':control(b)>0?'Blue':control(b)<0?'Red':'Neutral')+'</span></div>').join('')+'</aside>'
$('panel').innerHTML=overview+'<article>'+h+'</article>'+(!ai&&!G.lead?'<footer>'+button(ruler?'Done':'Measure','resetPick();ruler='+(!ruler)+';render()')+button('Units','resetPick();roster()')+button('Layers','viewMenu()')+button('End phase','advance()','tag')+'</footer>':'');draw()}
function tap(p){if(school&&school.id<2)return lessonTap(p);if(G.ai&&G.s)return
if(ruler){if(first&&!last)last=p;else{first=p;last=null}return render()}
let v=live().filter(visibleCounter).sort((a,b)=>D(a,p)-D(b,p))[0],u=sel
if(!v||D(v,p)>Math.max(16,20/S))v=null
if(G.lead&&v&&v.s===G.s){dest=null;mode='';return render()}
if(u&&!G.p&&u.broken&&!v)return
if(u&&v&&canRally(u,v)){mode='rally';dest=v}
else if(v&&v.s===G.s){resetPick();sel=v}
else if(u&&ready(u)&&v&&!off(v)&&G.p&&targets(u).includes(v)){dest=v;mode='attack'}
else if(u&&ready(u)&&!G.p&&!u.broken){
if(mode==='face'){if(!fits({...u,a:angle(u,p)}))return orderWarning('No room to turn.');dest=p}
else if(v&&availableCharge(u,v)){dest=v;mode='charge'}
else if(v){
 mode=''
 return orderWarning(off(u)?'Officers cannot charge.':off(v)?'Choose a regiment.':u.f===6?'Leave march column to charge.':u.f===2?'Leave square to charge.':gun(u)?'Artillery cannot charge.':u.dis||shaken(u)?'Disordered or Unsteady units cannot charge.':arc(u,v)<.707?'Target outside the front arc.':!sight(u,v)||rangeTo(u,v)>sightLimit()*8?'Target out of sight.':'No clear charge within reach.')
}
else if(!v){if(['charge','rally','form'].includes(mode))mode=''
if(u.dis)mode='initiative'
let pathTo=path(u,p),max=speed(u)*8*(mode==='initiative'?1:Math.min(G.lead?.left??3,limit(u)))
if((!u.dis&&u.f!==2||arc(u,p)<-.707)&&pathTo.length&&pathTo.at(-1).cost<=max&&D(pathTo.at(-1),p)<.001)dest=p
else return orderWarning((u.dis||u.f===2)&&arc(u,p)>=-.707?'Retire through the rear sector.':D(u,p)>max||pathTo.at(-1)?.cost>max?'Too far. Choose a nearer point.':'Route blocked. Choose another path.')}
}else if(G.lead){dest=null;mode=''}else resetPick()
render()}
const tau=Math.PI*2
const views=[
 ['Standard','Unit status, objectives and reinforcements.'],
 ['Command','Dashed rings show the first distance penalty for ordinary troops. Lines connect brigades.'],
 ['Movement','Select a ready regiment in Command. Green dots mark sample destinations within one move, amber within two or three.'],
 ['Fire','Select a shooter. Gold lines show enfilade opportunities, grey crosses mark blocked sightlines. Arcs show potential range.'],
 ['Tactical','Select a unit. Red brackets mark exposed sides and rear. Arrows show possible charges. Green rings mark melee supports.'],
 ['Visibility','Select a regiment. Dashed rings show spotting distance, solid rings the shorter of weapon and visibility range. Green lines show clear sight, rust lines blocked sight. Shading marks ground beyond spotting distance. Scouts still need a clear view.']
]
function conditions(){
 const b=scenario()||{},items=[]
 if(G.t<=b.mist)items.push('Mist · 12″ through round '+b.mist)
 if(G.t>=b.dark)items.push('Nightfall · 12″')
 if(b.fog)items.push('Fog of war · 12″ / 24″ scouts')
 if(sightLimit()!==Infinity&&!(G.t<=b.mist||G.t>=b.dark))items.push('Range limit · '+sightLimit()+'″')
 if(b.rain&&G.t<=2)items.push('Rain · −1 fire die through round 2')
 if(b.snow)items.push('Snow · −2″ per troop move')
 if(era(1)&&G.winter&&G.t>3)items.push('Winter · −2″ movement')
 return items.join('  /  ')
}
function viewMenu(){
 clearTimeout(aiTimer)
 page(button('‹ Battle','play()')+'<h2>Battlefield</h2>'+
 (conditions()?'<p>'+conditions()+'</p>':'')+
 views.map(([name,info],i)=>button('<span><b>'+name+'</b><small>'+info+'</small></span>'+(i===layer?'✓':'›'),'layer='+i+';play()','line viewChoice')).join('')+
 '<div class="brief"><strong>Reading the map</strong><p>D · Disordered &nbsp; U · Unsteady &nbsp; R · Broken brigade<br>Gold dots · Casualties &nbsp; Gold corner · Veteran<br>+ / − · Eager / Hesitant<br>Brown earthworks · Entrenched<br>Double baseline · Prone<br>Red slashes · Suppressed<br>Dashed frame · Fatigue &nbsp; Dots · Concealed<br>Amber circle · Low ammo &nbsp; 0 · Empty<br>↻ · Reloading &nbsp; × · Jammed<br>R + round · Reinforcements<br>? · Last sighting</p><small>Tap a unit for details. A clear arc alone does not guarantee a legal shot.</small></div>'+button('Resume battle','play()','primary'))
}
function atmosphere(c,b){
 const mist=G.t<=b.mist,night=G.t>=b.dark,rain=b.rain&&G.t<=2,snow=b.snow
 if(!mist&&!night&&!rain&&!snow&&!b.fog)return
 c.save();c.beginPath();c.rect(0,0,400,550);c.clip()
 const rand=random(924+G.m)
 function wash(color){c.fillStyle=color;c.fillRect(0,0,400,550)}
 if(snow){
  wash('#e0f1ff4f')
  for(let j=0;j<800;j++){
   const x=rand()*400,y=rand()*550,r=rand()*1.9+.9
   c.fillStyle='#8eaec97a';c.fillRect(x+.6,y+.6,r,r)
   c.fillStyle='#ffffff';c.fillRect(x,y,r,r)
  }
 }
 if(rain){
  wash('#7594b634');c.beginPath()
  for(let j=0;j<345;j++){
   const x=rand()*410,y=rand()*550,r=rand()*7+4
   c.moveTo(x,y);c.lineTo(x-r*.48,y+r)
  }
  c.lineWidth=.85;c.strokeStyle='#41668262';c.stroke()
 }
 if(mist){
  wash('#b2c9d847')
  for(let j=0;j<42;j++){
   const x=rand()*500-50,y=rand()*550,r=rand()*128+64
   c.save();c.translate(x,y);c.rotate(-.12);c.scale(r,9+rand()*28)
   const gradient=c.createRadialGradient(0,0,0,0,0,1)
   if(gradient){gradient.addColorStop(0,'#fffefa76');gradient.addColorStop(1,'#fffefa00');c.fillStyle=gradient;c.fillRect(-1,-1,2,2)}
   c.restore()
  }
 }
 if(night)wash('#17285e73')
 if(b.fog){
  // Shade only terrain outside all possible observation circles.
  const eyes=troops(G.ai?0:G.s).map(u=>[u.x,u.y,irregular(u)?192:96])
  c.fillStyle='#525b7040'
  for(let y=0;y<550;y+=3){
   let left=0
   const spans=[]
   for(const [x,cy,r] of eyes){
    const dx=Math.sqrt(r*r-(cy-y)**2)
    if(dx>0)spans.push([x-dx,x+dx])
   }
   for(const [l,h] of spans.sort((a,b)=>a[0]-b[0])){
    if(l>left)c.fillRect(left,y,l-left,3)
    left=Math.max(left,h)
   }
   if(left<400)c.fillRect(left,y,400-left,3)
  }
 }
 c.restore()
}
let marchPreview
function fieldMarks(c,line,disk,text){
 const sideId=G.ai?0:G.s,own=troops(sideId),u=sel?.s===sideId?sel:null
 const ink=colors[sideId]
 c.save()
 if(layer===5){
  for(const w of u?[u]:[]){
   if(off(w))continue
   if(scenario()?.fog){
    c.setLineDash([4,4]);disk(w,irregular(w)?192:96,null,ink+'8c',1.4);c.setLineDash([])
   }
   const r=Math.min(T(w)[5]||Infinity,sightLimit())
   if(Number.isFinite(r))disk(front(w),8*r,null,'#84592eb5',1.3)
   for(const v of enemy(w).filter(visibleCounter)){
    if(rangeTo(w,v)<=8*r){
     c.setLineDash([3,5]);line(w,v,sight(w,v)?'#1269559e':'#983520a6',1.4);c.setLineDash([])
    }
   }
  }
 }
 if(layer===2&&u&&!G.p&&ready(u)&&!u.broken&&!u.dis&&!off(u)&&!G.lead&&!mode){
  const step=8*speed(u),max=step*limit(u)
  // Reuse the path samples during pinch, pan and resize.
  const key=[G.t,G.s,u.id,u.x,u.y,u.a,u.f,step,max].join('/')
  if(marchPreview?.game!==G||marchPreview.key!==key){
   marchPreview={game:G,key,dots:[]}
   for(let i=0;i<16;i++){
   const a=u.a+i*Math.PI/8
   if(u.f===2&&Math.cos(a-u.a)>=-.707)continue
   const ray=path(u,project(u,a,Math.min(max,500)))
   let last=0
   for(const p of ray){
    if(p.cost>max)break
    if(p.cost-last<31)continue
    marchPreview.dots.push(p);last=p.cost
   }
   }
  }
  for(const p of marchPreview.dots)disk(p,3,p.cost<=step?'#197568':'#b67920','#fff8df',.8)
 }
 if(layer===3&&u&&!off(u)&&T(u)[4]&&G.p!==2){
  const legal=targets(u)
  for(const v of enemy(u).filter(visibleCounter)){
   if(dest&&v!==dest)continue
   if(rangeTo(u,v)>8*Math.min(sightLimit(),T(u)[5]))continue
   if(!sight(u,v)){
    const mid=project(u,angle(u,v),D(u,v)/2)
    c.setLineDash([2,5]);line(u,v,'#685b5680');c.setLineDash([]);text('×',mid.x,mid.y+4,'#6d5348',16)
   }else if(legal.includes(v)&&enfilading(u,v))line(front(u),v,'#bf7900',2.6)
  }
 }
 if(layer===4){
  for(const w of live().filter(visibleCounter)){
   if(off(w)||w.f===2||hard(w)||u&&w!==u&&D(u,w)>160)continue
   c.beginPath();c.arc(w.x,w.y,24,w.a+Math.PI/4,w.a+Math.PI*1.75)
   c.strokeStyle='#a5352bbb';c.lineWidth=1.6;c.stroke()
  }
  if(u&&!off(u)&&!G.p&&ready(u)&&!shaken(u)&&!u.broken){
   for(const v of enemy(u).filter(visibleCounter))if(availableCharge(u,v)){
    const a=angle(u,v),tip=project(v,a+Math.PI,24)
    line(u,tip,ink,1.8)
    for(const sign of [-1,1])line(tip,project(tip,a+Math.PI+sign*.5,10),ink,2)
   }
  }
  const seen=new Set()
  for(const w of own)if(engaged(w)&&!seen.has(w.id)){
   const group=engagement(w).filter(v=>v.s===sideId)
   group.forEach(v=>seen.add(v.id))
   for(const id of supports(group))disk(G.u[id],22,null,'#137566',2.5)
  }
 }
 c.restore()
}
function unitMarks(c,u,w,h,line,disk,text){
 const x=w/2,y=h/2
 if(u.dug){
  line({x:-x-4,y:-y-8},{x:x+4,y:-y-8},'#78502a',3)
  for(let i=-x-4;i<=x+4;i+=6)line({x:i,y:-y-8},{x:i-2,y:-y-4},'#78502a',1.6)
 }
 if(u.prone)for(const j of [4,7])line({x:-x,y:y+j},{x,y:y+j},'#493a29',1.5)
 if(u.fatigue||u.broken||u.hidden&&concealed(u)){
  c.setLineDash(u.broken?[7,5]:u.fatigue?[4,3]:[1,3])
  c.strokeStyle=u.broken?'#aa3027':'#544739';c.lineWidth=2;c.strokeRect(-x-5,-y-5,w+10,h+10);c.setLineDash([])
 }
 if(u.suppressed)for(const j of [-4,2])line({x:j-3,y:y+3},{x:j+4,y:-y-3},'#ea4927',2.8)
 if(u.veteran){c.fillStyle='#ffcd56';c.fillRect(-x+1,-y+1,6,5)}
 c.rotate(-u.a-Math.PI/2)
 if(u.readiness)text(u.readiness>0?'+':'−',-16,-10,'#503b18',13)
 const ammo=u.ammo==null?null:Math.floor(u.ammo/(u.repeat?2:1))
 if(u.jam||u.reload||ammo===0)text(u.jam?'×':u.reload?'↻':'0',-18,8,'#8f291f',13)
 else if(ammo===1)disk({x:-18,y:6},3.7,'#fff5dc','#b46b04',2)
}

let tempo=0,film=null,noticeTimer
try{tempo=Number(localStorage.kriegTempo||0)}catch{}
const canAnimate=()=>typeof requestAnimationFrame==='function'&&tempo!==2&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches
function tempoButton(){
 return button('Motion · '+['Normal','Fast','Reduced'][tempo],'changeTempo(this)','line')
}
function changeTempo(el){
 tempo=(tempo+1)%3
 try{localStorage.kriegTempo=tempo}catch{}
 el.textContent='Motion · '+['Normal','Fast','Reduced'][tempo]
}
function still(){
 lastVolley=null
 return live().filter(visibleCounter).map(u=>({...u,w:width(u),depth:depth(u)}))
}
function animateTurn(before,shot){
 if(before){
  const broken=G.u.filter(w=>off(w)&&w.broken&&before.some(v=>v.id===w.id&&!v.broken))
  if(broken.length)notifyAction('Brigade broken',broken.map(w=>teams[w.s]+' · '+w.b).join(' / '))
 }
 if(!before||!canAnimate())return
 const state=G,old=new Map(before.map(u=>[u.id,u])),now=live().filter(visibleCounter)
 for(const u of now)if(!old.has(u.id)&&u.at===G.t&&u.at>1){
  const near=Math.min(u.x,400-u.x,u.y,550-u.y)
  old.set(u.id,{...u,x:near===u.x?0:near===400-u.x?400:u.x,y:near===u.y?0:near===550-u.y?550:u.y,w:width(u),depth:depth(u)})
 }
 const lost=before.filter(u=>G.u[u.id]?.dead)
 if(!shot&&lastVolley&&lastVolley.every(id=>old.has(id)))shot=lastVolley.map(id=>old.get(id))
 const hit=now.find(u=>u.h>(old.get(u.id)?.h??u.h))
 const start=performance.now(),duration=(now.some(u=>u.charged)?245:370)/(tempo===1?2:1)
 const token=film={state,old,lost,shot,hit,t:0}
 function frame(time){
  if(film!==token||G!==state)return
  token.t=Math.max(0,Math.min(1,(time-start)/duration))
  if(token.t===1)film=null
  draw()
  if(film)requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function effects(c,line,disk){
 if(film?.state!==G)return
 const {t,shot,hit,lost}=film
 c.save()
 if(shot){
  const [a,b]=shot
  line(a,project(a,angle(a,b),D(a,b)*Math.min(1,t*2)),'#ba7624',1.7)
  if(gun(a)&&t>.35)disk(b,35*(t-.35),null,'#c5812d',2)
 }
 if(hit)disk(hit,15+t*12,null,'#d6a33d',2)
 for(const u of lost){
  c.globalAlpha=1-t;c.fillStyle=colors[u.s]
  c.fillRect(u.x-u.w/2,u.y-u.depth/2+(u.s?-24:24)*t,u.w,u.depth)
 }
 c.restore()
}
function notifyAction(title,msg){
 const box=$('notice')
 if(!box)return
 clearTimeout(noticeTimer)
 box.innerHTML='<strong>'+title+'</strong> · '+msg.replace(/<br>/g,' · ')
 noticeTimer=setTimeout(()=>box.innerHTML='',tempo===1?1200:2300)
}
function unitFacts(u,r){
 const facts=[['Command',r],['Move',speed(u)+'″'],['Range',T(u)[4]?Math.min(T(u)[5],sightLimit())+'″':'—'],['Hits',u.h+'/'+T(u)[7]]]
 return '<div class="facts">'+facts.map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'
}
function placeMarks(c,rand){
 const w=G.war,arid=[10,12,16,17].includes(w),forest=[3,4,5].includes(w),andes=[8,9].includes(w)
 c.save();c.beginPath();c.rect(0,0,400,550);c.clip()
 c.fillStyle=arid?'#d2a35620':forest?'#82925f14':andes?'#ac85541a':'#b8a36809';c.fillRect(0,0,400,550)
 const r=random(Math.imul(131+G.m,73431)+w)
 for(let i=0;i<(arid||forest?250:42);i++){
  const x=r()*400,y=r()*550
  if(G.land.some(f=>D(f,{x,y})<f.r))continue
  c.save();c.translate(x,y);c.rotate(Math.floor(x/120)*.16-.12)
  if(arid||forest){
   c.strokeStyle=forest?'#617b5045':'#89632b4d';c.lineWidth=.65
   c.beginPath();c.moveTo(-2,-3);c.lineTo(0,0);c.lineTo(2,-4);c.stroke()
   if(w===16&&i%7===0){c.fillStyle='#79563845';c.fillRect(2,0,4,3)}
  }else{
   const a=14+r()*32,b=9+r()*17
   c.fillStyle=i%2?'#b3934110':'#82935110';c.fillRect(0,0,a,b)
   c.strokeStyle=w===13?'#6853445c':'#866c4230';c.lineWidth=.65
   for(let j=0;j<b;j+=5){c.beginPath();c.moveTo(0,j);c.lineTo(a,j);c.stroke()}
  }
  c.restore()
 }
 if([5,13].includes(w))for(let i=0;i<6;i++){
  const x=30+r()*300,y=35+r()*470
  if(G.land.some(f=>D(f,{x,y})<f.r+40))continue
  c.save();c.translate(x,y);c.rotate(r()*.9-.45);c.strokeStyle='#70523275';c.lineWidth=.85
  c.beginPath();c.moveTo(0,0)
  for(let j=1;j<=12;j++)c.lineTo(j*5,j%2?2:0)
  c.stroke();c.restore()
 }
 if(andes)for(const f of G.land.filter(f=>f.k==='Hill'||f.k==='Cliff')){
  c.strokeStyle='#88643f5c';c.lineWidth=.65
  for(let i=0;i<48;i++){
   const a=i*Math.PI/24,p=project(f,a,f.r),q=project(f,a,f.r+3+r()*9)
   c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke()
  }
 }
 c.restore()
}
function village(c,x,y,r,rand){
 const sparse=[4,5,8,16,17].includes(G.war),industrial=[13,14,15].includes(G.war)
 c.save();c.translate(x,y);c.rotate(rand()*1.5-.75)
 for(let i=0;i<(sparse?9:industrial?22:16);i++){
  const side=i%2?1:-1,a=side*(6+Math.floor(i/12)*10+rand()*2),b=(Math.floor(i%12/2)-2.5)*8+rand()*2
  if(Math.hypot(a,b)>r-3)continue
  c.save();c.translate(a,b);c.rotate(rand()*.35-.175)
  const size=industrial?9:5+rand()*3
  c.fillStyle='#4f3e3245';c.fillRect(1,1,size,4)
  c.fillStyle=i%4?'#806d58':'#a36847';c.fillRect(0,0,size,4)
  c.fillStyle='#5e5147';c.fillRect(0,2,size,2);c.restore()
 }
 c.restore()
}
function atlasPreview(){
 const canvas=$('preview')
 if(!canvas?.getContext||!canvas.isConnected)return
 const old=G
 try{
  const settings=openingSettings()
  if(cfg.m>=46)startHistorical(settings)
  else if(cfg.m>=16)startCivil(settings)
  else init(settings,custom)
  const brief=cover.querySelector('.atlas .brief')
  if(brief){
   let content=brief.querySelector('.opening')
   if(!content){
    content=document.createElement('div');content.className='opening'
    if(campaignIndex(cfg.m)<0)brief.querySelector('p').replaceWith(content)
    else brief.append(content)
   }
   content.innerHTML=(campaignIndex(cfg.m)<0?'':'<b>Opening battle · '+G.title+'</b>')+briefing()
  }
  canvas.width=400;canvas.height=550
  const c=canvas.getContext('2d')
  c.fillStyle='#fff6e5';c.fillRect(0,0,400,550)
  terrainInk(c,random(G.m===15?G.seed:1815+G.m),()=>{},()=>{},true)
  for(const p of G.obj){
   c.beginPath();c.arc(p.x,p.y,23,0,tau);c.fillStyle='#10339d';c.fill()
   c.font='700 27px "Inter Tight",Arial,sans-serif';c.textAlign='center';c.fillStyle='white';c.fillText(p.w,p.x,p.y+9)
  }
 }finally{G=old}
}

function terrainInk(c,rand,text,line,mini,disk=(p,r,fill,stroke,width=1)=>{
 c.beginPath();c.arc(p.x,p.y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}){
for(let [x,y] of [[50,72],[330,445],[-120,328],[530,112]])for(let r=25;r<214;r+=12){c.beginPath();for(let j=0;j<=80;j++){let t=j*tau/80,k=r*(1+.14*Math.sin(3*t+r/95)+.07*Math.sin(5*t));c.lineTo(x+k*Math.cos(t),y+.78*k*Math.sin(t))}c.lineWidth=.55;c.strokeStyle='#e0d5bca6';c.stroke()}
placeMarks(c,rand)
for(const w of [5,3])for(const k of G.curves||roadCurves()){
 c.beginPath();c.moveTo(k[0],k[1]);c.bezierCurveTo(...k.slice(2));c.lineWidth=w;c.strokeStyle=w===5?'#bcb39d':'#fffaf0';c.stroke()
}
if([13,15].includes(G.war)&&G.curves?.length){
 const k=G.curves[0];c.save();c.translate(6,0);c.beginPath();c.moveTo(k[0],k[1]);c.bezierCurveTo(...k.slice(2));c.strokeStyle='#655f5480';c.lineWidth=1;c.stroke();c.setLineDash([1,6]);c.lineWidth=5;c.stroke();c.restore()
}
for(let b of G.land){
let {x,y,r,k}=b
if(k==='Hill'||k==='Cliff'){for(let j=r;j>2;j-=k==='Hill'?6:3)disk(b,j,k==='Hill'?'#c99f5610':'#94765719','#ad926e',.75)}
if(k==='Woods'){disk(b,r,'#b1bd902e');for(let j=0;j<r*5;j++){let t=tau*rand(),v=Math.sqrt(rand())*r;disk({x:x+v*Math.cos(t),y:y+v*Math.sin(t)},1+rand()*1.4,['#849c74','#aec299','#69875b'][j%3])}}
if(k==='Village')village(c,x,y,r,rand)
if(k==='Breach'){c.setLineDash([7,7]);disk(b,r,null,'#995136',2);c.setLineDash([]);text('Breach',x,y+r+10,'#995136',10)}
if(k==='Fort'){disk(b,r,'#ddc99c','#826746',3);disk(b,r-5,null,'#826746',1.5)}
if(k==='Fort'&&scenario()?.extended){
 for(let j=-20;j<=20;j+=8)line({x:x+j-4,y:y-10},{x:x+j+4,y:y-18},'#82674688',1)
 if(b.hits)text('1 hit',x,y+23,'#995136',10)
}
if(scenario()?.urban&&['Village','Fort'].includes(k)){
 for(let j=0;j<4;j++){const a=j*Math.PI/2;c.beginPath();c.arc(x,y,r,a+.46,a+Math.PI/2-.46);c.strokeStyle='#67462d';c.lineWidth=3;c.stroke()}
}
if(!mini&&layer===2)text(k,x,y+(G.obj.some(b=>D(b,{x,y})<22)?21:0),'#67462d',11)
}
if(G.map===0){for(let w of [25,23]){c.lineWidth=w;c.strokeStyle=w===25?'#628fc4':'#94c4f6';c.beginPath();for(let x=-500;x<900;x+=3)c.lineTo(x,river(x));c.stroke()}if(!mini&&!scenario()&&!G.land.some(b=>b.k==='Village'&&b.x!==217))text('Bellevue',215,172)}
}
function draw(){
if(!G)return
const mist=$('haze');if(mist)mist.hidden=!(G.t<=scenario()?.mist&&canAnimate())
W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return
let d=Math.min(2,devicePixelRatio),c=ctx,rand=random(G.m===15?G.seed:1815+G.m)
cv.width=W*d;cv.height=H*d;S=Math.min(W/400,H/550)*Z
c.scale(d,d);c.fillStyle='#fff6e5';c.fillRect(0,0,W,H);c.translate(W/2,H/2);c.scale(S,S);c.translate(-X,-Y)
function line(a,b,col,w=1){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function disk(p,r,fill,edge,w=1){c.beginPath();c.arc(p.x,p.y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
function text(s,x,y,col='#34312a',size=12){c.font=/^(?:[+?]|R?\d|D?U?$|R$)/.test(s)?'700 '+size+'px "Inter Tight",Arial,sans-serif':'600 '+size+'px "Source Serif 4",Georgia,serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#fff6e5';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
terrainInk(c,rand,text,line,false,disk)
const battle=scenario()
atmosphere(c,battle||{})
if(battle){
 const view=G.ai?0:G.s

 if(battle.escape!=null){let y=battle.escape?484:0;c.fillStyle='#ac853526';c.fillRect(0,y,400,66);text(teams[battle.escape]+' exit',200,y+33,'#886632',11)}
 if(battle.fog)for(const u of live())if(u.s!==view&&!off(u)){
  if(!visibleCounter(u)&&G.sightings?.[u.id]){const b=G.sightings[u.id];c.setLineDash([3,3]);disk(b,12,null,colors[u.s],1.4);c.setLineDash([]);text('?',b.x,b.y+4,colors[u.s])}
 }
}
for(let b of G.obj){let owner=control(b),col=owner?colors[+(owner<0)]:'#66573f'
c.setLineDash([4,4]);disk(b,48,col+'09',col,1.6);c.setLineDash([])
if(closedBridge(b)){text('Closed',b.x,b.y+3);continue}if(G.map===0&&Math.abs(b.y-river(b.x))<15){c.fillStyle='#fffbef';c.fillRect(b.x-12,b.y-15,24,30);for(let i of [-12,12])line({x:b.x+i,y:b.y-16},{x:b.x+i,y:b.y+16},'#635549',2)}
text(b.hit?'Raided':'+'+points(b),b.x,b.y+4,col,14)
if(b.name&&(!sel||Z>1.4||D(b,sel)<95)){
 const dy=[-25,28,-43,46,-60,62].find(offset=>b.y+offset>14&&b.y+offset<540&&!live().some(w=>visibleCounter(w)&&Math.abs(w.x-b.x)<b.name.length*clamp(12/S,11,18)*.29+18&&Math.abs(w.y-b.y-offset)<16))
 if(dy!=null){
  const size=clamp(12/S,11,18),pad=Math.min(180,b.name.length*size*.29+6)
  text(b.name,clamp(b.x,pad,400-pad),b.y+dy,col,size)
 }
}}
if(scenario()?.raid!=null){
 const y=scenario().raid?10:484
 c.fillStyle='#ab8c4726';c.fillRect(0,y,400,56);text('Return',200,y+29)
}
for(const w of G.wagons||[])if(!w.done){
 c.fillStyle='#815829';c.fillRect(w.x-11,w.y-7,22,14)
 for(const dx of [-7,7])disk({x:w.x+dx,y:w.y+7},3,'#493420')
 text('Wagon',w.x,w.y-11)
}
c.strokeStyle='#a2896366';c.lineWidth=1;c.strokeRect(0,0,400,550)
for(let u of live().filter(visibleCounter)){
let col=colors[u.s]
if(off(u)&&u.attached!=null&&visibleCounter(G.u[u.attached])&&!G.u[u.attached].dead)line(u,G.u[u.attached],col,2)
if(off(u)&&(layer===1&&!sel||u===sel||sel&&chief(sel)===u)){c.setLineDash([4,4]);disk(u,G.m===23?64:96,col+'08',col+'99');for(let v of troops(u.s))if(v.b===u.b&&visibleCounter(v))line(u,v,col+'80');c.setLineDash([])}
if(!dest&&!off(u)&&(u===sel&&(layer===3||G.p===1))&&T(u)[4]&&!cav(u)&&![5,6].includes(u.f)&&!engaged(u)){let t=[2,3].includes(u.f)||hard(u)?Math.PI:Math.PI/4;const origin=front(u),r=Math.min(T(u)[5],sightLimit())*8
 if(battle?.urban&&hard(u)){
  for(let i=0;i<4;i++){
   c.beginPath();c.moveTo(u.x,u.y);c.arc(u.x,u.y,r,i*Math.PI/2-Math.PI/6,i*Math.PI/2+Math.PI/6)
   c.closePath();c.fillStyle=col+'14';c.fill();c.strokeStyle=col+'70';c.stroke()
  }
  continue
 }
 // Facing is measured from the centre. Range is measured from the front.
 const offset=Math.asin(Math.sin(t)*depth(u)/(2*r))
 c.beginPath()
 if(t<Math.PI)c.moveTo(u.x,u.y)
 c.arc(origin.x,origin.y,r,u.a-t-offset,u.a+t+offset)
 c.closePath();c.fillStyle=col+'14';c.fill();c.strokeStyle=col+'70';c.stroke()}
}
if(layer>=2)fieldMarks(c,line,disk,text)
if(sel&&ready(sel)&&!G.p&&speed(sel)){
 const radius=8*speed(sel)
 c.setLineDash([7,4])
 disk(sel,radius,null,'#fffdf3db',3.5)
 disk(sel,radius,null,colors[G.s],1.7)
 c.setLineDash([])
}
for(let [a,b] of G.links)line(G.u[a],G.u[b],'#d1890e',4)
if(dest||first){let a=dest?sel:first,b=dest||last||first
 if(dest&&G.p===1){
  a=front(sel)
  const dx=a.x-b.x,dy=a.y-b.y,co=Math.cos(b.a),si=Math.sin(b.a)
  const along=clamp(dx*co+dy*si,-depth(b)/2,depth(b)/2)
  const across=clamp(dy*co-dx*si,-width(b)/2,width(b)/2)
  b={x:b.x+along*co-across*si,y:b.y+along*si+across*co}
 }
 c.setLineDash([4,4]);line(a,b,blue,2.7);c.setLineDash([]);disk(b,6,null,blue,2)}
for(let u of live().filter(visibleCounter)){
let col=colors[u.s],selected=u===sel||mode==='group'&&sel&&groupFor(sel).includes(u),target=sel&&G.p&&ready(sel)&&targets(sel).includes(u),w=width(u),h=depth(u)

if(u.done&&G.s===u.s)col='#7f8496'
 const prev=film?.state===G&&film.old.get(u.id)
 const t=prev?film.t*film.t*(3-2*film.t):1
 const turn=prev?Math.atan2(Math.sin(prev.a-u.a),Math.cos(prev.a-u.a))*(1-t):0
 if(prev){w+=(prev.w-w)*(1-t);h+=(prev.depth-h)*(1-t)}
c.save()
if(sel&&u!==sel&&(!target||dest&&u!==dest)&&u!==dest&&u!==chief(sel)&&!engaged(u))c.globalAlpha=.74
c.translate(prev?prev.x+(u.x-prev.x)*t:u.x,prev?prev.y+(u.y-prev.y)*t:u.y)
c.rotate(turn)
if(off(u)){disk({x:0,y:0},13,col,selected?'#ffc24d':'white',selected?3:1.5);c.font='700 11px "Inter Tight",Arial,sans-serif';c.textAlign='center';c.fillStyle='white';c.fillText(u.b+u.staff,0,4)}
else{c.rotate(u.a+Math.PI/2)
if(target&&(!dest||u===dest)||selected){c.strokeStyle=target?'#f09100':blue;c.lineWidth=2.2;c.strokeRect(-w/2-3,-h/2-3,w+6,h+6)}
c.fillStyle=col;c.fillRect(-w/2,-h/2,w,h);c.strokeStyle='#fff';c.lineWidth=1.4;c.strokeRect(-w/2,-h/2,w,h)
c.fillStyle='white';c.beginPath();c.moveTo(-4,-h/2);c.lineTo(0,-h/2-5);c.lineTo(4,-h/2);c.fill()
let j=w/2-5;if(gun(u))disk({x:0,y:0},4,'white');else{line({x:-j,y:h/2-4},{x:j,y:4-h/2},'white',1.5);if(!cav(u))line({x:j,y:h/2-4},{x:-j,y:4-h/2},'white',1.5)}
if(selected||Z>1.55||layer===4||!(u.dis||u.broken||shaken(u)))unitMarks(c,u,w,h,line,disk,text)
else c.rotate(-u.a-Math.PI/2)
if(layer===1||Z>1.55)text(u.b+' '+(Z>1.55?unitName(u):''),0,23,col,9)
for(let j=0;j<u.h;j++)disk({x:-11+6*j,y:10},2.5,'#ffbf29','#6c4524',.5)
if(engaged(u))disk({x:0,y:-14},3,'#ffc235',blue);if(u.broken)text('R',-13,-10,red);if(!u.broken&&(u.dis||shaken(u)))text((u.dis?'D':'')+(shaken(u)?'U':''),14,-10,red)}
c.restore()}
// Use actual pending rounds, including delays and general scenario reserves.
const incoming=arrivals()
for(const entry of incoming){
 const {side,round,edge}=entry
 const lane=incoming.filter(other=>other.edge===edge)
 const offset=(lane.indexOf(entry)-(lane.length-1)/2)*44
 const [x,y,a]=({north:[200+offset,10,Math.PI/2],south:[200+offset,540,-Math.PI/2],east:[390,272+offset,Math.PI],west:[10,272+offset,0]})[edge]
 const start={x,y},end=project(start,a,20)
 line(start,end,colors[side],2)
 for(const d of [-.6,.6])line(end,project(end,a+Math.PI+d,9),colors[side],2)
 const labelPoint=project(start,a,34)
 text('R'+round,labelPoint.x,labelPoint.y+4,colors[side],11)
}
effects(c,line,disk)
const scale=$('scale')
if(scale){const inches=S>1.5?4:8;scale.style.width=inches*8*S+'px';scale.textContent=inches+'″'}
if(school?.id===2&&school.d===9)line({x:0,y:460},{x:400,y:460},"#cc8000",3)
if(school?.mark)disk(school.mark,25,"#ffc32922","#cc8000",3)
}
new ResizeObserver(draw).observe(cv);home()
if(document.fonts)Promise.all([document.fonts.load('700 16px "Inter Tight"'),document.fonts.load('600 16px "Source Serif 4"')]).then(()=>{if(G)draw()})
