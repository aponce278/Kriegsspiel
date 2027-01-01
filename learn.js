const courses=[
 ['Demonstration','Saint-Martin · Watch a battle unfold, action by action.'],
 ['First command','The Crossroads · Select, move, turn and fire with fixed dice.'],
 ['Tactical exercises','Ten short drills · Choose a skill and practise it.'],
 ['Guided battle','The Heights of Montclair · Lead a full army with field advice.'],
 ['Command challenge','The General’s Examination · Fight without advice under limited visibility.']
]
const drills=[
 ['The March','Move two different regiments at least 6″ each, separately or by brigade. Mishaps do not count.'],
 ['The Firing Line','Fire with two different infantry units.'],
 ['The Cavalry Charge','Charge an enemy with cavalry and make contact.'],
 ['Form Square!','Form an infantry square against cavalry. Choose Form, then Square.'],
 ['The Battery','Inflict a casualty with artillery. Keep the gun deployed with a clear line of fire.'],
 ['The Wood','Move a unit in Screen formation into the woods on your left. Change formation with Form.'],
 ['The Broken Line','Rally the Unsteady infantry on your left. Select its brigadier, then the regiment within 12″.'],
 ['The Flank','Fire into an enemy’s left or right side. The white triangle marks its front.'],
 ['The Bridge','Control the crossing at the end of round 4. Outnumber Red with steady units within 6″.'],
 ['The Withdrawal','Withdraw three regiments beyond the gold line without losing any.']
]
function marks(){try{return JSON.parse(localStorage.kriegLessons||'{}')||{}}catch{return {}}}
function credit(key){
 const m=marks();m[key]=true
 if(drills.every((_,i)=>m['d'+i]))m[2]=true
 try{localStorage.kriegLessons=JSON.stringify(m)}catch{}
}
function leaveLesson(){
 clearTimeout(aiTimer)
 if(school)G=school.prior
 school=null;resetPick();layer=0;Z=1;X=200;Y=275
}
function learn(list=false){
 leaveLesson()
 const m=marks()
 page(button(list?'‹ Learn to play':'‹ Home',list?'learn()':'home()')+
 '<h2>'+(list?'Tactical exercises':'Learn to play')+'</h2><p>'+(list?'Four rounds per exercise. Complete the task before time runs out.':'Choose any lesson. Training leaves your saved battle untouched.')+'</p>'+
 (list?drills:courses).map(([name,desc],i)=>button('<em>'+(list?i+1:['I','II','III','IV','V'][i])+'</em><span><strong>'+name+'</strong><small>'+desc+'</small></span>'+(m[list?'d'+i:i]?'✓':'›'),list?'train(2,'+i+')':i===2?'learn(true)':'train('+i+')','line')).join(''),'paper course')
}
function train(id,d=0){
 leaveLesson()
 school={id,d,prior:G,index:0,frames:[],pace:1,seen:[],paused:false}
 const exam=id===4,m=exam?[112,126,127,128,131,132,133,143,144,151,172][Math.floor(Math.random()*11)]:4
 const cfg={m,war:exam?warFor(m):7,blue:0,red:1,ai:1,level:1,specific:+exam,variation:exam?2:id===3?1:0,morale:2,seed:1815}
 if(exam)startHistorical(cfg);else init(cfg)
 if(id<3)practiceField(id,d)
 if(id===3){
  G.title='The Heights of Montclair';G.map=1
  G.land=G.obj.map(b=>({...b,k:'Hill',r:36}))
  G.goal='Hold the heights each round. The central hill is worth two points.'
 }
 if(exam)G.assessment={orders:0,passed:0}
 G.interactive=id>=2
 resetPick();cover.innerHTML='';fit()
 if(id===0)return demo()
 if(id===1)return firstCommand()
 page('<div class="small">'+courses[id][0]+'</div><h2>'+(id===2?drills[d][0]:G.title)+'</h2>'+briefing()+button('Take command','play()','primary')+button('‹ Learn to play','learn()'))
}
function practiceField(id,d){
 const drill=id===2,bridge=drill&&d===8
 G.title=['Saint-Martin','The Crossroads',drills[d][0]][id]
 G.n=4;G.map=bridge?0:2
 G.obj=[{x:200,y:275,w:2}]
 G.goal=drill?drills[d][1]:'Control the central objective at round end.'
 G.land=bridge||drill&&d===2?[]:id===1?[]:[{x:90,y:292,k:'Woods',r:43},{x:320,y:360,k:'Hill',r:35}]
 if(!id)G.land.push({x:200,y:275,k:'Village',r:33})
 const lineup=id===1?[0,1,2,6]:[0,1,2,6,8]
 for(const u of G.u){
  const j=u.id%11
  if(!lineup.includes(j)&&j!==9){u.dead=true;continue}
  u.b='A'
  const [x,y]=({0:[85,385],1:[200,385],2:[280,415],6:[354,407],8:[310,350],9:[145,436]})[j]
  Object.assign(u,{x,y:u.s?550-y:y})
  if(id===1&&j===1&&u.s)u.y=175
  if(drill){
   if(d===1&&u.s&&j<3)u.y=265
   if(d===2&&j===8)u.x=148
   if(d===2&&u.s&&j===6)u.y=282
   if(d===3&&j===6&&u.s){u.x=209;u.y=245}
   if(d===5&&j===0&&!u.s)u.f=0
   if(d===6&&!u.s&&j===0)u.h=T(u)[7]
   if(d===7&&u.s&&j===1){u.y=268;u.a=0}
   if(d===9&&!u.s&&!off(u))u.y-=40
  }
 }
 roads();deploy();beginTurn()
}
function lessonMenu(){
 clearTimeout(aiTimer)
 const {id,d}=school
 page('<small>'+courses[id][0]+'</small><h2>'+G.title+'</h2><div class="brief"><strong>Scenario objective</strong>'+briefing()+'</div>'+
 button('Resume battle','play()','primary')+button('Restart','train('+id+','+d+')','line')+
 button('Field guide','guide(true)','line')+button('Learn to play','learn('+(id===2)+')','line')+button('Home','home()','line'))
}
function lessonPlay(){
 if(school.id===0){demo();return true}
 if(school.id===1){firstCommand();return true}
 if(G.win||school.done){finishLesson();return true}
 return false
}
function coach(text,controls){
 cover.innerHTML=''
 battleStatus.innerHTML='<span>'+G.title+'</span>'
 const context=school.id===0?'<div class="demoContext"><strong>Demonstration</strong><span>'+G.goal+'</span><b>Village · '+(control(G.obj[0])>0?'Blue':control(G.obj[0])<0?'Red':'Neutral')+'</b></div>':''
 $('panel').innerHTML='<article class="coach">'+context+text+'<div class="row">'+controls+'</div></article>'
 draw()
}
function demo(step=0){
 clearTimeout(aiTimer)
 const s=school,previous=step?still():null
 if(!s.frames.length)s.frames.push([JSON.stringify(G),'Blue and Red compete for the village. Crossed lines mark infantry, a diagonal marks cavalry and a dot marks guns.'])
 if(step>0&&!G.win&&s.index===s.frames.length-1){
  const before=G.u.map(u=>[u.x,u.y,u.h,u.done,u.f].join()),team=teams[G.s],phase=G.p
  const o=bot(),changed=G.u.find((u,i)=>before[i]!==[u.x,u.y,u.h,u.done,u.f].join())
  const tips={
   'In contact':'The charge reached its target. Adjacent supports can help when melee resolves.',
   'Charge stopped':'The defenders stopped the charge before contact. Check their formation and defensive fire.',
   'Brigade move':'One order moves nearby regiments together. Keep the formation connected.',
   'Turned':'The white triangle now points toward the threat. Facing determines the firing arc.',
   'Mishap':'A double six closes brigade orders and can send troops in the wrong direction.',
   Volley:'Hits need a failed save to cause casualties. A six also disorders the target.',
   'Order failed':'The roll exceeded Command. A failed order can close the brigade.',
   Reformed:'Formation changes affect movement, fire and defence.',
   Rallied:'An officer removed a casualty at the cost of further brigade orders.',
   Arrived:'The unit reached its destination. Better rolls allow longer moves.',
   'Partial move':'The order allowed only part of the planned distance.'
  }
  const note=G.win?G.win+' · '+G.reason:o?.title?team+' · '+o.title+'. '+(tips[o.title]||String(o.msg||'').replace(/<br>/g,' ')):phase!==G.p?['Command begins. Move toward the village or rally damaged troops.','Fire begins. Only targets in range and in the firing arc can be shot.','Melee begins. Linked units resolve close combat.'][G.p]:team+' holds position.'
  s.frames.push([JSON.stringify(G),note,changed?.id])
 }
 s.index=clamp(s.index+step,0,s.frames.length-1)
 const [state,note,unit]=s.frames[s.index];G=JSON.parse(state)
 if(previous)animateTurn(previous)
 s.mark=G.u[unit]
 if(G.win)credit(0)
 coach('<small>'+teams[G.s]+' · '+phases[G.p]+' · Round '+G.t+'/'+G.n+' · '+G.score.join(' – ')+'</small><p>'+note+'</p>',
 button('Back','school.paused=true;demo(-1)')+(G.win?button('Finish','learn()','primary'):button(s.paused?'Play':'Pause','school.paused=!school.paused;demo()','primary')+button('Step','school.paused=true;demo(1)')+button(s.pace+'×','school.pace=school.pace===4?1:school.pace*2;demo()')))
 if(!G.win&&!s.paused)aiTimer=setTimeout(()=>demo(1),3200/s.pace)
}
const lessons=[
 'Tap the circled Blue line infantry. Its white triangle points toward the enemy.',
 'Tap the crossroads to plan an advance. The crossroads is more than one move away. A good roll grants up to three moves.',
 'Issue the order. Roll two dice at or below the Command target. A lower total can grant extra moves.',
 'Your infantry holds the crossroads. Select the light infantry on the left to protect its flank.',
 'Choose Face to turn without advancing.',
 'Tap the circled point. The regiment will turn to cover the approach.',
 'Confirm the turn. Changing facing uses this regiment’s order.',
 'Tap End phase to begin Fire. Unused orders expire.',
 'Select the infantry at the crossroads to see its targets.',
 'Tap the circled Red regiment. It lies within your firing arc and range.',
 'Resolve the volley. Each hit gives Red a saving throw.',
 'The six caused Disorder. A failed save cost Red one casualty. Tap End phase to check morale.',
 'There are no units in contact. Tap End phase. Red will hold position in this exercise.',
 'Blue controls the crossroads. One steady regiment within 6″ beats none. You earned two points.'
]
function firstCommand(){
 const s=school,i=s.index
 s.mark=({0:G.u[1],1:G.obj[0],3:G.u[0],5:{x:140,y:280},8:G.u[1],9:G.u[12]})[i]
 const action=({2:'Issue order',4:'Face',6:'Issue order',7:'End phase',10:'Resolve attack',11:'End phase',12:'End phase',13:'Finish'})[i]
 if(i===13)credit(1)
 coach('<small>First command · '+(i+1)+'/14 · '+phases[G.p]+'</small><p>'+(s.feedback||'')+lessons[i]+'</p>',
 button('Restart','train(1)')+(action?button(action,'firstStep()','primary'):'<small>Tap the gold ring</small>'))
}
function lessonTap(p){
 if(school.id===1&&school.mark&&D(p,school.mark)<Math.max(26,23/S))firstStep()
}
function firstStep(){
 const s=school,i=s.index
 s.feedback=''
 if(i===13)return learn()
 if([0,3,8].includes(i))sel=s.mark
 if([1,5,9].includes(i))dest=s.mark
 if(i===2||i===6){
  G.lessonDice=[3,2]
  const staff=rating(sel)
  const o=order(sel,dest,i===2?'move':'face')
  s.feedback='<b>'+o.title+' · 3 + 2 = 5 vs Command '+staff+'.</b> '
  resetPick()
 }
 if(i===10){
  G.lessonDice=[6,1,4,6,1,2,1,2]
  const o=shoot(sel,dest)
  s.feedback=o.msg+'<br>'
  resetPick()
 }
 if([7,11,12].includes(i))next()
 if(i===12){for(let n=0;n<3;n++)next()}
 s.index++;firstCommand()
}
function lessonAction(k,arg,o,before){
 if(school.id!==2||o.invalid||o.mishap)return
 const s=school,u=sel
 const mark=(id=u.id)=>{if(!s.seen.includes(id))s.seen.push(id);if(s.seen.length>=2)s.done=true}
 if(s.d===0&&['move','initiative','group'].includes(k)){
  for(const w of before)if(w.s===u.s&&!off(w)&&!G.u[w.id].dead&&D(w,G.u[w.id])>=48-1e-7)mark(w.id)
 }
 if(s.d===1&&G.p===1&&o.title==='Volley'&&u.fired&&!gun(u)&&!cav(u))mark()
 if(s.d===2&&k==='charge'&&cav(u)&&(engaged(u)||u.charged))s.done=true
 if(s.d===3&&u.f===2)s.done=true
 if(s.d===4&&gun(u)&&G.p===1&&dest&&dest.h>s.hits)s.done=true
 if(s.d===5&&u.f===3&&ground(u)==='Woods')s.done=true
 if(s.d===6&&o.title==='Rallied')s.done=true
 if(s.d===7&&G.p===1&&dest&&o.title==='Volley'&&['left','right'].includes(quarter(dest,u))&&u.fired)s.done=true
 if(s.d===9&&troops(0).length===5&&troops(0).filter(w=>w.y>=460).length>=3)s.done=true
}
function lessonAdvice(){
 const s=school
 if(s.id===2){
  const d=s.d
  let tip=G.goal
  if(G.s)tip='Red is playing…'
  else if([1,4,7].includes(d)){
   const eligible=troops(0).filter(u=>d===1?!gun(u)&&!cav(u)&&!s.seen.includes(u.id):d===4?gun(u):true)
   if(G.p===0)tip=d===7?'Check your flank shot, then tap End phase.':
    d===4&&eligible.some(u=>u.f===5)?'Deploy the gun, then tap End phase.':'Tap End phase to begin Fire.'
   if(G.p===1){
    const canShoot=eligible.some(u=>ready(u)&&(d!==7||targets(u).some(v=>['left','right'].includes(quarter(v,u)))))
    tip=!canShoot?'No suitable target. Tap End phase.':
     d===1?(s.seen.length?'Select a different infantry unit.':'Select infantry, then an outlined enemy.'):
     d===4?'Select the gun and fire at an outlined enemy.':'Fire into an enemy’s flank.'
   }
   if(G.p===2)tip='Tap End phase to finish the turn.'
  }else if(G.p!==0&&d!==8)tip='Tap End phase to continue.'
  else if(d===0&&s.seen.length)tip='Move another regiment at least 6″.'
  return '<h3>'+G.title+(d<2?' · '+s.seen.length+'/2':'')+'</h3><p>'+tip+'</p>'
 }
 if(s.id!==3)return ''
 if(!troops(0).some(ready))return '<h3>Field advice</h3><p>Tap End phase to continue. Use the battle menu to review the objective.</p>'
 const us=troops(0),near=us.find(u=>!gun(u)&&!cav(u)&&u.f!==2&&enemy(u).some(w=>cav(w)&&D(w,u)<150))
 const tip=G.p===2?'Resolve linked fights or tap End phase to resolve them automatically.':G.p===1?us.some(ready)?'Select a ready shooter, then an outlined enemy. Concentrate fire on troops contesting the central hill.':'No clear shots remain. Tap End phase to resolve morale.':us.some(u=>canRally(chief(u),u))?'Select a brigadier near a damaged regiment to rally it. This closes the brigade’s orders.':near?label(near)+' faces nearby cavalry. Consider Form → Square.':control(G.obj[1])>0?'Keep a steady unit on the centre. Send reserves toward a side hill.':'Advance on the central hill for two points each round. Keep officers within 12″.'
 return '<h3>Field advice</h3><p>'+tip+'</p>'
}
function finishLesson(){
 clearTimeout(aiTimer)
 const {id,d}=school
 const won=id===2?school.done||d===8&&G.reason==='Final objective score'&&control(G.obj[0])>0:G.win==='Blue wins'
 if(won)credit(id===2?'d'+d:id)
 let body=id===2?drills[d][1]:G.reason+' · Blue '+G.score[0]+' – Red '+G.score[1]
 if(id===4){
  const a=G.assessment,army=G.u.filter(u=>!u.s&&!off(u))
  const decisive=G.reason.includes('collapsed')||Math.abs(G.score[0]-G.score[1])>=5
  body='<strong>'+(G.win==='Draw'?'Draw':(decisive?'Decisive':'Narrow')+(won?' victory':' defeat'))+'</strong><br>'+body
  body+='<div class="brief">'+[
   'Objectives held · '+G.obj.filter(b=>control(b)>0).length+'/'+G.obj.length,
   'Orders passed · '+a.passed+'/'+a.orders+(a.orders?' ('+Math.round(100*a.passed/a.orders)+'%)':''),
   'Regiments preserved · '+army.filter(u=>!u.dead).length+'/'+army.length,
   'Enemy regiments lost · '+G.u.filter(u=>u.s&&!off(u)&&u.dead).length,
   'Blue brigades broken · '+G.u.filter(u=>!u.s&&off(u)&&u.broken).length
  ].join('<br>')+'</div>'
 }
 page('<small>'+courses[id][0]+'</small><h2>'+(id===2?won?'Exercise complete':'Task incomplete':G.win)+'</h2><p>'+body+'</p>'+
 (id===2&&d<9?button('Next exercise','train(2,'+(d+1)+')','primary'):'')+
 button('Try again','train('+id+','+d+')','line')+button('Learn to play','learn()','line')+button('Home','home()','line'))
}
