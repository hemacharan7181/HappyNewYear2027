(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const dots = [...document.querySelectorAll('.dot-i')];
  const begin = document.getElementById('beginBtn');
  const prevButton = document.getElementById('prevBtn');
  const nextButton = document.getElementById('nextBtn');
  let current = 0, finalePlayed = false;

  function render() {
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === current);
      slide.classList.toggle('prev', i < current);
      slide.setAttribute('aria-hidden', i === current ? 'false' : 'true');
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('on', i === current);
      dot.setAttribute('aria-current', i === current ? 'step' : 'false');
    });
    prevButton.disabled = current === 0;
    nextButton.disabled = current === slides.length - 1;
    if (window.NewYearFireworks) window.NewYearFireworks.setScene(current);
    if (current === slides.length - 1) fireFinale();
  }
  function go(index) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    render();
  }
  function next() { go(current + 1); }
  function prev() { go(current - 1); }
  // Use delegated, explicit button handling so the cover CTA and the
  // firecracker-scene CTA work reliably on Safari/iOS as well as desktop.
  document.addEventListener('click', event => {
    const target = event.target.closest('#beginBtn, .next-scene');
    if (target) {
      event.preventDefault();
      if (target.id === "beginBtn") {
        next();
        document.dispatchEvent(new Event("newyear:begin"));
      } else {
        next();
      }
    }
  });
  prevButton.addEventListener('click', prev);
  nextButton.addEventListener('click', next);
  dots.forEach(dot => dot.addEventListener('click', () => go(Number(dot.dataset.go))));
  window.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft') prev();
  });

  let touchStart = null;
  window.addEventListener('touchstart', e => { touchStart = e.changedTouches[0].clientX; }, {passive:true});
  window.addEventListener('touchend', e => {
    if (touchStart === null) return;
    const delta = e.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 55) delta < 0 ? next() : prev();
    touchStart = null;
  }, {passive:true});

  // Gentle pointer tilt; disabled on touch-first devices and reduced-motion settings.
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.addEventListener('pointermove', e => {
      const card = document.querySelector('.slide.active .glass');
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `rotateY(${x * 3.5}deg) rotateX(${-y * 3.5}deg)`;
    });
    document.addEventListener('pointerleave', () => {
      document.querySelectorAll('.glass').forEach(card => card.style.transform = '');
    });
  }

  const canvas = document.getElementById('stars'), ctx = canvas.getContext('2d');
  let stars = [], raf = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(180, Math.floor(innerWidth * innerHeight / 6500));
    stars = Array.from({length:count}, () => ({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.2+.25,a:Math.random(),v:Math.random()*.008+.002,d:Math.random()<.5?-1:1}));
  }
  function draw() {
    ctx.clearRect(0,0,innerWidth,innerHeight);
    for (const s of stars) {
      s.a += s.v*s.d;
      if (s.a < .12 || s.a > .95) s.d *= -1;
      ctx.beginPath(); ctx.fillStyle = `rgba(255,255,255,${s.a})`; ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }
  addEventListener('resize', resize); resize(); draw();

  function fireFinale() {
    if (finalePlayed) return;
    finalePlayed = true;
    const host = document.getElementById('finale-burst');
    const glyphs = ['✨','🎆','💛','❤️','🎇','💗'];
    for (let i=0;i<28;i++) setTimeout(() => {
      const el = document.createElement('span');
      el.className='spark'; el.textContent=glyphs[Math.floor(Math.random()*glyphs.length)];
      el.style.left=Math.random()*100+'vw'; el.style.bottom=(Math.random()*8)+'vh';
      el.style.fontSize=(.9+Math.random()*1.1)+'rem'; host.appendChild(el);
      setTimeout(()=>el.remove(),1900);
    },i*75);
  }
  window.NewYearDeck = { go, next, prev, get current(){ return current; } };
  render();
})();