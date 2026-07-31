/* =====================================================================
   Happy Girlfriend's Day — script.js
   ---------------------------------------------------------------------
   All content lives in the CONFIG object at the top of index.html.
   This file only knows how to *render* and *animate* that content.

   CONTENTS
   01. Tiny helpers & environment flags
   02. Shared effects  (popup, bubble, hearts, bursts, ripples)
   03. Loader & page entrance
   04. Text content from CONFIG
   05. Typewriter
   06. Navigation
   07. Scroll reveals + active-section highlight
   08. Scroll progress heart
   09. Parallax & hero tilt
   10. Background floaties (hearts, petals, sparkles, clouds…)
   11. Sticky notes
   12. Love letter envelope
   13. Reasons deck
   14. Message buttons
   15. Heart counter
   16. Virtual hug
   17. Secret message
   18. Stickers
   19. Custom cursor
   20. Music player (file, or a built-in melody if no file is given)
   21. Finale canvas: fireworks + confetti
   22. Boot
   ===================================================================== */


/* ============ 01. TINY HELPERS & ENVIRONMENT FLAGS ================= */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const rand      = (min, max) => Math.random() * (max - min) + min;
const randInt   = (min, max) => Math.floor(rand(min, max + 1));
const pick      = arr => arr[randInt(0, arr.length - 1)];
const clamp     = (v, a, b) => Math.min(b, Math.max(a, v));

/** Respect the visitor's motion preference everywhere. */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Fine pointer = real mouse, so the custom cursor is worth showing. */
const finePointer  = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isSmall      = () => window.innerWidth < 768;

/** Fewer particles on phones so everything stays buttery. */
const density = () => (isSmall() ? 0.45 : 1);

/** Her nickname if there is one, otherwise her name. */
const nick = () => CONFIG.nickname || CONFIG.girlfriendName;

/** Creates an element with classes/content in one go. */
function el(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html != null) node.innerHTML = html;
  return node;
}


/* ================== 02. SHARED EFFECTS ============================ */

/** Animated popup — used everywhere instead of alert(). */
const Popup = (() => {
  const root  = $('#popup');
  const emoji = $('#popupEmoji');
  const title = $('#popupTitle');
  const text  = $('#popupText');
  let lastFocus = null;

  function open({ emoji: e = '💗', title: t = '', text: x = '' }) {
    emoji.textContent = e;
    title.textContent = t;
    text.textContent  = x;
    lastFocus = document.activeElement;
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('.popup__close', root).focus(), 120);
    heartRain(10);
  }

  function close() {
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  $$('[data-close]', root).forEach(b => b.addEventListener('click', close));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && root.classList.contains('is-open')) close();
  });

  return { open, close };
})();

/** Little speech-bubble toast at the bottom of the screen. */
const Bubble = (() => {
  const node = $('#bubble');
  let timer;
  return function show(message, ms = 2600) {
    node.textContent = message;
    node.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(() => node.classList.remove('is-on'), ms);
  };
})();

const HEART_SET = ['💗', '💖', '💕', '❤️', '💞', '🩷', '💘'];
const CUTE_SET  = ['💗', '✨', '🌸', '🎀', '🦋', '⭐', '🌷', '💫'];

/** One heart that floats up from a screen position. */
function flyHeart(x, y, char) {
  if (reduceMotion) return;
  const h = el('span', 'fly', char || pick(HEART_SET));
  h.style.left = x + 'px';
  h.style.top  = y + 'px';
  h.style.setProperty('--dx',  rand(-90, 90) + 'px');
  h.style.setProperty('--rot', rand(-60, 60) + 'deg');
  h.style.fontSize = rand(0.9, 2) + 'rem';
  document.body.appendChild(h);
  setTimeout(() => h.remove(), 2300);
}

/** A handful of hearts rising from the bottom of the viewport. */
function heartRain(count = 8) {
  if (reduceMotion) return;
  const n = Math.round(count * density());
  for (let i = 0; i < n; i++) {
    setTimeout(() => flyHeart(rand(0, window.innerWidth), window.innerHeight - 40), i * 90);
  }
}

