(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var stage=$("stage"), slides=[].slice.call(document.querySelectorAll(".slide")), cur=0;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function list(a){return "<ul>"+a.map(function(x){return "<li>"+esc(x)+"</li>"}).join("")+"</ul>"}

/* scale the 1600x900 slide to the window */
function fit(){
  var s=Math.min(window.innerWidth/1600, window.innerHeight/900);
  stage.style.transform="translate(-50%,-50%) scale("+(s>0?s:.5)+")";
}
window.addEventListener("resize",fit); fit();

/* presenter notes: [who talks, target seconds, cues]. Targets add up to 7:00.
   Speaking split: Aavon.JJ about 2:05 (30%), Bryan Stark about 4:55 (70%). */
var NOTES=[
 ["Aavon.JJ ~10s, Bryan Stark ~15s",25,["Let the heartbeat play for a few seconds first.","<b>Aavon:</b> read the question slowly, then pause.","<b>Bryan:</b> \"We're Bryan and Aavon. Today we're talking about what anger is, what sets it off, how to spot it, and what to do with it.\""]],
 ["Bryan Stark",40,["Explain the definition in your own words.","Brain part: \"The alarm goes off in under a second, but the thinking part needs a few seconds. That's why counting to ten actually works.\"","Ask: \"Raise your hand if you've been angry this week.\""]],
 ["Bryan Stark",50,["Click each of the 4 triggers. Read the example, then explain why it makes people angry.","#4: \"If your cup is already full from home, one small thing at school makes it spill.\"","Bottom line: ask \"What could be under someone's anger?\" (hurt, embarrassment, fear)"]],
 ["Aavon.JJ",45,["Go through physical, mental, then behavioral.","\"Physical signs usually show up first. They're your early warning.\"","Point at the scale: the earlier you notice, the easier it is to stop.","Ask: \"What's YOUR first warning sign?\" Take 1 or 2 answers."]],
 ["Bryan Stark ~45s, Aavon.JJ ~10s",55,["<b>Bryan:</b> Jordan is made up. Click through parts 1 to 4 slowly.","<b>Bryan:</b> after part 4: \"Now two people are hurting instead of one.\"","<b>Aavon:</b> read part 5, how the cycle breaks.","<b>Bryan:</b> read the two boxes on the right."]],
 ["Bryan Stark",35,["Read 3 rows out loud, including the last one about bottling it up.","Say we're not shaming anyone for feeling angry.","Lead into the activity: \"Now it's your turn.\""]],
 ["Bryan Stark ~65s, Aavon.JJ ~35s",100,["About 30 seconds per situation.","<b>Bryan:</b> read the situation.","<b>Aavon:</b> \"Raise your hand. What's a NEGATIVE way someone could react?\" Call on 1 person, then click Show negative examples.","<b>Aavon:</b> \"Now what's a POSITIVE way?\" Call on 1 person, then click Show positive examples.","<b>Bryan:</b> read the takeaway, then click Next situation."]],
 ["Bryan Stark ~35s, Aavon.JJ ~15s",50,["<b>Bryan:</b> click each tool and read the title and the example.","<b>Aavon:</b> on Breathe, \"Let's try it together,\" and lead 3 slow breaths with the circle.","<b>Bryan:</b> say the list at the top: pause, breathe, talk, write, move, know."]],
 ["Bryan Stark ~10s, Aavon.JJ ~10s",20,["<b>Bryan:</b> read the big line slowly, then the paragraph.","<b>Aavon:</b> ask the question, take one answer.","<b>Aavon:</b> \"Thank you for watching. If anyone is dealing with this, the school counselor can help. Any questions?\""]]
];
var notes=$("notes"), notesBtn=$("notesBtn"), t0=Date.now();
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+(s%60<10?"0":"")+s%60}
function renderTime(){
  var by=0;for(var i=0;i<=cur;i++)by+=NOTES[i][1];
  var now=(Date.now()-t0)/1000;
  $("ntime").innerHTML="Aim: <b>"+mmss(NOTES[cur][1])+"</b>, finish by <b>"+mmss(by)+"</b>, clock <b"+(now>by?' class="late"':"")+">"+mmss(now)+"</b>";
}
function renderNotes(){
  $("nlead").textContent=NOTES[cur][0];
  $("nlist").innerHTML=NOTES[cur][2].map(function(x){return "<li>"+x+"</li>"}).join("");
  renderTime();
}
setInterval(function(){if(notes.classList.contains("open"))renderTime()},1000);
function toggleNotes(){
  var open=!notes.classList.contains("open");
  notes.classList.toggle("open",open);
  notes.setAttribute("aria-hidden",String(!open));
  notesBtn.setAttribute("aria-pressed",String(open));
}
notesBtn.addEventListener("click",toggleNotes);

