AOS.init({
  duration: 900,
  once: true,
  easing: 'ease-out-cubic',
  offset: 60,
});

// Sticky nav on scroll
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
  nav.style.background = window.scrollY > 60
    ? 'rgba(0,0,0,0.92)'
    : 'rgba(0,0,0,0.55)';
});

// ===== STARFIELD =====
(function () {
  const canvas = document.getElementById('star-canvas');
  const ctx = canvas.getContext('2d');

  let W, H, stars = [], shooters = [];
  const STAR_COUNT = 280;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function randBetween(a, b) { return a + Math.random() * (b - a); }

  function makeStar() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: randBetween(0.3, 1.6),
      alpha: randBetween(0.3, 1),
      speed: randBetween(0.002, 0.012),
      phase: Math.random() * Math.PI * 2,
      // subtle blue/white tint
      color: Math.random() > 0.85
        ? `rgba(160,200,255,`
        : `rgba(255,255,255,`,
    };
  }

  function makeShooting() {
    const angle = randBetween(15, 40) * Math.PI / 180;
    return {
      x: randBetween(0, W),
      y: randBetween(0, H * 0.5),
      len: randBetween(80, 180),
      speed: randBetween(8, 16),
      angle,
      alpha: 1,
      active: true,
    };
  }

  function init() {
    stars = Array.from({ length: STAR_COUNT }, makeStar);
  }

  let lastShot = 0;
  function loop(ts) {
    ctx.clearRect(0, 0, W, H);

    // Draw stars
    for (const s of stars) {
      s.phase += s.speed;
      const a = s.alpha * (0.6 + 0.4 * Math.sin(s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color + a + ')';
      ctx.fill();
    }

    // Shooting stars
    if (ts - lastShot > randBetween(2800, 6000)) {
      shooters.push(makeShooting());
      lastShot = ts;
    }

    shooters = shooters.filter(s => s.active);
    for (const s of shooters) {
      const dx = Math.cos(s.angle) * s.speed;
      const dy = Math.sin(s.angle) * s.speed;

      const grad = ctx.createLinearGradient(s.x, s.y, s.x - dx * 10, s.y - dy * 10);
      grad.addColorStop(0, `rgba(255,255,255,${s.alpha})`);
      grad.addColorStop(1, `rgba(255,255,255,0)`);

      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - Math.cos(s.angle) * s.len, s.y - Math.sin(s.angle) * s.len);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      s.x += dx;
      s.y += dy;
      s.alpha -= 0.018;
      if (s.alpha <= 0 || s.x > W + 100 || s.y > H + 100) s.active = false;
    }

    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => { resize(); init(); });
  resize();
  init();
  requestAnimationFrame(loop);
})();