/** Radial explosion of emoji from a point. */
function burst(x, y, chars = HEART_SET, count = 14) {
  if (reduceMotion) return;
  const n = Math.round(count * density());
  for (let i = 0; i < n; i++) {
    const p     = el('span', 'burst', pick(chars));
    const angle = (Math.PI * 2 * i) / n + rand(-0.2, 0.2);
    const dist  = rand(70, 190);
    p.style.left = x + 'px';
    p.style.top  = y + 'px';
    p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    p.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
    p.style.fontSize = rand(0.8, 1.7) + 'rem';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}

/** Centre point of any element, in viewport coordinates. */
function centerOf(node) {
  const r = node.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** Soft pink flash across the screen. */
function flash() {
  if (reduceMotion) return;
  const f = el('div', 'flash');
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 900);
}

/** Material-ish ripple on any [data-ripple] button. */
function initRipples() {
  document.addEventListener('pointerdown', e => {
    const btn = e.target.closest('[data-ripple], .btn, .msg-btn');
    if (!btn || reduceMotion) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const ink = el('span', 'ripple');
    ink.style.width = ink.style.height = size + 'px';
    ink.style.left = (e.clientX - r.left - size / 2) + 'px';
    ink.style.top  = (e.clientY - r.top  - size / 2) + 'px';
    btn.appendChild(ink);
    setTimeout(() => ink.remove(), 700);
  });
}


/* ================ 03. LOADER & PAGE ENTRANCE ====================== */
function initLoader() {
  const loader = $('#loader');
  let done = false;

  const reveal = () => {
    if (done) return;
    done = true;
    loader.classList.add('is-done');
    document.body.classList.add('is-ready');
    setTimeout(() => loader.remove(), 800);
  };

  const finish = () => setTimeout(reveal, reduceMotion ? 100 : 1500);

  if (document.readyState === 'complete') finish();
  else window.addEventListener('load', finish);

  // failsafe: a slow (or offline) web font must never trap her behind the loader
  setTimeout(reveal, 3500);
}


/* ================== 04. TEXT CONTENT FROM CONFIG ================== */
function initContent() {
  const name = CONFIG.girlfriendName;

  // hero
  $('#heroTitle').innerHTML   = `${CONFIG.heroTitle} <span class="beat">❤️</span>`;
  $('#heroName').textContent  = `for my ${nick()} 🤍`;
  $('#heroSub').textContent   = CONFIG.heroSubtitle;
  $('#startBtnLabel').textContent = CONFIG.startButton;
  document.title = `${CONFIG.heroTitle}, ${name} ❤️`;

  // personal message
  $('#personalMessage').textContent = CONFIG.personalMessage;
  $('#signName').textContent = `— ${CONFIG.yourName}`;

  // letter
  $('#letterGreet').textContent = CONFIG.letter.greeting.replace('{name}', nick());
  $('#letterBody').innerHTML = CONFIG.letter.paragraphs.map(p => `<p>${p}</p>`).join('');
  $('#letterSign').textContent = `${CONFIG.letter.signoff} ${CONFIG.yourName}`;

  // the P.S. line is optional — hide it entirely when it's empty
  const ps = $('#letterPs');
  if (CONFIG.letter.ps) ps.textContent = CONFIG.letter.ps;
  else ps.remove();

  // finale
  $('#finaleTitle').textContent = CONFIG.finaleTitle;
  $('#finaleSub').textContent   = CONFIG.finaleSub;
  $('#finaleNote').textContent  = CONFIG.finaleNote;
  $('#finaleFrom').textContent  = `— ${CONFIG.yourName}, always`;

  // music label
  $('#playerTitle').textContent = CONFIG.musicTitle;
}


/* ========================= 05. TYPEWRITER ========================= */
function initTypewriter() {
  const out    = $('#typeText');
  const lines  = CONFIG.heroTypewriter;
  if (!out || !lines || !lines.length) return;

  if (reduceMotion) { out.textContent = lines[0]; return; }

  let line = 0, char = 0, deleting = false;

  (function tick() {
    const current = lines[line];
    out.textContent = current.slice(0, char);

    let delay = deleting ? 34 : 62;

    if (!deleting && char === current.length) { delay = 1700; deleting = true; }
    else if (deleting && char === 0)          { deleting = false; line = (line + 1) % lines.length; delay = 350; }
    else                                       { char += deleting ? -1 : 1; }

    setTimeout(tick, delay);
  })();
}


/* ========================= 06. NAVIGATION ========================= */
function initNav() {
  const toggle = $('#navToggle');
  const nav    = $('#nav');

  const setOpen = open => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));

  // close after picking a destination (mobile drawer)
  $$('[data-nav]', nav).forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      setOpen(false);
      scrollToSection(link.getAttribute('href'));
    });
  });

  // click outside / escape closes the drawer
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', () => { if (window.innerWidth >= 1024) setOpen(false); });

  // "Start the Journey"
  $('#startBtn').addEventListener('click', e => {
    const c = centerOf(e.currentTarget);
    burst(c.x, c.y, CUTE_SET, 18);
    Bubble('here we go 💕');
    scrollToSection('#intro');
  });
}

