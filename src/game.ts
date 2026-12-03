type Progress={version:1;chapter:number;keepsake:string;boat:string;entries:string[];details:string[];flags:Record<string,boolean>;started:boolean;finished:boolean};
function fresh():Progress{return {version:1,chapter:0,keepsake:'',boat:'',entries:[],details:[],flags:{},started:false,finished:false}}
const slot='henrys-hand.book.v1';
function readProgress():Progress{
 const plain=(v:unknown)=>typeof v==='string'&&v.length<1200&&!/[<>&]/.test(v);
 try{
  const s=JSON.parse(localStorage.getItem(slot)||'null');
  if(s?.version===1&&Number.isInteger(s.chapter)&&s.chapter>=0&&s.chapter<chapters.length
    &&[s.entries,s.details].every(a=>Array.isArray(a)&&a.length<=chapters.length&&a.every(plain))
    &&s.flags&&typeof s.flags==='object'&&Object.values(s.flags).every(v=>typeof v==='boolean')
    &&plain(s.keepsake)&&['','given','promised'].includes(s.boat)&&typeof s.started==='boolean'&&typeof s.finished==='boolean')return s;
 }catch{}return fresh()
}
let state=readProgress();
const byId=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const dialog=byId<HTMLDialogElement>('dialog'),world=byId<HTMLCanvasElement>('world'),ctx=world.getContext('2d')!;
const held=new Set<string>();let inGame=false;let sceneLayer:HTMLCanvasElement;
let audioCtx:AudioContext|undefined,enabled=false;try{enabled=localStorage.getItem('henrys-hand.audio')==='on'}catch{}
function soundLabels(){for(const id of ['coverSound','soundBtn']){const b=byId(id);b.textContent=enabled?'Sound on':'Sound off';b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',enabled?'Turn sound off':'Turn sound on')}}
function wake(){if(!enabled)return;try{audioCtx??=new AudioContext();if(audioCtx.state==='suspended')void audioCtx.resume().catch(()=>{})}catch{}}
function tone(freq:number,duration:number,vol=.035,shape:OscillatorType='sine'){if(!enabled||!audioCtx||audioCtx.state!=='running')return;const a=audioCtx,o=a.createOscillator(),g=a.createGain();o.type=shape;o.frequency.value=freq;g.gain.setValueAtTime(.0001,a.currentTime);g.gain.exponentialRampToValueAtTime(vol,a.currentTime+.012);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+duration+.015);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+duration+.025)}
function toggleSound(){enabled=!enabled;try{localStorage.setItem('henrys-hand.audio',enabled?'on':'off')}catch{}wake();tone(392,.4);soundLabels()}
byId('soundBtn').onclick=byId('coverSound').onclick=toggleSound;
function saveGame(){try{localStorage.setItem(slot,JSON.stringify(state))}catch{}}
function page(label:string,title:string,body:string,choices:Choice[]){held.clear();dialog.classList.toggle('portrait',label==='ADAM NEWTON');byId('dlabel').textContent=label;byId('dtitle').textContent=title;byId('dbody').innerHTML=body;const box=byId('choices');box.replaceChildren();for(const option of choices){const b=document.createElement('button');b.textContent=option.text;b.onclick=()=>{wake();option.act()};box.append(b)}if(!dialog.open)dialog.showModal();dialog.scrollTop=0;box.querySelector('button')?.focus({preventScroll:true})}
function closePage(){if(dialog.open)dialog.close()}
byId('dismiss').onclick=closePage;
const theChapter=()=>chapters[state.chapter];
function updateCover(){byId('begin').textContent=state.finished?'Open the household book':state.started?'Continue the story':'Begin the story'}
function help(){page('CONTROLS','How to play','<p>Tap a person or a diamond to walk over and speak. Tap bare floor to explore. Select a name in the scene list to go there immediately.</p><p>On a keyboard, use WASD or the arrow keys to move. Press E or Space near a person or object, J for the journal, and Escape to close a page.</p><p>The household book saves your evidence and decisions in this browser. Music and sound can be switched on at the top of the screen.</p>',[choice('Back',closePage)])}
byId('how').onclick=help;
function journal(){let lines=state.entries.map((e,i)=>'<li><b>'+chapters[i].year+' · '+e+'</b><br>'+state.details[i]+'</li>').join('');if(!lines)lines='<li>Your household record begins with the journey south.</li>';
 let note='';if(state.chapter===1){note='<p><b>Evidence in hand</b><br>'+([state.flags.safe?'Tindall’s assurance':'',state.flags.relief?'The council’s appeal':'',state.flags.paired?'Two accounts compared':''].filter(Boolean).join(' · ')||'No letters kept yet')+'</p>'}
 page('THE HOUSEHOLD BOOK','Journal',note+'<ul>'+lines+'</ul>',[choice('Return',closePage),choice('Controls',help)])}
