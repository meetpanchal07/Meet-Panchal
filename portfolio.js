// ─── THEME TOGGLE ───
const themeToggle = document.getElementById('theme-toggle');
const mobileThemeToggle = document.getElementById('mobile-theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const mobileThemeIcon = document.getElementById('mobile-theme-icon');

function setTheme(theme) {
  const overlay = document.getElementById('theme-transition-overlay');
  if (overlay) {
    overlay.style.background = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    overlay.classList.add('active');
    
    setTimeout(() => {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);
      const label = theme === 'light' ? 'LIGHT' : 'DARK';
      if (themeIcon) themeIcon.textContent = label;
      if (mobileThemeIcon) mobileThemeIcon.textContent = label;
      
      setTimeout(() => {
        overlay.classList.remove('active');
      }, 400);
    }, 400);
  } else {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }
}

[themeToggle, mobileThemeToggle].forEach(btn => {
  if (btn) {
    btn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      setTheme(currentTheme === 'light' ? 'dark' : 'light');
    });
  }
});

// ─── GYROSCOPE TILT THEME (SENSITIVE) ───
let lastTiltTime = 0;
const TILT_THRESHOLD = 20; // High sensitivity
const TILT_COOLDOWN = 1000;

window.addEventListener('deviceorientation', (event) => {
  const now = Date.now();
  if (now - lastTiltTime < TILT_COOLDOWN) return;

  const tilt = Math.abs(event.gamma); 
  if (tilt > TILT_THRESHOLD) {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    setTheme(currentTheme === 'light' ? 'dark' : 'light');
    lastTiltTime = now;
  }
}, true);

const savedTheme = localStorage.getItem('theme') || 'dark';
setTheme(savedTheme);

// ─── TOUCH DEVICE CHECK ───
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

// ─── HEADER SCROLL EFFECT ───
const header = document.getElementById('site-header');
window.addEventListener('scroll', () => {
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

// ─── MOUSE-ONLY EFFECTS ───
if (!isTouchDevice) {
  // MAGNETIC ELEMENTS
  document.querySelectorAll('.btn-prestige, .btn-secondary, .theme-toggle, .logo, .social-btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.35;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.35;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('mouseleave', () => btn.style.transform = '');
  });

  // HERO PARALLAX
  const heroTitle = document.getElementById('hero-title');
  if (heroTitle) {
    const spans = heroTitle.querySelectorAll('span');
    window.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 25;
      const y = (e.clientY / window.innerHeight - 0.5) * 25;
      spans.forEach((span, i) => {
        span.style.transform = `translate3d(${x * (i * 0.04)}px, ${y * (i * 0.04)}px, 0)`;
      });
    });
  }

  // 3D CARD EFFECT
  document.querySelectorAll('.prestige-panel').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${y * -8}deg) translateY(-10px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ─── CUSTOM CURSOR ───
const cursor = document.getElementById('custom-cursor');
if (cursor) {
  document.addEventListener('mousemove', (e) => {
    cursor.style.transform = `translate3d(${e.clientX - 10}px, ${e.clientY - 10}px, 0)`;
  });

  document.querySelectorAll('a, button, .info-card, .logo').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('expand'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('expand'));
  });
}

// ─── SCROLL PROGRESS & ACTIVE NAV ───
const progressBar = document.getElementById('scroll-progress-bar');
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.desktop-nav a');

window.addEventListener('scroll', () => {
  // Progress bar logic
  const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrolled = (winScroll / height) * 100;
  if (progressBar) progressBar.style.width = scrolled + "%";

  // Active section logic
  let current = "";
  sections.forEach((section) => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;
    if (pageYOffset >= sectionTop - 150) {
      current = section.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove("active");
    if (link.getAttribute("href") && link.getAttribute("href").includes(current)) {
      link.classList.add("active");
    }
  });
}, { passive: true });

// ─── COPY TEXT ───
function copyText(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast("Copied: " + text);
  });
}

// ─── TYPING ANIMATION ───
const typingText = document.getElementById('typing-text');
if (typingText) {
  const phrases = ["IT Fresher", "Aspiring Software Developer", "Python Enthusiast", "Web Craftsman"];
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function type() {
    const currentPhrase = phrases[phraseIndex];
    if (isDeleting) {
      typingText.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typingText.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
    }

    let typeSpeed = isDeleting ? 50 : 100;

    if (!isDeleting && charIndex === currentPhrase.length) {
      isDeleting = true;
      typeSpeed = 2000; // Pause at end
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      typeSpeed = 500;
    }

    setTimeout(type, typeSpeed);
  }
  type();
}