/** Smooth scroll that also works when smooth-scroll is disabled. */
function scrollToSection(hash) {
  const target = $(hash);
  if (!target) return;
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}


/* ============ 07. SCROLL REVEALS + ACTIVE SECTION ================= */
function initReveals() {
  const items = $$('.reveal');

  if (reduceMotion) { items.forEach(i => i.classList.add('is-in')); }
  else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    items.forEach(i => io.observe(i));
  }

  // highlight the nav link of whatever section is on screen
  const links = $$('.nav a[data-nav]');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + entry.target.id));
    });
  }, { threshold: 0.25, rootMargin: '-30% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));
}

/** Adds .reveal to a freshly-built element and observes it. */
function observeReveal(node, type = 'up', delay = 0) {
  node.classList.add('reveal');
  node.dataset.reveal = type;
  node.style.transitionDelay = delay + 'ms';
  if (reduceMotion) { node.classList.add('is-in'); return; }
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  io.observe(node);
}


/* ==================== 08. SCROLL PROGRESS HEART =================== */
function initProgress() {
  const fill  = $('#progressFill');
  const label = $('#progressLabel');
  let ticking = false;

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p   = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    fill.setAttribute('y', String(30 - 30 * p));
    label.textContent = Math.round(p * 100) + '%';
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });

  window.addEventListener('resize', update);
  update();
}


/* ================== 09. PARALLAX & HERO TILT ====================== */
function initParallax() {
  if (reduceMotion) return;
  const blobs = $$('.blob');
  let ticking = false;

  const run = () => {
    const y = window.scrollY;
    blobs.forEach((b, i) => {
      const speed = 0.04 + i * 0.03;
      b.style.translate = `0 ${-y * speed}px`;
    });
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(run);
  }, { passive: true });
}

/** The hero card leans gently towards the mouse. */
function initTilt() {
  if (reduceMotion || !finePointer) return;
  $$('[data-tilt]').forEach(card => {
    const parent = card.parentElement;
    parent.addEventListener('pointermove', e => {
      const r  = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width  - 0.5;
      const py = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform = `perspective(1200px) rotateX(${-py * 5}deg) rotateY(${px * 5}deg) translateZ(0)`;
    });
    parent.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}


/* ================= 10. BACKGROUND FLOATIES ======================== */
function initFloaties() {
  if (reduceMotion) return;
  const layer  = $('#floaties');
  const petals = ['🌸', '🌷', '🌺', '💮', '🍃'];
  const tiny   = ['💗', '✨', '⭐', '💫', '🫧', '🦋'];
  const clouds = ['☁️', '☁️', '⛅'];

  const rising = Math.round(26 * density());
  const drift  = Math.round(5  * density());

  // things that float upwards
  for (let i = 0; i < rising; i++) {
    const isPetal = Math.random() < 0.4;
    const node = el('span', 'floatie', pick(isPetal ? petals : tiny));
    node.style.left            = rand(0, 100) + 'vw';
    node.style.fontSize        = rand(0.6, 1.6) + 'rem';
    node.style.animationDuration = rand(16, 40) + 's';
    node.style.animationDelay    = -rand(0, 40) + 's';
    node.style.setProperty('--sway', rand(-140, 140) + 'px');
    node.style.setProperty('--spin', rand(-360, 360) + 'deg');
    node.style.opacity = rand(0.35, 0.8);
    layer.appendChild(node);
  }

  // clouds crossing the sky
  for (let i = 0; i < drift; i++) {
    const c = el('span', 'cloudie', pick(clouds));
    c.style.top              = rand(4, 70) + 'vh';
    c.style.fontSize         = rand(1.6, 4) + 'rem';
    c.style.animationDuration = rand(55, 130) + 's';
    c.style.animationDelay    = -rand(0, 100) + 's';
    c.style.opacity           = rand(0.25, 0.55);
    layer.appendChild(c);
  }
}


/* ======================= 11. STICKY NOTES ========================= */
function initStickyNotes() {
  const board = $('#notesBoard');

  CONFIG.stickyNotes.forEach((note, i) => {
    // the wrapper carries the scroll-reveal, the note carries its own tilt
    const wrap = el('div', 'note-wrap');
    const card = el('div', `note note--${note.color || 'pink'}`);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.innerHTML = `
      <span class="note__tape" aria-hidden="true"></span>
      <span class="note__doodle" aria-hidden="true">${note.doodle || '💗'}</span>
      <span class="note__text">${note.text}</span>`;

    const keep = () => {
      const c = centerOf(card);
      burst(c.x, c.y, ['💗', '✨', '🎀'], 10);
      card.classList.add('is-kept');
      setTimeout(() => card.classList.remove('is-kept'), 700);
      Bubble(note.text);
    };

    card.addEventListener('click', keep);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); keep(); }
    });

    wrap.appendChild(card);
    board.appendChild(wrap);
    observeReveal(wrap, i % 2 ? 'rot' : 'up', (i % 4) * 90);
  });
}


