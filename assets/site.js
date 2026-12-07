(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const EN = root.lang === 'en';
  const ar = n => Math.round(n).toLocaleString(EN ? 'en-US' : 'ar-EG');
  const I18N = {
    ar: {
      touchHint: 'انزل لتحت عشان تبدأ',
      captions: {
        cave: ['فتية آمنوا بربهم، وقومهم على عقيدة تانية', 'سابوا قومهم ولجأوا للكهف', 'ربنا ضرب على آذانهم سنين عددًا', 'صحيوا على دنيا اتغيّرت'],
        garden: ['جنتين فيهم ثمار وزرع ونهر في وسطهم', 'افتكر إن الرزق من صنع إيده', 'صاحبه نصحه يفتكر فضل ربنا', 'الجنة اتدمرت، وفضل يقلّب كفّيه'],
        knowledge: ['موسى خرج يدوّر على عبد آتاه الله علمًا', 'تلات أحداث موسى ما قدرش يصبر عليها', 'وفي الآخر، كل حدث ليه حكمة'],
        power: ['ربنا مكّنه في الأرض، فاتبع سببًا', 'من مغرب الشمس لمطلعها، قابل أقوام', 'وبين السدّين، بنى الحاجز'],
      },
      stories: [
        { name: 'أصحاب الكهف', steps: ['إيمان', 'هروب', 'نوم', 'استيقاظ'], done: 'تمام. إيمان، هروب، نوم، استيقاظ. فتنة الدين.' },
        { name: 'صاحب الجنتين', steps: ['نعمة', 'غرور', 'نصيحة', 'خسارة'], done: 'تمام. نعمة، غرور، نصيحة، خسارة. فتنة المال.' },
        { name: 'موسى والخضر', steps: ['السفينة', 'الغلام', 'الجدار'], done: 'تمام. السفينة، الغلام، الجدار. فتنة العلم.' },
        { name: 'ذو القرنين', steps: ['مغرب الشمس', 'مطلع الشمس', 'بين السدّين'], done: 'تمام. مغرب الشمس، مطلع الشمس، بين السدّين. فتنة السلطة.' },
      ],
      allDone: 'الأربع قصص اتحفظوا. والأربع فتن بقوا في دماغك.',
      wrong: 'لأ، فكّر في اللي حصل الأول.',
      cursorTab: 'اختار', cursorChip: 'ده',
    },
    en: {
      touchHint: 'Scroll down to begin',
      captions: {
        cave: ['Young men who believed, among a people who did not', 'They left their people and took refuge in the cave', 'God sealed their ears for a number of years', 'They woke up to a world that had changed'],
        garden: ['Two gardens with fruit, crops and a river between them', 'He believed his wealth was his own doing', 'His friend reminded him whose gift it was', 'The garden was ruined, and he wrung his hands'],
        knowledge: ['Moses set out to find a servant given knowledge by God', 'Three events Moses could not stay patient with', 'In the end, every event had its wisdom'],
        power: ['God gave him power on earth, and he followed a way', 'From where the sun sets to where it rises, he met peoples', 'And between the two mountains, he built the barrier'],
      },
      stories: [
        { name: 'People of the Cave', steps: ['Faith', 'Escape', 'Sleep', 'Awakening'], done: 'Got it. Faith, escape, sleep, awakening. The trial of faith.' },
        { name: 'Owner of the Two Gardens', steps: ['Blessing', 'Arrogance', 'Advice', 'Loss'], done: 'Got it. Blessing, arrogance, advice, loss. The trial of wealth.' },
        { name: 'Moses and Al-Khidr', steps: ['The ship', 'The boy', 'The wall'], done: 'Got it. The ship, the boy, the wall. The trial of knowledge.' },
        { name: 'Dhul-Qarnayn', steps: ['Sunset', 'Sunrise', 'Between the mountains'], done: 'Got it. Sunset, sunrise, between the mountains. The trial of power.' },
      ],
      allDone: 'All four stories memorized, and the four trials with them.',
      wrong: 'Not quite. Think about what happened first.',
      cursorTab: 'Pick', cursorChip: 'This',
    },
  };
  const T = I18N[EN ? 'en' : 'ar'];
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  if (reduced) root.classList.add('reduced');
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- themes ---------- */
  const THEMES = {
    cave:    { '--bg':'#0F1B24', '--fg':'#EDE4CF', '--accent':'#F0B44C', '--muted':'rgba(237,228,207,.62)', '--line':'rgba(237,228,207,.16)' },
    pattern: { '--bg':'#D9E2DC', '--fg':'#13232B', '--accent':'#1F6F78', '--muted':'rgba(19,35,43,.66)',   '--line':'rgba(19,35,43,.18)' },
    garden:  { '--bg':'#16261A', '--fg':'#EAE8D6', '--accent':'#B5CF6E', '--muted':'rgba(234,232,214,.64)', '--line':'rgba(234,232,214,.16)' },
    sea:     { '--bg':'#0C2131', '--fg':'#E6EEF2', '--accent':'#7CC0E3', '--muted':'rgba(230,238,242,.64)', '--line':'rgba(230,238,242,.16)' },
    iron:    { '--bg':'#1D1817', '--fg':'#F1E6DC', '--accent':'#E8763A', '--muted':'rgba(241,230,220,.62)', '--line':'rgba(241,230,220,.15)' },
  };
  const setTheme = name => gsap.to(root, { ...THEMES[name], duration: reduced ? 0 : .9, ease: 'power2.out', overwrite: 'auto' });
  // one source of truth: whichever section crosses the 55% line owns the colours (works on jumps too)
  const themeTs = $$('[data-theme]').map(sec => ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', refreshPriority: -1 }));
  let activeTheme = null;
  const syncTheme = () => {
    const y = ScrollTrigger.getAll()[0] ? window.scrollY : 0;
    let t = themeTs[0];
    themeTs.forEach(tr => { if (tr.start <= y) t = tr; });
    const name = t.trigger.dataset.theme;
    if (name !== activeTheme) { activeTheme = name; setTheme(name); }
  };
  ScrollTrigger.create({ start: 0, end: 'max', refreshPriority: -2, onUpdate: syncTheme, onRefresh: syncTheme });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }));

  /* ---------- progress + nav ---------- */
  gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
  const nav = $('.nav'); let lastY = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => {
    const y = s.scroll(); nav.classList.toggle('is-hidden', y > lastY && y > 300); lastY = y; } });
  $$('.nav-links a[href^="#"]').forEach(a => {
    const sec = $(a.getAttribute('href'));
    ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', refreshPriority: -1, onToggle: s => a.classList.toggle('is-active', s.isActive) });
  });

  /* ---------- cursor (lantern) ---------- */
  const cursor = $('.cursor');
  if (finePointer) {
    document.body.classList.add('has-cursor');
    const ring = $('.cursor-ring'), dot = $('.cursor-dot'), label = $('.cursor-ring span');
    const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    const dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 });
    addEventListener('pointermove', e => { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); });
    addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    document.addEventListener('pointerover', e => {
      const el = e.target.closest('[data-cursor], a, button');
      if (el && !el.disabled) { cursor.classList.add('is-hover'); label.textContent = el.dataset.cursor || ''; }
    });
    document.addEventListener('pointerout', e => {
      const el = e.target.closest('[data-cursor], a, button');
      if (el && !el.contains(e.relatedTarget)) cursor.classList.remove('is-hover');
    });
    document.addEventListener('mouseleave', () => gsap.to(cursor, { opacity: 0, duration: .2 }));
    document.addEventListener('mouseenter', () => gsap.to(cursor, { opacity: 1, duration: .2 }));
  }

  /* ---------- hero rock strata + lantern ---------- */
  const rockPaths = (() => {
    let d = '';
    for (let i = 0; i < 26; i++) {
      const y = 20 + i * 27; let p = `M-20 ${y}`;
      for (let x = 0; x <= 1040; x += 80) p += ` Q${x + 40} ${y + Math.sin(i * 1.7 + x * .011) * 16} ${x + 80} ${y + Math.cos(i + x * .02) * 9}`;
      d += `<path d="${p}" fill="none" stroke-width="1.2"/>`;
    }
    return d;
  })();
  $$('.rock').forEach(s => s.innerHTML = rockPaths);
  const hero = $('.hero');
  const setLamp = (x, y) => { hero.style.setProperty('--mx', x + 'px'); hero.style.setProperty('--my', y + 'px'); };
  if (finePointer) {
    const lamp = { x: innerWidth * .7, y: innerHeight * .4 };
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      gsap.to(lamp, { x: e.clientX - r.left, y: e.clientY - r.top, duration: .6, ease: 'power3', onUpdate: () => setLamp(lamp.x, lamp.y) });
    });
    setLamp(lamp.x, lamp.y);
  } else {
    $('.js-hint').textContent = T.touchHint;
    const lamp = { t: 0 };
    if (!reduced) gsap.to(lamp, { t: Math.PI * 2, duration: 14, repeat: -1, ease: 'none', onUpdate: () => {
      setLamp(innerWidth * (.5 + .32 * Math.cos(lamp.t)), innerHeight * (.35 + .18 * Math.sin(lamp.t * 2)));
    } });
    else setLamp(innerWidth * .6, innerHeight * .35);
  }

  /* ---------- splash ---------- */
  const splash = $('#splash');
  const intro = () => {
    gsap.from('.hero-title .line > span', { yPercent: 110, duration: 1.2, stagger: .12, ease: 'power4.out' });
    gsap.from('.hero-foot > *', { opacity: 0, y: 24, duration: 1, stagger: .12, delay: .45, ease: 'power3.out' });
  };
  const endSplash = () => {
    document.body.classList.remove('is-loading');
    lenis && lenis.start();
    splash.remove(); ScrollTrigger.refresh();
  };
  if (reduced) { endSplash(); }
  else {
    const line = $('.arch-line'); const len = line.getTotalLength();
    gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
    const yrs = { v: 0 }; const countEl = $('.splash-count b');
    const tl = gsap.timeline({ onComplete: () => { endSplash(); } });
    tl.to(line, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' })
      .to('.splash-ayah', { opacity: 1, y: 0, duration: .8 }, '-=.5')
      .to('.splash-count', { opacity: 1, duration: .4 }, '-=.3')
      .to(yrs, { v: 309, duration: 1.6, ease: 'power2.inOut', onUpdate: () => countEl.textContent = ar(yrs.v) }, '<')
      .to('.arch-fill', { attr: { y: 0 }, duration: 1.6, ease: 'power2.inOut' }, '<')
      .to('.splash-ayah, .splash-count, .splash-skip', { opacity: 0, duration: .35 })
      .to('.splash-arch', { scale: 18, duration: 1.1, ease: 'power3.in', transformOrigin: '50% 70%' }, '-=.1')
      .to(splash, { opacity: 0, duration: .5, ease: 'none' }, '-=.25')
      .add(intro, '-=.55');
    $('.splash-skip').addEventListener('click', () => tl.progress(1));
  }

  /* ---------- generic reveals ---------- */
  if (!reduced) {
    $$('.rv').forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', refreshPriority: -1 } }));
    $$('.split').forEach(el => {
      // wrap words in lines-ish spans for a masked rise
      el.innerHTML = el.textContent.trim().split(' ').map(w => `<span class="split-line" style="display:inline-block"><span>${w}</span></span>`).join(' ');
      gsap.from($$('.split-line > span', el), { yPercent: 110, duration: .9, stagger: .05, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 85%', refreshPriority: -1 } });
    });
    $$('.ayah:not(.ayah-sm):not(.dam-result .ayah)').forEach(el => gsap.fromTo(el, { letterSpacing: '.06em', opacity: .2 }, { letterSpacing: '0em', opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 45%', scrub: true, refreshPriority: -1 } }));
  }

  /* ---------- story pinned timelines ---------- */
  const captions = T.captions;

  // garden trees
  const makeGarden = (g, ox) => {
    let s = '';
    [[0, 0], [46, -14], [92, 4]].forEach(([x, y], i) => {
      const cx = ox + x, cy = 250 + y;
      s += `<g class="tree" style="transform-origin:${cx}px 330px">
        <rect x="${cx - 4}" y="${cy}" width="8" height="${330 - cy}" fill="#5A4632"/>
        <circle class="crown" cx="${cx}" cy="${cy - 6}" r="34" fill="#6E9A4A"/>
        <circle class="fruit" cx="${cx - 12}" cy="${cy - 12}" r="5" fill="#E9B949"/>
        <circle class="fruit" cx="${cx + 14}" cy="${cy}" r="5" fill="#E9B949"/>
        <circle class="fruit" cx="${cx + 2}" cy="${cy - 26}" r="5" fill="#E9B949"/></g>`;
    });
    g.innerHTML = s;
  };
  makeGarden($('#gardenA'), 40); makeGarden($('#gardenB'), 250);

  const pinStory = (id, build) => {
    const sec = $('#' + id), pin = $('.story-pin', sec), steps = $$('.steps li', sec), cap = $('.v-caption', sec);
    const caps = captions[id];
    if (reduced) { sec.classList.add('steps-static'); steps.forEach(s => s.classList.add('on')); cap.textContent = caps[caps.length - 1]; build(null, true); return; }
    const tl = gsap.timeline({ scrollTrigger: { trigger: pin, start: 'top top', end: '+=' + (steps.length * 75) + '%', pin: true, scrub: .8,
      onUpdate: s => {
        const i = Math.min(steps.length - 1, Math.floor(s.progress * steps.length * .999));
        steps.forEach((el, k) => el.classList.toggle('on', k <= i));
        if (cap.dataset.i !== String(i)) { cap.dataset.i = i; gsap.fromTo(cap, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .4 }); cap.textContent = caps[i]; }
      } } });
    steps.forEach((el, i) => {
      tl.addLabel('s' + i, i).to(el, { opacity: 1, duration: .25 }, 's' + i);
    });
    build(tl, false);
    tl.to({}, { duration: .4 });
  };

  pinStory('cave', (tl, end) => {
    const yrs = { v: 0 }, cnt = $('.c-count');
    if (end) { gsap.set('.c-lamp', { opacity: 1 }); gsap.set('.c-youth', { x: 160, y: -60, opacity: 0 }); gsap.set('.c-light', { opacity: .9 }); return; }
    tl.to('.c-lamp', { opacity: 1, duration: .6 }, 's0')
      .to('.c-youth', { x: 150, y: -60, duration: .7, ease: 'power1.inOut' }, 's1')
      .to('.c-youth', { opacity: 0, duration: .2 }, 's1+=.7')
      .to('.c-count, .c-count-l', { opacity: 1, duration: .15 }, 's2')
      .to(yrs, { v: 309, duration: .8, ease: 'none', onUpdate: () => cnt.textContent = ar(yrs.v) }, 's2')
      .to('.c-stars', { rotation: 50, transformOrigin: '200px 200px', duration: .9, ease: 'none' }, 's2')
      .to('.c-lamp', { opacity: .25, duration: .4 }, 's2')
      .to('.c-count, .c-count-l', { opacity: 0, duration: .2 }, 's3')
      .to('.c-light', { opacity: .9, duration: .7 }, 's3')
      .to('.c-lamp', { opacity: 0, duration: .3 }, 's3');
  });

  pinStory('garden', (tl, end) => {
    const trees = $$('#garden .tree'), crowns = $$('#garden .crown'), fruits = $$('#garden .fruit');
    if (end) { gsap.set(crowns, { fill: '#6B5A3A' }); gsap.set(fruits, { opacity: 0 }); return; }
    gsap.set(trees, { scale: 0, transformOrigin: '50% 100%' }); gsap.set(fruits, { opacity: 0 });
    tl.to(trees, { scale: 1, duration: .6, stagger: .05, ease: 'back.out(1.6)' }, 's0')
      .to(fruits, { opacity: 1, duration: .2, stagger: .02 }, 's0+=.4')
      .to('.g-say', { opacity: 1, duration: .3 }, 's1')
      .to(trees, { scale: 1.12, duration: .5 }, 's1')
      .to('.g-say', { opacity: 0, duration: .2 }, 's2')
      .to('.g-advice', { opacity: 1, duration: .3 }, 's2+=.15')
      .to('.g-advice', { opacity: 0, duration: .2 }, 's3')
      .to(crowns, { fill: '#6B5A3A', duration: .6 }, 's3')
      .to(fruits, { y: 90, opacity: 0, duration: .6, stagger: .02, ease: 'power2.in' }, 's3')
      .to(trees, { scale: .9, rotation: i => (i % 2 ? 9 : -9), duration: .7 }, 's3')
      .to('.g-river', { opacity: .1, duration: .6 }, 's3');
  });

  pinStory('knowledge', (tl, end) => {
    const path = $('.k-path'), nodes = $$('.k-node'), qs = $$('.k-q');
    if (end) { qs.forEach(q => q.textContent = '!'); return; }
    gsap.set(nodes, { scale: 0, transformOrigin: 'center', transformBox: 'fill-box' });
    gsap.set(path, { opacity: 0 });
    tl.to(path, { opacity: 1, duration: .6 }, 's0')
      .to(nodes, { scale: 1, duration: .25, stagger: .3, ease: 'back.out(2)' }, 's1')
      .to(qs, { opacity: 0, duration: .15, stagger: .15 }, 's2')
      .call(() => qs.forEach(q => q.textContent = '!'), null, 's2+=.2')
      .call(() => qs.forEach(q => q.textContent = '؟'), null, 's2+=.19')
      .to(qs, { opacity: 1, fill: '#F0D58C', duration: .15, stagger: .15 }, 's2+=.25')
      .to('.k-node circle', { fill: '#16405C', duration: .4 }, 's2+=.25');
  });

  pinStory('power', (tl, end) => {
    if (end) { gsap.set('.p-mtn', { opacity: 1 }); return; }
    gsap.set('.p-wall', { scaleY: 0 });
    tl.to('.p-sun', { attr: { cx: 40, cy: 290 }, duration: .8, ease: 'power1.in' }, 's0')
      .to('.p-west', { opacity: 1, duration: .2 }, 's0+=.6')
      .set('.p-sun', { attr: { cx: 360, cy: 300 } }, 's1')
      .to('.p-sun', { attr: { cy: 230 }, duration: .6 }, 's1')
      .to('.p-east', { opacity: 1, duration: .2 }, 's1')
      .to('.p-people', { opacity: 1, duration: .3 }, 's1+=.2')
      .to('.p-people, .p-west, .p-east', { opacity: 0, duration: .2 }, 's2')
      .to('.p-sun', { attr: { cx: 200, cy: 90 }, duration: .4 }, 's2')
      .to('.p-mtn', { opacity: 1, duration: .3 }, 's2')
      .to('.p-wall', { scaleY: 1, duration: .6, ease: 'power2.out' }, 's2+=.2');
  });

  /* ---------- flip cards ---------- */
  $$('.event button').forEach(b => b.addEventListener('click', () => {
    const ev = b.closest('.event'); const open = ev.classList.toggle('is-open');
    b.setAttribute('aria-pressed', open);
  }));

  /* ---------- dam builder ---------- */
  const blocksG = $('.blocks'), gog = $('.gog');
  const cols = 5, rows = 13, bw = 20, bh = 20;
  let blocksHTML = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
    blocksHTML += `<rect class="blk" data-r="${r}" x="${150 + c * bw + 1}" y="${300 - (r + 1) * bh + 1}" width="${bw - 2}" height="${bh - 2}" rx="2" fill="#6F6A67"/>`;
  const resetDam = () => {
    blocksG.innerHTML = blocksHTML;
    gog.innerHTML = Array.from({ length: 7 }, (_, i) => `<circle cx="${175 + (i % 4) * 16}" cy="${200 + Math.floor(i / 4) * 18}" r="5"/>`).join('');
    gsap.set('.blk', { y: -340, opacity: 0 }); gsap.set('.copper', { opacity: 0, scaleY: 0 }); gsap.set(gog, { opacity: 0, x: 0 });
    gsap.set('.dam-result .ayah', { opacity: 0 });
  };
  resetDam();
  const damBtns = $$('.dam-steps button'); let damStep = 0;
  const D = reduced ? 0 : 1;
  const damActions = [
    () => gsap.to($$('.blk').filter(b => +b.dataset.r < 7), { y: 0, opacity: 1, duration: .5 * D, stagger: { each: .025 * D, from: 'random' }, ease: 'bounce.out' }),
    () => gsap.to($$('.blk').filter(b => +b.dataset.r >= 7), { y: 0, opacity: 1, duration: .5 * D, stagger: { each: .03 * D, from: 'start' }, ease: 'bounce.out' }),
    () => gsap.to('.blk', { fill: '#FF8A3D', duration: 1.2 * D, stagger: { each: .01 * D, from: 'end' }, onStart: () => blocksG.setAttribute('filter', 'url(#glow)') }),
    () => gsap.timeline()
      .to('.copper', { opacity: 1, scaleY: 1, duration: 1.1 * D, ease: 'power2.in' })
      .add(() => blocksG.removeAttribute('filter'))
      .to('.blk', { opacity: 0, duration: .3 * D })
      .set(gog, { opacity: 1, x: 0 })
      .to(gog, { y: -30, duration: .35 * D, yoyo: true, repeat: 3, ease: 'power1.out', stagger: .05 })
      .to(gog, { opacity: 0, duration: .4 * D })
      .to('.dam-result .ayah', { opacity: 1, duration: .8 * D }, '-=.2'),
  ];
  // gog sits *behind* the wall (rendered before mountains), so they only show trying to climb at the end
  damBtns.forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.step; if (i !== damStep) return;
    damActions[i]();
    b.classList.remove('is-next'); b.classList.add('is-done'); b.disabled = true;
    damStep++;
    if (damBtns[damStep]) { damBtns[damStep].disabled = false; damBtns[damStep].classList.add('is-next'); damBtns[damStep].focus({ preventScroll: true }); }
    else $('.dam-reset').classList.add('show');
    cursor && cursor.classList.remove('is-hover');
  }));
  $('.dam-reset').addEventListener('click', () => {
    damStep = 0; resetDam(); blocksG.removeAttribute('filter');
    damBtns.forEach((b, i) => { b.classList.remove('is-done', 'is-next'); b.disabled = i > 0; });
    damBtns[0].classList.add('is-next'); $('.dam-reset').classList.remove('show'); damBtns[0].focus();
  });

  /* ---------- memory quiz ---------- */
  const STORIES = T.stories;
  const tabsEl = $('.tabs'), slotsEl = $('.slots'), poolEl = $('.pool'), msgEl = $('.quiz-msg');
  const solved = new Set(); let cur = 0, next = 0;
  tabsEl.innerHTML = STORIES.map((s, i) => `<button class="tab" role="tab" aria-selected="${i === 0}" data-i="${i}" data-cursor="${T.cursorTab}"><span class="ok"></span>${s.name}</button>`).join('');
  const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b.join() === a.join() ? shuffle(a) : b; };
  const load = i => {
    cur = i; next = 0; const s = STORIES[i];
    $$('.tab').forEach(t => t.setAttribute('aria-selected', +t.dataset.i === i));
    slotsEl.className = 'slots' + (s.steps.length === 3 ? ' three' : '');
    slotsEl.innerHTML = s.steps.map((_, k) => `<div class="slot" data-n="${ar(k + 1)}"></div>`).join('');
    poolEl.innerHTML = shuffle(s.steps).map(w => `<button class="chip" data-cursor="${T.cursorChip}">${w}</button>`).join('');
    msgEl.textContent = '';
    if (!reduced) gsap.from('.chip', { y: 16, opacity: 0, duration: .5, stagger: .06, ease: 'power3.out' });
  };
  tabsEl.addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) load(+t.dataset.i); });
  poolEl.addEventListener('click', e => {
    const chip = e.target.closest('.chip'); if (!chip) return;
    const s = STORIES[cur];
    if (chip.textContent === s.steps[next]) {
      const idx = next, slot = slotsEl.children[idx];
      const a = chip.getBoundingClientRect(), b = slot.getBoundingClientRect();
      const ghost = chip.cloneNode(true); Object.assign(ghost.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', margin: 0, zIndex: 50, pointerEvents: 'none' });
      document.body.appendChild(ghost); chip.style.visibility = 'hidden';
      gsap.to(ghost, { left: b.left + (b.width - a.width) / 2, top: b.top + (b.height - a.height) / 2, duration: .5 * D, ease: 'power3.inOut', onComplete: () => {
        ghost.remove(); chip.remove(); slot.textContent = s.steps[idx]; slot.classList.add('filled');
        if (!reduced) gsap.fromTo(slot, { scale: .92 }, { scale: 1, duration: .4, ease: 'back.out(3)' });
      } });
      next++;
      cursor && cursor.classList.remove('is-hover');
      if (next === s.steps.length) {
        solved.add(cur); $$('.tab')[cur].classList.add('done');
        msgEl.textContent = solved.size === STORIES.length ? T.allDone : s.done;
      }
    } else {
      chip.classList.add('wrong');
      gsap.fromTo(chip, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)', onComplete: () => chip.classList.remove('wrong') });
      msgEl.textContent = T.wrong;
    }
  });
  load(0);

  // triggers were created before the pins added their spacing: re-order by position, then measure again
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  addEventListener('load', () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
})();
