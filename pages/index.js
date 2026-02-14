import Head from 'next/head'
import { useEffect } from 'react'
// import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export default function Home() {
  useEffect(() => {
    // All your GSAP + canvas JS goes here
    // (copy the contents of your <script> tag)
    gsap.registerPlugin(ScrollTrigger);

/* ─────────────────────────────────────
   STARFIELD CANVAS
───────────────────────────────────── */
(function(){
  var canvas = document.getElementById('starfield');
  var ctx    = canvas.getContext('2d');
  var W, H;

  function resize(){
    W = canvas.width  = canvas.parentElement.offsetWidth;
    H = canvas.height = canvas.parentElement.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* Stars */
  var NUM_STARS = 300;
  var stars = [];
  for(var i=0;i<NUM_STARS;i++){
    stars.push({
      x: Math.random(),
      y: Math.random(),
      r: Math.random()*1.2+0.15,
      a: Math.random()*0.7+0.1,
      sp: Math.random()*0.02+0.005,
      ph: Math.random()*Math.PI*2
    });
  }

  /* Nebula blobs */
  var nebulas = [];
  for(var n=0;n<6;n++){
    nebulas.push({
      x: Math.random(),
      y: Math.random(),
      rx: Math.random()*180+80,
      ry: Math.random()*110+50,
      a: Math.random()*0.04+0.008,
      rot: Math.random()*Math.PI
    });
  }

  /* Shooting stars */
  var shooters = [];
  for(var s=0;s<4;s++){
    shooters.push(makeShooting());
  }
  function makeShooting(){
    return {
      active: false,
      timer: Math.floor(Math.random()*240+80),
      x:0,y:0,vx:0,vy:0,len:0,life:0,maxLife:0,a:0,
      angle: (28+Math.random()*22)*Math.PI/180
    };
  }
  function resetShooting(sh){
    sh.active  = true;
    sh.x       = Math.random()*W*0.6 + W*0.05;
    sh.y       = Math.random()*H*0.35;
    sh.len     = Math.random()*110+55;
    sh.vx      = Math.cos(sh.angle)*(Math.random()*5+4);
    sh.vy      = Math.sin(sh.angle)*(Math.random()*5+4);
    sh.life    = 0;
    sh.maxLife = Math.floor(Math.random()*40+45);
    sh.a       = 0;
  }

  function draw(){
    requestAnimationFrame(draw);
    ctx.clearRect(0,0,W,H);

    /* nebulas */
    nebulas.forEach(function(n){
      ctx.save();
      ctx.translate(n.x*W, n.y*H);
      ctx.rotate(n.rot);
      var g = ctx.createRadialGradient(0,0,0,0,0,n.rx);
      g.addColorStop(0,'rgba(200,200,230,'+n.a+')');
      g.addColorStop(0.5,'rgba(170,170,210,'+(n.a*0.35)+')');
      g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.scale(1, n.ry/n.rx);
      ctx.beginPath(); ctx.arc(0,0,n.rx,0,Math.PI*2);
      ctx.fillStyle = g; ctx.fill();
      ctx.restore();
    });

    /* stars */
    stars.forEach(function(s){
      s.ph += s.sp;
      var a = s.a*(0.45+0.55*Math.sin(s.ph));
      ctx.beginPath();
      ctx.arc(s.x*W, s.y*H, s.r, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,255,255,'+a+')';
      ctx.fill();
    });

    /* shooting stars */
    shooters.forEach(function(sh){
      if(!sh.active){
        sh.timer--;
        if(sh.timer<=0) resetShooting(sh);
        return;
      }
      sh.life++;
      var t = sh.life/sh.maxLife;
      sh.a = t<0.2 ? t/0.2 : t>0.7 ? (1-t)/0.3 : 1;
      sh.x += sh.vx; sh.y += sh.vy;
      var tx = sh.x - Math.cos(sh.angle)*sh.len;
      var ty = sh.y - Math.sin(sh.angle)*sh.len;
      var g2 = ctx.createLinearGradient(tx,ty,sh.x,sh.y);
      g2.addColorStop(0,'rgba(255,255,255,0)');
      g2.addColorStop(1,'rgba(255,255,255,'+(sh.a*0.9)+')');
      ctx.beginPath(); ctx.moveTo(tx,ty); ctx.lineTo(sh.x,sh.y);
      ctx.strokeStyle=g2; ctx.lineWidth=1.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(sh.x,sh.y,1.8,0,Math.PI*2);
      ctx.fillStyle='rgba(255,255,255,'+sh.a+')'; ctx.fill();
      if(sh.life>=sh.maxLife){
        sh.active=false;
        sh.timer=Math.floor(Math.random()*240+80);
      }
    });
  }
  draw();
})();

/* ─────────────────────────────────────
   CURSOR
───────────────────────────────────── */
var cdot  = document.getElementById('cdot');
var cring = document.getElementById('cring');
document.addEventListener('mousemove',function(e){
  gsap.to(cdot,  {x:e.clientX,y:e.clientY,duration:0.08});
  gsap.to(cring, {x:e.clientX,y:e.clientY,duration:0.45,ease:'power2.out'});
});
document.querySelectorAll('a,.chip').forEach(function(el){
  el.addEventListener('mouseenter',function(){
    gsap.to(cring,{width:52,height:52,borderColor:'rgba(255,255,255,.55)',duration:0.3});
    gsap.to(cdot, {width:3,height:3,duration:0.3});
  });
  el.addEventListener('mouseleave',function(){
    gsap.to(cring,{width:32,height:32,borderColor:'rgba(255,255,255,.3)',duration:0.3});
    gsap.to(cdot, {width:8,height:8,duration:0.3});
  });
});

/* ─────────────────────────────────────
   LOADER
───────────────────────────────────── */
var lnum   = document.getElementById('lnum');
var lbar   = document.getElementById('lbar');
var loader = document.getElementById('loader');
var cnt    = {v:0};
gsap.to(cnt,{
  v:100, duration:1.8, ease:'power2.inOut',
  onUpdate:function(){ lnum.textContent=Math.round(cnt.v); lbar.style.width=cnt.v+'%'; },
  onComplete:function(){
    gsap.timeline({onComplete:function(){loader.remove()}})
      .to(lnum,  {yPercent:-120,opacity:0,duration:0.5,ease:'power2.in'})
      .to(loader,{yPercent:-100,duration:0.85,ease:'power3.inOut'},'-=0.1');
    startHero();
  }
});

/* ─────────────────────────────────────
   HERO ENTRANCE
───────────────────────────────────── */
function startHero(){
  gsap.timeline({defaults:{ease:'expo.out'}})
    .to('#hEye',   {opacity:1,y:0,duration:0.9,delay:0.05})
    .to('#hN1',    {opacity:1,y:0,duration:1.1},'-=0.5')
    .to('#hN2',    {opacity:1,y:0,duration:1.1},'-=0.8')
    .to('#hRole',  {opacity:1,y:0,duration:0.7},'-=0.5')
    .to('#hScroll',{opacity:1,duration:0.5},'-=0.3')
    .to('#hStatus',{opacity:1,duration:0.5},'-=0.5');

  /* gentle scroll parallax on the inner content */
  gsap.to('.hero-inner',{
    yPercent:18, ease:'none',
    scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:1}
  });
}

/* ─────────────────────────────────────
   NAV SHRINK
───────────────────────────────────── */
window.addEventListener('scroll',function(){
  document.getElementById('nav').classList.toggle('on', window.scrollY>60);
});

/* ─────────────────────────────────────
   SCROLL ANIMATIONS
───────────────────────────────────── */
function fromAnim(sel,opts){ gsap.from(sel,opts); }

/* About */
fromAnim('#aH',  {scrollTrigger:{trigger:'#about',start:'top 76%'},y:60,opacity:0,duration:1.1,ease:'expo.out'});
fromAnim('#aBio',{scrollTrigger:{trigger:'#about',start:'top 73%'},y:40,opacity:0,duration:0.9,delay:0.1,ease:'power3.out'});
fromAnim('#aCon',{scrollTrigger:{trigger:'#about',start:'top 70%'},y:30,opacity:0,duration:0.8,delay:0.2});
fromAnim('#aBtn',{scrollTrigger:{trigger:'#about',start:'top 67%'},y:20,opacity:0,duration:0.7,delay:0.3});
gsap.from('.sp', {scrollTrigger:{trigger:'#aPills',start:'top 90%'},y:16,opacity:0,duration:0.5,stagger:0.07,ease:'back.out(1.5)'});
fromAnim('#aImg',{scrollTrigger:{trigger:'#about',start:'top 76%'},x:50,opacity:0,duration:1.2,ease:'expo.out'});

/* Stack */
fromAnim('#stkH',{scrollTrigger:{trigger:'#stack',start:'top 78%'},y:50,opacity:0,duration:1,ease:'expo.out'});
['cLang','cFw','cDb','cTools'].forEach(function(id,i){
  gsap.to('#'+id+' .chip',{
    scrollTrigger:{trigger:'#'+id,start:'top 86%'},
    opacity:1,y:0,duration:0.55,stagger:0.07,ease:'back.out(1.4)',delay:i*0.04
  });
});

/* Education */
fromAnim('#eduH',{scrollTrigger:{trigger:'#education',start:'top 78%'},y:50,opacity:0,duration:1,ease:'expo.out'});
gsap.utils.toArray('.edurow').forEach(function(el,i){
  gsap.to(el,{scrollTrigger:{trigger:el,start:'top 88%'},opacity:1,x:0,duration:0.8,ease:'power3.out',delay:i*0.12});
});

/* Projects */
fromAnim('#pjH',{scrollTrigger:{trigger:'#projects',start:'top 80%'},y:80,opacity:0,duration:1.2,ease:'expo.out'});
gsap.utils.toArray('.pcard').forEach(function(el,i){
  gsap.to(el,{scrollTrigger:{trigger:el,start:'top 88%'},opacity:1,y:0,duration:0.85,ease:'power3.out',delay:i*0.1});
});

/* Extra */
fromAnim('#exH',{scrollTrigger:{trigger:'#extra',start:'top 80%'},y:40,opacity:0,duration:1,ease:'expo.out'});
gsap.utils.toArray('.xcard').forEach(function(el,i){
  gsap.to(el,{scrollTrigger:{trigger:el,start:'top 88%'},opacity:1,y:0,duration:0.75,ease:'power3.out',delay:i*0.15});
});

/* Section tags */
gsap.utils.toArray('.stag').forEach(function(el){
  gsap.from(el,{scrollTrigger:{trigger:el,start:'top 92%'},x:-16,opacity:0,duration:0.5});
});
  }, [])

  return (
    <>
      <Head>
        <title>Bhuwan Sapkale — Full Stack Developer</title>
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Instrument+Serif:ital@0;1&family=IBM+Plex+Mono:wght@300;400;500&family=Outfit:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Head>
      {/* /* paste your HTML body content here as JSX  */}
      {/* <!-- LOADER --> */}
<div id="loader">
  <div id="lnum">0</div>
  <div id="ltxt">Loading portfolio</div>
  <div id="lbar"></div>
</div>

{/* <!-- CURSOR --> */}
<div id="cdot"></div>
<div id="cring"></div>

{/* <!-- NAV --> */}
<nav id="nav">
  <a href="#home" class="nlogo">Bhuwan Sapkale</a>
  <ul class="nlinks">
    <li><a href="#about">About</a></li>
    <li><a href="#projects">Projects</a></li>
    <li><a href="https://drive.google.com/file/d/11lqGEH-104f1s1SjRqex4iUzOMguMpPu/view?usp=drive_link" target="_blank">Resume</a></li>
  </ul>
</nav>

{/* <!-- ═══════════ HERO ═══════════ --> */}
<section id="home">

  {/* <!-- Space starfield canvas — behind everything --> */}
  <canvas id="starfield"></canvas>

  {/* <!-- Radial vignette keeps text readable --> */}
  <div class="hero-vig"></div>

  {/* <!-- Centered name content --> */}
  <div class="hero-inner">

    <div class="h-eye" id="hEye">
      <span class="h-eline"></span>
      Full Stack Developer · MCA · India
      <span class="h-eline"></span>
    </div>

    {/* <!-- BHUWAN — Bebas Neue, full caps --> */}
    <span class="h-name1" id="hN1">BHUWAN</span>

    {/* <!-- Sapkale — Instrument Serif italic, NO overflow clip --> */}
    <span class="h-name2" id="hN2">Sapkale</span>

    <div class="h-role" id="hRole">
      <div class="h-rule"></div>
      <div class="h-roletxt">Java · Spring Boot · React · Node · MongoDB</div>
      <div class="h-rule"></div>
    </div>

  </div>

  <div class="h-scroll" id="hScroll">
    <div class="h-strack"><div class="h-sfill"></div></div>
    <div class="h-slabel">Scroll</div>
  </div>

  <div class="h-status" id="hStatus">
    <div class="sdot"></div>
    Open to opportunities
  </div>

</section>

{/* // <!-- MARQUEE --> */}
<div class="mqwrap">
  <div class="mqtrack">
    <span class="mqitem">Java</span><span class="mqsep">·</span>
    {/* <span class="mqitem">Spring Boot</span><span class="mqsep">·</span> */}
    <span class="mqitem">React.js</span><span class="mqsep">·</span>
    <span class="mqitem">Node.js</span><span class="mqsep">·</span>
    <span class="mqitem">MongoDB</span><span class="mqsep">·</span>
    <span class="mqitem">PostgreSQL</span><span class="mqsep">·</span>
    <span class="mqitem">MERN Stack</span><span class="mqsep">·</span>
    <span class="mqitem">AWS</span><span class="mqsep">·</span>
    <span class="mqitem">Tailwind CSS</span><span class="mqsep">·</span>
    {/* <span class="mqitem">Full Stack Dev</span><span class="mqsep">·</span> */}
    <span class="mqitem">Java</span><span class="mqsep">·</span>
    {/* <span class="mqitem">Spring Boot</span><span class="mqsep">·</span> */}
    <span class="mqitem">React.js</span><span class="mqsep">·</span>
    <span class="mqitem">Node.js</span><span class="mqsep">·</span>
    <span class="mqitem">MongoDB</span><span class="mqsep">·</span>
    <span class="mqitem">PostgreSQL</span><span class="mqsep">·</span>
    <span class="mqitem">MERN Stack</span><span class="mqsep">·</span>
    <span class="mqitem">AWS</span><span class="mqsep">·</span>
    <span class="mqitem">Tailwind CSS</span><span class="mqsep">·</span>
    <span class="mqitem">Full Stack Dev</span><span class="mqsep">·</span>
  </div>
</div>

{/* // <!-- ABOUT --> */}
<section id="about">
  <div class="sw">
    <div class="stag">About me</div>
    <div class="agrid">
      <div>
        <h2 class="ah" id="aH">Building<br/><em>end-to-end</em><br/>experiences.</h2>
        <p class="abio" id="aBio">
          Hey — I am Bhuwan Sapkale, a Full Stack Developer currently pursuing my MCA at
          Babasaheb Bhimrao Ambedkar University, Lucknow. I build robust, scalable web
          applications using the MERN stack . I love the intersection
          of clean backend architecture and intuitive, pixel-perfect frontends — from
          designing RESTful APIs to shipping AI-powered products. Always learning, always shipping.
        </p>
        <div class="cblock" id="aCon">
          <span class="clbl">Email</span>
          <a href="mailto:bhuwansapkale@gmail.com" class="clnk">bhuwansapkale@gmail.com</a>
          <span class="clbl">Phone</span>
          <a href="tel:+919022403728" class="clnk">+91 90224 03728</a>
          <span class="clbl">LinkedIn</span>
          <a href="https://linkedin.com/in/bhuwan-sapkale" target="_blank" class="clnk">linkedin.com/in/bhuwan-sapkale</a>
        </div>
        <a href="https://drive.google.com/file/d/11lqGEH-104f1s1SjRqex4iUzOMguMpPu/view?usp=drive_link" target="_blank" class="btnres" id="aBtn">
          <span>Download Resume ↗</span>
        </a>
        <div class="spills" id="aPills">
          <span class="sp">Time Management</span>
          <span class="sp">Teamwork</span>
          <span class="sp">Communication</span>
          <span class="sp">Problem Solving</span>
          <span class="sp">Leadership</span>
          <span class="sp">Accountability</span>
        </div>
      </div>
      <div class="imgcol" id="aImg">
        <div class="imgouter">
          <span class="imgcorner itl">bhuwan.jpg</span>
          <div class="imgframe">
            {/* <!--
              REPLACE .imgph div with: */}
              <img src="/photo1.jpg" alt="Bhuwan Sapkale"/>
            {/* --> */}
            <div class="imgph">
              <div class="imgph-av">👤</div>
              <div class="imgph-txt">Add your photo here</div>
            </div>
          </div>
          <span class="imgcorner ibr">India · 2025</span>
        </div>
      </div>
    </div>
  </div>
</section>

{/* // <!-- STACK --> */}
<section id="stack">
  <div class="sw">
    <div class="stag">Skills &amp; tools</div>
    <div class="sthdr">
      <div class="sth" id="stkH">My <em>Stack</em></div>
      <div class="stsub">Every tool I reach for when building something that matters.</div>
    </div>
    <div class="stcats">
      <div id="cLang">
        <div class="catlbl">Languages</div>
        <div class="chiprow">
          <div class="chip"><span class="ci">☕</span><span class="cn">Java</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">JS</span><span class="cn">JavaScript</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">🗄️</span><span class="cn">SQL</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">🌐</span><span class="cn">HTML / CSS</span><span class="cd"></span></div>
        </div>
      </div>
      <div id="cFw">
        <div class="catlbl">Frameworks &amp; Libraries</div>
        <div class="chiprow">
          {/* <div class="chip"><span class="ci">🍃</span><span class="cn">Spring Boot</span><span class="cd"></span></div> */}
          <div class="chip"><span class="ci">⚛️</span><span class="cn">React.js</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">🟩</span><span class="cn">Node.js</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">🚂</span><span class="cn">Express.js</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">💨</span><span class="cn">Tailwind CSS</span><span class="cd"></span></div>
        </div>
      </div>
      <div id="cDb">
        <div class="catlbl">Databases</div>
        <div class="chiprow">
          <div class="chip"><span class="ci">🐬</span><span class="cn">MySQL</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">🐘</span><span class="cn">PostgreSQL</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">🍃</span><span class="cn">MongoDB</span><span class="cd"></span></div>
        </div>
      </div>
      <div id="cTools">
        <div class="catlbl">Developer Tools</div>
        <div class="chiprow">
          <div class="chip"><span class="ci">🔧</span><span class="cn">Git</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">🐙</span><span class="cn">GitHub</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">💻</span><span class="cn">VS Code</span><span class="cd"></span></div>
          <div class="chip"><span class="ci">☁️</span><span class="cn">AWS</span><span class="cd"></span></div>
        </div>
      </div>
    </div>
  </div>
</section>

{/* // <!-- EDUCATION --> */}
<section id="education">
  <div class="sw">
    <div class="stag">Education</div>
    <div class="eduh" id="eduH">Academic <em>Journey</em></div>
    <div class="edulist">
      <div class="edurow">
        <div class="eduper">2024 — 2026</div>
        <div>
          <div class="edudeg">Masters of Computer Application (MCA)</div>
          <div class="eduinst">Babasaheb Bhimrao Ambedkar University, Lucknow</div>
        </div>
        <div><div class="eduscore">7.29</div><div class="eduslab">CGPA</div></div>
      </div>
      <div class="edurow">
        <div class="eduper">2021 — 2024</div>
        <div>
          <div class="edudeg">BBA – Computer Application (BBA-CA)</div>
          <div class="eduinst">International School of Business &amp; Media, Pune</div>
        </div>
        <div><div class="eduscore">8.33</div><div class="eduslab">CGPA</div></div>
      </div>
      <div class="edurow">
        <div class="eduper">— March 2021</div>
        <div>
          <div class="edudeg">Higher Secondary School (HSC)</div>
          <div class="eduinst">P.O Nahata College of Arts, Science &amp; Commerce, Bhusawal</div>
        </div>
        <div><div class="eduscore">88%</div><div class="eduslab">Percentage</div></div>
      </div>
    </div>
  </div>
</section>

{/* // <!-- PROJECTS --> */}
<section id="projects">
  <div class="sw">
    <div class="stag">Selected work</div>
    <div class="pjh" id="pjH">Pro<em>jects</em></div>
    <div class="pjsub">
      <span class="pjsubtxt">View all my deployed projects on</span>
      <a href="https://github.com/bhuwansapkale" target="_blank" class="pjghlink">
        <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
        github.com/bhuwansapkale ↗
      </a>
    </div>

    <div class="pcard">
      <div>
        <div class="pnum">01 /</div>
        <div class="pname">ARTOVA</div>
        <div class="psub">AI Image Generator Platform</div>
        <div class="ptags">
          <span class="ptag">React.js</span><span class="ptag">Node.js</span>
          <span class="ptag">Express.js</span><span class="ptag">MongoDB Atlas</span>
          <span class="ptag">ClipDrop API</span><span class="ptag">JWT</span>
          <span class="ptag">Tailwind</span><span class="ptag">Framer Motion</span>
        </div>
      </div>
      <a href="https://github.com/bhuwansapkale" target="_blank" class="vbtn"><span>View Project</span><span class="varrow">↗</span></a>
    </div>

    <div class="pcard">
      <div>
        <div class="pnum">02 /</div>
        <div class="pname">Email Writer</div>
        <div class="psub">AI-Powered Gmail Assistant &amp; Chrome Extension</div>
        <div class="ptags">
          <span class="ptag">React.js</span><span class="ptag">Spring Boot</span>
          <span class="ptag">Gemini API</span><span class="ptag">Chrome Extension</span>
          <span class="ptag">Manifest V3</span><span class="ptag">Material UI</span>
        </div>
      </div>
      <a href="https://github.com/bhuwansapkale" target="_blank" class="vbtn"><span>View Project</span><span class="varrow">↗</span></a>
    </div>

    <div class="pcard">
      <div>
        <div class="pnum">03 /</div>
        <div class="pname">To-Do List App</div>
        <div class="psub">Task Manager with Local Persistence</div>
        <div class="ptags">
          <span class="ptag">HTML</span><span class="ptag">CSS</span>
          <span class="ptag">JavaScript</span><span class="ptag">Local Storage</span>
        </div>
      </div>
      <a href="https://github.com/bhuwansapkale" target="_blank" class="vbtn"><span>View Project</span><span class="varrow">↗</span></a>
    </div>

  </div>
</section>

{/* // <!-- EXTRA --> */}
<section id="extra">
  <div class="sw">
    <div class="stag">Beyond code</div>
    <div class="exh" id="exH">Extra<em>curricular</em></div>
    <div class="exgrid">
      <div class="xcard">
        <div class="xi">🎭</div>
        <div class="xt">Cultural Cell Co-ordinator</div>
        <div class="xd">Organised and co-ordinated cultural events at the college level — managing teams, logistics, and execution of large-scale programmes.</div>
      </div>
      <div class="xcard">
        <div class="xi">🎪</div>
        <div class="xt">Annual InterCollege Programme — Event Management</div>
        <div class="xd">Led event management for the Annual InterCollege Programme, demonstrating leadership, teamwork and communication under pressure.</div>
      </div>
    </div>
  </div>
</section>

{/* // <!-- FOOTER --> */}
<footer>
  <div class="fl"><strong>Bhuwan Sapkale</strong> / &copy; 2025 Bhuwan Sapkale</div>
  <ul class="fnav">
    <li><a href="#about">About</a></li>
    <li><a href="#projects">Projects</a></li>
  </ul>
  <a href="https://github.com/bhuwansapkale" target="_blank" class="fgh">
    <svg viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
    GitHub
  </a>
</footer>
      
      
    </>
  )
}