/* ==================== 12. LOVE LETTER ENVELOPE ==================== */
function initLetter() {
  const envelope = $('#envelope');
  const wrap     = $('#envelopeWrap');
  const hint     = $('#envelopeHint');
  let open = false;

  const toggle = () => {
    if (open) return;                       // stays open once opened
    open = true;
    envelope.classList.add('is-open');
    wrap.classList.add('is-open');
    hint.classList.add('is-hidden');
    const c = centerOf(envelope);
    burst(c.x, c.y, HEART_SET, 20);
    heartRain(12);
    flash();
    setTimeout(() => {
      $('.letter-paper').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }, 750);
  };

  envelope.addEventListener('click', toggle);
  envelope.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
}


/* ====================== 13. REASONS DECK ========================== */
function initReasons() {
  const deck = $('#deck');

  CONFIG.reasons.forEach((reason, i) => {
    const card = el('div', 'flip');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `Reason ${i + 1}: ${reason.title}. Activate to reveal.`);
    card.innerHTML = `
      <div class="flip__inner">
        <div class="flip__face flip__front">
          <span class="flip__emoji" aria-hidden="true">${reason.emoji}</span>
          <h4>${reason.title}</h4>
          <small>reason #${i + 1}</small>
        </div>
        <div class="flip__face flip__back">
          <span aria-hidden="true">💗</span>
          <p>${reason.text}</p>
        </div>
      </div>`;

    const flip = () => {
      card.classList.toggle('is-flipped');
      if (card.classList.contains('is-flipped')) {
        const c = centerOf(card);
        flyHeart(c.x, c.y);
      }
    };

    card.addEventListener('click', flip);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
    });

    deck.appendChild(card);
    observeReveal(card, 'up', (i % 4) * 100);
  });

  // flip / unflip everything at once
  $('#flipAll').addEventListener('click', e => {
    const cards   = $$('.flip', deck);
    const anyDown = cards.some(c => !c.classList.contains('is-flipped'));
    cards.forEach((c, i) => setTimeout(() => c.classList.toggle('is-flipped', anyDown), i * 70));
    const c = centerOf(e.currentTarget);
    burst(c.x, c.y, CUTE_SET, 16);
    Bubble(anyDown ? 'all of them. every single one. 💕' : 'okay, tucking them back 🎴');
  });
}


