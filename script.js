(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var stage=$("stage"), slides=[].slice.call(document.querySelectorAll(".slide")), cur=0;

/* ---- scale the 1600x900 stage to the embed/window ---- */
function fit(){
  var s=Math.min(window.innerWidth/1600, window.innerHeight/900);
  stage.style.transform="translate(-50%,-50%) scale("+(s>0?s:.5)+")";
}
window.addEventListener("resize",fit); fit();

/* ---- presenter notes ---- */
/* [lead, target seconds, cues] — targets add up to 7:00. Speaking split: Aavon.JJ ~2:00 (30%), Bryan Stark ~5:00 (70%) */
var NOTES=[
 ["Aavon.JJ ~10s · Bryan Stark ~15s",25,["Let the heartbeat play ~4 seconds in silence.","<b>Aavon:</b> read the question slowly. Pause 2 seconds.","<b>Bryan:</b> “We're Bryan and Aavon. In the next few minutes: what anger is, what sets it off, how to spot it, and what to do with it.”"]],
 ["Bryan Stark",45,["Read the definition in your own words.","Key line: anger is <b>normal</b> — the response is the part we control.","Brain strip: “The alarm fires in under a second. The thinking brain needs a few seconds. That's why counting to ten actually works.”","Ask: “Raise your hand if you've been angry this week.” (Everyone should.)"]],
 ["Bryan Stark",55,["Click each of the 4 triggers. Read the example, then explain the “why” in your own words.","#3: “Bullying hurts more when it's repeated — it builds up.”","#4: “If your cup is already full from home, one small thing at school spills it.”","Footnote — ask: “What could be under someone's anger?” (hurt, embarrassment, fear)."]],
 ["Aavon.JJ",45,["Go column by column: physical, mental, behavioral.","“Physical signs usually show up first — they're your early warning.”","Point at the scale: the earlier you notice, the more choices you have.","Ask: “What's YOUR first warning sign?” Take 1–2 answers."]],
 ["Bryan Stark ~45s · Aavon.JJ ~10s",55,["<b>Bryan:</b> Jordan is a made-up example. Click through steps 1–4 slowly.","<b>Bryan:</b> pause after “The spread”: “Now two people are hurting instead of one.”","<b>Aavon:</b> read step 5 — how the cycle breaks.","<b>Bryan:</b> read the right side: pain explains, it doesn't excuse."]],
 ["Bryan Stark",40,["Read three rows out loud, including the last one about bottling it up.","“Bottling it up feels calm, but the pressure builds until it explodes.”","Stress: we're not shaming anyone for feeling angry.","Bridge: “Let's test this with real situations.”"]],
 ["Bryan Stark ~55s · Aavon.JJ ~30s",85,["Do all 3 scenarios, about 25 seconds each.","<b>Bryan:</b> read the scenario. <b>Aavon:</b> ask 2–3 classmates for a number.","Click the number most people chose — say there's no wrong answer.","<b>Bryan:</b> red path + takeaway. <b>Aavon:</b> control path."]],
 ["Bryan Stark ~35s · Aavon.JJ ~15s",50,["<b>Bryan:</b> click each tool; read the title and the example.","<b>Aavon:</b> on BREATHE — “Let's try it together” — lead 3 slow breaths with the circle.","<b>Bryan:</b> say the motto: Pause. Breathe. Talk. Write. Move. Know."]],
 ["Bryan Stark ~10s · Aavon.JJ ~10s",20,["<b>Bryan:</b> read the big line slowly, then the paragraph.","<b>Aavon:</b> ask the closing question, take one answer.","<b>Aavon:</b> “Thank you for watching.” The school counselor is there to help. Questions?"]]
];
var t0=Date.now();
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+(s%60<10?"0":"")+s%60}
function renderTime(){
  var by=0;for(var i=0;i<=cur;i++)by+=NOTES[i][1];
  var now=(Date.now()-t0)/1000;
  $("ntime").innerHTML="Aim <b>"+mmss(NOTES[cur][1])+"</b> · finish by <b>"+mmss(by)+"</b> · clock <b"+(now>by?' class="late"':"")+">"+mmss(now)+"</b>";
}
setInterval(function(){if(notes.classList.contains("open"))renderTime()},1000);
var notes=$("notes"), notesBtn=$("notesBtn");
function renderNotes(){
  $("nlead").textContent="Lead: "+NOTES[cur][0];
  renderTime();
  $("nlist").innerHTML=NOTES[cur][2].map(function(x){return "<li>"+x+"</li>"}).join("");
}
function toggleNotes(){
  var open=!notes.classList.contains("open");
  notes.classList.toggle("open",open);
  notes.setAttribute("aria-hidden",String(!open));
  notesBtn.setAttribute("aria-pressed",String(open));
}
notesBtn.addEventListener("click",toggleNotes);

