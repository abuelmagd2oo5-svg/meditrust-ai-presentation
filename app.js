/* ==========================================================================
   MediTrust AI — 25-Slide Full-Screen Interactive Defense Engine
   Zero-dependency · 3D Depth / Zoom / Silk Transitions · Live Simulators
   ========================================================================== */

(() => {
  'use strict';

  const stage = document.getElementById('deckStage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length; // 25
  const progressFill = document.getElementById('deckProgress');
  const dockCounter = document.getElementById('dockCounter');
  const presenterDock = document.getElementById('presenterDock');
  const overviewModal = document.getElementById('overviewModal');
  const overviewGrid = document.getElementById('overviewGrid');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCap = document.getElementById('lightboxCap');

  let current = 1; // 1-indexed (1..25)
  let wakeTimer = null;

  /* ------------------------------------------------------------------------
     1. POPULATE INTERACTIVE CHAPTER BREADCRUMBS ON EVERY CONTENT SLIDE
     ------------------------------------------------------------------------ */
  const CHAPTER_CRUMBS = [
    { label: 'PROBLEM', slide: 3 },
    { label: 'LITERATURE', slide: 6 },
    { label: 'ARCHITECTURE', slide: 8 },
    { label: 'VERIFICATION', slide: 12 },
    { label: 'PRIVACY', slide: 16 },
    { label: 'SMART BAND', slide: 17 },
    { label: 'VALIDATION', slide: 21 },
  ];

  slides.forEach((s) => {
    const holder = s.querySelector('[data-crumbs]');
    if (!holder) return;
    const activeCrumb = s.dataset.crumb || '';
    CHAPTER_CRUMBS.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'crumb' + (c.label === activeCrumb ? ' on' : '');
      btn.textContent = c.label;
      btn.addEventListener('click', () => go(c.slide));
      holder.appendChild(btn);
    });
  });

  /* ------------------------------------------------------------------------
     2. POPULATE 25-SLIDE OVERVIEW GRID (PRESS G)
     ------------------------------------------------------------------------ */
  function buildOverview() {
    overviewGrid.innerHTML = '';
    slides.forEach((s) => {
      const n = parseInt(s.dataset.slide, 10);
      const card = document.createElement('button');
      card.className = 'ov-card' + (n === current ? ' current' : '');
      card.dataset.n = String(n);
      card.innerHTML = `
        <div class="ov-num">${String(n).padStart(2, '0')} / 25</div>
        <div class="ov-title">${s.dataset.title || ''}</div>
        <div class="ov-sec">${s.dataset.sec || ''}</div>
      `;
      card.addEventListener('click', () => {
        closeOverview();
        go(n);
      });
      overviewGrid.appendChild(card);
    });
  }

  function toggleOverview(force) {
    const willOpen = typeof force === 'boolean' ? force : !overviewModal.classList.contains('open');
    if (willOpen) buildOverview();
    overviewModal.classList.toggle('open', willOpen);
  }
  function closeOverview() { overviewModal.classList.remove('open'); }

  /* ------------------------------------------------------------------------
     3. CORE SLIDE NAVIGATION & PER-SLIDE ANIMATION TRIGGERS
     ------------------------------------------------------------------------ */
  function wakeDock() {
    presenterDock.classList.add('awake');
    clearTimeout(wakeTimer);
    wakeTimer = setTimeout(() => presenterDock.classList.remove('awake'), 2600);
  }

  function animateSlideElements(slideEl) {
    // Animate horizontal survey bars
    slideEl.querySelectorAll('.bar-fill[data-w]').forEach((bar) => {
      bar.style.width = '0%';
      requestAnimationFrame(() => {
        setTimeout(() => {
          bar.style.width = `${bar.dataset.w}%`;
        }, 120);
      });
    });

    // Animate numeric counters
    slideEl.querySelectorAll('.cnt[data-to]').forEach((el) => {
      const target = parseFloat(el.dataset.to);
      const dec = parseInt(el.dataset.dec || '0', 10);
      const start = performance.now();
      const dur = 900;
      function tick(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(dec);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function go(num) {
    const target = Math.max(1, Math.min(totalSlides, num));
    current = target;

    slides.forEach((s) => {
      const n = parseInt(s.dataset.slide, 10);
      s.classList.remove('is-active', 'is-past');
      if (n === target) {
        s.classList.add('is-active');
        animateSlideElements(s);
      } else if (n < target) {
        s.classList.add('is-past');
      }
    });

    const pct = (target / totalSlides) * 100;
    progressFill.style.width = `${pct}%`;
    dockCounter.textContent = `${String(target).padStart(2, '0')} / ${totalSlides}`;
    if (window.location.hash !== `#slide-${target}`) {
      history.replaceState(null, '', `#slide-${target}`);
    }
    wakeDock();
  }

  function next() { go(current + 1); }
  function prev() { go(current - 1); }

  window.Deck = { go, next, prev, toggleOverview };

  // Wire dock buttons
  document.getElementById('btnPrev').addEventListener('click', prev);
  document.getElementById('btnNext').addEventListener('click', next);
  document.getElementById('btnOverview').addEventListener('click', () => toggleOverview());
  document.getElementById('closeOverview').addEventListener('click', closeOverview);

  // Transition style cycler (3D Depth / Cinema Zoom / Silk Slide)
  const fxList = [
    { key: 'depth', label: '✦ 3D' },
    { key: 'zoom', label: '✦ Zoom' },
    { key: 'silk', label: '✦ Silk' },
  ];
  let fxIdx = 0;
  const btnFx = document.getElementById('btnFx');
  btnFx.addEventListener('click', () => {
    fxIdx = (fxIdx + 1) % fxList.length;
    stage.setAttribute('data-fx', fxList[fxIdx].key);
    btnFx.textContent = fxList[fxIdx].label;
  });

  // Laser Pointer Toggle (Press L)
  const laserDot = document.getElementById('laserDot');
  const btnLaser = document.getElementById('btnLaser');
  function toggleLaser() {
    const on = document.body.classList.toggle('laser-on');
    btnLaser.classList.toggle('active', on);
  }
  btnLaser.addEventListener('click', toggleLaser);
  document.addEventListener('mousemove', (e) => {
    if (document.body.classList.contains('laser-on')) {
      laserDot.style.left = `${e.clientX}px`;
      laserDot.style.top = `${e.clientY}px`;
    }
  });

  // Fullscreen Toggle (Press F)
  const btnFull = document.getElementById('btnFull');
  function toggleFull() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }
  btnFull.addEventListener('click', toggleFull);

  // Live Defense Timer
  const dockTimer = document.getElementById('dockTimer');
  let timerSecs = 0;
  let timerRunning = true;
  setInterval(() => {
    if (!timerRunning) return;
    timerSecs++;
    const m = String(Math.floor(timerSecs / 60)).padStart(2, '0');
    const s = String(timerSecs % 60).padStart(2, '0');
    dockTimer.textContent = `${m}:${s}`;
  }, 1000);
  dockTimer.addEventListener('click', () => {
    timerRunning = !timerRunning;
    dockTimer.style.opacity = timerRunning ? '1' : '0.45';
  });
  dockTimer.addEventListener('dblclick', () => {
    timerSecs = 0;
    dockTimer.textContent = '00:00';
  });

  // Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'Escape') {
      closeLightbox();
      closeOverview();
      if (document.body.classList.contains('laser-on')) toggleLaser();
      return;
    }
    if (overviewModal.classList.contains('open') || lightbox.classList.contains('open')) return;

    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      prev();
    } else if (e.key === 'Home') {
      go(1);
    } else if (e.key === 'End') {
      go(totalSlides);
    } else if (e.key === 'g' || e.key === 'G') {
      toggleOverview();
    } else if (e.key === 'l' || e.key === 'L') {
      toggleLaser();
    } else if (e.key === 'f' || e.key === 'F') {
      toggleFull();
    }
  });

  // Debounced Mouse Wheel & Touch Swipe
  let wheelLock = false;
  window.addEventListener('wheel', (e) => {
    if (overviewModal.classList.contains('open') || lightbox.classList.contains('open')) return;
    if (wheelLock || Math.abs(e.deltaY) < 28) return;
    wheelLock = true;
    if (e.deltaY > 0) next();
    else prev();
    setTimeout(() => { wheelLock = false; }, 650);
  }, { passive: true });

  let touchX = 0;
  window.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 55) {
      if (dx < 0) next(); else prev();
    }
  }, { passive: true });

  /* ------------------------------------------------------------------------
     4. LIGHTBOX ZOOM FOR ALL DIAGRAMS & PROTOTYPE SCREENSHOTS
     ------------------------------------------------------------------------ */
  function openLightbox(src, cap) {
    lightboxImg.src = src;
    lightboxCap.textContent = cap || '';
    lightbox.classList.add('open');
  }
  function closeLightbox() { lightbox.classList.remove('open'); }

  document.querySelectorAll('.zoom-frame[data-zoom]').forEach((fr) => {
    fr.addEventListener('click', () => openLightbox(fr.dataset.zoom, fr.dataset.cap));
  });
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  /* ------------------------------------------------------------------------
     5. SLIDE 01 AMBIENT CLINICAL TRUST CANVAS
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('coverCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let cw = 0, ch = 0;
    const pts = [];
    function resizeC() {
      cw = canvas.width = canvas.clientWidth;
      ch = canvas.height = canvas.clientHeight;
      pts.length = 0;
      for (let i = 0; i < 42; i++) {
        pts.push({
          x: Math.random() * cw,
          y: Math.random() * ch,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: 1.5 + Math.random() * 2,
        });
      }
    }
    resizeC();
    window.addEventListener('resize', resizeC);
    function drawC() {
      if (current === 1) {
        ctx.clearRect(0, 0, cw, ch);
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > cw) p.vx *= -1;
          if (p.y < 0 || p.y > ch) p.vy *= -1;
          for (let j = i + 1; j < pts.length; j++) {
            const q = pts[j];
            const d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < 130) {
              ctx.strokeStyle = `rgba(15, 118, 110, ${((1 - d / 130) * 0.16).toFixed(3)})`;
              ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            }
          }
          ctx.fillStyle = 'rgba(20, 184, 166, 0.45)';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      requestAnimationFrame(drawC);
    }
    requestAnimationFrame(drawC);
  }

  /* ------------------------------------------------------------------------
     6. SLIDE 12: ANIMATED MONA O+ PIPELINE TRACE (WITH UPWARD RE-VALIDATION)
     ------------------------------------------------------------------------ */
  let s12Timers = [];
  document.getElementById('traceMonaBtn').addEventListener('click', () => {
    s12Timers.forEach(clearTimeout);
    s12Timers = [];
    const nodes = ['s12p1', 's12p2', 's12p3', 's12p4', 's12p5'].map((id) => document.getElementById(id));
    const pend = document.getElementById('s12Pend');
    const ver = document.getElementById('s12Ver');
    nodes.forEach((n) => n.classList.remove('lit', 'warn'));
    pend.style.boxShadow = '';
    ver.style.boxShadow = '';

    const steps = [
      () => nodes[0].classList.add('lit'),
      () => nodes[1].classList.add('lit'),
      () => nodes[2].classList.add('warn'),
      () => { pend.style.boxShadow = '0 0 0 4px rgba(245,158,11,0.35)'; },
      () => { pend.style.boxShadow = ''; nodes[3].classList.add('lit'); }, // Upward re-validation into 04 Validate!
      () => { nodes[4].classList.add('warn'); }, // Rule R1 catches A+ vs O+
    ];
    steps.forEach((fn, idx) => s12Timers.push(setTimeout(fn, idx * 460)));
  });

  /* ------------------------------------------------------------------------
     7. SLIDE 13: LIVE 0.99 CONFIDENCE GATE SIMULATOR
     ------------------------------------------------------------------------ */
  const gSlider = document.getElementById('gSlider');
  const gReadout = document.getElementById('gSliderReadout');
  const gOutTitle = document.getElementById('gOutTitle');
  const gOutDesc = document.getElementById('gOutDesc');
  const gCards = {
    low: document.getElementById('ruleLow'),
    crit: document.getElementById('ruleCrit'),
    audit: document.getElementById('ruleAudit'),
    id: document.getElementById('ruleId'),
  };
  let gState = { f: 'Blood Group: O+', c: true, t: 'lab', val: 0.995 };

  function updateGateSim() {
    gReadout.textContent = gState.val.toFixed(3);
    gReadout.style.color = gState.val < 0.99 ? '#fbbf24' : '#5eead4';
    Object.values(gCards).forEach((el) => { el.style.boxShadow = ''; el.style.opacity = '0.58'; });

    if (gState.t === 'id') {
      gCards.id.style.opacity = '1';
      gCards.id.style.boxShadow = '0 0 0 2px #38bdf8';
      if (gState.val < 0.99) {
        gOutTitle.style.color = '#fbbf24';
        gOutTitle.textContent = 'ESCALATED → ADMINISTRATOR QUEUE (SC-2)';
        gOutDesc.textContent = `14-digit National ID scored ${gState.val.toFixed(3)} (< 0.99); escalated for manual administrator verification.`;
      } else {
        gOutTitle.style.color = '#34d399';
        gOutTitle.textContent = 'PASSED 0.99 GATE → 14-DIGIT STRUCTURAL CHECK OK';
        gOutDesc.textContent = `National ID scored ${gState.val.toFixed(3)} and passed structural checksum validation.`;
      }
      return;
    }

    if (gState.c) {
      gCards.crit.style.opacity = '1';
      gCards.crit.style.boxShadow = '0 0 0 2px #f59e0b';
      gOutTitle.style.color = '#fbbf24';
      gOutTitle.textContent = 'ROUTED → S_PEND (CRITICAL ATTRIBUTE RULE)';
      gOutDesc.textContent = `${gState.f} is life-critical—always requires specialty physician sign-off even at ${gState.val.toFixed(3)} confidence.`;
    } else if (gState.val < 0.99) {
      gCards.low.style.opacity = '1';
      gCards.low.style.boxShadow = '0 0 0 2px #f59e0b';
      gOutTitle.style.color = '#fbbf24';
      gOutTitle.textContent = 'ROUTED → S_PEND (BELOW 0.99 THRESHOLD · SC-1)';
      gOutDesc.textContent = `${gState.f} scored ${gState.val.toFixed(3)} (< 0.99). Held in specialty physician queue with zero auto-commit.`;
    } else {
      gCards.audit.style.opacity = '1';
      gCards.audit.style.boxShadow = '0 0 0 2px #2dd4bf';
      gOutTitle.style.color = '#34d399';
      gOutTitle.textContent = 'AUTO-VERIFIED → S_VER (+ 5% QA AUDIT POOL)';
      gOutDesc.textContent = `${gState.f} (non-critical) scored ${gState.val.toFixed(3)} ≥ 0.99. Committed with provenance and 5% retrospective audit sampling.`;
    }
  }

  document.querySelectorAll('#gFields .btn-outline').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#gFields .btn-outline').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      gState.f = b.dataset.f;
      gState.c = b.dataset.c === '1';
      gState.t = b.dataset.t;
      updateGateSim();
    });
  });
  gSlider.addEventListener('input', () => { gState.val = parseFloat(gSlider.value); updateGateSim(); });
  updateGateSim();

  /* ------------------------------------------------------------------------
     8. SLIDE 15: DETERMINISTIC CONFLICT ENGINE (R1 / R2 / R3)
     ------------------------------------------------------------------------ */
  const s15Data = {
    R1: {
      b1: 'Prior: Blood Group A+ (S_VER) preserved alongside incoming Hospital B O+.',
      b2t: '02 · Marked → S_CONF (Rule R1)',
      b2: 'Direct contradiction flagged visibly in patient app & physician portal.',
      res: 'Consented Hematology physician reconciled both records → S_VER sealed in ledger.',
    },
    R2: {
      b1: 'Verified Penicillin Allergy (S_VER) preserved alongside Amoxicillin 500 mg Rx.',
      b2t: '02 · Marked → S_CONF (Rule R2)',
      b2: 'Pharmacological class cross-check blocked unsafe beta-lactam prescription.',
      res: 'Consented physician substituted non-beta-lactam alternative → S_VER.',
    },
    R3: {
      b1: 'Active Clinic A Amlodipine 5 mg preserved alongside new 10 mg Rx.',
      b2t: '02 · Marked → S_CONF (Rule R3)',
      b2: 'Duplicate active pharmaceutical ingredient caught within unexpired window.',
      res: 'Consented cardiologist consolidated therapy to a single active prescription.',
    },
  };
  let curR = 'R1';
  const s15Cards = document.querySelectorAll('#s15Rules .card');
  const s15Box1 = document.getElementById('s15Box1');
  const s15Box2Title = document.getElementById('s15Box2Title');
  const s15Box2 = document.getElementById('s15Box2');
  const s15Box2Wrap = document.getElementById('s15Box2Wrap');
  const s15Box3 = document.getElementById('s15Box3');

  function renderS15(resolved = false) {
    const d = s15Data[curR];
    s15Box1.textContent = d.b1;
    if (resolved) {
      s15Box2Wrap.style.background = 'rgba(16,185,129,0.2)';
      s15Box2Wrap.style.borderColor = 'rgba(52,211,153,0.5)';
      s15Box2Title.style.color = '#6ee7b7';
      s15Box2Title.textContent = `02 · Resolved → S_VER (${curR})`;
      s15Box2.style.color = '#d1fae5';
      s15Box2.textContent = 'Conflict cleared; historical record preserved in audit trail.';
      s15Box3.textContent = d.res;
    } else {
      s15Box2Wrap.style.background = 'rgba(220,38,38,0.18)';
      s15Box2Wrap.style.borderColor = 'rgba(248,113,113,0.4)';
      s15Box2Title.style.color = '#fca5a5';
      s15Box2Title.textContent = d.b2t;
      s15Box2.style.color = '#fecaca';
      s15Box2.textContent = d.b2;
      s15Box3.textContent = 'Resolved only by a consented physician (reconciling context or new evidence).';
    }
  }
  s15Cards.forEach((c) => {
    c.addEventListener('click', () => {
      s15Cards.forEach((x) => { x.style.border = '1px solid var(--border-l)'; });
      c.style.border = '2px solid var(--teal-deep)';
      curR = c.dataset.r;
      renderS15(false);
    });
  });
  document.getElementById('s15ResolveBtn').addEventListener('click', () => renderS15(true));
  document.getElementById('s15ResetBtn').addEventListener('click', () => renderS15(false));

  /* ------------------------------------------------------------------------
     9. SLIDE 16: REAL WEB CRYPTO SHA-256 HASH CHAIN (+ PURE-JS FALLBACK)
     ------------------------------------------------------------------------ */
  async function sha256(msg) {
    if (window.crypto && window.crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(msg));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Pure-JS SHA-256 fallback for offline file://
    const K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    const rr = (n, x) => (x >>> n) | (x << (32 - n));
    const b = Array.from(new TextEncoder().encode(msg));
    const bl = b.length * 8;
    b.push(0x80);
    while ((b.length % 64) !== 56) b.push(0);
    for (let i = 7; i >= 0; i--) b.push((bl / Math.pow(2, i * 8)) & 0xff);
    let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    for (let i = 0; i < b.length; i += 64) {
      const W = new Array(64);
      for (let t = 0; t < 16; t++) W[t] = (b[i+t*4]<<24)|(b[i+t*4+1]<<16)|(b[i+t*4+2]<<8)|b[i+t*4+3];
      for (let t = 16; t < 64; t++) {
        const s0 = rr(7,W[t-15])^rr(18,W[t-15])^(W[t-15]>>>3);
        const s1 = rr(17,W[t-2])^rr(19,W[t-2])^(W[t-2]>>>10);
        W[t] = (W[t-16]+s0+W[t-7]+s1)>>>0;
      }
      let [a,bb,c,d,e,f,g,hh] = h;
      for (let t = 0; t < 64; t++) {
        const S1 = rr(6,e)^rr(11,e)^rr(25,e);
        const ch = (e&f)^((~e)&g);
        const t1 = (hh+S1+ch+K[t]+W[t])>>>0;
        const S0 = rr(2,a)^rr(13,a)^rr(22,a);
        const maj = (a&bb)^(a&c)^(bb&c);
        const t2 = (S0+maj)>>>0;
        hh=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=bb; bb=a; a=(t1+t2)>>>0;
      }
      h = h.map((v, idx) => (v + [a,bb,c,d,e,f,g,hh][idx]) >>> 0);
    }
    return h.map((v) => v.toString(16).padStart(8, '0')).join('');
  }

  let refH3 = '';
  async function runLedger(tamper = false) {
    const h0 = '0'.repeat(64);
    const h1 = await sha256(h0 + '|CONSENT_OPENED|p7|d2|10:42');
    const h2 = await sha256(h1 + (tamper ? '|TAMPERED_ACTOR_99|p7|10:44' : '|REVIEW_ACCESS|d2|p7|10:44'));
    const h3 = await sha256(h2 + '|CONSENT_CLOSED|auto|11:05');
    if (!tamper) refH3 = h3;

    document.getElementById('lHash1').textContent = `h1: ${h1.slice(0, 28)}…`;
    document.getElementById('lHash2').textContent = `h2: ${h2.slice(0, 28)}…`;
    document.getElementById('lHash3').textContent = `h3: ${h3.slice(0, 28)}…`;
    document.getElementById('lPay2').textContent = tamper
      ? '⚠ ALTERED → Unauthorized actor_99 injected into e2'
      : 'Doctor 2 read event · endpoint & role metadata';

    const b2 = document.getElementById('lBlk2');
    const b3 = document.getElementById('lBlk3');
    const ban = document.getElementById('lBanner');
    const bt = document.getElementById('lBannerText');
    const bg = document.getElementById('lBannerTag');

    b2.classList.toggle('broken', tamper);
    b3.classList.toggle('broken', tamper);
    if (tamper) {
      ban.style.background = 'rgba(220,38,38,0.22)';
      ban.style.borderColor = 'rgba(248,113,113,0.55)';
      ban.style.color = '#fecaca';
      bt.textContent = `✗ TAMPER DETECTED: e2 edit broke h2 & cascaded into h3 (expected ${refH3.slice(0, 10)}…, got ${h3.slice(0, 10)}…).`;
      bg.textContent = 'CHAIN BROKEN';
    } else {
      ban.style.background = 'rgba(16,185,129,0.16)';
      ban.style.borderColor = 'rgba(52,211,153,0.4)';
      ban.style.color = '#a7f3d0';
      bt.textContent = '✓ TAMPER EVIDENCE VERIFIED: Altering or deleting any historical entry breaks every subsequent SHA-256 hash.';
      bg.textContent = 'CHAIN INTACT';
    }
  }
  document.getElementById('s16TamperBtn').addEventListener('click', () => runLedger(true));
  document.getElementById('s16CleanBtn').addEventListener('click', () => runLedger(false));
  runLedger(false);

  /* ------------------------------------------------------------------------
     10. SLIDE 18: INTERACTIVE 3D TILT ON SMART BAND RENDER
     ------------------------------------------------------------------------ */
  const tiltBand = document.getElementById('tiltBand');
  if (tiltBand) {
    tiltBand.addEventListener('mousemove', (e) => {
      const r = tiltBand.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -14;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 14;
      tiltBand.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.03)`;
    });
    tiltBand.addEventListener('mouseleave', () => {
      tiltBand.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg) scale(1)';
    });
  }

  /* ------------------------------------------------------------------------
     11. SLIDE 19: LIVE 7-CHECK NFC TAP SIMULATOR
     ------------------------------------------------------------------------ */
  let s19Mode = 'auth';
  let s19Timers = [];
  const s19Checks = Array.from(document.querySelectorAll('#s19Checks .chk'));
  const s19Result = document.getElementById('s19Result');

  document.querySelectorAll('#s19Modes .btn-outline').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#s19Modes .btn-outline').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      s19Mode = b.dataset.m;
    });
  });

  document.getElementById('s19TapBtn').addEventListener('click', () => {
    s19Timers.forEach(clearTimeout);
    s19Timers = [];
    s19Checks.forEach((c) => c.classList.remove('pass', 'fail'));
    s19Result.innerHTML = '<strong style="color:#5eead4;">[NFC TAP]</strong> Reading ≈ 342 B signed payload from passive NTAG215 (0% battery)...';

    const failIdx = s19Mode === 'unauth' ? 0 : s19Mode === 'clone' ? 3 : -1;
    s19Checks.forEach((chk, i) => {
      s19Timers.push(setTimeout(() => {
        if (failIdx !== -1 && i > failIdx) return;
        if (i === failIdx) {
          chk.classList.add('fail');
          s19Result.innerHTML = s19Mode === 'unauth'
            ? '<strong style="color:#fca5a5;">[REJECTED · CHECK 01]</strong> Unauthenticated phone sees only opaque ciphertext: <code>a4f9 8c2e 71b0 55d2 ...</code>'
            : '<strong style="color:#fca5a5;">[CLONE BLOCKED · CHECK 04]</strong> Hardware tagUid / keyId matched cached responder blocklist (UC-25).';
          return;
        }
        chk.classList.add('pass');
        if (i === s19Checks.length - 1) {
          s19Result.innerHTML =
            '<strong style="color:#34d399;">[DECRYPTED IN 1.38 s ≤ 2 s · S_VER ONLY]</strong><br/>' +
            'Patient: Mona · Blood Group: <strong style="color:#5eead4;">A+ (S_VER)</strong> · Allergy: <strong style="color:#fbbf24;">Penicillin</strong> · Local audit log queued.';
        }
      }, 170 * (i + 1)));
    });
  });

  /* ------------------------------------------------------------------------
     12. SLIDE 20: LIVE SSD1306 OLED EDGE SOS STATE MACHINE
     ------------------------------------------------------------------------ */
  const s20Oled = document.getElementById('s20Oled');
  const s20Lbl = document.getElementById('s20Lbl');
  const s20Val = document.getElementById('s20Val');
  const s20Sub = document.getElementById('s20Sub');
  const s20Cancel = document.getElementById('s20Cancel');
  let s20Timer = null;

  function resetS20(msg = 'Trigger a path above (6× demo speed)') {
    clearInterval(s20Timer);
    s20Timer = null;
    s20Oled.className = 'oled-box';
    s20Lbl.textContent = 'SSD1306 OLED · NORMAL MONITORING';
    s20Val.textContent = 'HR 72 · SpO2 98%';
    s20Sub.textContent = msg;
    s20Cancel.disabled = true;
  }

  document.querySelectorAll('.s20-trig').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearInterval(s20Timer);
      const p = btn.dataset.p;
      let sustain = p === 'vitals' ? 30 : p === 'manual' ? 3 : 0;
      let cancel = 20;
      const tot = p === 'vitals' ? '≈ 50 s' : p === 'manual' ? '≈ 23 s' : '≈ 20 s';
      s20Cancel.disabled = false;
      s20Oled.className = 'oled-box warn';

      s20Timer = setInterval(() => {
        if (sustain > 0) {
          s20Lbl.textContent = p === 'vitals' ? 'PATH A · 30 s SUSTAIN FILTER' : 'PATH B · 3 s MANUAL HOLD';
          s20Val.textContent = `${sustain} s`;
          s20Sub.textContent = p === 'vitals' ? 'Filtering transient motion artifacts...' : 'Confirming deliberate side-button hold...';
          sustain--;
        } else if (cancel > 0) {
          s20Lbl.textContent = 'HAPTIC + OLED CANCEL COUNTDOWN';
          s20Val.textContent = `SOS IN ${cancel} s`;
          s20Sub.textContent = 'Press side button to cancel accidental trigger.';
          cancel--;
        } else {
          clearInterval(s20Timer);
          s20Timer = null;
          s20Cancel.disabled = true;
          s20Oled.className = 'oled-box sent';
          s20Lbl.textContent = `SOS DISPATCHED VIA GPS RELAY (${tot})`;
          s20Val.textContent = 'ALERT SENT';
          s20Sub.textContent = 'SMS & push alerts with GPS sent to emergency contacts.';
        }
      }, 150);
    });
  });
  s20Cancel.addEventListener('click', () => resetS20('✓ SOS cancelled by conscious patient via side button.'));

  /* ------------------------------------------------------------------------
     13. SLIDE 21: INTERACTIVE 7-TAB PROTOTYPE SWITCHER
     ------------------------------------------------------------------------ */
  const s21Img = document.getElementById('s21Img');
  const s21Frame = document.getElementById('s21Frame');
  document.querySelectorAll('#s21Tabs .btn-outline').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#s21Tabs .btn-outline').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active');
      s21Img.style.opacity = '0.25';
      setTimeout(() => {
        s21Img.src = btn.dataset.img;
        s21Frame.dataset.zoom = btn.dataset.img;
        s21Frame.dataset.cap = btn.dataset.cap;
        s21Img.style.opacity = '1';
      }, 110);
    });
  });
  s21Img.style.transition = 'opacity 0.22s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)';

  /* ------------------------------------------------------------------------
     14. INITIALIZE STARTING SLIDE FROM HASH OR SLIDE 01 + HASHCHANGE SYNC
     ------------------------------------------------------------------------ */
  function syncFromHash() {
    const m = window.location.hash.match(/^#slide-(\d+)$/);
    if (m) go(parseInt(m[1], 10));
  }
  window.addEventListener('hashchange', syncFromHash);
  const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
  const initSlide = hashMatch ? parseInt(hashMatch[1], 10) : 1;
  go(initSlide);
})();