/* ====================== 14. MESSAGE BUTTONS ======================= */
function initMessages() {
  const wrap = $('#msgButtons');

  CONFIG.messages.forEach((msg, i) => {
    const btn = el('button', 'msg-btn', msg.label);
    btn.style.animationDelay = (i * 0.4) + 's';

    btn.addEventListener('click', () => {
      btn.classList.add('is-opened');
      const c = centerOf(btn);
      burst(c.x, c.y, CUTE_SET, 12);
      Popup({ emoji: msg.emoji, title: msg.label.replace(/[^\p{L}\s'’]/gu, '').trim() || 'for you', text: msg.text });
    });

    wrap.appendChild(btn);
    observeReveal(btn, 'scale', (i % 3) * 110);
  });
}


/* ======================= 15. HEART COUNTER ======================== */
function initCounter() {
  const btn     = $('#sendLove');
  const counter = $('#counter');
  const label   = $('#counterLabel');
  let count = 0;

  const milestones = {
    1:   'the first of many 💗',
    5:   'okay you really mean it 🥰',
    10:  'ten whole hearts! 🎀',
    25:  'my heart cannot keep up 😳',
    50:  'fifty. FIFTY. 💞',
    100: 'a hundred hearts. officially unbeatable 👑'
  };

  btn.addEventListener('click', e => {
    count++;
    counter.textContent = count;
    counter.classList.add('is-pop');
    setTimeout(() => counter.classList.remove('is-pop'), 300);
    label.textContent = count === 1 ? 'heart sent' : 'hearts sent';

    const c = centerOf(e.currentTarget);
    for (let i = 0; i < Math.round(5 * density()); i++) {
      setTimeout(() => flyHeart(c.x + rand(-40, 40), c.y), i * 60);
    }
    if (count % 10 === 0) { burst(c.x, c.y, HEART_SET, 20); flash(); }
    if (milestones[count]) Bubble(milestones[count], 3000);
  });
}


/* ======================== 16. VIRTUAL HUG ========================= */
function initHug() {
  const btn   = $('#hugBtn');
  const emoji = $('#hugEmoji');

  btn.addEventListener('click', () => {
    if (!reduceMotion) {
      document.body.classList.add('shake');
      setTimeout(() => document.body.classList.remove('shake'), 850);
    }
    emoji.classList.add('is-hugging');
    setTimeout(() => emoji.classList.remove('is-hugging'), 900);

    const c = centerOf(emoji);
    burst(c.x, c.y, ['🫂', '💗', '🧸', '💞'], 18);
    heartRain(14);
    flash();

    Popup({ emoji: '🫂', title: CONFIG.hugMessage, text: CONFIG.hugSubMessage });
  });
}


/* ======================= 17. SECRET MESSAGE ======================= */
function initSecret() {
  const btn = $('#secretBtn');
  let found = false;

  btn.addEventListener('click', () => {
    found = true;
    btn.classList.add('is-found');
    btn.textContent = '💌';
    const c = centerOf(btn);
    burst(c.x, c.y, ['💌', '✨', '💗', '⭐'], 24);
    heartRain(18);
    flash();
    Popup({ emoji: '💌', title: CONFIG.secretTitle, text: CONFIG.secretMessage });
  });

  // a gentle nudge if she reaches the finale and hasn't spotted it
  const finale = $('#finale');
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting && !found) {
        setTimeout(() => { if (!found) Bubble('psst… something tiny is hiding in the corner 👀', 4000); }, 3500);
      }
    });
  }, { threshold: 0.5 });
  io.observe(finale);
}


/* ========================== 18. STICKERS ========================== */
function initStickers() {
  $$('[data-sticker]').forEach(sticker => {
    sticker.setAttribute('role', 'button');
    sticker.setAttribute('tabindex', '0');

    const poke = () => {
      const c = centerOf(sticker);
      burst(c.x, c.y, [sticker.textContent, '✨', '💗'], 8);
      sticker.animate(
        [{ transform: 'scale(1) rotate(0deg)' },
         { transform: 'scale(1.6) rotate(-18deg)' },
         { transform: 'scale(1) rotate(0deg)' }],
        { duration: 600, easing: 'cubic-bezier(.2,.8,.3,1.6)' }
      );
    };

    sticker.addEventListener('click', poke);
    sticker.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); }
    });
  });
}