/* navigation */
var prog=$("progress");
slides.forEach(function(s,i){
  var b=document.createElement("button");
  b.setAttribute("aria-label","Go to slide "+(i+1)+": "+s.dataset.name);
  b.addEventListener("click",function(){go(i)});
  prog.appendChild(b);
});
var dots=[].slice.call(prog.children);
function go(n){
  if(n<0||n>=slides.length) return;
  slides[cur].classList.remove("active");
  cur=n;
  slides[cur].classList.add("active");
  $("cur").textContent=cur+1;
  $("lead").textContent=slides[cur].dataset.lead;
  dots.forEach(function(d,i){d.classList.toggle("on",i===cur);d.classList.toggle("seen",i<cur);if(i===cur)d.setAttribute("aria-current","step");else d.removeAttribute("aria-current")});
  $("back").disabled=cur===0;
  var last=cur===slides.length-1;
  $("next").textContent=last?"Restart":"Next →";
  $("next").setAttribute("aria-label",last?"Restart from the beginning":"Next slide");
  $("live").textContent="Slide "+(cur+1)+" of 9: "+slides[cur].dataset.name;
  renderNotes();
}
$("back").addEventListener("click",function(){go(cur-1)});
$("next").addEventListener("click",function(){if(cur===slides.length-1){t0=Date.now();go(0)}else go(cur+1)});
document.addEventListener("keydown",function(e){
  if(e.altKey||e.ctrlKey||e.metaKey) return;
  var onBtn=e.target&&e.target.tagName==="BUTTON", k=e.key;
  if(k==="ArrowRight"||k==="PageDown"||(k===" "&&!onBtn)){e.preventDefault();if(cur<slides.length-1)go(cur+1);}
  else if(k==="ArrowLeft"||k==="PageUp"){e.preventDefault();go(cur-1);}
  else if(k==="Home"){e.preventDefault();go(0);}
  else if(k==="End"){e.preventDefault();go(slides.length-1);}
  else if(k==="n"||k==="N"){toggleNotes();}
  else if(k==="ArrowUp"||k==="ArrowDown"){e.preventDefault();}
});
var tx=null;
stage.addEventListener("touchstart",function(e){tx=e.touches[0].clientX},{passive:true});
stage.addEventListener("touchend",function(e){if(tx===null)return;var dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>70)go(cur+(dx<0?1:-1))},{passive:true});

/* full screen only where the browser allows it */
var fsBtn=$("fsBtn");
if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
  fsBtn.hidden=false;
  fsBtn.addEventListener("click",function(){
    if(document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(function(){fsBtn.hidden=true});
  });
}

/* 3 triggers */
var TRIG=[
 {t:"Being disrespected or embarrassed",ex:"A teacher reads your grade out loud, or someone makes fun of your answer and the class laughs.",why:"Embarrassment hurts our pride. Anger can feel easier than feeling small, so it shows up to protect us."},
 {t:"Feeling ignored or misunderstood",ex:"You try to explain your side and nobody listens, or your friends make plans without you.",why:"Everyone wants to be heard. When we're not, frustration builds up and comes out as anger."},
 {t:"Bullying, teasing, or unfair treatment",ex:"Getting picked on over and over, rumors online, or getting in trouble for something someone else did.",why:"Being treated unfairly again and again makes us feel powerless, and anger is how the brain reacts to that."},
 {t:"Stress, pressure, or conflict at home",ex:"Arguments at home, too many responsibilities, pressure about grades, or not enough sleep.",why:"Stress fills up your emotional \"cup.\" When it's already full, one small thing at school can make it overflow."}
];
var tlist=$("tlist"), tpanel=$("tpanel");
TRIG.forEach(function(x,i){
  var b=document.createElement("button");
  b.textContent=(i+1)+". "+x.t;
  b.addEventListener("click",function(){showTrig(i)});
  tlist.appendChild(b);
});
function showTrig(i){
  [].forEach.call(tlist.children,function(b,j){b.setAttribute("aria-pressed",String(i===j))});
  var x=TRIG[i];
  tpanel.innerHTML='<div class="tpanel"><h3>'+esc(x.t)+'</h3><p class="k">Example</p><p>'+esc(x.ex)+'</p><p class="k">Why it makes us angry</p><p>'+esc(x.why)+'</p></div>';
}
showTrig(0);

