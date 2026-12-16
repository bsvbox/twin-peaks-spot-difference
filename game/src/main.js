const WORLDS=[
{name:"Harbor Dawn",sky:["#8fd0ff","#ffe3ae"],ground:"#2e7fa8",accent:"#ff6b5e",pal:["#ff6b5e","#ffd166","#2ec4b6","#4361ee","#f72585","#ffffff","#ff9f1c","#6a4c93"]},
{name:"Pine Village",sky:["#a8e6cf","#fff3b0"],ground:"#3f7d4e",accent:"#e76f51",pal:["#e76f51","#f4a261","#2a9d8f","#264653","#e9c46a","#ffffff","#bc4749","#606c38"]},
{name:"Neon Market",sky:["#2b2d5c","#7b2cbf"],ground:"#241b3a",accent:"#00f5d4",pal:["#00f5d4","#f15bb5","#fee440","#00bbf9","#9b5de5","#ffffff","#ff7b00","#80ed99"]},
{name:"Desert Caravan",sky:["#ffd6a5","#ffadad"],ground:"#d9a05b",accent:"#9d4edd",pal:["#9d4edd","#ff8500","#38b000","#0077b6","#ef476f","#ffffff","#ffd166","#6a4c93"]},
{name:"Snow Observatory",sky:["#caf0f8","#ffffff"],ground:"#90e0ef",accent:"#ef476f",pal:["#ef476f","#ffd166","#06d6a0","#118ab2","#073b4c","#ffffff","#ff9f1c","#7209b7"]},
{name:"Coral Reef",sky:["#48cae4","#90e0ef"],ground:"#0077b6",accent:"#ffea00",pal:["#ffea00","#ff6b5e","#2ec4b6","#f72585","#ffffff","#ff9f1c","#80ed99","#4361ee"]}];
const SCENE_NAMES=["Harbor Dawn","Lantern Row","Ferry Morning","Tide Market","Sailmaker Alley","Beacon Point","Pine Village","Bakery Lane","Orchard Gate","Mill Bridge","Festival Green","Cabin Row","Neon Market","Arcade Rain","Ramen Corner","Metro Bloom","Pixel Bazaar","Night Tram","Desert Caravan","Oasis Camp","Dune Bazaar","Camel Rest","Sun Temple","Mirage Town","Snow Observatory","Aurora Deck","Frozen Lake","Ski Lodge","Star Cabin","Ice Market","Coral Reef","Turtle Cove","Anemone Garden","Pearl Cave","Kelp Forest","Lagoon Party"];
function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

