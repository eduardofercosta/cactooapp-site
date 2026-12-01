// Cactoo site: the "try the cactus" stage, section entrances and the hero reveal.
(() => {
  const root = document.documentElement;
  requestAnimationFrame(() => root.classList.add('loaded'));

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
    okay: 'Um golinho não fazia mal a nenhum de nós.',
    thirsty: 'Eu sou um cacto e até eu bebo mais água que tu.',
    parched: 'Isto já não é sede, é um deserto. Água, por favor!',
    restless: 'Levanta-te. Eu não posso, mas tu podes.',
    sleepy: 'Há uma aranha a mudar-se para o meu braço…',
    asleep: 'Zzz… (levanta-te para me acordar)',
  };
  const names = {
    thriving: 'a florir', happy: 'feliz', okay: 'mais ou menos', thirsty: 'com sede',
    parched: 'a secar', restless: 'inquieto', sleepy: 'com sono', asleep: 'a dormir',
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
  const img = document.getElementById('cactus');
  const line = document.getElementById('line');
  const water = document.getElementById('water');
  const sitting = document.getElementById('sitting');
  const waterOut = document.getElementById('water-out');
  const sittingOut = document.getElementById('sitting-out');
  const moodOut = document.getElementById('mood');
  const bloom = document.getElementById('bloom');
  if (!stage || !water || !sitting) return;

  // Warm the cache so the swap is instant.
  Object.keys(moods).concat(['bloom']).forEach((k) => {
    const pre = new Image();
    pre.src = `img/cactus/${k === 'bloom' ? 'bloom' : 'state-' + k}.png`;
  });

  let current = '';
  function show(file, mood) {
    if (file === current) return;
    current = file;
    img.classList.add('swap');
    setTimeout(() => {
      img.src = `img/cactus/${file}.png`;
      img.alt = alts[mood] || alts.happy;
      img.classList.remove('swap');
    }, 120);
    stage.dataset.mood = mood;
    line.textContent = lines[mood];
    moodOut.textContent = `Estado: ${names[mood]}`;
  }

  function update() {
    const w = Number(water.value);
    const s = Number(sitting.value);
    waterOut.innerHTML = `${waterML[w]} <small>de 2000 ml</small>`;
    water.setAttribute('aria-valuetext', `${waterML[w]} ml de 2000 ml`);
    sittingOut.innerHTML = `${sittingMin[s]} min <small>sentado (limite de 45 min)</small>`;
    sitting.setAttribute('aria-valuetext', `${sittingMin[s]} minutos sentado`);
    const key = `w${w}-s${s}`;
    show(`state-${key}`, moods[key]);
  }

  water.addEventListener('input', update);
  sitting.addEventListener('input', update);
  bloom.addEventListener('click', () => {
    water.value = 4;
    sitting.value = 0;
    update();
    show('bloom', 'thriving');
  });

  // Section entrances: heading, then text, then picture.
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
      el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 6) * 75}ms`;
      el.classList.add('in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach((el) => io.observe(el));
})();