byId('journalBtn').onclick=journal;
function credits(){page('THE HOUSEHOLD BOOK · 1603–1612','In Elizabeth’s keeping','<p>'+state.details[6]+'</p><p>Henry Frederick Stuart died on 6 November 1612. His younger brother Charles became the heir. At Henricus, named for Henry, English settlement displaced the Arrohateck people.</p><small>The letters, the ship, the masque and the succession are historical. Private conversations, visits, puzzles and household outcomes are dramatized.</small>',[choice('Read your household record',journal),choice('Return to title',toTitle),choice('Begin a new story',confirmNew)])}
function confirmNew(){page('NEW STORY','Start a new household book?','<p>This replaces the saved story in this browser.</p>',[choice('Keep this book',closePage),choice('Start from Scotland',()=>{state=fresh();startGame()})])}
function advanceChapter(){if(state.chapter===chapters.length-1){state.finished=true;saveGame();updateCover();credits();return}state.chapter++;saveGame();closePage();enterRoom();tone(330,.4)}
function startGame(){wake();state.started=true;saveGame();inGame=true;byId('cover').hidden=true;byId('game').hidden=false;closePage();enterRoom();if(state.finished)credits();else if(state.entries[state.chapter])outcome(state.entries[state.chapter],state.details[state.chapter])}
function toTitle(){inGame=false;held.clear();path=[];pending=null;closePage();byId('game').hidden=true;byId('cover').hidden=false;updateCover();window.scrollTo(0,0)}
byId('begin').onclick=startGame;byId('toTitle').onclick=toTitle;
const furniture=new Set(['desk','chest','workbench','model','crate','scenery','chair','lectern','bed','trunk','table']);
function updateHUD(){const ch=theChapter();byId('eyebrow').textContent=ch.part+'  /  '+ch.year;byId('chapterTitle').textContent=ch.title;byId('location').textContent=ch.place;byId('perspective').textContent=state.chapter===6?'ELIZABETH STUART':'HENRY STUART  ·  AGE '+ch.age;byId('objective').textContent=ch.goal;byId('intro').textContent=ch.intro;
 const completed:Record<string,string>={trunk:'packed',gunner:'safe',council:'relief',newton:'paired',join:'heardJoin',trace:'traced',rib:'timber',cue:'cues',notice:'named',old:'old',chair:'chair',charles:'lastBoat'};const nav=byId('stations');nav.replaceChildren();ch.spots.forEach((s,i)=>{const b=document.createElement('button'),m=document.createElement('span');m.textContent=state.flags[completed[s.id]]?'✓':String.fromCharCode(65+i);b.append(m,document.createTextNode(s.label));b.onclick=()=>walkToSpot(s,true);nav.append(b)})}