/* ---- navigation ---- */
var prog=$("progress");
slides.forEach(function(s,i){
  var b=document.createElement("button");
  b.setAttribute("aria-label","Go to section "+(i+1)+": "+s.dataset.name);
  b.addEventListener("click",function(){go(i)});
  prog.appendChild(b);
});
var dots=[].slice.call(prog.children);
function pad(n){return (n<10?"0":"")+n}
function go(n){
  if(n<0||n>=slides.length) return;
  var changed=n!==cur;
  slides[cur].classList.remove("active");
  cur=n;
  slides[cur].classList.add("active");
  $("cur").textContent=pad(cur+1);
  $("secname").textContent=slides[cur].dataset.name;
  $("lead").textContent=slides[cur].dataset.lead;
  dots.forEach(function(d,i){d.classList.toggle("on",i===cur);d.classList.toggle("seen",i<cur);if(i===cur)d.setAttribute("aria-current","step");else d.removeAttribute("aria-current")});
  $("back").disabled=cur===0;
  var last=cur===slides.length-1;
  $("next").firstChild.nodeValue=last?"RESTART":"NEXT";
  $("next").setAttribute("aria-label",last?"Restart from the beginning":"Next section");
  $("live").textContent="Section "+(cur+1)+" of 9: "+slides[cur].dataset.name;
  renderNotes();
  if(changed){var w=$("wipe");w.classList.remove("go");void w.offsetWidth;w.classList.add("go");}
}
$("back").addEventListener("click",function(){go(cur-1)});
$("next").addEventListener("click",function(){if(cur===slides.length-1){t0=Date.now();go(0)}else go(cur+1)});
document.addEventListener("keydown",function(e){
  if(e.altKey||e.ctrlKey||e.metaKey) return;
  var onBtn=e.target&&e.target.tagName==="BUTTON";
  var k=e.key;
  if(k==="ArrowRight"||k==="PageDown"||(k===" "&&!onBtn)){e.preventDefault();if(cur<slides.length-1)go(cur+1);}
  else if(k==="ArrowLeft"||k==="PageUp"){e.preventDefault();go(cur-1);}
  else if(k==="Home"){e.preventDefault();go(0);}
  else if(k==="End"){e.preventDefault();go(slides.length-1);}
  else if(k==="n"||k==="N"){toggleNotes();}
  else if(k==="ArrowUp"||k==="ArrowDown"){e.preventDefault();}
});
/* simple swipe for touch screens */
var tx=null;
stage.addEventListener("touchstart",function(e){tx=e.touches[0].clientX},{passive:true});
stage.addEventListener("touchend",function(e){if(tx===null)return;var dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>70)go(cur+(dx<0?1:-1))},{passive:true});

/* fullscreen only if the browser/embed allows it (Google Sites usually does not) */
var fsBtn=$("fsBtn");
if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
  fsBtn.hidden=false;
  fsBtn.addEventListener("click",function(){
    if(document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(function(){fsBtn.hidden=true});
  });
}

