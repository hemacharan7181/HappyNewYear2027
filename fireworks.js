(() => {
  "use strict";

  const canvas = document.getElementById("fireworks");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = () => Math.min(window.innerWidth, window.innerHeight) < 600;
  const state = {
    width: 0, height: 0, dpr: 1, last: 0, raf: 0, running: true,
    scene: 0, rockets: [], particles: [], embers: [], flashes: [],
    nextLaunch: 500, finaleUntil: 0, lastFinaleVolley: 0,
    maxParticles: 650, maxRockets: 7
  };

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[(Math.random() * arr.length) | 0];
  const GOLD = ["255,224,158", "255,197,105", "255,241,201", "255,174,75", "255,213,139"];
  const TAU = Math.PI * 2;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall() ? 1.45 : 1.8);
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = dpr;
    canvas.width = Math.round(state.width * dpr);
    canvas.height = Math.round(state.height * dpr);
    canvas.style.width = state.width + "px";
    canvas.style.height = state.height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.maxParticles = isSmall() ? 380 : 720;
    state.maxRockets = isSmall() ? 5 : 8;
  }

  function makeRocket(x, targetX, targetY, power = 1) {
    const startY = state.height + rand(12, 55);
    const dx = targetX - x;
    const dy = targetY - startY;
    const duration = rand(0.95, 1.55) / Math.sqrt(power);
    return {
      x, y: startY, px: x, py: startY,
      vx: dx / duration, vy: dy / duration,
      targetX, targetY, age: 0, duration,
      power, hue: pick(GOLD), trailClock: 0,
      trail: [], exploded: false,
      size: rand(1.5, 2.5) * power
    };
  }

  function launch(power = 1, forcedX = null, forcedY = null) {
    if (state.rockets.length >= state.maxRockets) return;
    const w = state.width, h = state.height;
    const x = forcedX ?? rand(w * 0.08, w * 0.92);
    const targetX = Math.max(w * 0.08, Math.min(w * 0.92, x + rand(-w * 0.22, w * 0.22)));
    const targetY = forcedY ?? rand(h * 0.16, h * 0.56);
    state.rockets.push(makeRocket(x, targetX, targetY, power));
  }

  function addEmber(x, y, color, size = 1.4, life = .45) {
    if (state.embers.length > 150) state.embers.shift();
    state.embers.push({x, y, vx:rand(-24,24), vy:rand(-32,18), age:0, life, size, color, twinkle:Math.random()});
  }

  function burst(x, y, power = 1, pattern = "chrysanthemum") {
    const mobile = isSmall();
    const baseCount = mobile ? 48 : 76;
    const count = Math.round(baseCount * power * (pattern === "small" ? .55 : 1));
    const rotation = rand(0, TAU);
    const speedBase = rand(115, 190) * power;
    const color = pick(GOLD);
    state.flashes.push({x,y,age:0,life:.22 * power,r:rand(18,30) * power});
    for (let i=0; i<count; i++) {
      const angle = rotation + (i / count) * TAU + rand(-.025,.025);
      let speed = speedBase * rand(.58,1.32);
      if (pattern === "willow") speed *= rand(.72,1.08);
      if (pattern === "small") speed *= .72;
      const life = pattern === "willow" ? rand(1.7,2.7) : rand(1.0,1.85);
      const particleColor = Math.random() < .72 ? color : pick(GOLD);
      state.particles.push({
        x,y,px:x,py:y,
        vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
        age:0, life, size:rand(.8,2.1) * (power > 1.15 ? 1.15 : 1),
        color:particleColor, drag:rand(.982,.991),
        gravity:pattern === "willow" ? rand(105,155) : rand(72,112),
        twinkle:Math.random(), twinkleRate:rand(7,15),
        kind:pattern, secondary:Math.random() < .12
      });
    }

    // A few small satellite sparks around the main sphere.
    const satellites = pattern === "small" ? 0 : (mobile ? 3 : 5);
    for (let i=0;i<satellites;i++) {
      const a = rand(0,TAU), r = rand(24,64)*power;
      state.flashes.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,age:0,life:rand(.08,.16),r:rand(5,10)});
    }

    // Occasional multi-layered secondary crackle burst.
    if (pattern === "layered") {
      const delay = rand(170,310);
      window.setTimeout(() => {
        if (!state.running) return;
        burst(x+rand(-24,24), y+rand(-22,22), power*.52, "small");
      }, delay);
    }
  }

  function explodeRocket(rocket) {
    if (rocket.exploded) return;
    rocket.exploded = true;
    const roll = Math.random();
    const pattern = roll < .22 ? "willow" : roll < .47 ? "layered" : roll < .7 ? "sphere" : "chrysanthemum";
    burst(rocket.x, rocket.y, rocket.power, pattern);
  }

  function updateRocket(r, dt) {
    r.age += dt;
    r.px = r.x; r.py = r.y;
    // Slightly increasing upward speed gives the rocket a convincing lift.
    r.vy -= 34 * dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.trailClock += dt;
    if (r.trailClock > .018) {
      r.trailClock = 0;
      addEmber(r.x + rand(-1.5,1.5), r.y + rand(0,4), r.hue, rand(1,2), rand(.28,.62));
      r.trail.push({x:r.x,y:r.y,life:.42});
      if (r.trail.length > 26) r.trail.shift();
    }
    r.trail.forEach(t => t.life -= dt);
    r.trail = r.trail.filter(t => t.life > 0);
    if (r.age >= r.duration || r.y <= r.targetY) explodeRocket(r);
  }

  function updateParticles(dt) {
    for (const p of state.particles) {
      p.age += dt;
      p.px = p.x; p.py = p.y;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.secondary && Math.random() < .035) addEmber(p.x,p.y,p.color,.9,.3);
    }
    state.particles = state.particles.filter(p => p.age < p.life && p.y < state.height + 80);
    for (const e of state.embers) {
      e.age += dt; e.x += e.vx*dt; e.y += e.vy*dt; e.vy += 25*dt;
    }
    state.embers = state.embers.filter(e => e.age < e.life);
    for (const f of state.flashes) f.age += dt;
    state.flashes = state.flashes.filter(f => f.age < f.life);
    if (state.particles.length > state.maxParticles) state.particles.splice(0,state.particles.length-state.maxParticles);
  }

  function drawRocket(r) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const gradient = ctx.createLinearGradient(r.px,r.py,r.x,r.y);
    gradient.addColorStop(0,"rgba(255,190,92,0)");
    gradient.addColorStop(1,`rgba(${r.hue},.75)`);
    ctx.strokeStyle = gradient; ctx.lineWidth = r.size;
    ctx.beginPath(); ctx.moveTo(r.px,r.py); ctx.lineTo(r.x,r.y); ctx.stroke();
    for (const t of r.trail) {
      ctx.globalAlpha = Math.max(0,t.life/.42)*.8;
      ctx.fillStyle = `rgb(${r.hue})`;
      ctx.beginPath(); ctx.arc(t.x,t.y,rand(.7,1.6),0,TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(r.x,r.y,0,r.x,r.y,13*r.power);
    glow.addColorStop(0,"rgba(255,255,232,1)");
    glow.addColorStop(.22,`rgba(${r.hue},.85)`);
    glow.addColorStop(1,`rgba(${r.hue},0)`);
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(r.x,r.y,13*r.power,0,TAU);ctx.fill();
    ctx.restore();
  }

  function drawParticle(p) {
    const progress = p.age / p.life;
    const fade = Math.pow(1-progress,1.25);
    const twinkle = p.twinkle > .72 ? .55 + .45*Math.abs(Math.sin(p.age*p.twinkleRate)) : 1;
    const alpha = Math.max(0,fade*twinkle);
    if (alpha < .015) return;
    ctx.save();ctx.globalCompositeOperation="lighter";
    ctx.globalAlpha=alpha;
    ctx.strokeStyle=`rgba(${p.color},${alpha})`;
    ctx.lineWidth=Math.max(.55,p.size*.72);
    ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();
    ctx.fillStyle=`rgba(${p.color},${alpha})`;
    ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,TAU);ctx.fill();
    if (p.size > 1.4 && progress < .35) {
      const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.size*5);
      glow.addColorStop(0,`rgba(${p.color},${alpha*.5})`);glow.addColorStop(1,`rgba(${p.color},0)`);
      ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,p.size*5,0,TAU);ctx.fill();
    }
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0,0,state.width,state.height);
    for (const r of state.rockets) drawRocket(r);
    for (const p of state.particles) drawParticle(p);
    for (const e of state.embers) {
      const a=Math.max(0,1-e.age/e.life);
      ctx.globalCompositeOperation="lighter";ctx.globalAlpha=a;
      ctx.fillStyle=`rgb(${e.color})`;ctx.beginPath();ctx.arc(e.x,e.y,e.size,0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation="lighter";
    for (const f of state.flashes) {
      const a=1-f.age/f.life, radius=f.r*(.5+f.age/f.life);
      const g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,radius);
      g.addColorStop(0,`rgba(255,255,235,${a*.95})`);
      g.addColorStop(.25,`rgba(255,218,145,${a*.55})`);
      g.addColorStop(1,"rgba(255,180,80,0)");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(f.x,f.y,radius,0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  }

  function scheduleLaunch(now) {
    if (state.rockets.length >= state.maxRockets) return;
    const finale = now < state.finaleUntil;
    const baseMin = finale ? 180 : (state.scene <= 1 ? 850 : 1800);
    const baseMax = finale ? 430 : (state.scene <= 1 ? 1900 : 3600);
    if (now >= state.nextLaunch) {
      const power = finale ? rand(.82,1.55) : state.scene <= 1 ? rand(.58,1.12) : rand(.48,.88);
      const side = Math.random();
      const x = side < .33 ? rand(state.width*.08,state.width*.28)
              : side < .66 ? rand(state.width*.72,state.width*.92)
              : rand(state.width*.36,state.width*.64);
      const y = finale ? rand(state.height*.12,state.height*.48) : rand(state.height*.19,state.height*.52);
      launch(power,x,y);
      // Occasionally create a natural two- or three-rocket volley.
      if (Math.random() < (finale ? .48 : .13)) {
        const count = finale && Math.random()<.35 ? 2 : 1;
        for(let i=0;i<count;i++) window.setTimeout(()=>launch(rand(.6,1.1)),rand(120,310));
      }
      state.nextLaunch = now + rand(baseMin,baseMax);
    }
  }

  function frame(now) {
    if (!state.running) return;
    const dt = Math.min(.035, Math.max(.001,(now-state.last)/1000 || .016));
    state.last = now;
    scheduleLaunch(now);
    for (const r of state.rockets) updateRocket(r,dt);
    state.rockets = state.rockets.filter(r=>!r.exploded);
    updateParticles(dt);
    draw();
    state.raf=requestAnimationFrame(frame);
  }

  function setScene(index) {
    state.scene = index;
    const now = performance.now();
    if (index === 0) state.nextLaunch = Math.min(state.nextLaunch,now+220);
    if (index === 7) {
      state.finaleUntil = now + 9500;
      state.nextLaunch = now + 80;
      // Staggered initial salvo, not a simultaneous wall of effects.
      [0,420,920,1480,2050].forEach((delay,i)=>window.setTimeout(()=>{
        if(state.running && state.scene===7) launch(rand(1.05,1.55));
      },delay));
    }
  }

  function pause() {
    state.running=false;
    cancelAnimationFrame(state.raf);
  }
  function resume() {
    if(state.running) return;
    state.running=true;state.last=performance.now();state.raf=requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange",()=>document.hidden?pause():resume());
  window.addEventListener("resize",resize,{passive:true});
  resize();
  state.last=performance.now();
  state.raf=requestAnimationFrame(frame);

  window.NewYearFireworks = { setScene, pause, resume };
})();