// ─── THEME TOGGLE ───
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  themeIcon.textContent = theme === 'light' ? 'LIGHT' : 'DARK';
}

themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  setTheme(currentTheme === 'light' ? 'dark' : 'light');
});

const savedTheme = localStorage.getItem('theme') || 'dark';
setTheme(savedTheme);

// ─── TOUCH DEVICE CHECK ───
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

// ─── HEADER & SCROLL PROGRESS ───
const header = document.getElementById('site-header');
const scrollProgress = document.getElementById('scroll-progress');
let lastScrollY = window.scrollY;
let scrollVelocity = 0;

window.addEventListener('scroll', () => {
  const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrolled = (winScroll / height) * 100;
  
  // Adaptive Blur
  scrollVelocity = Math.min(Math.abs(window.scrollY - lastScrollY), 50);
  const blurValue = 40 + (scrollVelocity * 0.8);
  header.style.setProperty('--header-blur', `${blurValue}px`);
  lastScrollY = window.scrollY;

  if (scrollProgress) scrollProgress.style.width = scrolled + "%";
  header.classList.toggle('header-scrolled', window.scrollY > 20);
}, { passive: true });

// ─── MOBILE NAV ───
const hamburger = document.getElementById('hamburger');
const overlay   = document.getElementById('mobile-overlay');
const closeBtn  = document.getElementById('overlay-close');

function toggleMobileNav(active) {
  overlay.classList.toggle('active', active);
  hamburger.classList.toggle('active', active);
}

hamburger.addEventListener('click', () => toggleMobileNav(true));
closeBtn.addEventListener('click', () => toggleMobileNav(false));
overlay.querySelectorAll('a').forEach(link => link.addEventListener('click', () => toggleMobileNav(false)));

// ─── SCROLL REVEAL (STORYTELLING) ───
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -60px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      // Add revealed class with a slight staggered delay
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => {
        entry.target.classList.add('revealed');
      }, delay);
      
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.animate-up, .animate-left, .animate-right').forEach((el, index) => {
  // Auto-stagger children if they don't have a specific delay
  if (!el.dataset.delay) {
    const section = el.closest('section');
    if (section) {
      const items = section.querySelectorAll('.animate-up, .animate-left, .animate-right');
      const itemIndex = Array.from(items).indexOf(el);
      el.dataset.delay = itemIndex * 150; 
    }
  }
  observer.observe(el);
});

// ─── ELASTIC MAGNETIC & 3D EFFECTS ───
const applyElasticEffect = (el, strength = 0.35) => {
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * strength;
    const y = (e.clientY - rect.top - rect.height / 2) * strength;
    
    const rotateY = (e.clientX - rect.left) / rect.width - 0.5;
    const rotateX = (e.clientY - rect.top) / rect.height - 0.5;

    el.style.transform = `translate3d(${x}px, ${y}px, 0) perspective(1000px) rotateY(${rotateY * 10}deg) rotateX(${rotateX * -10}deg) scale(1.02)`;
    el.style.transition = 'transform 0.1s ease-out';
  });

  el.addEventListener('mouseleave', () => {
    el.style.transform = 'translate3d(0, 0, 0) rotateY(0) rotateX(0) scale(1)';
    el.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
  });
};

if (!isTouchDevice) {
  document.querySelectorAll('.btn-prestige, .btn-secondary, .prestige-panel, .info-card, .skill-tag, .footer-btn').forEach(el => {
    applyElasticEffect(el, el.classList.contains('prestige-panel') ? 0.1 : 0.4);
  });
}

// ─── TOAST ───
const toast = document.getElementById('toast');
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ─── TEXT SCRAMBLE EFFECT ───
class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#________';
    this.update = this.update.bind(this);
  }
  setText(newText) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise((resolve) => this.resolve = resolve);
    this.queue = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || '';
      const to = newText[i] || '';
      const start = Math.floor(Math.random() * 40);
      const end = start + Math.floor(Math.random() * 40);
      this.queue.push({ from, to, start, end });
    }
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }
  update() {
    let output = '';
    let complete = 0;
    for (let i = 0, n = this.queue.length; i < n; i++) {
      let { from, to, start, end, char } = this.queue[i];
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.randomChar();
          this.queue[i].char = char;
        }
        output += `<span class="scramble-char">${char}</span>`;
      } else {
        output += from;
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(this.update);
      this.frame++;
    }
  }
  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

const nameParts = document.querySelectorAll('.name-part');
nameParts.forEach(part => {
  const fx = new TextScramble(part);
  const originalText = part.innerText;
  fx.setText(originalText);
});

// ─── DYNAMIC BACKGROUND & PROJECT PEEKING ───
const blobs = document.querySelectorAll('.blob');
const projectsSection = document.getElementById('projects');

window.addEventListener('mousemove', (e) => {
  const x = e.clientX / window.innerWidth;
  const y = e.clientY / window.innerHeight;
  
  blobs.forEach((blob, i) => {
    const speed = (i + 1) * 20;
    blob.style.transform = `translate(${(x - 0.5) * speed}px, ${(y - 0.5) * speed}px)`;
  });
});

document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    projectsSection.style.setProperty('--section-glow', randomColor);
  });
  card.addEventListener('mouseleave', () => {
    projectsSection.style.setProperty('--section-glow', 'transparent');
  });
});

// ─── VISUAL HAPTICS (TOUCH) ───
const hapticTargets = '.btn-prestige, .btn-secondary, .footer-btn, .social-icon-btn, .skill-tag, .m-action-item';
document.querySelectorAll(hapticTargets).forEach(btn => {
  btn.addEventListener('touchstart', () => btn.classList.add('tap-active'), { passive: true });
  btn.addEventListener('touchend', () => btn.classList.remove('tap-active'), { passive: true });
  btn.addEventListener('touchcancel', () => btn.classList.remove('tap-active'), { passive: true });
});

// ─── MOBILE GYROSCOPE & TILT-THEME ───
let lastShake = 0;
if (window.DeviceOrientationEvent && isTouchDevice) {
  window.addEventListener('deviceorientation', (e) => {
    // 1. Tilt-to-Toggle Theme (Extreme tilt)
    if (Math.abs(e.gamma) > 75 || Math.abs(e.beta) > 115) {
      const now = Date.now();
      if (now - lastShake > 1200) {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        setTheme(currentTheme === 'light' ? 'dark' : 'light');
        lastShake = now;
        showToast('Theme Toggled via Tilt!');
      }
    }

    // 2. Gyroscope Parallax
    const x = e.gamma / 45;
    const y = (e.beta - 45) / 45;
    blobs.forEach((blob, i) => {
      const speed = (i + 1) * 15;
      blob.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
    });
  }, true);
}

// ─── LIQUID PAGE TRANSITIONS ───
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      document.body.classList.add('liquid-warp');
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => document.body.classList.remove('liquid-warp'), 800);
      }, 50);
    }
  });
});

document.getElementById('contact-email').addEventListener('click', (e) => {
  e.preventDefault();
  navigator.clipboard.writeText('meetpanchalk@gmail.com').then(() => showToast('Email copied!'));
});