type Pos={x:number;y:number};
let hero:Pos={x:6,y:9},heading=2,phase=0,path:Pos[]=[],pending:Spot|null=null,hover:Spot|null=null,moving=false;
function iso(x:number,y:number):Pos{return {x:320+22*(x-y),y:113+10*(x+y)}}
function unproject(x:number,y:number):Pos{return {x:((x-320)/22+(y-113)/10)/2,y:((y-113)/10-(x-320)/22)/2}}
const dist=(a:Pos,b:Pos)=>Math.hypot(a.x-b.x,a.y-b.y);
function enterRoom(){hero={x:6,y:9.7};heading=-Math.PI/2;phase=0;path=[];hover=null;pending=null;held.clear();moving=false;sceneLayer=document.createElement('canvas');sceneLayer.width=640;sceneLayer.height=386;drawScenery(sceneLayer.getContext('2d')!,theChapter().scene);updateHUD();window.scrollTo(0,0)}
const bound=(v:number)=>Math.min(11.6,Math.max(.45,v));
function openFloor(x:number,y:number){return x>=.45&&y>=.45&&x<=11.65&&y<=11.65&&!theChapter().spots.some(s=>Math.hypot(x-s.x,y-s.y)<(furniture.has(s.role)?.77:.54))}
function planRoute(goal:Pos){
 // A half-unit grid gives touch movement a reliable route around all interaction points.
 const node=(p:Pos)=>[Math.max(1,Math.min(23,Math.round(p.x*2))),Math.max(1,Math.min(23,Math.round(p.y*2)))];
 const [sx,sy]=node(hero),[gx,gy]=node(goal),start=sx*25+sy;const queue=[start],prev=new Map<number,number>([[start,-1]]);
 let best=start,score=Infinity;
 for(let k=0;k<queue.length;k++){const cur=queue[k],x=Math.floor(cur/25),y=cur%25,v=(x-gx)**2+(y-gy)**2;if(v<score){score=v;best=cur}if(v===0)break;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=x+dx,ny=y+dy,key=nx*25+ny;if(nx<1||ny<1||nx>23||ny>23||prev.has(key)||!openFloor(nx/2,ny/2))continue;if(dx&&dy&&(!openFloor(nx/2,y/2)||!openFloor(x/2,ny/2)))continue;prev.set(key,cur);queue.push(key)}}
 const route:Pos[]=[];for(let n=best;n!==start&&n!==-1;n=prev.get(n)??-1)route.push({x:Math.floor(n/25)/2,y:(n%25)/2});return route.reverse()
}
function walkToSpot(s:Spot,immediate=false){wake();held.clear();pending=s;const options:Pos[]=[];for(let i=0;i<12;i++){const a=i*Math.PI/6,p={x:s.x+Math.cos(a)*1.13,y:s.y+Math.sin(a)*1.13};if(openFloor(p.x,p.y))options.push(p)}options.sort((a,b)=>dist(hero,a)-dist(hero,b));path=dist(hero,s)<1.65?[]:planRoute(options[0]||s);if(immediate&&path.length){hero={...path[path.length-1]};path=[]}if(!path.length)arrive()}
function arrive(){if(!pending)return;const s=pending;pending=null;if(dist(hero,s)>1.9)return;heading=Math.atan2(s.y-hero.y,s.x-hero.x);interact(s.id)}
function nearest(){return theChapter().spots.reduce<Spot|null>((best,s)=>dist(hero,s)<1.9&&(!best||dist(hero,s)<dist(hero,best))?s:best,null)}
function screenPos(e:PointerEvent):Pos{
 const rect=world.getBoundingClientRect(),scale=Math.min(rect.width/640,rect.height/386);
 return{x:(e.clientX-rect.left-(rect.width-640*scale)/2)/scale,y:(e.clientY-rect.top-(rect.height-386*scale)/2)/scale}
}
function rise(s:Spot){return furniture.has(s.role)?31:50}
function hit(p:Pos){let best:Spot|null=null,v=26;for(const s of theChapter().spots){const a=iso(s.x,s.y),k=Math.min(Math.hypot(a.x-p.x,(a.y-rise(s))-p.y),Math.hypot(a.x-p.x,(a.y-rise(s)/2)-p.y));if(k<v){v=k;best=s}}return best}
world.onpointermove=e=>{hover=hit(screenPos(e))};world.onpointerleave=()=>hover=null;
world.onpointerdown=e=>{wake();const p=screenPos(e),s=hit(p);if(s){walkToSpot(s);return}const dest=unproject(p.x,p.y);if(dest.x<0||dest.x>12||dest.y<0||dest.y>12)return;pending=null;path=planRoute({x:bound(dest.x),y:bound(dest.y)})};
const movement=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright']);
window.addEventListener('keydown',e=>{if(!inGame||dialog.open||e.altKey||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(movement.has(k)){e.preventDefault();held.add(k);path=[];pending=null}else if(k==='j'){e.preventDefault();journal()}else if((k==='e'||k===' ')&&!e.repeat&&!(k===' '&&document.activeElement?.tagName==='BUTTON')){e.preventDefault();const s=nearest();if(s)walkToSpot(s)}});
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>held.clear());
function update(dt:number){
 if(dialog.open){moving=false;return}const pressed=(k:string)=>held.has(k)?1:0;const ix=Math.max(pressed('arrowright'),pressed('d'))-Math.max(pressed('arrowleft'),pressed('a')),iy=Math.max(pressed('arrowdown'),pressed('s'))-Math.max(pressed('arrowup'),pressed('w'));
 let dx=0,dy=0;if(ix||iy){dx=ix+iy;dy=iy-ix}else if(path.length){const target=path[0],len=dist(target,hero);if(len<.03){hero={...target};path.shift();if(!path.length)arrive();moving=false;return}dx=target.x-hero.x;dy=target.y-hero.y}
 const len=Math.hypot(dx,dy);moving=len>.001;if(!moving)return;const step=Math.min(dt*(ix||iy?4.25:6.2),ix||iy?10:len);const nx=bound(hero.x+dx/len*step),ny=bound(hero.y+dy/len*step);
 if(!ix&&!iy||openFloor(nx,ny)){hero={x:nx,y:ny}}else if(openFloor(nx,hero.y))hero.x=nx;else if(openFloor(hero.x,ny))hero.y=ny;else moving=false;
 heading=Math.atan2(dy,dx);phase+=dt*12
}
function render(now:number){ctx.clearRect(0,0,640,386);ctx.drawImage(sceneLayer,0,0);const ch=theChapter();const people:{depth:number;draw:()=>void}[]=[];
 ch.spots.forEach((s,i)=>{const p=iso(s.x,s.y);if(s.prop){const q=iso(s.x-.75,s.y-.65);people.push({depth:s.x+s.y-1.4,draw:()=>drawFurniture(ctx,q.x,q.y,s.prop!)})}people.push({depth:s.x+s.y,draw:()=>furniture.has(s.role)?drawFurniture(ctx,p.x,p.y,s.role):drawFigure(ctx,p.x,p.y,s.role,Math.PI*(.15+i*.18),0,s.role==='elizabeth'&&state.chapter===0?7:34)})});
 const p=iso(hero.x,hero.y);people.push({depth:hero.x+hero.y,draw:()=>{ctx.strokeStyle='#ddbd79';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(p.x,p.y+1,9,3.5,0,0,Math.PI*2);ctx.stroke();drawFigure(ctx,p.x,p.y,state.chapter===6?'elizabeth':'henry',heading,moving?phase:0,ch.age)}});people.sort((a,b)=>a.depth-b.depth).forEach(o=>o.draw());
 const focus=hover||pending||nearest();ch.spots.forEach((s,i)=>{const p=iso(s.x,s.y),x=p.x,y=p.y-rise(s);ctx.fillStyle=s===focus?'#eed195':'#292e25';ctx.strokeStyle='#ccae71';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x+8,y);ctx.lineTo(x,y+7);ctx.lineTo(x-8,y);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=s===focus?'#24271c':'#f2daab';ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillText(String.fromCharCode(65+i),x,y+3)});
 if(focus){const p=iso(focus.x,focus.y);const x=p.x,y=p.y-rise(focus)-19;ctx.font='11px Georgia';const w=ctx.measureText(focus.label).width+12;ctx.fillStyle='#18211eee';ctx.fillRect(x-w/2,y-8,w,15);ctx.fillStyle='#f3e7c9';ctx.fillText(focus.label,x,y+3)}
 for(let i=0;i<12;i++){const x=110+((i*67+now*(.002+i*.0001))%405),y=113+((i*17+Math.sin(now*.0006+i)*4)%92);ctx.fillStyle='rgba(244,215,147,.29)';ctx.fillRect(x,y,1,1)}
}
let last=0,lastMusic=0,notes=0;function frame(now:number){const dt=Math.min(.18,(now-last)/1000);last=now;if(inGame&&!document.hidden){if(!dialog.open){const steps=Math.max(1,Math.ceil(dt/.035));for(let n=0;n<steps;n++)update(dt/steps);render(now)}if(enabled&&now-lastMusic>4400){const melody=state.chapter===6?[196,233,220,174]:[196,294,247,220,330,247];tone(melody[notes++%melody.length],1.45,.017,'triangle');lastMusic=now}}requestAnimationFrame(frame)}
updateCover();soundLabels();requestAnimationFrame(frame);