/* 5 cycle story */
var STORY=[
 {k:"Home",p:"Jordan (a made-up student) gets put down at home all the time. Called lazy, yelled at, compared to an older sibling. Nothing ever feels good enough."},
 {k:"Powerless",p:"Jordan can't argue back at home, so the hurt and anger get pushed down, day after day."},
 {k:"School",p:"At school, a classmate bumps Jordan's desk by accident. Jordan snaps, makes fun of them, knocks their stuff off the desk, and gets friends to laugh."},
 {k:"It spreads",p:"Now the classmate goes home hurt and angry too. The pain didn't go away. It just got passed on to someone new."},
 {k:"Breaking it",brk:1,p:"The cycle can stop with Jordan. It starts with realizing, \"I'm not really mad at them.\"",list:["Notice where the anger is really coming from","Talk to a counselor or trusted adult","Take responsibility","Apologize and fix the harm"]}
];
var track=$("track"), story=$("story"), step=0;
STORY.forEach(function(s,i){
  var b=document.createElement("button");
  b.innerHTML="<i></i>"+esc(s.k);
  if(s.brk) b.classList.add("brk");
  b.setAttribute("aria-label","Story part "+(i+1)+": "+s.k);
  b.addEventListener("click",function(){showStep(i)});
  track.appendChild(b);
});
function showStep(i){
  step=i;
  [].forEach.call(track.querySelectorAll("button"),function(b,j){b.classList.toggle("done",j<i);b.classList.toggle("cur",j===i)});
  $("fill").style.width="calc((100% - 60px) * "+(i/(STORY.length-1))+")";
  var s=STORY[i];
  story.innerHTML='<div class="story'+(s.brk?' brk':'')+'"><p class="step">Part '+(i+1)+': '+esc(s.k)+'</p><p>'+esc(s.p)+'</p>'+(s.list?list(s.list):'')+'</div>';
  $("sprev").disabled=i===0; $("snext").disabled=i===STORY.length-1;
}
$("sprev").addEventListener("click",function(){showStep(step-1)});
$("snext").addEventListener("click",function(){showStep(step+1)});
showStep(0);

/* 7 your turn: class raises hands for a negative, then a positive reaction */
var SC=[
 {w:"At home",s:"Your little brother breaks something and you get blamed. When you try to explain, your parent yells \"Don't talk back!\" and takes your phone for a week.",
  neg:["Yell back and slam your door","Take it out on a friend at school the next day"],
  pos:["Say \"Can we talk about this later when we're both calm?\"","Go to your room, write down how you feel, and explain later"],
  take:"You can't always control how you're treated at home, but you can stop that anger from landing on someone else."},
 {w:"At school",s:"In the hallway, someone knocks your books out of your hands. Their friends laugh, and one of them is filming. It's the third time this week.",
  neg:["Shove them and start a fight","Post something mean about them online"],
  pos:["Pick up your stuff and walk away","Tell a teacher or counselor, since it keeps happening"],
  take:"Walking away isn't weak. It keeps you safe and lets adults deal with the bullying."},
 {w:"At school",s:"Your group project partner did none of the work. In front of the class, they present your slides like they made them, and the teacher praises them.",
  neg:["Call them out loudly in front of everyone","Refuse to ever work in a group again"],
  pos:["Take some deep breaths and wait until class ends","Talk to the teacher privately and show your work"],
  take:"Staying calm doesn't mean staying quiet. It means picking the right time and way to stand up for yourself."}
];
var sc=0, stage7=0, sctabs=$("sctabs"), act=$("act");
SC.forEach(function(x,i){
  var b=document.createElement("button");
  b.textContent="Situation "+(i+1);
  b.addEventListener("click",function(){showSc(i,0)});
  sctabs.appendChild(b);
});
function showSc(i,st){
  sc=i; stage7=st;
  [].forEach.call(sctabs.children,function(b,j){b.setAttribute("aria-pressed",String(i===j))});
  var x=SC[i], last=i===SC.length-1, btn;
  if(st===0) btn='<button id="actgo">Show negative examples</button>';
  else if(st===1) btn='<button id="actgo">Show positive examples</button>';
  else btn='<button class="again" id="actre">Start over</button><button id="actgo">'+(last?"Back to situation 1":"Next situation →")+'</button>';
  act.innerHTML='<div class="act"><p class="where">'+esc(x.w)+'</p><p class="sit">'+esc(x.s)+'</p><div class="ways">'+
   '<div class="way n"><h3>Negative way to react</h3>'+(st>=1?list(x.neg):'<p class="ask">Raise your hand: what could someone do that makes it worse?</p>')+'</div>'+
   '<div class="way p"><h3>Positive way to react</h3>'+(st>=2?list(x.pos):'<p class="ask">'+(st===1?'Raise your hand: what\'s a better way to handle it?':'Next, we\'ll hear a better way.')+'</p>')+'</div></div>'+
   '<div class="actbar">'+btn+(st===2?'<p class="take">'+esc(x.take)+'</p>':'')+'</div></div>';
  $("actgo").addEventListener("click",function(){ if(stage7<2) showSc(sc,stage7+1); else showSc(last?0:sc+1,0); });
  if($("actre")) $("actre").addEventListener("click",function(){showSc(sc,0)});
}
showSc(0,0);

