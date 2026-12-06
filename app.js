// Cactoo site: hero reveal, feature tabs, the "try the cactus" stage,
// the pricing switch, the lines carousel and section entrances.
(() => {
  // Version of the cactus images (set by bump-assets.sh), so browsers fetch new ones.
  const ART_V = '1f8b989c';
  const root = document.documentElement;
  requestAnimationFrame(() => root.classList.add('loaded'));

  /* ---------- Feature tabs ---------- */
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  function select(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        select(tabs[e.key === 'Home' ? 0 : tabs.length - 1], true);
        return;
      }
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      select(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- Try the cactus ---------- */
  // Moods per render, exported by the app (SiteArtExporter): w = water step, s = sitting step.
  const moods = {
    'w0-s0': 'parched', 'w0-s1': 'parched', 'w0-s2': 'parched', 'w0-s3': 'sleepy', 'w0-s4': 'asleep',
    'w1-s0': 'parched', 'w1-s1': 'parched', 'w1-s2': 'parched', 'w1-s3': 'sleepy', 'w1-s4': 'asleep',
    'w2-s0': 'thirsty', 'w2-s1': 'thirsty', 'w2-s2': 'restless', 'w2-s3': 'sleepy', 'w2-s4': 'asleep',
    'w3-s0': 'happy', 'w3-s1': 'happy', 'w3-s2': 'restless', 'w3-s3': 'sleepy', 'w3-s4': 'asleep',
    'w4-s0': 'happy', 'w4-s1': 'happy', 'w4-s2': 'restless', 'w4-s3': 'sleepy', 'w4-s4': 'asleep',
  };
  // Words for this page's language (i18n/<lang>.json, written into the page by build.py).
  const t = JSON.parse(document.getElementById('i18n')?.textContent || '{}');
  const { lines = {}, names = {}, alts = {}, fmt = {}, periods = {} } = t;
  const num = new Intl.NumberFormat(root.lang || 'en');
  const fill = (template, values) => (template || '').replace(/\{(\w+)\}/g, (_, k) => values[k]);
  const dots = {
    thriving: '#E0B53A', happy: '#3E7F52', thirsty: '#DE8D6C', parched: '#B25A39',
    restless: '#8A847A', sleepy: '#8A847A', asleep: '#5F5A53',
  };
  const waterML = [0, 500, 1000, 1500, 2000];
  // The sitting slider runs from "sitting for ages" (left) to "just stood up" (right),
  // so both sliders make the cactus happier to the right.
  const sittingMin = [110, 80, 55, 30, 0];
  const fillTrack = (input) => input.style.setProperty('--p', `${(Number(input.value) / Number(input.max)) * 100}%`);

  const stage = document.getElementById('stage');
  const water = document.getElementById('water');
  const sitting = document.getElementById('sitting');
  if (stage && water && sitting) {
    const img = document.getElementById('cactus');
    const line = document.getElementById('line');
    const moodOut = document.getElementById('mood');
    const moodDot = document.getElementById('mood-dot');
    const waterOut = document.getElementById('water-out');
    const sittingOut = document.getElementById('sitting-out');

    // Fetch the other states only when the stage gets near the screen.
    const warm = () => Object.keys(moods).forEach((k) => { new Image().src = `/img/cactus/state-${k}.png?v=${ART_V}`; });
    if ('IntersectionObserver' in window) {
      const near = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { warm(); near.disconnect(); }
      }, { rootMargin: '600px 0px' });
      near.observe(stage);
    } else {
      warm();
    }

    let current = '';
    const show = (file, mood) => {
      if (file === current) return;
      current = file;
      img.classList.add('swap');
      setTimeout(() => {
        img.src = `/img/cactus/${file}.png?v=${ART_V}`;
        img.alt = alts[mood];
        img.classList.remove('swap');
      }, 110);
      stage.dataset.mood = mood;
      line.textContent = lines[mood];
      moodOut.textContent = names[mood];
      moodDot.style.background = dots[mood];
    };
    const update = () => {
      const w = Number(water.value);
      const v = Number(sitting.value);
      const s = 4 - v;
      const minutes = sittingMin[v];
      const amounts = { ml: num.format(waterML[w]), max: num.format(2000), min: num.format(minutes) };
      waterOut.textContent = fill(fmt.water, amounts);
      water.setAttribute('aria-valuetext', fill(fmt.water_aria, amounts));
      sittingOut.textContent = minutes ? fill(fmt.sit, amounts) : fmt.sit_now;
      sitting.setAttribute('aria-valuetext', minutes ? fill(fmt.sit_aria, amounts) : fmt.sit_now_aria);
      fillTrack(water);
      fillTrack(sitting);
      const key = `w${w}-s${s}`;
      show(`state-${key}`, moods[key]);
    };
    water.addEventListener('input', update);
    sitting.addEventListener('input', update);
    document.getElementById('bloom').addEventListener('click', () => {
      water.value = 4;
      sitting.value = 4;
      update();
      show('bloom', 'thriving');
    });
  }

  /* ---------- Pricing switch ---------- */
  const switchBtns = document.querySelectorAll('.switch button');
  switchBtns.forEach((btn) => btn.addEventListener('click', () => {
    switchBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const p = periods[btn.dataset.period];
    document.getElementById('plan-price').innerHTML = p.price;
    document.getElementById('plan-note').textContent = p.note;
    document.getElementById('plan-tag').textContent = p.tag;
  }));

  /* ---------- Lines carousel ---------- */
  const scroller = document.getElementById('scroller');
  document.querySelectorAll('.scroll-btns button').forEach((btn) => btn.addEventListener('click', () => {
    const card = scroller.querySelector('.quote');
    const step = card ? card.getBoundingClientRect().width + 16 : 300;
    scroller.scrollBy({ left: step * Number(btn.dataset.dir), behavior: 'smooth' });
  }));

  /* ---------- Section entrances ---------- */
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = Array.from(el.parentElement.querySelectorAll(':scope > .reveal'));
      el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 6) * 70}ms`;
      el.classList.add('in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  items.forEach((el) => io.observe(el));
})();
