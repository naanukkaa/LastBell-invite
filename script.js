// ===== ENVELOPE OPEN =====
const overlay = document.getElementById('envelope-overlay');
const mainContent = document.getElementById('main-content');

overlay.addEventListener('click', openEnvelope);
overlay.addEventListener('touchend', (e) => { e.preventDefault(); openEnvelope(); });

function openEnvelope() {
  overlay.classList.add('opening');
  setTimeout(() => {
    overlay.style.display = 'none';
    mainContent.classList.add('visible');
    initParticles();
  }, 1000);
}

// ===== NAV SCROLL =====
const nav = document.getElementById('main-nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

// ===== COUNTDOWN =====
const eventDate = new Date('2026-06-15T20:00:00+04:00');

function pad(n) { return String(n).padStart(2, '0'); }

function tick(id, val, prev) {
  const el = document.getElementById(id);
  const newVal = pad(val);
  if (el.textContent !== newVal) {
    el.textContent = newVal;
    el.classList.remove('tick');
    void el.offsetWidth;
    el.classList.add('tick');
  }
}

const prevVals = {};

function updateCountdown() {
  const now = new Date();
  const diff = eventDate - now;

  if (diff <= 0) {
    document.getElementById('countdown-grid').style.display = 'none';
    document.getElementById('event-started').style.display = 'block';
    return;
  }

  const days    = Math.floor(diff / 86400000);
  const hours   = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  tick('cd-days',    days,    prevVals.days);
  tick('cd-hours',   hours,   prevVals.hours);
  tick('cd-minutes', minutes, prevVals.minutes);
  tick('cd-seconds', seconds, prevVals.seconds);

  prevVals.days = days; prevVals.hours = hours;
  prevVals.minutes = minutes; prevVals.seconds = seconds;
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ===== RSVP / WHATSAPP =====
function handleRSVP() {
  const nameInput = document.getElementById('rsvp-name');
  const name = nameInput.value.trim();

  if (!name) {
    nameInput.style.borderColor = 'rgba(255, 100, 100, 0.6)';
    nameInput.focus();
    setTimeout(() => { nameInput.style.borderColor = ''; }, 2000);
    return;
  }

  const attending = document.querySelector('input[name="attendance"]:checked').value === 'yes';
  const phone = '995579089779';

  let msg;
  if (attending) {
    msg = `გამარჯობა, ვადასტურებ რომ ვესწრები ბოლო ზარს 2026`;
  } else {
    msg = `გამარჯობა, ვერ ვესწრები ბოლო ზარს 2026`;
  }

  const encoded = encodeURIComponent(msg);
  const url = `https://wa.me/${phone}?text=${encoded}`;
  window.open(url, '_blank');
}

// ===== SCROLL REVEAL =====
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

reveals.forEach(el => revealObserver.observe(el));

// ===== GOLD PARTICLES =====
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const particles = Array.from({ length: 60 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 3 + 1,
    vx: (Math.random() - 0.5) * 0.4,
    vy: -Math.random() * 0.6 - 0.2,
    alpha: Math.random() * 0.6 + 0.1,
    gold: Math.random() > 0.4,
  }));

  function drawParticle(p) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    const color = p.gold
      ? `rgba(201, 168, 76, ${p.alpha})`
      : `rgba(123, 167, 188, ${p.alpha * 0.7})`;
    ctx.fillStyle = color;
    ctx.fill();
  }

  let animId;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha += (Math.random() - 0.5) * 0.01;
      p.alpha = Math.max(0.05, Math.min(0.7, p.alpha));
      if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
      if (p.x < -10 || p.x > canvas.width + 10) { p.x = Math.random() * canvas.width; }
      drawParticle(p);
    });
    animId = requestAnimationFrame(animate);
  }

  // Start particles when closing section is visible
  const closingObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        if (!animId) animate();
      } else {
        if (animId) { cancelAnimationFrame(animId); animId = null; }
      }
    });
  }, { threshold: 0.1 });

  const closing = document.getElementById('closing');
  if (closing) closingObserver.observe(closing);
}