/* 8 strategies */
var ST=[
 {w:"Pause",t:"Take a break or walk away safely",what:"Leave the situation for a few minutes. Go to the hallway, your room, or outside, somewhere safe.",when:"When you feel yourself getting heated and the argument isn't going anywhere.",how:"Space keeps things from getting worse and gives your thinking brain time to catch up.",ex:"\"I need five minutes. I'll come back and we can finish talking.\""},
 {w:"Breathe",t:"Deep breathing",what:"Breathe in through your nose for 4 seconds, then out through your mouth for 6.",when:"Anytime, like in class, before a test, or in the middle of an argument. Nobody even has to notice.",how:"Slow breathing lowers your heart rate and helps your body calm down.",ex:"Before replying to a rude text, take five slow breaths first.",breath:1},
 {w:"Talk",t:"Talk to someone you trust",what:"Tell someone what happened, like a friend, family member, coach, teacher, or counselor.",when:"When the anger keeps coming back or the problem is too big to handle alone.",how:"Saying it out loud makes it feel smaller, and they might help you see it differently.",ex:"\"Can I talk to you after class? Something's been bothering me.\""},
 {w:"Write",t:"Write down your feelings",what:"Write in a journal, your notes app, or a letter you never send.",when:"When you're too upset to talk, or your thoughts won't stop at night.",how:"Writing slows down racing thoughts and helps you figure out what's really bothering you.",ex:"Type the angry message in your notes app instead of sending it. Read it again tomorrow."},
 {w:"Move",t:"Physical activity",what:"Run, walk, do push-ups, shoot hoops, or dance. Anything that gets you moving.",when:"When your body feels tense or like you're about to explode.",how:"Exercise burns off stress hormones like adrenaline and puts you in a better mood.",ex:"After an argument at home, go for a fast walk instead of slamming doors."},
 {w:"Know",t:"Know your triggers",what:"Figure out which situations, people, or times of day usually set you off.",when:"Before hard situations, and after, when you think back on what happened.",how:"If you know what's coming, you can plan how to respond instead of just reacting.",ex:"\"I always get snappy when I'm hungry after practice, so I'll eat before I talk to anyone.\""}
];
var tabs=$("tabs"), sdetail=$("sdetail");
ST.forEach(function(x,i){
  var b=document.createElement("button");
  b.textContent=x.w;
  b.setAttribute("aria-label","Strategy "+(i+1)+": "+x.t);
  b.addEventListener("click",function(){showStrat(i)});
  tabs.appendChild(b);
});
function showStrat(i){
  [].forEach.call(tabs.children,function(b,j){b.setAttribute("aria-pressed",String(i===j))});
  var x=ST[i];
  sdetail.innerHTML='<div class="sdetail"><h3>'+esc(x.t)+'</h3><div class="sgrid"><div><p class="k">What it is</p><p>'+esc(x.what)+'</p></div><div><p class="k">When to use it</p><p>'+esc(x.when)+'</p></div><div><p class="k">How it helps</p><p>'+esc(x.how)+'</p></div></div>'+
   '<div class="sex"><p><b>Example:</b> '+esc(x.ex)+'</p>'+(x.breath?'<div class="breath" aria-label="Breathing guide: in for 4 seconds, out for 6"><i></i><span class="in">Breathe in</span><span class="out">Breathe out</span></div>':'')+'</div></div>';
}
showStrat(0);

go(0);
})();
