(() => {
  "use strict";
  const canvas = document.getElementById("sky-effects");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha:true, desynchronized:true });
  if (!ctx) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    w:0,h:0,dpr:1,raf:0,last:0,active:true,scene:"idle",
    stars:[],rockets:[],particles:[],embers:[],flashes:[],secondary:[],
    nextLaunch:0,maxParticles:460,maxRockets:5
  };
  const TAU = Math.PI*2;
  const GOLD = ["255,226,174","255,199,126","255,239,205","242,165,91","255,213,147"];
  const rand=(a,b)=>a+Math.random()*(b-a);
  const pick=a=>a[(Math.random()*a.length)|0];

  function resize(){
    const small=Math.min(innerWidth,innerHeight)<620;
    state.w=innerWidth;state.h=innerHeight;
    state.dpr=Math.min(devicePixelRatio||1,small?1.15:1.4);
    canvas.width=Math.round(state.w*state.dpr);
    canvas.height=Math.round(state.h*state.dpr);
    canvas.style.width=state.w+"px";canvas.style.height=state.h+"px";
    ctx.setTransform(state.dpr,0,0,state.dpr,0,0);
    state.maxParticles=small?220:380;
    state.maxRockets=small?4:6;
    state.stars=Array.from({length:small?54:90},()=>({
      x:Math.random()*state.w,y:Math.random()*state.h,
      r:rand(.35,1.15),alpha:rand(.12,.52),phase:rand(0,TAU),speed:rand(.3,1.1)
    }));
  }

  function addEmber(x,y,color=pick(GOLD),life=.42,size=1){
    if(state.embers.length>95)state.embers.shift();
    state.embers.push({x,y,px:x,py:y,vx:rand(-18,18),vy:rand(-30,12),age:0,life,size,color});
  }

  function launch(x,targetX,targetY,power=1,delay=0){
    if(state.rockets.length>=state.maxRockets)return;
    const startY=state.h+24;
    const duration=rand(1.35,1.72);
    const gravity=54;
    const dx=targetX-x,dy=targetY-startY;
    const vx=dx/duration;
    const vy=dy/duration-.5*gravity*duration;
    state.rockets.push({
      x,y:startY,px:x,py:startY,vx,vy,gravity,targetY,
      age:0,duration,power,color:pick(GOLD),
      shell:Math.random()<.5?"copper":"ruby",
      trail:[],trailClock:0,delay
    });
  }

  function makeBurst(x,y,power=1,pattern="chrysanthemum"){
    const small=Math.min(state.w,state.h)<620;
    const patternScale = pattern==="willow" ? .78 : pattern==="sphere" ? .88 : pattern==="crackle" ? .48 : 1;
    const count=Math.round((small?38:62)*power*patternScale);
    const color=pick(GOLD),rotation=rand(0,TAU);
    state.flashes.push({x,y,age:0,life:.2,r:22*power});
    for(let i=0;i<count;i++){
      const a=rotation+i/count*TAU+rand(-.018,.018);
      const speed=rand(78,142)*power*(pattern==="willow"?rand(.62,.86):pattern==="sphere"?.88:1);
      const life=pattern==="willow"?rand(1.75,2.45):pattern==="sphere"?rand(1.05,1.65):rand(.92,1.5);
      state.particles.push({
        x,y,px:x,py:y,
        vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
        age:0,life,size:rand(.75,1.75),
        color:Math.random()<.76?color:pick(GOLD),
        gravity:pattern==="willow"?rand(95,130):rand(72,103),
        drag:rand(.985,.991),twinkle:Math.random()>.73,
        phase:rand(0,TAU),kind:pattern
      });
    }
    if(pattern!=="crackle"){
      const satellites=small?2:4;
      for(let i=0;i<satellites;i++){
        const a=rand(0,TAU),r=rand(23,48)*power;
        state.flashes.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,age:0,life:.12,r:rand(4,8)});
      }
    }
    if(pattern==="layered"){
      // Delayed secondary crackle is intentionally small and inexpensive.
      state.secondary=state.secondary||[];
      state.secondary.push({x,y,at:performance.now()+230,power:power*.48});
    }
    if(state.particles.length>state.maxParticles)
      state.particles.splice(0,state.particles.length-state.maxParticles);
  }

  function rocketBurst(r){
    const roll=Math.random();
    const pattern=roll<.2?"willow":roll<.45?"layered":roll<.64?"sphere":"chrysanthemum";
    makeBurst(r.x,r.y,r.power,pattern);
  }

  function update(dt,now){
    for(const r of state.rockets){
      if(r.delay>0){r.delay-=dt;continue;}
      r.age+=dt;r.px=r.x;r.py=r.y;
      r.vy+=r.gravity*dt;
      r.x+=r.vx*dt;r.y+=r.vy*dt;
      r.trailClock+=dt;
      if(r.trailClock>.032){
        r.trailClock=0;
        r.trail.push({x:r.x,y:r.y,age:0});
        addEmber(r.x,r.y,r.color,rand(.2,.42),rand(.8,1.55));
      }
      for(const t of r.trail)t.age+=dt;
      if(r.age>=r.duration||r.y<=r.targetY){
        r.done=true;rocketBurst(r);
      }
    }
    state.rockets=state.rockets.filter(r=>!r.done);

    for(const p of state.particles){
      p.age+=dt;p.px=p.x;p.py=p.y;
      const drag=Math.pow(p.drag,dt*60);
      p.vx*=drag;p.vy*=drag;p.vy+=p.gravity*dt;
      p.x+=p.vx*dt;p.y+=p.vy*dt;
    }
    state.particles=state.particles.filter(p=>p.age<p.life&&p.y<state.h+50);
    for(const e of state.embers){
      e.age+=dt;e.px=e.x;e.py=e.y;e.vy+=18*dt;
      e.x+=e.vx*dt;e.y+=e.vy*dt;
    }
    state.embers=state.embers.filter(e=>e.age<e.life);
    for(const f of state.flashes)f.age+=dt;
    state.flashes=state.flashes.filter(f=>f.age<f.life);

    if(state.secondary){
      const pending=[];
      for(const s of state.secondary){
        if(now>=s.at)makeBurst(s.x+rand(-12,12),s.y+rand(-12,12),s.power,"crackle");
        else pending.push(s);
      }
      state.secondary=pending;
    }
  }

  function drawStars(now){
    for(const s of state.stars){
      const a=reduced?s.alpha:s.alpha*(.62+.38*Math.sin(now*.0007*s.speed+s.phase));
      ctx.globalAlpha=a;ctx.fillStyle="#f7dfbb";
      ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function drawRocket(r){
    if(r.delay>0)return;
    ctx.save();
    ctx.globalCompositeOperation="lighter";
    ctx.lineCap="round";

    // Fine incandescent exhaust line and fading sparks behind the shell.
    ctx.strokeStyle=`rgba(${r.color},.62)`;
    ctx.lineWidth=1.35*r.power;
    ctx.beginPath();ctx.moveTo(r.px,r.py);ctx.lineTo(r.x,r.y);ctx.stroke();
    for(const t of r.trail){
      const a=Math.max(0,1-t.age/.46);
      if(a<=0)continue;
      ctx.globalAlpha=a*.78;
      ctx.fillStyle=`rgb(${r.color})`;
      ctx.shadowColor=`rgb(${r.color})`;
      ctx.shadowBlur=3.5;
      ctx.beginPath();ctx.arc(t.x,t.y,rand(0.65,1.25),0,TAU);ctx.fill();
    }

    // A small, recognisable firework rocket with nose cone, banding and fins.
    const angle=Math.atan2(r.vy,r.vx)+Math.PI/2;
    ctx.translate(r.x,r.y);
    ctx.rotate(angle);
    ctx.globalAlpha=1;
    ctx.shadowColor="rgba(255,190,104,.9)";
    ctx.shadowBlur=8;
    const bodyW=6.2*r.power, bodyL=25*r.power;
    const shell=r.shell==="ruby"?"#a94337":"#9d5636";
    const shellLight=r.shell==="ruby"?"#e68b62":"#e2a45e";

    // Exhaust flame flickers in length and brightness.
    const flicker=rand(5,9)*r.power;
    const flame=ctx.createLinearGradient(0,bodyL*.35,0,bodyL*.35+flicker);
    flame.addColorStop(0,"#fff6ce");
    flame.addColorStop(.35,"#ffd078");
    flame.addColorStop(1,"rgba(236,119,48,0)");
    ctx.fillStyle=flame;
    ctx.beginPath();
    ctx.moveTo(-bodyW*.55,bodyL*.34);
    ctx.quadraticCurveTo(0,bodyL*.34+flicker,bodyW*.55,bodyL*.34);
    ctx.closePath();ctx.fill();

    const bodyGrad=ctx.createLinearGradient(-bodyW,0,bodyW,0);
    bodyGrad.addColorStop(0,"#71342b");
    bodyGrad.addColorStop(.32,shellLight);
    bodyGrad.addColorStop(.58,shell);
    bodyGrad.addColorStop(1,"#6e3028");
    ctx.fillStyle=bodyGrad;
    ctx.beginPath();
    ctx.rect(-bodyW/2,-bodyL*.36,bodyW,bodyL*.82);
    ctx.fill();

    // Gold bands and a pointed nose.
    ctx.shadowBlur=0;
    ctx.fillStyle="#f6d89d";
    ctx.fillRect(-bodyW*.54,-bodyL*.13,bodyW*1.08,1.45*r.power);
    ctx.fillRect(-bodyW*.54,bodyL*.12,bodyW*1.08,1.15*r.power);
    ctx.fillStyle="#f4c57e";
    ctx.beginPath();
    ctx.moveTo(0,-bodyL*.73);
    ctx.lineTo(bodyW*.52,-bodyL*.32);
    ctx.lineTo(-bodyW*.52,-bodyL*.32);
    ctx.closePath();ctx.fill();

    // Three tiny stabilising fins at the tail.
    ctx.fillStyle="#bd6c43";
    ctx.beginPath();
    ctx.moveTo(-bodyW*.45,bodyL*.25);ctx.lineTo(-bodyW*1.05,bodyL*.48);ctx.lineTo(-bodyW*.38,bodyL*.38);
    ctx.closePath();ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bodyW*.45,bodyL*.25);ctx.lineTo(bodyW*1.05,bodyL*.48);ctx.lineTo(bodyW*.38,bodyL*.38);
    ctx.closePath();ctx.fill();

    // Bright hot tip.
    ctx.fillStyle="#fff5d5";
    ctx.shadowColor="#fff0bf";ctx.shadowBlur=8;
    ctx.beginPath();ctx.arc(0,-bodyL*.69,1.15*r.power,0,TAU);ctx.fill();
    ctx.restore();
  }
  function drawParticle(p){
    const f=Math.max(0,1-p.age/p.life);
    if(f<.025)return;
    const tw=p.twinkle?.52+.48*Math.abs(Math.sin(p.age*12+p.phase)):1;
    const alpha=f*f*tw;
    ctx.globalAlpha=alpha;ctx.strokeStyle=`rgb(${p.color})`;ctx.lineWidth=p.size;
    ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();
    ctx.fillStyle=`rgb(${p.color})`;
    ctx.beginPath();ctx.arc(p.x,p.y,p.size*.85,0,TAU);ctx.fill();
  }
  function draw(now){
    ctx.clearRect(0,0,state.w,state.h);
    ctx.globalCompositeOperation="source-over";
    drawStars(now);
    ctx.globalCompositeOperation="lighter";
    for(const r of state.rockets)drawRocket(r);
    for(const e of state.embers){
      ctx.globalAlpha=Math.max(0,1-e.age/e.life);
      ctx.fillStyle=`rgb(${e.color})`;
      ctx.beginPath();ctx.arc(e.x,e.y,e.size,0,TAU);ctx.fill();
    }
    for(const p of state.particles)drawParticle(p);
    for(const f of state.flashes){
      const a=1-f.age/f.life,rad=f.r*(.55+f.age/f.life*.75);
      ctx.globalAlpha=a*.72;
      ctx.fillStyle="#fff0c5";
      ctx.beginPath();ctx.arc(f.x,f.y,rad*.28,0,TAU);ctx.fill();
      ctx.globalAlpha=a*.25;
      ctx.beginPath();ctx.arc(f.x,f.y,rad,0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  }

  function launchPair(){
    const w=state.w,h=state.h;
    launch(w*.29,w*.47,h*.28,1.12,0);
    launch(w*.71,w*.54,h*.25,1.08,.24);
    window.setTimeout(()=>{
      if(state.scene==="promise")launch(w*.5,w*.5,h*.38,.72,0);
    },850);
  }
  function scheduleAmbient(now){
    if(reduced)return;
    if(state.scene==="finale"){
      if(now>=state.nextLaunch){
        const w=state.w,h=state.h;
        const side=Math.random();
        const x=side<.33?rand(w*.1,w*.28):side<.66?rand(w*.72,w*.9):rand(w*.37,w*.63);
        const tx=Math.max(w*.1,Math.min(w*.9,x+rand(-w*.13,w*.13)));
        launch(x,tx,rand(h*.14,h*.43),rand(.82,1.3));
        if(Math.random()<.42)window.setTimeout(()=>launch(rand(w*.18,w*.82),rand(w*.2,w*.8),rand(h*.18,h*.46),rand(.72,1.05)),rand(180,420));
        state.nextLaunch=now+rand(540,880);
      }
    }else if(state.scene==="reading"&&now>=state.nextLaunch){
      // A rare edge-of-screen burst keeps the pages alive without competing with the text.
      const left=Math.random()<.5;
      const x=left?rand(w*.07,w*.18):rand(w*.82,w*.93);
      launch(x,x+rand(-30,30),rand(h*.2,h*.32),.48);
      state.nextLaunch=now+rand(6200,8800);
    }
  }

  function clearEffects(){
    state.rockets.length=0;
    state.particles.length=0;
    state.embers.length=0;
    state.flashes.length=0;
    state.secondary.length=0;
  }

  function setScene(name){
    state.scene=name;
    const now=performance.now();
    if(name==="quiet"){
      clearEffects();
      state.nextLaunch=now+999999;
    }else if(name==="promise"){
      clearEffects();
      state.nextLaunch=now+999999;
      if(!reduced)launchPair();
    }else if(name==="finale"){
      clearEffects();
      state.nextLaunch=now+100;
      if(!reduced){
        const w=state.w,h=state.h;
        [0,420,910,1490,2130].forEach((delay,i)=>{
          window.setTimeout(()=>{
            if(state.scene!=="finale")return;
            const x=[w*.18,w*.78,w*.48,w*.31,w*.7][i];
            launch(x,Math.min(w*.9,Math.max(w*.1,x+rand(-65,65))),rand(h*.14,h*.4),rand(1.05,1.42));
          },delay);
        });
      }
    }else if(name==="reading"){
      state.nextLaunch=now+rand(4300,6200);
    }else{
      state.nextLaunch=now+999999;
    }
  }

  let lastFrame=0;
  function frame(now){
    if(!state.active)return;
    // Cap drawing to ~45fps; canvas is transparent, particles remain smooth enough
    // while avoiding unnecessary work on mobile Safari and integrated GPUs.
    if(now-lastFrame<22){state.raf=requestAnimationFrame(frame);return;}
    const dt=Math.min(.04,Math.max(.001,(now-state.last)/1000||.016));
    state.last=now;lastFrame=now;
    scheduleAmbient(now);
    update(dt,now);draw(now);
    state.raf=requestAnimationFrame(frame);
  }
  function pause(){state.active=false;cancelAnimationFrame(state.raf)}
  function resume(){if(state.active)return;state.active=true;state.last=performance.now();state.raf=requestAnimationFrame(frame)}
  document.addEventListener("visibilitychange",()=>document.hidden?pause():resume());
  window.addEventListener("resize",resize,{passive:true});
  resize();state.last=performance.now();state.raf=requestAnimationFrame(frame);
  window.NewYearFireworks={setScene,pause,resume};
})();