function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* ---- 03 triggers ---- */
var TRIG=[
 {t:"Being disrespected or embarrassed",ex:"A teacher reads your grade out loud. Someone mocks your answer and the class laughs.",why:"Embarrassment hits our need for respect. Anger often jumps in as a shield — it feels stronger than feeling small."},
 {t:"Feeling ignored or misunderstood",ex:"You try to explain your side and nobody listens. Your friends make plans without you.",why:"Everyone needs to feel heard. When we're not, frustration builds — anger becomes a way of saying “I matter too.”"},
 {t:"Bullying, teasing, or unfair treatment",ex:"Getting picked on again and again, rumors online, or getting punished for something someone else did.",why:"Unfairness and repeated hurt make us feel powerless. Anger is the brain's reaction to injustice — it pushes us to fight back."},
 {t:"Stress, pressure, or conflict at home",ex:"Arguments at home, too many responsibilities, pressure about grades, not enough sleep.",why:"Stress fills up your emotional “cup.” When it's already full, one small thing at school can make it overflow."}
];
var tlist=$("tlist"), tpanel=$("tpanel");
TRIG.forEach(function(x,i){
  var b=document.createElement("button");
  b.innerHTML="<span>0"+(i+1)+"</span>"+esc(x.t);
  b.addEventListener("click",function(){showTrig(i)});
  tlist.appendChild(b);
});
function showTrig(i){
  [].forEach.call(tlist.children,function(b,j){b.setAttribute("aria-pressed",String(i===j))});
  var x=TRIG[i];
  tpanel.innerHTML='<div class="tpanel"><div class="big" aria-hidden="true">0'+(i+1)+'</div><h3>'+esc(x.t)+'</h3><p class="label">What it can look like</p><p class="ex">'+esc(x.ex)+'</p><p class="label">Why it triggers anger</p><p class="why">'+esc(x.why)+'</p></div>';
}
showTrig(0);

/* ---- 05 cycle story ---- */
var STORY=[
 {k:"Home",p:"Meet Jordan — a made-up student. At home, Jordan gets put down constantly: called lazy, yelled at, compared to an older sibling. Nothing feels good enough."},
 {k:"Powerless",p:"Jordan can't argue back at home. The hurt and anger have nowhere to go, so they get pushed down — day after day."},
 {k:"School",p:"At school, a classmate bumps Jordan's desk by accident. Jordan explodes — mocking them, knocking their stuff off, getting friends to laugh at them."},
 {k:"The spread",p:"Now the classmate goes home hurt and angry. The pain didn't go away. It just landed on someone new — and it can keep spreading."},
 {k:"Interrupt",brk:1,p:"The cycle can stop with Jordan. It starts with noticing: “I'm not really mad at them.”",list:["Notice the real source","Talk to a counselor or trusted adult","Take responsibility","Repair the harm — apologize"]}
];
var track=$("track"), story=$("story"), step=0;
STORY.forEach(function(s,i){
  var b=document.createElement("button");
  b.innerHTML="<i></i>"+esc(s.k);
  if(s.brk) b.classList.add("brk");
  b.setAttribute("aria-label","Story step "+(i+1)+": "+s.k);
  b.addEventListener("click",function(){showStep(i)});
  track.appendChild(b);
});
function showStep(i){
  step=i;
  var btns=track.querySelectorAll("button");
  [].forEach.call(btns,function(b,j){b.classList.toggle("done",j<i);b.classList.toggle("cur",j===i)});
  $("fill").style.width="calc((100% - 60px) * "+(i/(STORY.length-1))+")";
  var s=STORY[i];
  story.innerHTML='<div class="story'+(s.brk?' brk':'')+'"><p class="step">Step '+(i+1)+' · '+esc(s.k)+'</p><p>'+esc(s.p)+'</p>'+(s.list?'<ul>'+s.list.map(function(l){return "<li>"+esc(l)+"</li>"}).join("")+'</ul>':'')+'</div>';
  $("sprev").disabled=i===0; $("snext").disabled=i===STORY.length-1;
}
$("sprev").addEventListener("click",function(){showStep(step-1)});
$("snext").addEventListener("click",function(){showStep(step+1)});
showStep(0);

