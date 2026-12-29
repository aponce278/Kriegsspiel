const fs=require('node:fs');const engine=fs.readFileSync(__dirname+'/../engine.js','utf8');
new Function("require",engine + `
const assert=require('assert')
let setup=()=>init({m:0,blue:0,red:1,level:1,seed:1815})
setup();let a=G.u[1],b=G.u[12];assert.equal(rating(a),8);assert.equal(shaken(a),false)
let old=Math.random;Math.random=()=>.4;order(a,{x:105,y:292});assert.equal(Math.round(a.y),292);assert.equal(control(G.obj[0]),1)
G.s=1;G.p=2;next();assert.equal(G.score[0],1);assert.equal(G.t,2)
setup();a=G.u[1];b=G.u[12];Math.random=()=>.99;order(a,{x:104,y:300});assert(chief(a).closed&&a.dis);assert.equal(a.y,407)
setup();a=G.u[1];b=G.u[12];hit(a,3,b);assert(shaken(a)&&!a.dead);Math.random=()=>.01;hit(a,1,b);assert(a.dead)
setup();a=G.u[1];b=G.u[12];G.p=1;b.x=a.x;b.y=a.y-70;assert(targets(a).includes(b));a.a=Math.PI/2;assert(!targets(a).includes(b));a.a=-Math.PI/2;G.land=[{k:'Cliff',x:a.x,y:a.y-35,r:12}];assert(!targets(a).includes(b))
setup();Math.random=()=>.4;order(G.u[1],{x:104,y:368},'group');assert(G.u[0].done&&G.u[2].done)
setup();a=G.u[1];a.h=2;order(chief(a),a,'rally',a);assert.equal(a.h,1)
setup();G.u[0].h=G.u[1].h=G.u[2].h=4;check();assert(G.u[9].dead&&!G.win)
Math.random=old;console.log('checks passed')
`)(require);new Function("require",engine + `
const assert=require('assert')
let games=0,actions=0
for(let m=0;m<=15;m++)for(let map=0;map<(m===15?6:1);map++)for(let level=0;level<3;level++){
init({m,map,blue:level,red:(level+1)%3,level,n:6,count:3,seed:136})
for(let i=0;i<900&&!G.win;i++){bot();actions++;if(live().some(u=>!Number.isFinite(u.x+u.y+u.a+u.h+rating(u)))||G.log[0]?.includes("NaN"))throw Error('position')}
assert(G.win);games++}
console.log(games,actions)
`)(require)
new Function("require",engine + `
const assert=require('assert')
for(let id of [4,5,6]){assert.equal(lists[id].length,9);init({blue:id,red:4,seed:1775,m:0});assert.equal(troops(0).length,9);assert.equal(side(0).filter(off).length,2)}
for(let n of [25,28,29,30]){let u={i:n,x:0,y:0};for(let [x,d] of [[48,3],[49,2],[T(u)[5]*4,2],[T(u)[5]*4+1,1]])assert.equal(batteryDice(u,{x,y:0}),d)}
for(let blue of [4,5,6])for(let m=0;m<16;m++){init({blue,red:blue===6?4:6,seed:1775,m,level:1,map:1,count:2,n:7});for(let j=0;j<900&&!G.win;j++)bot();assert(G.win);assert(!JSON.stringify(G.log).includes('NaN'))}
console.log('48 completed')
`)(require)
new Function("require",engine + `
const assert=require('assert')
assert(!armies.some(name=>/1775/.test(name)))
assert.equal(armies.length,lists.length)
let games=0
for(let id=7;id<armies.length;id++){
assert.equal(lists[id].length,9)
for(let i of lists[id]){assert(types[i]&&i!==20);for(let k of types[i][8].split(' ').filter(Boolean))assert(traits[k])}
for(let m=0;m<=15;m++){
let rival=id===7?0:id===8?10:8
let blue=m%2?id:rival,red=m%2?rival:id
init({blue,red,m,map:1,count:2,n:7,seed:1821,level:m%3})
assert.equal(G.u.length,22)
for(let i=0;i<900&&!G.win;i++)bot()
assert(G.win&&!G.log.join('').includes('NaN'));games++
}}
console.log('Independence battles:',games)
`)(require)