/* ======================= 19. CUSTOM CURSOR ======================== */
function initCursor() {
  if (!finePointer || reduceMotion) return;

  const glyphs = { heart: '💗', sparkle: '✨', flower: '🌸' };
  const cursor = $('#cursor');
  const dot    = $('#cursorDot');
  cursor.textContent = glyphs[CONFIG.cursorStyle] || glyphs.heart;
  document.body.classList.add('cursor-on');

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let dx = mx, dy = my;
  let lastTrail = 0;

  document.addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.translate = `${mx + 6}px ${my + 6}px`;

    // occasional sparkle trail
    const now = performance.now();
    if (now - lastTrail > 90 && Math.random() < 0.5) {
      lastTrail = now;
      trail(mx, my);
    }
  });

  // the soft glow lags a little behind — that's the nice part
  (function loop() {
    dx += (mx - dx) * 0.15;
    dy += (my - dy) * 0.15;
    dot.style.translate = `${dx}px ${dy}px`;
    requestAnimationFrame(loop);
  })();

  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  document.addEventListener('pointerup',   () => cursor.classList.remove('is-down'));
  document.addEventListener('pointerleave',() => cursor.style.opacity = '0');
  document.addEventListener('pointerenter',() => cursor.style.opacity = '');

  // click sparkles
  document.addEventListener('click', e => {
    for (let i = 0; i < 6; i++) {
      const s = el('span', 'spark', pick(['✨', '💫', '💗', '⭐']));
      s.style.left = e.clientX + 'px';
      s.style.top  = e.clientY + 'px';
      s.style.setProperty('--dx', rand(-70, 70) + 'px');
      s.style.setProperty('--dy', rand(-70, 70) + 'px');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 850);
    }
  });

  function trail(x, y) {
    const t = el('span', 'spark', pick(['✨', '·', '💫']));
    t.style.left = x + 'px';
    t.style.top  = y + 'px';
    t.style.fontSize = rand(8, 14) + 'px';
    t.style.setProperty('--dx', rand(-24, 24) + 'px');
    t.style.setProperty('--dy', rand(6, 34) + 'px');
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 850);
  }
}


/* ======================== 20. MUSIC PLAYER ======================== */
/* If CONFIG.musicFile is set we play that file.
   If it isn't (or it fails to load) we synthesise a soft lullaby with
   the Web Audio API so the player always does something lovely.      */
function initMusic() {
  const player = $('#player');
  const btn    = $('#playBtn');
  const icon   = $('#playIcon');
  const vol    = $('#volume');
  const audio  = $('#audio');

  let playing  = false;
  let useFile  = Boolean(CONFIG.musicFile);
  let volume   = vol.value / 100;

  if (useFile) { audio.src = CONFIG.musicFile; audio.volume = volume; }
  audio.addEventListener('error', () => { useFile = false; });

  /* --- built-in melody ------------------------------------------- */
  const Melody = (() => {
    let ctx, master, timer, step = 0;
    // a gentle pentatonic phrase (Hz)
    const notes = [523.25, 587.33, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33,
                   523.25, 659.25, 783.99, 880.00, 987.77, 880.00, 783.99, 659.25];

    function voice(freq, time, dur) {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.16, time + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(gain).connect(master);
      osc.start(time);
      osc.stop(time + dur + 0.05);
    }

    return {
      start() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        if (!ctx) {
          ctx = new AC();
          master = ctx.createGain();
          master.connect(ctx.destination);
        }
        ctx.resume();
        master.gain.value = volume * 0.5;
        const beat = 0.42;
        timer = setInterval(() => {
          const t = ctx.currentTime + 0.05;
          voice(notes[step % notes.length], t, 1.4);
          if (step % 4 === 0) voice(notes[step % notes.length] / 2, t, 1.9); // soft bass
          step++;
        }, beat * 1000);
        return true;
      },
      stop()  { clearInterval(timer); if (ctx) ctx.suspend(); },
      setVol(v){ if (master) master.gain.value = v * 0.5; }
    };
  })();

  /* --- controls --------------------------------------------------- */
  function play() {
    if (useFile) {
      audio.play().catch(() => { useFile = false; Melody.start(); });
    } else {
      Melody.start();
    }
    playing = true;
    icon.textContent = '❚❚';
    btn.setAttribute('aria-label', 'Pause music');
    player.classList.add('is-playing', 'is-open');
    Bubble(useFile ? 'press play on our song 🎧' : 'a little melody, just for you 🎵');
  }

  function pause() {
    audio.pause();
    Melody.stop();
    playing = false;
    icon.textContent = '▶';
    btn.setAttribute('aria-label', 'Play music');
    player.classList.remove('is-playing');
  }

  btn.addEventListener('click', () => (playing ? pause() : play()));

  vol.addEventListener('input', () => {
    volume = vol.value / 100;
    audio.volume = volume;
    Melody.setVol(volume);
  });

  // tapping the compact player on mobile expands it
  player.addEventListener('click', e => {
    if (e.target === btn || btn.contains(e.target)) return;
    player.classList.toggle('is-open');
  });
}