// ─── VCARD DOWNLOAD ───
// ─── 10 MICRO-FUNCTIONS (PREMIUM UX) ───

// 1. Magnetic Elements
const magneticEls = document.querySelectorAll('.logo, .desktop-nav a, .btn-prestige, .btn-secondary, .social-icon-btn');
magneticEls.forEach(el => {
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    el.style.transform = `translate3d(${x * 0.3}px, ${y * 0.3}px, 0)`;
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform = `translate3d(0, 0, 0)`;
  });
});

// 2. Glass Shine Effect
document.querySelectorAll('.prestige-panel').forEach(panel => {
  panel.addEventListener('mousemove', (e) => {
    const rect = panel.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    panel.style.setProperty('--mouse-x', `${x}%`);
    panel.style.setProperty('--mouse-y', `${y}%`);
  });
});

// 3. Counter Animation
const stats = document.querySelectorAll('.stat-num');
const observerOptionsStat = { threshold: 1.0 };
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const target = parseFloat(entry.target.innerText);
      let count = 0;
      const step = target / 50;
      const updateCount = () => {
        count += step;
        if (count < target) {
          entry.target.innerText = target % 1 === 0 ? Math.floor(count) : count.toFixed(2);
          requestAnimationFrame(updateCount);
        } else {
          entry.target.innerText = target;
        }
      };
      updateCount();
      counterObserver.unobserve(entry.target);
    }
  });
}, observerOptionsStat);
stats.forEach(s => counterObserver.observe(s));

// 4. Smart Tab Title
const originalTitle = document.title;
window.addEventListener('blur', () => document.title = "Don't forget me! 👋");
window.addEventListener('focus', () => document.title = originalTitle);

// 5. Cursor Depth on Cards
const cursorMain = document.getElementById('custom-cursor');
document.querySelectorAll('.project-card, .skill-group').forEach(el => {
  el.addEventListener('mouseenter', () => { if(cursorMain) cursorMain.style.mixBlendMode = 'overlay'; });
  el.addEventListener('mouseleave', () => { if(cursorMain) cursorMain.style.mixBlendMode = 'difference'; });
});

// 6. Click Pulse Effect
window.addEventListener('click', (e) => {
  const pulse = document.createElement('div');
  pulse.className = 'click-pulse';
  pulse.style.left = `${e.clientX}px`;
  pulse.style.top = `${e.clientY}px`;
  document.body.appendChild(pulse);
  setTimeout(() => pulse.remove(), 600);
});

// 7. Header Shrink on Scroll
const siteHeader = document.getElementById('site-header');
window.addEventListener('scroll', () => {
  if (siteHeader) siteHeader.classList.toggle('header-scrolled', window.scrollY > 50);
}, { passive: true });

// 8. Subtle Parallax for Blobs
const blobsContainer = document.querySelector('.bg-blobs');
window.addEventListener('scroll', () => {
  if (blobsContainer) blobsContainer.style.transform = `translateY(${window.pageYOffset * 0.1}px)`;
}, { passive: true });

// 9. Floating Side Navigation (Active Logic is already in main scroll)

// 10. Mouse-Follow Background Light
window.addEventListener('mousemove', (e) => {
  const x = (e.clientX / window.innerWidth) * 100;
  const y = (e.clientY / window.innerHeight) * 100;
  document.documentElement.style.setProperty('--bg-x', `${x}%`);
  document.documentElement.style.setProperty('--bg-y', `${y}%`);
});

// ─── PRELOADER ───
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    setTimeout(() => {
      preloader.classList.add('fade-out');
    }, 1500);
  }
});

// ─── SCROLL-SYNC BLOBS ───
const blobs = document.querySelectorAll('.blob');
window.addEventListener('scroll', () => {
  const scrolled = window.pageYOffset;
  blobs.forEach((blob, i) => {
    const speed = (i + 1) * 0.15;
    const yPos = -(scrolled * speed);
    const xPos = Math.sin(scrolled * 0.002 + i) * 50;
    blob.style.transform = `translate3d(${xPos}px, ${yPos}px, 0) rotate(${scrolled * 0.05}deg)`;
  });
}, { passive: true });

// ─── UI MICRO-SOUNDS ───
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTick() {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.1);
  gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.1);
}

document.querySelectorAll('a, button, .skill-tag, .info-card').forEach(el => {
  el.addEventListener('mousedown', playTick);
});

// ─── TOAST ───
const toast = document.getElementById('toast');
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}