/* ---- 07 anger meter ---- */
var SC=[
 {w:"At home",s:"Your little brother breaks something and you get blamed. When you try to explain, your parent yells “Don't talk back!” and takes your phone for a week.",
  red:["Yell back and slam your door.","The argument explodes. The punishment gets worse.","Next day you snap at a friend who did nothing wrong."],
  ctl:["Notice it: jaw tight, face hot. “I'm at an 8.”","Say “Can I explain later, when we're calmer?” and go to your room.","Write it out. Talk later — or tell another trusted adult."],
  take:"You can't always control how you're treated at home. You can control whether that anger follows you and lands on someone else."},
 {w:"At school",s:"In the hallway, someone knocks your books out of your hands. Their friends laugh, and one of them is filming. It's the third time this week.",
  red:["Shove them and start a fight.","You get suspended — and the video gets posted.","Now you look like the problem, and the bullying continues."],
  ctl:["Notice it: fists clenched, heart pounding.","Pick up your things and walk away. Don't give them the reaction.","Report it to a teacher or counselor. Repeated bullying is for adults to stop."],
  take:"Walking away isn't weakness. It keeps you safe and puts the problem where it belongs — with the people causing it."},
 {w:"At school",s:"Your group-project partner did none of the work. In front of the class, they present your slides like they made them — and the teacher praises them.",
  red:["Call them out loudly in front of everyone.","It turns into a shouting match. The class takes sides.","The teacher sees a conflict, not the unfairness."],
  ctl:["Notice it: racing thoughts. “This is so unfair.”","Take slow breaths and wait until class ends.","Talk to the teacher privately and show your drafts."],
  take:"Staying calm doesn't mean staying quiet. It means choosing when and how you stand up for yourself."}
];
var sc=0, area=$("meterArea");
function word(n){return n<=3?"Irritated":n<=6?"Frustrated":n<=8?"Angry":"Boiling over"}
function barColor(n){var t=(n-1)/9;return "rgb("+Math.round(70+185*t)+","+Math.round(58-18*t)+","+Math.round(58-18*t)+")"}
function showScenario(i){
  sc=i;
  $("sctag").innerHTML="Scenario <b>"+(i+1)+"</b> of "+SC.length+" · "+esc(SC[i].w);
  var el=$("scenario"); el.style.animation="none"; void el.offsetWidth; el.style.animation="";
  el.textContent=SC[i].s;
  var h='<div class="meter"><p class="ask">How angry would you feel? <span>1 = barely bothered · 10 = furious</span></p><div class="bars" id="bars" role="group" aria-label="Anger rating from 1 to 10">';
  for(var n=1;n<=10;n++) h+='<button aria-label="Rate '+n+' out of 10" data-n="'+n+'"><i style="height:'+(18+n*12)+'px;background:'+barColor(n)+'"></i><b>'+n+'</b></button>';
  h+='</div><p class="note">There&rsquo;s no right answer — the same situation can hit people very differently.</p></div>';
  area.innerHTML=h;
  [].forEach.call(area.querySelectorAll(".bars button"),function(b){
    b.addEventListener("mouseenter",function(){light(+b.dataset.n)});
    b.addEventListener("focus",function(){light(+b.dataset.n)});
    b.addEventListener("mouseleave",function(){light(0)});
    b.addEventListener("click",function(){rate(+b.dataset.n)});
  });
}
function light(n){
  var bars=$("bars"); if(!bars) return;
  bars.classList.toggle("has",n>0);
  [].forEach.call(bars.children,function(b){b.classList.toggle("lit",+b.dataset.n<=n)});
}
function rate(n){
  var x=SC[sc], lastSc=sc===SC.length-1;
  area.innerHTML='<div class="result"><div class="rated"><span class="score">'+n+'<small>/10</small></span><span><b style="color:var(--ink)">'+word(n)+'.</b> Someone else might pick a 3 or a 10 — both are real feelings. What matters is what happens next.</span>'+
   '<div class="mbtns"><button id="again">Rate again</button><button class="go" id="nextsc">'+(lastSc?"Back to scenario 1":"Next scenario →")+'</button></div></div>'+
   '<div class="paths"><div class="path red"><h3>Red path — react</h3><ol>'+x.red.map(function(l){return "<li>"+esc(l)+"</li>"}).join("")+'</ol></div>'+
   '<div class="path ctl"><h3>Control path — respond</h3><ol>'+x.ctl.map(function(l){return "<li>"+esc(l)+"</li>"}).join("")+'</ol></div></div>'+
   '<p class="take"><b>Takeaway</b>'+esc(x.take)+'</p></div>';
  $("again").addEventListener("click",function(){showScenario(sc)});
  $("nextsc").addEventListener("click",function(){showScenario(lastSc?0:sc+1)});
  $("nextsc").focus({preventScroll:true});
}
showScenario(0);

