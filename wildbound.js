const canvas=document.querySelector("#world"),ctx=canvas.getContext("2d");
const $=s=>document.querySelector(s);
const SAVE="pixelwild-wildbound-v1";
const species={
 spriglet:{name:"Spriglet",type:"Leaf",glyph:"♣",color:"#9ccf78",max:24,power:6},
 cinderkit:{name:"Cinderkit",type:"Ember",glyph:"✦",color:"#e99b61",max:22,power:7},
 bubbloon:{name:"Bubbloon",type:"Water",glyph:"◉",color:"#82c9df",max:26,power:5},
 mossbun:{name:"Mossbun",type:"Leaf",glyph:"❀",color:"#b5d88b",max:18,power:5},
 emberfox:{name:"Emberfox",type:"Ember",glyph:"◆",color:"#ef9b64",max:20,power:6},
 puddlepup:{name:"Puddlepup",type:"Water",glyph:"●",color:"#8ed3e5",max:23,power:5},
 voltkit:{name:"Voltkit",type:"Spark",glyph:"⚡",color:"#f0d46e",max:19,power:7}
};
const terrain={grass:"#80b96a",darkGrass:"#6ca45d",path:"#d5bd83",water:"#65a9c0",tree:"#386b45",trunk:"#80583a",flower:"#f5d77b"};
let state={x:7,y:7,steps:0,orbs:5,berries:3,party:[],mapSeed:13};
let battle=null,locked=false,toastTimer=null,lastEncounter=0;
const mapW=30,mapH=19,tile=32;
const map=Array.from({length:mapH},(_,y)=>Array.from({length:mapW},(_,x)=>{
 if(x===0||y===0||x===mapW-1||y===mapH-1)return "tree";
 if((x<5&&y<5)||(x>24&&y>13))return "water";
 if((x===14||x===15)&&y>2&&y<16)return "path";
 if((y===9||y===10)&&x>3&&x<27)return "path";
 if((x*17+y*31)%23===0)return "flower";
 if((x*11+y*7)%17===0)return "tree";
 if((x*13+y*19)%5===0)return "grass";
 return "grass";
}));
function toast(s){const el=$("#toast");el.textContent=s;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2100)}
function drawTile(x,y,t){const px=x*tile,py=y*tile;ctx.fillStyle=t==="path"?terrain.path:t==="water"?terrain.water:t==="tree"?terrain.grass:t==="flower"?terrain.grass:t==="grass"?((x+y)%2?terrain.grass:terrain.darkGrass):terrain.grass;ctx.fillRect(px,py,tile,tile);
 if(t==="path"){ctx.fillStyle="#c2a873";for(let i=0;i<3;i++)ctx.fillRect(px+(x*7+i*11)%27,py+(y*5+i*9)%27,3,2)}
 if(t==="water"){ctx.fillStyle="#a0d6df";ctx.fillRect(px+7,py+10,12,2);ctx.fillRect(px+19,py+22,8,2)}
 if(t==="tree"){ctx.fillStyle=terrain.trunk;ctx.fillRect(px+13,py+15,8,15);ctx.fillStyle=terrain.tree;ctx.fillRect(px+4,py+2,24,20);ctx.fillRect(px+8,py-2,16,22);ctx.fillStyle="#4f8952";ctx.fillRect(px+8,py+4,6,5)}
 if(t==="flower"){ctx.fillStyle="#e6d47a";ctx.fillRect(px+14,py+12,5,5);ctx.fillStyle="#f4e5b4";ctx.fillRect(px+11,py+10,4,4);ctx.fillRect(px+18,py+10,4,4);ctx.fillRect(px+14,py+7,4,4)}
}
function draw(){const scale=Math.min(canvas.width/(mapW*tile),canvas.height/(mapH*tile));ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.scale(scale,scale);for(let y=0;y<mapH;y++)for(let x=0;x<mapW;x++)drawTile(x,y,map[y][x]);for(let i=0;i<5;i++){ctx.fillStyle="#e5d28b";ctx.fillRect((12+i*1.4)*tile,(7+(i%2))*tile,3,3)}
 const px=state.x*tile+16,py=state.y*tile+17;ctx.fillStyle="#0003";ctx.beginPath();ctx.ellipse(px,py+9,9,4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#263e72";ctx.fillRect(px-7,py-3,14,13);ctx.fillStyle="#f0c39a";ctx.fillRect(px-6,py-14,12,12);ctx.fillStyle="#523b2c";ctx.fillRect(px-7,py-16,14,5);ctx.fillStyle="#e7f1e2";ctx.fillRect(px-3,py-9,2,2);ctx.fillRect(px+3,py-9,2,2);ctx.restore();}
function renderUI(){$("#steps").textContent=state.steps;$("#orb-count").textContent=state.orbs;$("#berry-count").textContent=state.berries;$("#team-count").textContent=state.party.length+" / 6";$("#party").innerHTML=state.party.length?state.party.map((c,i)=>{const s=species[c.id];return '<div class="party-item"><span class="party-art" style="background:'+s.color+'">'+s.glyph+'</span><span class="party-copy"><strong>'+s.name+'</strong><small>'+s.type+' · Lv. '+c.level+'</small></span><span class="party-hp">'+c.hp+'/'+c.max+' HP</span></div>'}).join(""):'<p class="empty">No companions yet.</p>';}
function save(){localStorage.setItem(SAVE,JSON.stringify(state));$("#save-status").textContent="Saved just now";toast("Adventure saved on this device.");}
function load(){try{const s=JSON.parse(localStorage.getItem(SAVE));if(s&&Array.isArray(s.party))state={...state,...s};}catch{}}
function start(id){const s=species[id];state.party=[{id,level:5,max:s.max+8,hp:s.max+8,xp:0}];$("#starter-screen").classList.remove("active");$("#journal-text").textContent=s.name+" joined your team! Explore the tall grass to meet more creatures.";renderUI();draw();save();}
function move(dx,dy){if(locked||battle||$("#pause-screen").classList.contains("active")||$("#starter-screen").classList.contains("active"))return;const nx=Math.max(1,Math.min(mapW-2,state.x+dx)),ny=Math.max(1,Math.min(mapH-2,state.y+dy));if(map[ny][nx]==="tree"||map[ny][nx]==="water")return;state.x=nx;state.y=ny;state.steps++;draw();$("#location-name").textContent=(nx>23&&ny>12)?"Willow Clearing":(nx<6&&ny<6)?"Bluepond Edge":"Meadow Trail";if(map[ny][nx]==="grass"&&Math.random()<.17&&Date.now()-lastEncounter>4500){lastEncounter=Date.now();encounter();}if(state.steps%12===0){state.berries=Math.min(9,state.berries+1);$("#journal-text").textContent="You found a Trail Berry while exploring.";}renderUI();}
function encounter(){const pool=["mossbun","emberfox","puddlepup","voltkit"];const id=pool[Math.floor(Math.random()*pool.length)],s=species[id],level=2+Math.floor(Math.random()*4);battle={wild:{id,level,max:s.max+level*2,hp:s.max+level*2},ally:state.party[0]};$("#wild-name").textContent="Wild "+s.name;$("#wild-level").textContent="Lv. "+level;$("#wild-art").textContent=s.glyph;$("#wild-art").style.background=s.color;$("#ally-name").textContent=species[battle.ally.id].name;$("#ally-level").textContent="Lv. "+battle.ally.level;$("#ally-art").textContent=species[battle.ally.id].glyph;$("#ally-art").style.background=species[battle.ally.id].color;$("#battle-message").textContent="A wild "+s.name+" appeared! What will you do?";$("#battle-screen").classList.add("active");updateBattle();}
function updateBattle(){if(!battle)return;const w=battle.wild,a=battle.ally;$("#wild-health").style.width=(w.hp/w.max*100)+"%";$("#ally-health").style.width=(a.hp/a.max*100)+"%";$("#wild-hp").textContent="HP "+w.hp+" / "+w.max;$("#ally-hp").textContent="HP "+a.hp+" / "+a.max;$("#orb-label").textContent=state.orbs+" left";$("#berry-label").textContent=state.berries+" left";$("#orb-btn").disabled=state.orbs<1;$("#berry-btn").disabled=state.berries<1||a.hp===a.max;}
function finishBattle(message){$("#battle-message").textContent=message;$("#attack-btn").disabled=$("#orb-btn").disabled=$("#berry-btn").disabled=$("#run-btn").disabled=true;setTimeout(()=>{$("#battle-screen").classList.remove("active");$("#attack-btn").disabled=$("#orb-btn").disabled=$("#berry-btn").disabled=$("#run-btn").disabled=false;battle=null;renderUI();},1250);}
function enemyTurn(){if(!battle)return;const a=battle.ally,w=battle.wild;const damage=2+Math.floor(Math.random()*4);a.hp=Math.max(0,a.hp-damage);$("#battle-message").textContent=w.id+" used a little nudge! "+species[a.id].name+" lost "+damage+" HP.";updateBattle();if(a.hp===0){a.hp=Math.max(1,Math.floor(a.max*.35));$("#battle-message").textContent=species[a.id].name+" needs a rest. It recovered a little strength.";setTimeout(()=>finishBattle("You retreated to catch your breath."),800);}}
$("#attack-btn").onclick=()=>{if(!battle)return;const a=battle.ally,w=battle.wild;const damage=species[a.id].power+Math.floor(Math.random()*4)+a.level;w.hp=Math.max(0,w.hp-damage);updateBattle();if(!w.hp){a.xp+=10;a.level+=a.xp>=20?1:0;a.xp%=20;$("#battle-message").textContent="A great match! "+species[a.id].name+" gained experience.";finishBattle("The wild creature wandered away.");}else{enemyTurn();}};
$("#orb-btn").onclick=()=>{if(!battle||state.orbs<1)return;state.orbs--;const w=battle.wild;const chance=.28+(1-w.hp/w.max)*.58;if(Math.random()<chance&&state.party.length<6){state.party.push({id:w.id,level:w.level,max:w.max,hp:w.hp,xp:0});$("#journal-text").textContent=species[w.id].name+" joined your team!";updateBattle();finishBattle("Got it! "+species[w.id].name+" joined your team.");}else if(state.party.length>=6){$("#battle-message").textContent="Your team is full. Visit a rest stop later.";enemyTurn();}else{$("#battle-message").textContent="The creature slipped free!";updateBattle();enemyTurn();}renderUI();};
$("#berry-btn").onclick=()=>{if(!battle||state.berries<1)return;state.berries--;battle.ally.hp=Math.min(battle.ally.max,battle.ally.hp+10);$("#battle-message").textContent=species[battle.ally.id].name+" enjoyed a Trail Berry.";updateBattle();enemyTurn();};
$("#run-btn").onclick=()=>{if(!battle)return;finishBattle("You safely left the encounter.");};
document.querySelectorAll("[data-starter]").forEach(b=>b.onclick=()=>start(b.dataset.starter));
document.querySelectorAll("[data-move]").forEach(b=>{const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};b.addEventListener("click",()=>move(...dirs[b.dataset.move]));});
const keys={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};
document.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(k==="escape"){if(battle)return;if($("#pause-screen").classList.contains("active"))$("#pause-screen").classList.remove("active");else $("#pause-screen").classList.add("active");return;}if(k==="e"){toast("The trail is quiet. Keep exploring!");return;}if(keys[k]){e.preventDefault();move(...keys[k]);}});
$("#save-btn").onclick=save;$("#menu-btn").onclick=()=>$("#pause-screen").classList.add("active");$("#resume-btn").onclick=()=>$("#pause-screen").classList.remove("active");$("#restart-btn").onclick=()=>{if(confirm("Start a new adventure? Your current local save will be replaced.")){localStorage.removeItem(SAVE);location.reload();}};
load();renderUI();draw();if(state.party.length){$("#starter-screen").classList.remove("active");$("#journal-text").textContent="Welcome back! Your companions are ready for another adventure.";}
