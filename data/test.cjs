let dom={},innerHeight=900,window={addEventListener(){}},document={getElementById(id){return dom[id]??={selectedIndex:0,style:{},parentElement:{clientWidth:900},replaceChildren(){},append(){},querySelector(){return {}},showModal(){}}},createElement(){return {style:{},setAttribute(){}}}};
'use strict';
const $=id=>document.getElementById(id), board=$('board');
for(let y=0;y<25;y++)$('waves').innerHTML+=`<path transform="translate(0 ${y*8})" d="M0 225 Q90 110 250 290 T600 310 T1000 190"/>`;
const red='#bb3a31',green='#127261',blue='#203f67',colors=[red,green,blue];
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const patterns=['11','10 12','00 11 22','00 20 02 22','00 20 11 02 22','00 20 01 21 02 22','00 10 20 01 21 02 22','00 10 20 01 21 02 12 22','00 10 20 01 11 21 02 12 22'];
function symbol(i){let s='',n=i%9+1;
if(i<18){patterns[n-1].split(' ').forEach(([a,b],k)=>{let c=colors[(k+n+(i>=9?1:0))%3],scale=n===1?2.6:n<6?1.2:1;
s+=`<g transform="translate(${50+(a-1)*27} ${64+(b-1)*34}) scale(${scale})">`+(i<9?circle(0,0,12,c)+circle(0,0,8,'#fff3d7')+circle(0,0,6,c)+circle(0,0,2,'#fff3d7'):`<path stroke="${c}" stroke-width="6" stroke-linecap="round" d="M-4 -11V11 M4 -11V11 M-7 -9H7 M-7 0H7 M-7 9H7"/>`)+'</g>'})}
else if(i<27){s=`<text x="50" y="69" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="70" fill="${blue}">${n}</text><path d="M23 86H77 M44 86Q42 104 26 110 M44 94H66L62 111H51" fill="none" stroke="${red}" stroke-width="6"/>`}
else if(i<31){s=`<path d="M50 14L60 53L88 64L60 76L50 114L40 76L12 64L40 53Z" fill="${green}"/>`+circle(50,64,26,blue)+`<text x="50" y="77" font-family="serif" font-size="36" font-weight="bold" text-anchor="middle" fill="white">${'NOSW'[i-27]}</text>`}
else{let m=i-27;for(let j=0;j<m;j++)s+=`<ellipse cx="50" cy="38" rx="${m>6?9:13}" ry="19" transform="rotate(${j*360/m} 50 64)" fill="${[red,green,blue,'#952760','#bd6c12'][m-4]}"/>`;s+=circle(50,64,13,'#efb442')+circle(50,64,6,red)}
return `<svg viewBox="0 0 100 128" aria-hidden="true">${s}</svg>`}
const icons=Array.from({length:36},(_,i)=>symbol(i));
const layouts=[[[4,6,8,6,4],[0,2,4,2,0]],[[8,10,10,10,10,8],[2,4,2,2,4,2]],[[12,8,10,12,12,10,8,12],[0,6,6,6,6,6,6,0],[0,0,4,4,4,4,0,0],[0,0,0,2,2,0,0,0],[0,0,0,2,2,0,0,0]]];
let tiles=[],selected=null,hints=[],past=[],initial,route=[],started=0,elapsed=0,w,h,won=false;
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function free(t,live){return !live.has(t.above)&&(!live.has(t.left)||!live.has(t.right))}
function path(ids){let live=new Set(ids),p=[];while(live.size){let options=shuffle([...live].filter(i=>free(tiles[i],live)));if(options.length<2)return null;let a=options.pop(),b=options.pop();live.delete(a);live.delete(b);p.push([a,b])}return p}
function deal(faces){let ids=tiles.filter(t=>t.face!==null).map(t=>t.id),p;for(let i=0;i<24&&!p;i++)p=path(ids);
if(!p){p=initial.route.slice(-faces.length);tiles.forEach(t=>t.face=null)}
route=p;shuffle(faces).forEach((f,i)=>p[i].forEach(j=>tiles[j].face=f))}
function snapshot(){return {faces:tiles.map(t=>t.face),route}}
function restore(s){tiles.forEach((t,i)=>t.face=s.faces[i]);route=s.route;selected=null;hints=[]}
function start(){let layout=layouts[$('level').selectedIndex];w=Math.max(...layout[0]);h=layout[0].length;tiles=[];
layout.forEach((rows,z)=>rows.forEach((len,y)=>{for(let j=0;j<len;j++)tiles.push({x:(w-len)/2+j,y,z,id:tiles.length,face:0})}));
for(let t of tiles){let find=(dx,dz)=>tiles.find(o=>o.x===t.x+dx&&o.y===t.y&&o.z===t.z+dz)?.id;t.left=find(-1,0);t.right=find(1,0);t.above=find(0,1)}
let pool=shuffle(icons.map((_,i)=>i)).slice(0,tiles.length/4);deal([...pool,...pool]);initial=snapshot();restart()}
function restart(){restore(initial);past=[];won=false;started=0;elapsed=0;tick();draw('Wähle zwei gleiche, freie Steine.')}
function tick(){if(started&&!won)elapsed=Math.floor((Date.now()-started)/1000);$('clock').textContent=[Math.floor(elapsed/60),elapsed%60].map(n=>String(n).padStart(2,'0')).join(':')}
setInterval(tick,1000);
function moves(){let live=new Set(tiles.filter(t=>t.face!==null).map(t=>t.id)),open=[...live].filter(i=>free(tiles[i],live)),pairs=[];for(let a of open)for(let b of open)if(a<b&&tiles[a].face===tiles[b].face)pairs.push([a,b]);return {live,open,pairs}}
function size(){let unit=Math.min(board.parentElement.clientWidth/(w+.48),Math.max(310,innerHeight-265)/(h*1.29+.7),83);board.style.width=unit*(w+.48)+'px';board.style.height=unit*(h*1.29+.7)+'px';board.style.fontSize=unit+'px'}
window.addEventListener('resize',size);
function draw(message=''){let {live,open,pairs}=moves();size();board.replaceChildren();
for(let i of live){let t=tiles[i],el=document.createElement('button');el.className='tile'+(!open.includes(i)?' blocked':'')+(selected===i?' chosen':'')+(hints.includes(i)?' hint':'');el.style.cssText=`font-size:inherit;width:.98em;height:1.27em;left:${t.x+.24-t.z*.045}em;top:${t.y*1.29+.41-t.z*.085}em;z-index:${t.z*20+t.y}`;el.innerHTML=icons[t.face];el.setAttribute('aria-label',`Motiv ${t.face+1}, ${open.includes(i)?'frei':'blockiert'}`);el.onclick=()=>pick(i);board.append(el)}
$('count').textContent=live.size;$('pairs').textContent=pairs.length;$('undo').disabled=!past.length;$('hint').disabled=!pairs.length;$('mix').disabled=!live.size;
$('msg').textContent=!live.size?'Alle Paare gefunden!':!pairs.length?'Kein Paar mehr frei. Mische neu oder gehe einen Zug zurück.':message;
}
function pick(i){if(!moves().open.includes(i)){$('msg').textContent='Blockiert – oben und mindestens eine Seite müssen frei sein.';return}
if(!started)started=Date.now();hints=[];if(selected===i){selected=null;draw();return}if(selected===null||tiles[selected].face!==tiles[i].face){let change=selected!==null;selected=i;draw(change?'Anderes Motiv – Auswahl gewechselt.':'Suche den passenden zweiten Stein.');return}
past.push(snapshot());let a=selected;tiles[a].face=tiles[i].face=null;selected=null;route=route.some(p=>p.includes(a)&&p.includes(i))?route.filter(p=>!p.includes(a)):[];draw();if(!moves().live.size){tick();won=true;show('Geschafft!',`Du hast alle ${tiles.length/2} Paare in ${$('clock').textContent} gefunden.`)}}
function show(title,text){let d=$('info');d.querySelector('h2').textContent=title;d.querySelector('p').textContent=text;d.showModal()}
$('rules').onclick=()=>show('Spielregeln','Entferne alle Steine, indem du jeweils zwei gleiche Motive anklickst. Ein Stein ist frei, wenn kein anderer darauf liegt und links oder rechts Platz ist. Dunklere Steine sind blockiert. Ein Tipp markiert ein spielbares Paar. Mischen verteilt die übrigen Motive neu und ordnet bei Bedarf auch die Steine um. Neustart wiederholt dieselbe Partie.');
$('new').onclick=$('level').onchange=start;$('reset').onclick=restart;
$('undo').onclick=()=>{restore(past.pop());if(won)started=Date.now()-elapsed*1000;won=false;draw('Letzte Aktion rückgängig gemacht.')};
$('hint').onclick=()=>{selected=null;hints=route[0]||moves().pairs[0];draw('Die beiden mintgrünen Steine bilden ein Paar.')};
$('mix').onclick=()=>{past.push(snapshot());let faces=tiles.map(t=>t.face).filter(f=>f!==null).sort((a,b)=>a-b).filter((_,i)=>i%2===0);deal(faces);selected=null;hints=[];draw('Die übrigen Steine wurden neu gemischt.')};
start();
for(let j=0;j<3;j++){ $('level').selectedIndex=j;for(let k=0;k<100;k++){start();if(tiles.length!==[36,72,144][j])throw Error();for(let [a,b] of route){let {open}=moves();if(!open.includes(a)||!open.includes(b)||tiles[a].face!==tiles[b].face)throw Error();tiles[a].face=tiles[b].face=null}}restart();$('mix').onclick();while(route.length){let [a,b]=route[0];pick(a);pick(b)}console.log(j,won)}process.exit()