/* ============ 21. FINALE CANVAS: FIREWORKS + CONFETTI ============= */
function initFinale() {
  const canvas = $('#fxCanvas');
  const ctx    = canvas.getContext('2d');
  const colors = ['#ff8fb1', '#ffd0e0', '#b9a4f0', '#ffd9c4', '#fff2b8', '#ffffff'];
  let particles = [];
  let running   = false;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    const r = canvas.getBoundingClientRect();
    canvas.width  = r.width  * dpr;
    canvas.height = r.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);

  /** One firework burst at (x, y) in CSS pixels of the canvas. */
  function firework(x, y) {
    const n     = Math.round(46 * density());
    const hue   = pick(colors);
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      const s = rand(1.6, 5);
      particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 1, decay: rand(0.008, 0.018),
        size: rand(1.5, 3.4),
        color: Math.random() < 0.6 ? hue : pick(colors),
        gravity: 0.035, shape: 'dot'
      });
    }
  }

  /** Confetti raining from the top of the section. */
  function confetti(count = 70) {
    const r = canvas.getBoundingClientRect();
    const n = Math.round(count * density());
    for (let i = 0; i < n; i++) {
      particles.push({
        x: rand(0, r.width), y: rand(-r.height * 0.3, 0),
        vx: rand(-1, 1), vy: rand(1.2, 3.4),
        life: 1, decay: rand(0.003, 0.007),
        size: rand(4, 9),
        color: pick(colors),
        gravity: 0.02,
        spin: rand(-0.2, 0.2), angle: rand(0, Math.PI * 2),
        shape: Math.random() < 0.35 ? 'heart' : 'rect'
      });
    }
  }

  function drawHeart(p) {
    const s = p.size / 8;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle || 0);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.bezierCurveTo(0, 0, -4, 0, -4, -3);
    ctx.bezierCurveTo(-4, -6, 0, -6.5, 0, -3.5);
    ctx.bezierCurveTo(0, -6.5, 4, -6, 4, -3);
    ctx.bezierCurveTo(4, 0, 0, 0, 0, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    const r = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, r.width, r.height);

    particles = particles.filter(p => p.life > 0 && p.y < r.height + 40);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.992;
      p.life -= p.decay;
      if (p.spin) p.angle += p.spin;

      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle   = p.color;

      if (p.shape === 'heart') drawHeart(p);
      else if (p.shape === 'rect') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;

    if (particles.length) requestAnimationFrame(frame);
    else running = false;
  }

  function run() {
    if (running || reduceMotion) return;
    running = true;
    requestAnimationFrame(frame);
  }

  /** The whole celebration: fireworks, then confetti, then hearts. */
  function celebrate() {
    if (reduceMotion) { Bubble('🎉 happy girlfriend\'s day 💗'); return; }
    resize();
    const r = canvas.getBoundingClientRect();
    for (let i = 0; i < 4; i++) {
      setTimeout(() => firework(rand(r.width * 0.15, r.width * 0.85), rand(r.height * 0.15, r.height * 0.55)), i * 320);
    }
    setTimeout(() => confetti(90), 500);
    run();
    heartRain(16);
    flash();
  }

  resize();
  $('#celebrateBtn').addEventListener('click', e => {
    celebrate();
    const c = centerOf(e.currentTarget);
    burst(c.x, c.y, ['🎉', '💗', '✨', '🎊'], 20);
    Bubble(`happy Girlfriend's Day, ${nick()} 💗`, 4000);
  });

  // auto-celebrate the first time she reaches the end
  let fired = false;
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting && !fired) { fired = true; setTimeout(celebrate, 600); }
    });
  }, { threshold: 0.45 });
  io.observe($('#finale'));
}


/* ============================ 22. BOOT ============================ */
function boot() {
  initLoader();
  initContent();
  initTypewriter();
  initNav();
  initReveals();
  initProgress();
  initParallax();
  initTilt();
  initFloaties();
  initStickyNotes();
  initLetter();
  initReasons();
  initMessages();
  initCounter();
  initHug();
  initSecret();
  initStickers();
  initCursor();
  initMusic();
  initFinale();
  initRipples();

  // a warm welcome once everything has settled
  setTimeout(() => Bubble(`hi ${nick()} 👋 this whole page is yours`, 4000), 2600);
}

document.addEventListener('DOMContentLoaded', boot);
