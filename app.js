// Cactoo site: hero reveal, feature tabs, the "try the cactus" stage,
// the pricing switch, the lines carousel and section entrances.
(() => {
  // Version of the cactus images (set by bump-assets.sh), so browsers fetch new ones.
  const ART_V = '3f5be30d';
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
  // The app's own lines (CactusLines.swift).
  const lines = {
    thriving: 'Olha-me esta flor. Somos uma equipa imparável.',
    happy: 'Tudo verde por aqui. Continua assim.',
    thirsty: 'Eu sou um cacto e até eu bebo mais água que tu.',
    parched: 'Isto já não é sede, é um deserto. Água, por favor!',
    restless: 'Levanta-te. Eu não posso, mas tu podes.',
    sleepy: 'Se não te levantares, vou dormir uma sesta.',
    asleep: 'Zzz… (levanta-te para me acordar)',
  };
  const names = {
    thriving: 'A florir', happy: 'Feliz', thirsty: 'Com sede', parched: 'A secar',
    restless: 'Inquieto', sleepy: 'Com sono', asleep: 'A dormir',
  };
  const dots = {
    thriving: '#E0B53A', happy: '#3E7F52', thirsty: '#DE8D6C', parched: '#B25A39',
    restless: '#8A847A', sleepy: '#8A847A', asleep: '#5F5A53',
  };
  const alts = {
    thriving: 'O cacto verde, com uma flor no topo',
    happy: 'O cacto, verde e bem-disposto',
    thirsty: 'O cacto cor de oliva, com sede',
    parched: 'O cacto castanho e seco',
    restless: 'O cacto a afundar-se no vaso, com pó',
    sleepy: 'O cacto pequeno e cinzento, com olheiras e teias',
    asleep: 'O cacto a dormir no vaso',
  };
  const waterML = [0, 500, 1000, 1500, 2000];
  const sittingMin = [0, 30, 55, 80, 110];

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
    const warm = () => Object.keys(moods).forEach((k) => { new Image().src = `img/cactus/state-${k}.png?v=${ART_V}`; });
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
        img.src = `img/cactus/${file}.png?v=${ART_V}`;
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
      const s = Number(sitting.value);
      waterOut.textContent = `${waterML[w]} de 2000 ml`;
      water.setAttribute('aria-valuetext', `${waterML[w]} ml de 2000 ml`);
      sittingOut.textContent = `${sittingMin[s]} min`;
      sitting.setAttribute('aria-valuetext', `${sittingMin[s]} minutos sentado`);
      const key = `w${w}-s${s}`;
      show(`state-${key}`, moods[key]);
    };
    water.addEventListener('input', update);
    sitting.addEventListener('input', update);
    document.getElementById('bloom').addEventListener('click', () => {
      water.value = 4;
      sitting.value = 0;
      update();
      show('bloom', 'thriving');
    });
  }

  /* ---------- Pricing switch ---------- */
  const periods = {
    month: { price: '1,99 € <small>/mês</small>', note: 'Cancelas quando quiseres.', tag: 'Mensal' },
    year: { price: '9,99 € <small>/ano</small>', note: '7 dias grátis, depois cerca de 0,83 € por mês.', tag: 'Poupa 58%' },
  };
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
