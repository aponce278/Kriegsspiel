const $=id=>document.getElementById(id),cv=$("map"),ctx=cv.getContext("2d"),cover=$("cover"),colors=["#10369f","#c5282b"],blue=colors[0],red=colors[1]
function button(label,fn,c=''){return '<button class="'+c+'" onclick="'+fn+'">'+label+'</button>'}
function page(html,c='paper'){cover.innerHTML='<section class="page '+c+'">'+html+'</section>';cover.scrollTop=0}
function home(){clearTimeout(aiTimer);page('<div><h1>Kriegsspiel</h1><i>Wargames set in the revolutionary era</i></div><div>'+button('New battle','setup()')+(G?button(G.win?'Battle result':'Continue','resume()'):'')+button('Army builder','builder()')+button('Field guide','guide()')+'</div>','home')
cover.insertAdjacentHTML('afterbegin','<canvas id="contours"></canvas>');let a=$('contours'),c=a.getContext('2d');a.width=innerWidth*2;a.height=innerHeight*2;c.scale(2,2);c.strokeStyle='#7397fa55';c.lineWidth=.7
for(let [x,y] of [[.12,.36],[.93,.9]])for(let r=32;r<innerWidth*.6+190;r+=16){c.beginPath();for(let i=0;i<=400;i++){let t=i*Math.PI/200,k=r*(1+.14*Math.sin(3*t+r/190)+.08*Math.sin(5*t));c.lineTo(x*innerWidth+k*Math.cos(t),y*innerHeight+.75*k*Math.sin(t))}c.stroke()}}
function result(title,note,dice=[]){page('<div class="dice">'+dice.map(d=>'<div class="die">'+Array.from({length:9},(_,i)=>'<i style="background:'+(['','4','08','048','0268','02468','023568'][d].includes(i)?blue:'white')+'"></i>').join('')+'</div>').join('')+'</div><h2>'+title+'</h2><p>'+note+'</p>'+button('Continue','play()','link'),'result')}
function fit(){Z=1;X=200;Y=275;draw()}
function scaleBy(z){Z=clamp(Z*z,1,4);draw()}
let pts=new Map,moved=false
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=pts.size>1}
cv.onpointermove=e=>{let a=pts.get(e.pointerId);if(!a)return;let b={x:e.clientX,y:e.clientY};if(!moved&&dist(a,b)<6)return;moved=true;let other=[...pts.values()].find(p=>p!==a);if(other)scaleBy(dist(other,b)/Math.max(1,dist(other,a)));else{X=clamp(X-(b.x-a.x)/S,0,400);Y=clamp(Y-(b.y-a.y)/S,0,550);draw()}pts.set(e.pointerId,b)}
cv.onpointerup=e=>{pts.delete(e.pointerId);if(!moved)tap({x:X+(e.offsetX-W/2)/S,y:Y+(e.offsetY-H/2)/S})}
cv.onpointercancel=e=>pts.delete(e.pointerId);cv.onwheel=e=>{e.preventDefault();scaleBy(e.deltaY>0?.9:1.1)}
let sel,dest,ruler,first,last,Z=1,X=200,Y=275,W,H,S,aiTimer,mode='',layer=0,custom=[...lists[0]],cfg={m:0,blue:0,red:1,ai:1,level:1,map:0,seed:1815,count:2,n:8},saved=true
try{G=JSON.parse(localStorage.atlas2||'null');custom=JSON.parse(localStorage.force2||'null')||custom}catch{}
function save(){try{localStorage.atlas2=JSON.stringify(G)}catch{saved=false}}
const armyOptions=armies.map((name,id)=>[id,name]).sort((a,b)=>Number(a[1]==='Custom')-Number(b[1]==='Custom'))
const pick=(name,key,options,base=0)=>'<label class="line">'+name+'<select onchange="cfg.'+key+'=+this.value;setup()">'+(options===armies?armyOptions:Object.entries(options)).map(([i,v])=>'<option value="'+(base+Number(i))+'" '+(cfg[key]===base+Number(i)?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
function setup(){let pos=cover.querySelector('select')&&!cover.innerText.includes('Army builder\nChoose')?cover.scrollTop:0,m=missions[cfg.m];page('<div class="row">'+button('‹ Home','home()')+button('Army builder','builder(true)')+'</div><h2>New battle</h2>'+pick('Scenario','m',missions.map(m=>m[0]))+'<div class="brief"><b>'+maps[cfg.m===15?cfg.map:m[1]]+' · '+(cfg.m===15?cfg.n:m[2])+' rounds</b><p>'+m[3]+'</p></div>'+(cfg.m===15?pick('Landscape','map',maps)+pick('Objectives','count',[1,2,3],1)+pick('Rounds','n',[5,6,7,8,9,10,11,12],5)+'<label class="line">Map seed<input type=number min=1 max=999999 value="'+cfg.seed+'" onchange="cfg.seed=clamp(Math.round(+this.value),1,999999);this.value=cfg.seed"></label>':'')+pick('Blue army','blue',armies)+pick('Red army','red',armies)+pick('Opponent','ai',['Pass and play','Computer'])+(cfg.ai?pick('Difficulty','level',diff):'')+button('Begin battle','begin()','primary')+(G?'<small>Starting replaces your current expansion save.</small>':''));cover.scrollTop=pos}
function builder(back=false){page(button('‹ Back',back?'setup()':'home()')+'<h2>Army builder</h2><p>Choose nine regiments for your custom roster. Each brigade has its own commander. This sandbox has no points cap.</p><div class="row">'+armies.map((v,i)=>i===3?'':button(v,'custom=[...lists['+i+']];builder('+back+')','tag')).join('')+'</div>'+custom.map((k,j)=>'<label class="line">'+([0,1,2,6].includes(j)?'A':'B')+' · '+(j+1)+'<select onchange="custom['+j+']=+this.value">'+types.map((t,i)=>i===20?'':'<option value="'+i+'" '+(k===i?'selected':'')+'>'+t[0]+'</option>').join('')+'</select></label>').join('')+button('Use as Blue army','useArmy()','primary'))}
function useArmy(){try{localStorage.force2=JSON.stringify(custom)}catch{}cfg.blue=3;setup()}
function profile(i){let t=types[i];return '<p>Move '+t[2]+'″ · Melee '+t[3]+' · Fire '+(i>=25&&t[1]===2?'3 / 2 / 1':t[4])+' at '+t[5]+'″ · Save '+t[6]+'+ · Stamina '+t[7]+'</p>'+t[8].split(' ').filter(Boolean).map(k=>'<p><b>'+k+'</b> · '+traits[k]+'</p>').join('')}
function guide(back=false){page(button('‹ Back',back?'menu()':'home()')+'<h2>Field guide</h2>'+[
['Winning','Play Blue from the south. At round end the side with more unshaken regiments within 6″ of each ring earns its marked points. Ties earn zero. Breaking both enemy brigades wins immediately. Scenario exceptions appear in the briefing.'],
['Reading the map','Crossed lines mark infantry, slashes cavalry, dots guns and circles officers. The white notch faces forward. A and B are brigades. Gray means spent. Gold dots track hits, D disorder and S shaken. Pinch or drag to navigate. The layers show command distances, terrain and fire.'],
['Give orders','Tap a regiment and tap a point up to three moves away. Confirm to roll 2d6. Match staff or one less for one move, two less for two, lower for three. Failure closes this brigade to further regiment orders. Double six disorders the unit. Distance costs one per 12″, nearby foes and disorder each cost one. Columns and limbered guns gain one.'],
['Commanders','Select a circular officer to relocate once or rally one friendly regiment within 12″ in that brigade. Rally removes disorder and one hit. Brigade translates nearby mobile, orderly units within 110 map units (13.75″) by the same vector using the lowest rating. Each stops at obstacles. Initiative allows a single move without rolling near an enemy.'],
['Formations','Column gains 25% speed. Square halves speed and counters cavalry. Both lose a fire die. Screen gains cover. Square and screen fire in all directions. Guns must limber to move and deploy to fire. Every formation change or turn requires an order.'],
['Terrain','Woods, forts and villages cost double movement except in screen and improve saves against fire. Deep cover, crests, cliffs and intervening units block fire. A hill permits overhead fire. Howitzers ignore sight restrictions. Rivers require bridges. Cliffs block movement. Roads are visual.'],
['Fire and charges','Tap an outlined enemy and confirm. Fire covers the forward 90°. Within 5″ use melee. Charges may provoke closing fire or a square reaction. Each melee includes a simultaneous reply. Units already engaged by charge skip ordinary melee. Nearby steady support adds one die, flanking two.'],
['Morale','Each 4+ hits. Saves cancel hits. A shooting six disorders the target. Disorder and shaken each cost one attack die. At stamina a unit is shaken. Excess damage or losing melee triggers a break test. Roll two dice less excess, disorder and shaken, plus support. Up to 4 routs, 5–7 retreats, 8+ holds. Blocked retreats rout. If more than half a brigade is shaken or routed it breaks.'],
['American Revolution','Each of the three armies fields nine units inspired by the Battle of Bunker Hill. The American Patriots rely on New England infantry with a first-volley bonus. New Hampshire adds veteran strength. British Crown fields regulars, grenadiers, Marines and Royal Artillery. Skirmishers deploy in screen. Period batteries roll three dice up to 6″, two through half range and one beyond. The standard scenario objectives and command rules still apply.'],
['Spain and Spanish America','Each army fields nine units. Several counters can represent the same historical formation. Spain represents a peninsular force. The Spanish American Royalists combine units serving the Crown in South America, including troops from the Americas.'],
['Independence armies','New Granada & Venezuela draws on the joint force at Boyacá, with rifle screens and lancers. Army of the Andes and Chile draw on the allied forces at Maipú. Peru · United Army represents a multinational force at Ayacucho. Mexico · Ejército Trigarante combines infantry and mounted units of the Three Guarantees. These are playable selections across campaigns. The maps and victory conditions remain scenario-specific.'],
['Edition','The army lists represent forces from the Napoleonic Wars and the independence movements in the Americas. Movement uses center distances. Commanders are immune to fire. Reinforcements enter at designated positions. Each game saves in this browser.']
].map(([k,v],i)=>'<details '+(!i?'open':'')+'><summary>'+k+'</summary><p>'+v+'</p></details>').join('')+'<h3>Unit reference</h3>'+types.map((t,i)=>i===20?'':'<details><summary>'+t[0]+'</summary>'+profile(i)+'</details>').join(''))}
function resetPick(){sel=dest=first=last=null;ruler=false;mode=''}
function begin(){init(cfg,custom);save();resume()}
function resume(){resetPick();layer=0;fit();play()}
function menu(){clearTimeout(aiTimer);page(button('‹ Battle','play()')+'<h2>'+G.title+'</h2><div class="brief">'+G.goal+'<p>'+armies[G.blue]+' / '+armies[G.red]+' · '+maps[G.map]+(G.m===15?' · Seed '+G.seed:'')+'</p></div>'+button('Field guide','guide(true)','line')+button('Home','home()','line')+'<p>'+(saved?'Saved on this device':'Storage unavailable')+'</p><h3>Battle log</h3>'+G.log.map(v=>'<div class="line">'+v+'</div>').join(''))}
function roster(){page(button('‹ Battle','play()')+'<h2>'+armies[G.s?G.red:G.blue]+'</h2>'+G.u.filter(u=>u.s===G.s&&!u.dead).map(u=>button(label(u)+'<span>'+(u.at>G.t?'Round '+u.at:ready(u)?'Ready':'Idle')+'</span>',u.at>G.t?'':'focusUnit('+u.id+')','line')).join(''))}
function focusUnit(id){resetPick();sel=G.u[id];X=sel.x;Y=sel.y;Z=1.4;play()}
function play(){clearTimeout(aiTimer);cover.innerHTML='';render();if(G.win)return page('<h2>'+G.win+'</h2><p>Blue '+G.score[0]+' · Red '+G.score[1]+'</p>'+button('Home','home()','link'),'result')
if(G.ai&&G.s)aiTimer=setTimeout(()=>{bot();save();play()},350)}
function advance(){resetPick();next();save();if(!G.ai&&!G.p&&!G.win)return result(teams[G.s]+' to play','Round '+G.t+' · Pass the device');play()}
function act(k,arg){let o=k==='attack'?resolve(G.p===1?'Volley':'Melee',fight(sel,dest)):order(sel,dest||sel,k,arg);resetPick();save();render();result(o.title,o.msg,o.dice)}
function setMode(k){mode=mode===k?'':k;dest=null;render()}
function inspect(){page(button('‹ Battle','play()')+'<h2>'+label(sel)+'</h2>'+profile(sel.i)+'<p>'+ground(sel)+' · '+sel.h+' hits</p>')}
function preview(u,k,r){
if(k==='attack'||k==='charge')return '<small>'+[coverAt(dest)&&G.p===1?'In cover':'',arc(dest,u)<.3&&dest.f!==2&&G.p!==1?'Flank exposed':'',support(dest)?'Supported':'',shaken(dest)?'Shaken':'',k==='charge'?'Defender may react':''].filter(Boolean).join(' · ')+'</small>'
if(off(u)||k==='initiative')return ''
let g=k==='group'?groupFor(u):[u],need=k==='face'?1:Math.max(1,Math.ceil((path(u,dest).at(-1)?.cost||0)/(8*speed(u))))
let p=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a+b<=r-(need===1?Number(g.some(v=>has(v,'Unreliable'))):need))p++
return '<p><small>'+need+' move'+(need>1?'s':'')+' · '+Math.round(p/36*100)+'% roll chance'+(k==='group'?' for lead unit':'')+'</small></p>'
}
function render(){
let ai=G.ai&&G.s,u=sel,score='<b style="color:'+blue+'">'+G.score[0]+'</b> / <b style="color:'+red+'">'+G.score[1]+'</b>'
$('bar').innerHTML='<span style="color:'+colors[G.s]+'">'+teams[G.s]+' '+G.t+'/'+G.n+'</span>'+phases[G.p]+'<span>'+score+'</span>'+button('☰','menu()')
let count=side(G.s).filter(ready).length,h='<div class="row"><h3>'+G.title+'</h3><small>'+count+' ready</small></div><p>'+(ai?'Red is playing…':count?G.goal:'No actions left. End this phase.')+'</p>'
if(ai&&G.log[0])h+='<small>'+G.log[0]+'</small>'
if(ruler)h='<h2>'+(last?(D(first,last)/8).toFixed(1)+'″':'Measure')+'</h2><p>Tap two points.</p>'+button('Done','resetPick();render()','primary')
if(u){let g=mode==='group'?groupFor(u):[u],r=Math.min(...g.map(rating))
h='<div class="row"><h3>'+label(u)+'</h3>'+(!off(u)?button('Details','inspect()'):'')+button('✕','resetPick();render()')+'</div><small>'+ground(u)+' · '+(off(u)?'Staff '+u.staff+(u.closed?' · Orders closed':''):forms[u.f]+' · '+u.h+'/'+T(u)[7]+' hits · Staff '+(isFinite(r)?r:rating(u))+(u.dis?' · Disorder':'')+(shaken(u)?' · Shaken':''))+'</small>'
let opt=(l,k)=>button(l,"setMode('"+k+"')",mode===k?'tag':'')
if(!ready(u))h+='<p>'+(u.done?'Already acted.':G.p?'No target in range and sight.':'Brigade orders closed.')+'</p>'
else if(dest){
let k=mode||'move',n=(D(u,dest)/8).toFixed(1),name=k==='attack'?'Attack '+T(dest)[0]:k==='rally'?'Rally '+T(dest)[0]:k==='charge'?'Charge '+T(dest)[0]:k==='face'?'Change facing':k==='group'?'Move '+g.length+' units':'Advance'
h+='<p>'+name+' · '+n+'″'+(k==='move'||k==='group'?' · '+ground(dest):'')+'</p>'+preview(u,k,r)+button(G.p?'Resolve attack':'Issue order',"act('"+k+"'"+(k==='rally'?',dest':'')+")",'primary')
}else if(G.p)h+='<p>Tap an outlined enemy · '+(G.p===1?T(u)[5]:5)+'″</p>'
else if(off(u))h+='<p>Tap ground to relocate or a damaged unit in '+u.b+' within 12″ to rally.</p>'
else if(mode==='form')h+='<div class="row">'+(gun(u)?[4,5]:cav(u)?[0,1]:[0,1,2,3]).filter(i=>i!==u.f).map(i=>button(forms[i],"act('form',"+i+")",'tag')).join('')+'</div>'
else h+='<p>'+(mode==='face'?'Tap a point to face.':mode==='group'?g.length+' units · Tap the lead destination.':mode==='initiative'?'One move without a roll.':speed(u)?'Tap ground to move '+speed(u)+'″ per move'+(!gun(u)?' or an enemy to charge.':'.'):'Limber to move.')+'</p><div class="row">'+opt('Form','form')+opt('Face','face')+(speed(u)&&!u.dis?opt('Brigade','group')+(close(u)&&!shaken(u)?opt('Initiative','initiative'):''):'')+'</div>'
}
$('panel').innerHTML='<article>'+h+'</article>'+(!u&&!ai&&!ruler?'<footer>'+button('Measure','ruler=true;render()')+button('Units','roster()')+button(['Layers','Staff','Terrain','Fire arcs'][layer],'layer=(layer+1)%4;render()')+button('End phase','advance()','tag')+'</footer>':'');draw()}
function tap(p){if(G.ai&&G.s)return
if(ruler){if(first&&!last)last=p;else{first=p;last=null}return render()}
let v=live().sort((a,b)=>D(a,p)-D(b,p))[0],u=sel
if(D(v,p)>Math.max(16,20/S))v=null
if(u&&ready(u)&&off(u)&&v&&v.s===G.s&&!off(v)&&v.b===u.b&&D(u,v)<=96&&(v.h||v.dis)){mode='rally';dest=v}
else if(v&&v.s===G.s){resetPick();sel=v}
else if(u&&ready(u)&&v&&!off(v)&&G.p&&targets(u).includes(v)){dest=v;mode='attack'}
else if(u&&ready(u)&&!G.p){
if(mode==='face')dest=p
else if(v&&!off(v)&&!off(u)&&!gun(u)&&!shaken(u)&&!u.dis&&D(u,v)<=speed(u)*24+40){dest=v;mode='charge'}
else if(!v){if(['charge','rally','form'].includes(mode))mode=''
let pathTo=path(u,p),max=speed(u)*8*(off(u)||mode==='initiative'?1:3)
if(pathTo.length&&pathTo.at(-1).cost<=max&&D(pathTo.at(-1),p)<2)dest=p
else{dest=null;render();$('panel').querySelector('p').textContent='Blocked or too far. Choose a nearer point.';return}}
}else resetPick()
render()}
const tau=Math.PI*2
function draw(){
if(!G)return
W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return
let d=Math.min(2,devicePixelRatio),c=ctx,rand=random(G.m===15?G.seed:1815+G.m)
cv.width=W*d;cv.height=H*d;S=Math.min(W/400,H/550)*Z
c.scale(d,d);c.fillStyle='#fff6e5';c.fillRect(0,0,W,H);c.translate(W/2,H/2);c.scale(S,S);c.translate(-X,-Y)
function line(a,b,col,w=1){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function disk(p,r,fill,edge,w=1){c.beginPath();c.arc(p.x,p.y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
function text(s,x,y,col='#34312a',size=12){c.font='italic bold '+size+'px Arial';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#fff6e5';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
for(let [x,y] of [[50,72],[330,445],[-120,328],[530,112]])for(let r=25;r<214;r+=12){c.beginPath();for(let j=0;j<=80;j++){let t=j*tau/80,k=r*(1+.14*Math.sin(3*t+r/95)+.07*Math.sin(5*t));c.lineTo(x+k*Math.cos(t),y+.78*k*Math.sin(t))}c.lineWidth=.55;c.strokeStyle='#e0d5bc';c.stroke()}
for(let b of G.obj)for(let w of [5,3]){c.beginPath();c.moveTo(b.x-45,-160);c.bezierCurveTo(b.x+140,171,b.x,b.y-60,b.x,b.y);c.bezierCurveTo(b.x,430,b.x-114,480,b.x+60,780);c.lineWidth=w;c.strokeStyle=w===5?'#bcb39d':'#fffaf0';c.stroke()}
for(let b of G.land){
let {x,y,r,k}=b
if(k==='Hill'||k==='Cliff'){for(let j=r;j>2;j-=k==='Hill'?6:3)disk(b,j,k==='Hill'?'#c99f5610':'#94765719','#ad926e',.75)}
if(k==='Woods'){disk(b,r,'#b1bd902e');for(let j=0;j<r*5;j++){let t=tau*rand(),v=Math.sqrt(rand())*r;disk({x:x+v*Math.cos(t),y:y+v*Math.sin(t)},1+rand()*1.4,['#849c74','#aec299','#69875b'][j%3])}}
if(k==='Village')for(let j=0;j<23;j++){let t=tau*rand(),v=rand()*r;c.fillStyle='#696055';c.fillRect(x+v*Math.cos(t),y+v*Math.sin(t),4,7)}
if(k==='Fort'){disk(b,r,'#ddc99c','#826746',3);disk(b,r-5,null,'#826746',1.5)}
if(layer===2)text(k,x,y)
}
if(G.map===0){for(let w of [25,23]){c.lineWidth=w;c.strokeStyle=w===25?'#628fc4':'#94c4f6';c.beginPath();for(let x=-500;x<900;x+=3)c.lineTo(x,river(x));c.stroke()}if(!G.land.some(b=>b.k==='Village'&&b.x!==217))text('Bellevue',215,172)}
for(let b of G.obj){let owner=control(b),col=owner?colors[+(owner<0)]:'#66573f'
c.setLineDash([4,4]);disk(b,48,col+'09',col,1.6);c.setLineDash([])
if(closedBridge(b)){text('Closed',b.x,b.y+3);continue}if(G.map===0){c.fillStyle='#fffbef';c.fillRect(b.x-12,b.y-15,24,30);for(let i of [-12,12])line({x:b.x+i,y:b.y-16},{x:b.x+i,y:b.y+16},'#635549',2)}
text('+'+points(b),b.x,b.y+4,col,14)}
c.strokeStyle='#a2896366';c.lineWidth=1;c.strokeRect(0,0,400,550)
for(let u of live()){
let col=colors[u.s]
if(off(u)&&(layer===1||u===sel||sel&&chief(sel)===u)){c.setLineDash([4,4]);disk(u,96,col+'08',col);for(let v of troops(u.s))if(v.b===u.b)line(u,v,col+'80');c.setLineDash([])}
if(!off(u)&&(layer===3||u===sel&&G.p===1)&&!cav(u)&&u.f!==5){let t=[2,3].includes(u.f)?Math.PI:Math.PI/4;c.beginPath();c.moveTo(u.x,u.y);c.arc(u.x,u.y,T(u)[5]*8,u.a-t,u.a+t);c.closePath();c.fillStyle=col+'14';c.fill();c.strokeStyle=col+'70';c.stroke()}
}
if(sel&&ready(sel)){c.setLineDash([4,3]);if(!G.p&&speed(sel))disk(sel,8*speed(sel),null,colors[G.s]);if(G.p===2)disk(sel,40,null,blue);c.setLineDash([])}
if(dest||first){let a=dest?sel:first,b=dest||last||first;c.setLineDash([4,4]);line(a,b,blue,2.7);c.setLineDash([]);disk(b,6,null,blue,2)}
for(let u of live()){
let col=colors[u.s],selected=u===sel||mode==='group'&&sel&&groupFor(sel).includes(u),target=sel&&G.p&&ready(sel)&&targets(sel).includes(u),w=[37,19,25,40,29,17][u.f],h=[21,30,25,16,21,30][u.f]
if(u.done&&G.s===u.s)col='#7f8496'
c.save();c.translate(u.x,u.y)
if(off(u)){disk({x:0,y:0},13,col,selected?'#ffc24d':'white',selected?3:1.5);c.font='bold 11px Arial';c.textAlign='center';c.fillStyle='white';c.fillText(u.b+u.staff,0,4)}
else{c.rotate(u.a+Math.PI/2)
if(target||selected){c.strokeStyle=target?'#f09100':blue;c.lineWidth=2.2;c.strokeRect(-w/2-3,-h/2-3,w+6,h+6)}
c.fillStyle=col;c.fillRect(-w/2,-h/2,w,h);c.strokeStyle='#fff';c.lineWidth=1.4;c.strokeRect(-w/2,-h/2,w,h)
c.fillStyle='white';c.beginPath();c.moveTo(-4,-h/2);c.lineTo(0,-h/2-5);c.lineTo(4,-h/2);c.fill()
let j=w/2-5;if(gun(u))disk({x:0,y:0},4,'white');else{line({x:-j,y:h/2-4},{x:j,y:4-h/2},'white',1.5);if(!cav(u))line({x:j,y:h/2-4},{x:-j,y:4-h/2},'white',1.5)}
c.rotate(-u.a-Math.PI/2);if(layer===1||Z>1.55)text(u.b+' '+(Z>1.55?T(u)[0]:''),0,23,col,9)
for(let j=0;j<u.h;j++)disk({x:-11+6*j,y:10},2.5,'#ffbf29','#6c4524',.5)
if(u.dis||shaken(u))text((u.dis?'D':'')+(shaken(u)?'S':''),14,-10,red)}
c.restore()}
}
new ResizeObserver(draw).observe(cv);home()