const $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search);
let level=+(q.get("level")||1),score=0,streak=0,seconds=0,hints=3,found=new Set(),diffs=[],objs=[],hintAt=null,msgTimer=0;
const SHAPES=["house","tree","boat","lamp","star","balloon","cat","bird","flower","car","tent","fish","mushroom","kite","cup","key"];
function makeScene(){
 const world=WORLDS[Math.floor((level-1)/10)%6],r=rng(level*7919+13);
 objs=[];
 for(let i=0;i<34;i++){const col=i%9,row=Math.floor(i/9);objs.push({id:i,x:42+col*66+(r()*24-12),y:92+row*66+(r()*20-10),s:20+r()*18,shape:SHAPES[Math.floor(r()*SHAPES.length)],c:world.pal[Math.floor(r()*world.pal.length)],flip:r()>.5});}
 const n=5+Math.min(5,Math.floor(level/8)),idx=[...objs.keys()].sort(()=>r()-.5).slice(0,n);
 diffs=idx.map((id,k)=>({id,kind:["color","missing","size","shape","extra"][k%5],found:false}));
 found=new Set();seconds=0;hintAt=null;
 $("level").textContent=`Level ${level} · ${SCENE_NAMES[(level-1)%36]}`;
 update();draw();
 if(q.get("shot")==="play"){diffs.slice(0,3).forEach(d=>{d.found=true;found.add(d.id)});score=1250;seconds=47;update();draw();}
 if(q.get("shot")==="end"){diffs.forEach(d=>{d.found=true;found.add(d.id)});score=3400;seconds=96;$("msg").textContent="Scene complete! +3400 · 3 stars";update();draw();}
}
function mutated(o){
 const d=diffs.find(x=>x.id===o.id);if(!d)return o;
 const world=WORLDS[Math.floor((level-1)/10)%6];
 if(d.kind==="missing")return null;
 if(d.kind==="color")return{...o,c:world.pal[(world.pal.indexOf(o.c)+3)%world.pal.length]};
 if(d.kind==="size")return{...o,s:o.s*1.55};
 if(d.kind==="shape")return{...o,shape:SHAPES[(SHAPES.indexOf(o.shape)+5)%SHAPES.length]};
 if(d.kind==="extra")return{...o,extra:true};
 return o;
}
function draw(){
 for(const [cv,right] of [[$("a"),false],[$("b"),true]]){
  const c=cv.getContext("2d"),world=WORLDS[Math.floor((level-1)/10)%6];
  const g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,world.sky[0]);g.addColorStop(.68,world.sky[1]);g.addColorStop(.69,world.ground);g.addColorStop(1,world.ground);
  c.fillStyle=g;c.fillRect(0,0,614,360);
  c.fillStyle="#ffffffcc";c.beginPath();c.arc(540,52,27,0,7);c.fill();
  c.fillStyle="#ffffff88";for(let i=0;i<6;i++){c.beginPath();c.ellipse(70+i*105,42+(i%3)*18,42,14,0,0,7);c.fill();}
  c.fillStyle="#00000018";for(let i=0;i<9;i++)c.fillRect(i*72,248+(i%2)*22,54,112);
  for(const raw of objs){const o=right?mutated(raw):raw;if(o)drawShape(c,o);}
  for(const d of diffs)if(d.found){const o=objs[d.id];c.strokeStyle="#00e676";c.lineWidth=5;c.beginPath();c.arc(o.x,o.y,30,0,7);c.stroke();c.fillStyle="#00e676";c.beginPath();c.arc(o.x+22,o.y-22,11,0,7);c.fill();c.fillStyle="#062";c.font="bold 14px Arial";c.fillText("✓",o.x+17,o.y-17);}
  if(hintAt&&Date.now()-hintAt.t<1400){c.strokeStyle="#ffd166";c.lineWidth=5;c.beginPath();c.arc(hintAt.x,hintAt.y,38+Math.sin(Date.now()/90)*6,0,7);c.stroke();}
 }
}
function drawShape(c,o){
 c.save();c.translate(o.x,o.y);if(o.flip)c.scale(-1,1);c.fillStyle=o.c;c.strokeStyle="#17203355";c.lineWidth=2;
 const s=o.s;
 if(o.shape==="house"){c.fillRect(-s*.7,-s*.1,s*1.4,s*.9);c.fillStyle="#7f5539";c.beginPath();c.moveTo(-s*.85,-s*.1);c.lineTo(0,-s*.85);c.lineTo(s*.85,-s*.1);c.fill();c.fillStyle="#fff";c.fillRect(-s*.18,s*.25,s*.36,s*.55);}
 else if(o.shape==="tree"){c.fillStyle="#7f5539";c.fillRect(-4,0,8,s);c.fillStyle=o.c;c.beginPath();c.arc(0,-s*.35,s*.75,0,7);c.fill();}
 else if(o.shape==="boat"){c.beginPath();c.moveTo(-s,s*.35);c.lineTo(s,s*.35);c.lineTo(s*.6,s*.8);c.lineTo(-s*.6,s*.8);c.fill();c.fillStyle="#fff";c.beginPath();c.moveTo(0,-s);c.lineTo(0,s*.3);c.lineTo(s*.75,s*.3);c.fill();}
 else if(o.shape==="lamp"){c.fillRect(-3,-s*.2,6,s);c.beginPath();c.arc(0,-s*.45,s*.45,0,7);c.fill();}
 else if(o.shape==="star"){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?s*.45:s;c[i?"lineTo":"moveTo"](Math.cos(a)*rr,Math.sin(a)*rr);}c.fill();}
 else if(o.shape==="balloon"){c.beginPath();c.ellipse(0,-s*.3,s*.65,s*.8,0,0,7);c.fill();c.strokeStyle="#333";c.beginPath();c.moveTo(0,s*.5);c.lineTo(0,s);c.stroke();}
 else if(o.shape==="cat"){c.beginPath();c.arc(0,0,s*.65,0,7);c.fill();c.beginPath();c.moveTo(-s*.55,-s*.35);c.lineTo(-s*.35,-s);c.lineTo(-s*.05,-s*.55);c.moveTo(s*.55,-s*.35);c.lineTo(s*.35,-s);c.lineTo(s*.05,-s*.55);c.fill();c.fillStyle="#172033";c.beginPath();c.arc(-s*.22,-s*.05,3,0,7);c.arc(s*.22,-s*.05,3,0,7);c.fill();}
 else if(o.shape==="bird"){c.beginPath();c.ellipse(0,0,s*.8,s*.5,-.3,0,7);c.fill();c.beginPath();c.arc(s*.65,-s*.35,s*.35,0,7);c.fill();c.fillStyle="#ffb703";c.beginPath();c.moveTo(s*.95,-s*.35);c.lineTo(s*1.3,-s*.2);c.lineTo(s*.95,-s*.1);c.fill();}
 else if(o.shape==="flower"){for(let i=0;i<6;i++){c.beginPath();c.arc(Math.cos(i)*s*.45,Math.sin(i)*s*.45,s*.38,0,7);c.fill();}c.fillStyle="#fff";c.beginPath();c.arc(0,0,s*.3,0,7);c.fill();}
 else if(o.shape==="car"){c.fillRect(-s,-s*.1,s*2,s*.55);c.fillRect(-s*.55,-s*.6,s*1.1,s*.55);c.fillStyle="#172033";c.beginPath();c.arc(-s*.55,s*.5,s*.25,0,7);c.arc(s*.55,s*.5,s*.25,0,7);c.fill();}
 else if(o.shape==="tent"){c.beginPath();c.moveTo(-s,s*.7);c.lineTo(0,-s);c.lineTo(s,s*.7);c.fill();c.fillStyle="#17203388";c.beginPath();c.moveTo(-s*.3,s*.7);c.lineTo(0,-s*.25);c.lineTo(s*.3,s*.7);c.fill();}
 else if(o.shape==="fish"){c.beginPath();c.ellipse(0,0,s,s*.5,0,0,7);c.fill();c.beginPath();c.moveTo(-s*.8,0);c.lineTo(-s*1.35,-s*.55);c.lineTo(-s*1.35,s*.55);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(s*.45,-s*.1,4,0,7);c.fill();}
 else if(o.shape==="mushroom"){c.beginPath();c.arc(0,0,s,Math.PI,0);c.fill();c.fillStyle="#fff";c.fillRect(-s*.25,0,s*.5,s*.8);}
 else if(o.shape==="kite"){c.beginPath();c.moveTo(0,-s);c.lineTo(s*.7,0);c.lineTo(0,s);c.lineTo(-s*.7,0);c.fill();}
 else if(o.shape==="cup"){c.fillRect(-s*.65,-s*.6,s*1.3,s*1.2);c.strokeStyle=o.c;c.lineWidth=6;c.beginPath();c.arc(s*.85,0,s*.4,-1.2,1.2);c.stroke();}
 else{c.beginPath();c.arc(-s*.35,0,s*.45,0,7);c.strokeStyle=o.c;c.lineWidth=7;c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(s,0);c.moveTo(s*.65,0);c.lineTo(s*.65,s*.45);c.stroke();}
 if(o.extra){c.fillStyle="#fff";c.beginPath();c.arc(s*.85,-s*.85,9,0,7);c.fill();}
 c.restore();
}
function update(){
 const left=diffs.length-found.size;
 $("left").textContent=`${left} left`;
 $("score").textContent=`Score ${score}`;
 $("time").textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}`;
 $("dots").innerHTML=diffs.map(d=>`<span class="dot ${d.found?"on":""}"></span>`).join("");
 $("hint").textContent=`Hint (${hints})`;
}
function click(e){
 const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)*614/r.width,y=(e.clientY-r.top)*360/r.height;
 const d=diffs.find(d=>!d.found&&Math.hypot(objs[d.id].x-x,objs[d.id].y-y)<42);
 if(d){d.found=true;found.add(d.id);streak++;score+=150+streak*25;$("msg").textContent=found.size===diffs.length?"Scene complete! Next scene unlocked.":`Found one! ${diffs.length-found.size} to go.`;}
 else{streak=0;score=Math.max(0,score-50);seconds+=5;$("msg").textContent="Not there. +5 seconds.";}
 update();draw();
}
$("a").onclick=click;$("b").onclick=click;
$("hint").onclick=()=>{const d=diffs.find(x=>!x.found);if(d&&hints>0){hints--;score=Math.max(0,score-100);hintAt={x:objs[d.id].x,y:objs[d.id].y,t:Date.now()};update();draw();setTimeout(draw,1500);}};
$("next").onclick=()=>{level=level%60+1;hints=3;makeScene();};
setInterval(()=>{if(!q.get("shot")&&found.size<diffs.length){seconds++;if($("mode").value.startsWith("Blitz")&&seconds>=90){$("msg").textContent="Time up! Try the scene again.";seconds=0;found.clear();diffs.forEach(d=>d.found=false);draw();}update();}},1000);
makeScene();