/* ---- 08 strategies ---- */
var ST=[
 {w:"Pause",t:"Take a break or walk away safely",what:"Step out of the situation for a few minutes — the hallway, your room, outside — somewhere safe.",when:"When you feel yourself heating up and the conversation is going nowhere.",how:"Distance stops things from escalating and gives your thinking brain time to come back.",ex:"I'm going to take five minutes. I'll come back and we can finish this."},
 {w:"Breathe",t:"Deep breathing",what:"Slow breaths: in through your nose for 4 seconds, out through your mouth for 6.",when:"Anytime — in class, before a test, mid-argument. Nobody even has to notice.",how:"Long, slow breaths calm your heart rate and tell your body it isn't in danger.",ex:"Before you answer that rude text, take five slow breaths first.",breath:1},
 {w:"Talk",t:"Talk to someone you trust",what:"Share what happened with a friend, family member, coach, teacher, or school counselor.",when:"When anger keeps coming back, or the problem is too big to fix alone.",how:"Saying it out loud makes it feel smaller, and others can help or offer a new view.",ex:"Can I talk to you after class? Something's been bothering me."},
 {w:"Write",t:"Write down your feelings",what:"A journal, a notes app, or a letter you never send. Get the thoughts out of your head.",when:"When you're too upset to talk, or your thoughts won't stop at night.",how:"Writing slows racing thoughts and helps you see what's really underneath the anger.",ex:"Type the angry message in your notes app — not to the person. Read it again tomorrow."},
 {w:"Move",t:"Get physical",what:"Running, walking, push-ups, shooting hoops, dancing — anything that gets you moving.",when:"When your body feels tense, wired, or ready to explode.",how:"Exercise burns off stress hormones like adrenaline and naturally lifts your mood.",ex:"After an argument at home, go for a fast walk around the block instead of slamming doors."},
 {w:"Know",t:"Recognize your personal triggers",what:"Learn which situations, people, or times of day tend to set you off.",when:"Before tough moments — and after, when you look back at what happened.",how:"If you know what's coming, you can plan a response instead of just reacting.",ex:"I always get snappy when I'm hungry after practice — I'll eat before I talk to anyone."}
];
var tabs=$("tabs"), sdetail=$("sdetail");
ST.forEach(function(x,i){
  var b=document.createElement("button");
  b.innerHTML="<span>0"+(i+1)+"</span><strong>"+esc(x.w.toUpperCase())+"</strong>";
  b.setAttribute("aria-label","Strategy "+(i+1)+": "+x.t);
  b.addEventListener("click",function(){showStrat(i)});
  tabs.appendChild(b);
});
function showStrat(i){
  [].forEach.call(tabs.children,function(b,j){b.setAttribute("aria-pressed",String(i===j))});
  var x=ST[i];
  sdetail.innerHTML='<div class="sdetail"><h3>'+esc(x.t)+'</h3><div class="sgrid"><div><p class="label">What it is</p><p>'+esc(x.what)+'</p></div><div><p class="label">When to use it</p><p>'+esc(x.when)+'</p></div><div><p class="label">How it helps</p><p>'+esc(x.how)+'</p></div></div>'+
   '<div class="sex"><q>'+esc(x.ex)+'</q>'+(x.breath?'<div class="breath" aria-label="Breathing guide: breathe in for 4 seconds, out for 6"><i></i><span class="in">Breathe in</span><span class="out">Breathe out</span></div>':'')+'</div></div>';
}
showStrat(0);

go(0);
})();
