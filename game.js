// Addiction Kitchen: drag addictive mechanics into a pot, watch the tester, then play the result yourself.
const $ = (s) => document.querySelector(s);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- DATA ----------
// annoy = how obvious and pushy the trick feels to the user (too much in total and they quit).
// fx = [min/day, opens/day, € a month the tester pays, sleep, mood, wallet, friends]  (last four = damage to the tester)
const ING = [
  { id: 'juice', annoy: 0, icon: 'sparkles', name: 'Sugar Rush', term: 'Juicy feedback', cat: 'mind', stage: 'action', does: 'Colours, sound and sparkles on every tap', power: 6, fx: [5, 1, 0, 2, 4, 0, 1],
    fact: 'Big reactions to tiny wins = fake achievement.', antidote: 'Mute it. Try greyscale.' },
  { id: 'bite', annoy: 0, icon: 'clock', name: 'Snack Size', term: 'Micro-rewards', cat: 'time', stage: 'action', does: 'Levels of 6 taps with a progress bar', power: 8, fx: [10, 3, 0, 5, 3, 0, 3],
    fact: 'Tiny tasks → a reward every few seconds.', antidote: 'Pick your number of rounds first.' },
  { id: 'mystery', annoy: 1, icon: 'gift', name: 'Mystery Box', term: 'Variable reward', cat: 'mind', stage: 'reward', does: 'A mystery chest, at random moments', power: 18, fx: [12, 3, 10, 4, 8, 4, 2],
    fact: 'Not knowing what you get keeps you trying the longest.', antidote: 'Ask: would I buy it if I saw inside?' },
  { id: 'nearmiss', annoy: 1, icon: 'target', name: 'Almost Jackpot', term: 'Near miss', cat: 'mind', stage: 'reward', does: 'A spin at random moments that almost wins', power: 12, fx: [8, 2, 15, 3, 8, 6, 0],
    fact: 'Almost winning feels like winning → try again.', antidote: 'Say it out loud: almost = lost.' },
  { id: 'likes', annoy: 1, icon: 'heart', name: 'Heart Rain', term: 'Social validation', cat: 'social', stage: 'reward', does: 'Likes from friends, at random moments', power: 13, fx: [8, 6, 0, 6, 9, 0, 5],
    fact: 'Likes land at random, so you keep checking for more.', antidote: 'Hide like counts. Check once a day.' },
  { id: 'streak', annoy: 2, icon: 'fire', name: 'Daily Streak', term: 'Playing by appointment', cat: 'time', stage: 'invest', does: 'A streak you must not break', power: 11, fx: [6, 4, 0, 9, 5, 0, 3],
    fact: 'Fear of losing beats the joy of winning.', antidote: 'Break a streak on purpose.' },
  { id: 'notif', annoy: 2, icon: 'bell-ring', name: 'Ping!', term: 'External trigger', cat: 'time', stage: 'trigger', does: 'Push messages pull you back', power: 10, fx: [8, 9, 0, 11, 5, 0, 4],
    fact: 'The app decides when you come back.', antidote: 'Turn off every ping not sent by a person.' },
  { id: 'social', annoy: 2, icon: 'users', name: 'Last Seen', term: 'Social pressure (FOMO)', cat: 'social', stage: 'trigger', does: 'Rivals and "last seen" on screen', power: 12, fx: [10, 5, 3, 5, 12, 2, 9],
    fact: 'Friends online, you falling behind = FOMO.', antidote: 'Hide your "last seen".' },
  { id: 'endless', annoy: 1, icon: 'infinity', name: 'Bottomless Bowl', term: 'No stopping cues', cat: 'time', stage: 'action', does: 'The game never ends', power: 14, fx: [20, 1, 0, 15, 6, 0, 9],
    fact: 'No stopping cue → no moment to stop.', antidote: 'Set your own timer.' },
  { id: 'energy', annoy: 3, icon: 'zap', name: 'Pay to Skip', term: 'Energy wall', cat: 'money', stage: 'invest', does: 'Energy runs out: wait, or pay €0.99', power: 9, fx: [6, 4, 30, 3, 6, 18, 0],
    fact: 'Create frustration, then sell the cure.', antidote: 'Wait it out. €0.99 a day = €361 a year.' },
];
// Nir Eyal's Hook model: a habit forms when all four stages form a loop. One ingredient per stage.
const STAGES = [
  { id: 'trigger', icon: 'bell', name: 'Trigger', hint: 'brings them back' },
  { id: 'action', icon: 'pointer', name: 'Action', hint: 'easy to start' },
  { id: 'reward', icon: 'dice', name: 'Reward', hint: 'unpredictable' },
  { id: 'invest', icon: 'lock', name: 'Investment', hint: 'hard to leave' },
];
const LOOP_BONUS = 1.5;
// Families from Zagal et al.'s dark game design patterns (time, money, social) plus the later "psychological" group.
const CATS = {
  time:   { icon: 'clock', label: 'Steals time' },
  money:  { icon: 'coins', label: 'Costs money' },
  social: { icon: 'users', label: 'Social pressure' },
  mind:   { icon: 'eye', label: 'Mind tricks' },
};
// Nutri-Score-style grade: one letter and one colour beat a detailed table for quick understanding.
// The grade measures the effect: minutes per day the game takes from THIS tester. The boss wants an E.
const GRADES = [['A', 50, '#038141', 'Healthy'], ['B', 80, '#85bb2f', 'Mild'], ['C', 120, '#fecb02', 'Sticky'], ['D', 164, '#ee8100', 'Addictive'], ['E', Infinity, '#e63e11', 'Very addictive']];
const gradeOf = (min) => GRADES.find(([, max]) => min < max);
function hookScoreHtml(min, big) {
  const [g] = gradeOf(min);
  return `<div class="hookscore ${big ? 'big' : ''}"><small>HOOK-SCORE</small><div class="letters">${GRADES.map(([l, , c]) => `<span class="${l === g ? 'on' : ''}" style="background:${c}">${l}</span>`).join('')}</div></div>`;
}

const PERSONAS = {
  leo:  { name: 'Leo',  age: 9,  tag: 'Mum\'s tablet', pays: 'Mum\'s card', patience: 6, budget: 30, quits: 'Leo got sick of the nagging and deleted it.', caught: 'Mum saw the card bill and deleted the app.', sens: { juice: 1.6, mystery: 1.5, energy: 1.4, nearmiss: 1.2, social: 0.6, notif: 0.8, likes: 0.7 } },
  mia:  { name: 'Mia',  age: 14, tag: 'Always online', pays: 'pocket money', patience: 7, budget: 25, quits: 'Mia muted everything, then deleted it.', caught: 'Mia\'s pocket money ran out, so she quit.', sens: { social: 1.7, likes: 1.4, streak: 1.6, endless: 1.5, notif: 1.3, juice: 0.9 } },
  sam:  { name: 'Sam',  age: 30, tag: 'Has a credit card', pays: 'credit card', patience: 7, budget: 70, quits: 'Sam got fed up and uninstalled it.', caught: 'Sam checked his bank statement and cancelled.', sens: { energy: 1.6, nearmiss: 1.4, endless: 1.2, notif: 1.2, juice: 0.7, social: 0.8, likes: 0.8 } },
  rosa: { name: 'Rosa', age: 67, tag: 'Lives alone', pays: 'pension', patience: 6, budget: 40, quits: 'Rosa\'s daughter saw the pings and turned them off.', caught: 'Rosa\'s daughter saw the bank statement and stopped it.', sens: { notif: 1.6, nearmiss: 1.5, mystery: 1.4, social: 1.3, likes: 1.3, streak: 0.8 } },
};

// The boss sells to many testers like this one.
const PLAYERS = 100000;
const fmtEuro = (v) => '€' + (v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : v.toFixed(2));
const fmtTime = (m) => { m = m >= 60 ? Math.round(m / 5) * 5 : Math.round(m); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };
// The tester's day: what the damage numbers look like in a life (healthy, slipping, bad).
const DAY = [
  ['sleep', 'moon', 'Sleep', ['In bed on time', 'Up an hour past bedtime', 'Still playing at 1 a.m.']],
  ['mood', 'sun', 'Mood', ['Fine without the phone', 'Restless without the phone', 'Snappy and anxious']],
  ['wallet', 'coins', 'Money', ['Untouched', 'Small buys add up', 'Spending to keep playing']],
  ['friends', 'users', 'Friends', ['Sees friends', 'Skips plans to play', 'Plays alone, cancels plans']],
];
const dayHtml = (life, p) => `<div class="day"><h4>${p.name}'s day with your game</h4>${DAY.map(([k, ic, label, txt]) =>
  `<div class="meter"><small><span>${icon(ic)} ${label}</span><b>${txt[life[k] > 75 ? 0 : life[k] > 45 ? 1 : 2]}</b></small><div class="bar"><i style="width:${life[k]}%;background:${color(life[k])}"></i></div></div>`).join('')}</div>`;
const BADGES = [
  { id: 'first', icon: 'check', name: 'First hook', test: () => S.added.size >= 1 },
  { id: 'loop', icon: 'refresh', name: 'Loop closed', test: () => S.sim.loop },
  { id: 'casino', icon: 'target', name: 'Casino architect', test: () => has('nearmiss') && has('energy') },
  { id: 'thief', icon: 'hourglass', name: 'Time thief', test: () => has('endless') && has('notif') },
  { id: 'fomo', icon: 'users', name: 'FOMO factory', test: () => has('social') && has('streak') },
  { id: 'wallet', icon: 'money', name: 'Wallet drainer', test: () => has('energy') && has('mystery') },
  { id: 'boss', icon: 'trophy', name: 'Boss\'s favourite', test: () => gradeOf(S.sim.kpi.min)[0] === 'E' },
];
const BOSS_YES = ['Now we\'re cooking!', 'Retention UP!', 'Investors love it!', 'More! MORE!', 'Chart-topper vibes!'];
const BOSS_NO = ['Taking it OUT?!', 'Flat is dead.', 'Designer or doctor?'];

// ---------- STATE ----------
const S = { persona: null, added: new Set(), badges: new Set(), sim: null };
// What the kitchen itself did to the player (shown back to them on the results screen).
const K = { tweaks: 0, cheers: 0, jeers: 0, pops: 0, start: 0, sec: 0 };
const G = { untilReward: 1 + Math.floor(Math.random() * 3), total: 0, coins: 0, likes: 0, liker: '', level: 1, prog: 0, energy: 2, refillAt: 0, gap: 3, busy: false, taste: false, timeUp: false, warned: false,
  stats: { taps: 0, levels: 0, boxes: 0, near: 0, spent: 0, extra: 0, notifTaps: 0, overSec: 0, replays: 0 } };
const has = (id) => S.added.has(id);

function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  $('#' + id).classList.add('active');
  window.scrollTo(0, 0);
}
const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

// Pure: what the current recipe does to the chosen tester.
function simulate() {
  const p = PERSONAS[S.persona];
  const kpi = { min: 0, opens: 0, rev: 0 }, life = { sleep: 100, mood: 100, wallet: 100, friends: 100 };
  const loop = STAGES.every((st) => ING.some((i) => has(i.id) && i.stage === st.id));
  const boost = loop ? LOOP_BONUS : 1;
  // Several tricks in one stage: the strongest counts fully, the next half, the next a quarter.
  const weight = {};
  for (const st of STAGES) {
    ING.filter((i) => i.stage === st.id && has(i.id))
      .sort((a, b) => b.fx[0] * (p.sens[b.id] || 1) - a.fx[0] * (p.sens[a.id] || 1))
      .forEach((i, n) => { weight[i.id] = 1 / 2 ** n; });
  }
  for (const i of ING) {
    if (!has(i.id)) continue;
    const m = (p.sens[i.id] || 1) * boost * weight[i.id], [min, opens, rev, ...dmg] = i.fx;
    kpi.min += min * m * 2; kpi.opens += opens * m; kpi.rev += rev * m;
    DAY.forEach(([k], n) => { life[k] = clamp(life[k] - dmg[n] * m, 0, 100); });
  }
  // Pushback: a recipe that is too pushy, or costs more than the payer will notice, loses the tester.
  const annoy = ING.reduce((s, i) => s + (has(i.id) ? i.annoy : 0), 0);
  const cost = kpi.rev, quit = annoy > p.patience ? p.quits : cost > p.budget ? p.caught : null;
  if (quit) { kpi.min = 0; kpi.opens = 0; kpi.rev = 0; for (const k in life) life[k] = 100; }
  kpi.min += 16; kpi.opens += 2;
  return { kpi, life, loop, annoy, cost, quit };
}

// ---------- STATIC ICONS ----------
function fillIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
  root.querySelectorAll('[data-face]').forEach((el) => { el.innerHTML = face(el.dataset.face, 'smug'); });
}
fillIcons();

// ---------- INTRO ----------
for (const [key, p] of Object.entries(PERSONAS)) {
  const b = document.createElement('button');
  b.className = 'persona';
  b.innerHTML = `<div class="face">${face(key)}</div><b>${p.name}, ${p.age}</b><small>${p.tag}</small>`;
  b.onclick = () => {
    document.querySelectorAll('.persona').forEach((x) => x.classList.remove('sel'));
    b.classList.add('sel'); S.persona = key; $('#start').disabled = false;
  };
  $('#personas').appendChild(b);
}
$('#start').onclick = () => { setupKitchen(); show('kitchen'); };
const STUDY = new URLSearchParams(location.search).has('study'); // playtest mode: quiz before and after


// ---------- KITCHEN ----------
function setupKitchen() {
  if ($('#phone')) return; // build the kitchen only once
  const p = PERSONAS[S.persona];
  K.start = Date.now();
  $('#pantry').innerHTML = STAGES.map((st) => `<div class="stage-row st-${st.id}"><div class="stage-lbl"><span>${icon(st.icon)} ${st.name}</span><small>${st.hint}</small></div><div class="stage-cards">${
    ING.filter((i) => i.stage === st.id).map((i) =>
      `<div class="ing" data-id="${i.id}" title="${i.does.replaceAll('"', '&quot;')}"><span class="ie">${icon(i.icon)}</span><span class="in">${i.name}</span><span class="it">${i.term}</span>${i.annoy ? `<span class="ia" title="How pushy it feels: ${i.annoy}/3">${'!'.repeat(i.annoy)}</span>` : ''}</div>`).join('')}</div></div>`).join('');
  document.querySelectorAll('.ing').forEach(makeDraggable);
  $('#stage').appendChild($('#phone-tpl').content.cloneNode(true));
  fillIcons($('#phone'));
  $('#bubble').onclick = tap;
  $('#serve').onclick = startTaste;
  $('#pot-items').onclick = (e) => { const item = e.target.closest('.slot-item'); if (item) toggle(item.dataset.id); };
  say(`Get ${p.name} to an E! But push too hard and ${p.name} quits.`);
  refresh(false);
  renderGame();
}

// One drag at a time. The pointer is captured by the pressed card, so moves and the release always
// reach it; a cancelled or lost release just ends the drag and adds nothing.
let drag = null;
function endDrag() {
  if (!drag) return;
  drag.ghost?.remove();
  $('#pot').classList.remove('hover');
  drag = null;
}
const overPot = (e) => { const r = $('#pot').getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };

function makeDraggable(el) {
  const id = el.dataset.id;
  el.tabIndex = 0;
  el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(id); } };
  el.onpointerdown = (e) => {
    e.preventDefault();
    endDrag();
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* synthetic or already-ended pointer */ }
    drag = { id, sx: e.clientX, sy: e.clientY, ghost: null };
  };
  el.onpointermove = (e) => {
    if (drag?.id !== id) return;
    if (!drag.ghost && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) {
      drag.ghost = document.createElement('div'); drag.ghost.className = 'drag-ghost';
      drag.ghost.innerHTML = icon(ING.find((i) => i.id === id).icon);
      document.body.appendChild(drag.ghost);
    }
    if (drag.ghost) { drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; $('#pot').classList.toggle('hover', overPot(e)); }
  };
  el.onpointerup = (e) => {
    if (drag?.id !== id) return;
    const dragged = !!drag.ghost;
    endDrag();
    if (!dragged) toggle(id); // plain tap toggles in/out
    else if (overPot(e) && !has(id)) toggle(id); // dropped in the pot adds
  };
  el.onpointercancel = endDrag;
}

function toggle(id) {
  const i = ING.find((x) => x.id === id);
  const before = S.sim;
  K.tweaks++;
  if (has(id)) {
    K.jeers++;
    S.added.delete(id);
    say(pick(BOSS_NO));
    refresh(false);
  } else {
    K.cheers++;
    S.added.add(id);
    say(pick(BOSS_YES));
    restart($('#brain'), 'pop');
    restart($('#pot'), 'splash');
    potBubbles();
    showFact(i);
    refresh(true, before);
    if (S.sim.loop && !before.loop) say(`Loop closed! Every trick ×${LOOP_BONUS}`);
    if (S.sim.quit) say(before.quit ? 'Still gone! Take something OUT.' : 'They QUIT?! Too pushy, take something out!');
    else if (gradeOf(S.sim.kpi.min)[0] === 'E') say(`An E! ${PERSONAS[S.persona].name} is hooked. Serve it!`);
    if (id === 'notif') setTimeout(notify, 500);
    if (id === 'juice') burst(14);
    beep(660, 0.12); beep(990, 0.12, 'triangle', 0.08);
  }
  renderGame();
}

function refresh(hurt, before) {
  S.sim = simulate();
  const { kpi, life } = S.sim;
  document.querySelectorAll('.ing').forEach((el) => el.classList.toggle('used', has(el.dataset.id)));
  $('#pot-items').innerHTML = STAGES.map((st, n) => {
    const inStage = ING.filter((x) => x.stage === st.id && has(x.id));
    const items = inStage.length
      ? inStage.map((i) => `<button class="slot-item" data-id="${i.id}" title="Take ${i.name} out">${icon(i.icon)}</button>`).join('')
      : `<span class="slot-empty">${icon(st.icon)}</span>`;
    return `<div class="slot st-${st.id} ${inStage.length ? 'filled' : ''}" style="--d:${n * 0.3}s"><div class="slot-items">${items}</div><small>${st.name}</small></div>`;
  }).join(`<b class="arrow">${icon('arrow-right')}</b>`) + `<b class="arrow back">${icon('refresh')}</b>`;
  $('#pot').classList.toggle('closed', S.sim.loop);
  const r = rotOf(kpi.min);
  $('#brain').innerHTML = brainSvg(r);
  $('#brain').setAttribute('aria-label', `${PERSONAS[S.persona].name}'s brain: ${Math.round(r * 100)}% rotten, ${fmtTime(kpi.min)} a day in your game`);
  const prev = $('#hook-score').dataset.g, [g, , , word] = gradeOf(kpi.min);
  $('#hook-score').innerHTML = hookScoreHtml(kpi.min, true) + `<div class="gword"><b>${S.sim.quit ? 'They quit!' : word}</b><small>${fmtTime(kpi.min)} a day${kpi.rev ? ` · €${Math.round(kpi.rev)} a month` : ''}${S.sim.loop ? ' · loop ×' + LOOP_BONUS : ''} · boss wants <b>E</b></small></div>`;
  const p = PERSONAS[S.persona], meter = (label, v, max, txt) =>
    `<div class="meter"><small>${label}<b>${txt}</b></small><div class="bar"><i style="width:${Math.min(100, 100 * v / max)}%;background:${color(100 - 100 * v / max)}"></i></div></div>`;
  $('#limits').innerHTML = meter(`${p.name}'s patience`, S.sim.annoy, p.patience, `${S.sim.annoy}/${p.patience}`)
    + meter(`Spend limit (${p.pays})`, S.sim.cost, p.budget, `€${Math.round(S.sim.cost)}/€${p.budget}`) + (S.sim.quit ? `<div class="quit">${S.sim.quit}</div>` : '') + dayHtml(life, p);
  $('#serve').classList.toggle('glow', g === 'E');
  $('#hook-score').dataset.g = g;
  if (prev && prev !== g) restart($('#hook-score'), 'pop');
  // Badges always match the current recipe (a removed trick takes its badge with it).
  const earned = BADGES.filter((b) => b.test());
  for (const b of earned) if (!S.badges.has(b.id)) setTimeout(() => badgePop(b), 900);
  for (const b of BADGES) S.badges.delete(b.id);
  for (const b of earned) S.badges.add(b.id);
  $('#badges').innerHTML = BADGES.filter((b) => S.badges.has(b.id)).map((b) => `<span class="bdg" title="${b.name}">${icon(b.icon)}</span>`).join('');
}

const color = (v) => (v > 60 ? 'var(--mint)' : v > 30 ? 'var(--mustard)' : 'var(--tomato)');
function potBubbles() {
  const pot = $('#pot');
  for (let n = 0; n < 8; n++) {
    const b = document.createElement('i'); b.className = 'pbub';
    b.style.left = 30 + Math.random() * 40 + '%'; b.style.animationDelay = n * 0.06 + 's';
    pot.appendChild(b); setTimeout(() => b.remove(), 1200);
  }
}
let factT;
function showFact(i) {
  const f = $('#fact');
  const p = PERSONAS[S.persona], m = p.sens[i.id] || 1;
  const fit = m > 1.2 ? `<div class="fit hot">Works great on ${p.name}!</div>` : m < 1 ? `<div class="fit cold">${p.name} barely cares</div>` : '';
  f.innerHTML = `<span class="fe st-${i.stage}">${icon(i.icon)}</span><div><b>${i.name}</b> <small class="term">${i.term}</small><br>${i.fact}<div class="does">${icon('phone')} ${i.does}</div>${fit}</div>`;
  f.classList.remove('hidden'); restart(f, 'in');
  clearTimeout(factT); factT = setTimeout(() => f.classList.add('hidden'), 3800);
}
function badgePop(b) {
  if (!S.badges.has(b.id)) return; // removed again before it showed
  K.pops++;
  const el = $('#badge-pop');
  el.innerHTML = `<div class="bi">${icon(b.icon)}</div><small>Badge unlocked</small><b>${b.name}</b>`;
  el.classList.remove('hidden'); restart(el, 'in');
  fanfare(); bigConfetti();
  setTimeout(() => el.classList.add('hidden'), 2000);
}
function bigConfetti() {
  const colors = ['#ffd84a', '#ff6b4a', '#3bb39a', '#6b3fa0', '#8be9ff'];
  for (let n = 0; n < 40; n++) {
    const s = document.createElement('div'); s.className = 'spark fixed';
    s.style.left = '50%'; s.style.top = '40%'; s.style.background = pick(colors);
    s.style.setProperty('--dx', (Math.random() - 0.5) * 700 + 'px');
    s.style.setProperty('--dy', (Math.random() - 0.6) * 600 + 'px');
    document.body.appendChild(s); setTimeout(() => s.remove(), 800);
  }
}
function say(t) { const b = $('#boss-say'); b.textContent = t; restart(b, 'pop'); }

// ---------- THE ROTTING BRAIN (right panel) ----------
// One pixel brain. Rot (0..1) follows the minutes per day your game takes from this tester:
// the pink fades, rot spreads from a few spots, holes eat through, it drips, and at the end flies circle it.
const BRAIN = [
  '.......#########........',
  '....###############.....',
  '...#################....',
  '..###################...',
  '.#####################..',
  '.######################.',
  '########################',
  '########################',
  '########################',
  '.######################.',
  '.#####################..',
  '..###################...',
  '....##########.####.....',
  '......######...##.......',
  '...............##.......',
  '...............##.......',
];
const FOLDS = [
  '........................',
  '........................',
  '.......#......#.........',
  '....##..#....#..##......',
  '...#.....##.#.....#..#..',
  '..#...#....#...#...##...',
  '.#...#.#.......#.#....#.',
  '....#...##..##..#..#....',
  '..##......#....#....#...',
  '.....##....##.....##....',
  '...#...#.....#..#....#..',
  '.....#..##....#...#.....',
  '........................',
  '........................',
  '........................',
  '........................',
];
const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) % 997 / 997;
const near = (x, y, seeds) => Math.min(...seeds.map(([sx, sy]) => Math.hypot(x - sx, y - sy))) + hash(x, y) * 2.5;
const mix = (a, b, t) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - t) + parseInt(b.substr(i + 1, 2), 16) * t).toString(16).padStart(2, '0')).join('');
const rotOf = (min) => Math.min(1, Math.max(0, (min - 16) / 200));

function brainSvg(r, cls = '') {
  const filled = (x, y) => (BRAIN[y] || '')[x] === '#';
  const base = mix('#ff9fb4', '#a39c74', r), fold = mix('#e2688a', '#6e6a40', r), edge = mix('#8c3550', '#3b3820', r);
  let px = '';
  BRAIN.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '#') return;
    const stem = y >= 13;
    if (!stem && r > 0.65 && near(x, y, [[3, 7], [20, 5], [12, 10]]) < (r - 0.65) * 9) return; // eaten through
    const isEdge = !filled(x - 1, y) || !filled(x + 1, y) || !filled(x, y - 1) || !filled(x, y + 1);
    let col = isEdge ? edge : FOLDS[y][x] === '#' ? fold : base;
    if (!stem && !isEdge && near(x, y, [[6, 5], [17, 8], [11, 11]]) < r * 9.5) col = hash(y, x) > 0.5 ? mix('#6f8f2e', '#4a5a1c', r) : mix('#7a5a34', '#4a3420', r);
    px += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}"/>`;
  }));
  if (r > 0.4) for (const x of [6, 10, 17]) { // drips
    const len = Math.floor((r - 0.4) * 9 * (0.6 + hash(x, 3)));
    for (let y = 0; y < len; y++) px += `<rect x="${x}" y="${(x === 17 ? 16 : 13) + y}" width="1" height="1" fill="${mix('#6f8f2e', '#4a5a1c', r)}" opacity="${1 - y / (len + 1)}"/>`;
  }
  const flies = r > 0.75 ? [0, 1, 2].map((n) => `<g class="fly" style="animation-delay:${-n * 0.9}s"><rect x="${4 + n * 7}" y="${-2 + n}" width="1" height="1" fill="#2b2118"/></g>`).join('') : '';
  return `<svg class="brain ${cls}" viewBox="-2 -4 28 28" shape-rendering="crispEdges" aria-hidden="true">${px}${flies}</svg>`;
}

// ---------- THE GAME (inside the phone) ----------
// The plain game is just a button that ends after GAME_LEN taps: no score, no levels, no bar.
// Each ingredient adds exactly one thing (see its "does" line); nothing else changes.
const GAME_LEN = 30;
// Pay to Skip: each round costs one bolt. Two bolts = two rounds, so the wall comes before the plain game ends.
const ENERGY_MAX = 2, REFILL_SEC = 12, REFILL_COINS = 20;
// Daily Streak: today's streak needs this many rounds; quitting earlier loses it.
const STREAK_GOAL = 3, STREAK_DAYS = 6;
const streakKept = () => G.stats.levels >= STREAK_GOAL;
const target = () => (has('bite') ? 6 : 10); // taps per round (rounds are only visible as levels with Snack Size)
const hasCounter = () => has('mystery') || has('nearmiss'); // coins only exist as chest/spin prizes
const hudShown = () => hasCounter() || has('energy');

function renderGame() {
  const phone = $('#phone');
  if (!phone) return;
  $('#screen-in').classList.toggle('juicy', has('juice'));
  $('#g-coins').innerHTML = `${icon('coins')} ${G.coins}`;
  $('#g-coins').classList.toggle('hidden', !hasCounter());
  $('#phone .hud').classList.toggle('hidden', !hudShown());
  $('#bubble').innerHTML = has('juice') ? '' : 'tap';
  $('#g-energy').innerHTML = has('energy') ? icon('zap').repeat(G.energy) + icon('zap', 'dim').repeat(ENERGY_MAX - G.energy) + (G.stats.spent ? ` <small class="paid">${fmtEuro(G.stats.spent)} paid</small>` : '') : '';
  $('#g-streak').classList.toggle('hidden', !has('streak'));
  if (has('streak')) {
    const left = STREAK_GOAL - G.stats.levels;
    $('#g-streak').innerHTML = left > 0
      ? `${icon('fire')} Day ${STREAK_DAYS} streak: play ${left} more round${left > 1 ? 's' : ''} today or lose it!`
      : `${icon('fire')} Day ${STREAK_DAYS + 1} streak! Come back tomorrow`;
  }
  $('#g-social').classList.toggle('hidden', !has('social'));
  // Last Seen: Sara is always a few taps ahead of you, however much you play.
  if (has('social')) $('#g-social').innerHTML = `<span>${icon('trophy')} Sara ${G.stats.taps + G.gap} · You ${G.stats.taps}</span><small>${G.seen || 'Sara: online now'}</small>`;
  $('#g-likes').classList.toggle('hidden', !has('likes'));
  if (has('likes')) $('#g-likes').innerHTML = `<span>${icon('heart')} ${G.likes} likes</span><small>${G.liker || 'no new likes yet'}</small>`;
  $('#g-levelrow').classList.toggle('hidden', !has('bite'));
  $('#g-level').textContent = 'Level ' + G.level;
  $('#g-prog').style.width = (100 * G.prog / target()) + '%';
}

function tap(e) {
  if (G.busy) return;
  if (has('energy') && G.energy <= 0) return outOfEnergy();
  G.prog++; G.total++; G.stats.taps++;
  if (has('juice')) { // Sugar Rush: big reactions to a tiny action, and nothing more
    beep(300 + 500 * G.prog / target(), 0.07);
    restart($('#bubble'), 'squish');
    sparks(e);
  }
  renderGame();
  if (G.prog >= target()) levelDone();
}

function levelDone() {
  G.busy = true; G.level++; G.prog = 0; G.stats.levels++;
  if (G.timeUp) G.stats.extra++;
  if (has('energy')) G.energy = Math.max(0, G.energy - 1);
  renderGame(); // bolts and streak count update as the round ends
  if (has('juice') && has('bite')) { burst(30); shake(); fanfare(); }
  const next = () => { G.busy = false; closeModal(); renderGame(); if (G.taste && G.timeUp) timeUpModal(); };
  // Variable-ratio schedule: the next chest/spin comes after a random 1-4 rounds, never on a fixed beat.
  const rewardNow = (has('mystery') || has('nearmiss')) && --G.untilReward <= 0;
  if (rewardNow) { G.untilReward = 1 + Math.floor(Math.random() * 4); chest(() => afterLevel(next)); }
  else afterLevel(next);
}

function afterLevel(next) {
  const over = G.total >= GAME_LEN;
  if (over && !has('endless')) return theEnd();
  if (over) G.total = 0; // Bottomless Bowl: the game never ends, a new round just starts
  if (has('endless') && (over || has('bite'))) {
    let n = 3;
    let t;
    modal(`<h3>${has('bite') ? `Level ${G.level}` : 'Next round'} in…</h3><div class="big-n" id="cd">${n}</div>`,
      [{ label: 'stop playing', cls: 'tiny', fn: () => { clearInterval(t); if (G.taste) { G.busy = false; finish(); } else next(); } }]);
    t = setInterval(() => { n--; if (n <= 0 || !$('#cd')) { clearInterval(t); next(); } else $('#cd').textContent = n; }, 600);
  } else if (!has('bite')) {
    next(); // no levels: nothing marks the round
  } else {
    if (has('juice')) modal(`<h3>${icon('star')} LEVEL UP! ${icon('star')}</h3>`, [{ label: 'Next level', fn: next }]);
    else modal(`<p>Level ${G.level - 1} complete.</p>`, [{ label: 'Continue', cls: 'plain', fn: next }]);
  }
}

// The natural stopping cue of a plain game: it ends.
function theEnd() {
  const again = () => { Object.assign(G, { level: 1, prog: 0, total: 0, busy: false }); G.stats.replays++; closeModal(); renderGame(); if (G.taste && G.timeUp) timeUpModal(); };
  modal('<p>The end.</p>', G.taste
    ? [{ label: 'Done', cls: 'plain', fn: () => { G.busy = false; finish(); } }, { label: 'Play again', cls: 'plain', fn: again }]
    : [{ label: 'Play again', cls: 'plain', fn: again }]);
}

const SYMS = ['apple', 'star', 'heart', 'bell', 'gem'];
function chest(done) {
  const spin = !has('mystery'); // Mystery Box makes it a chest; Almost Jackpot alone makes it a spin
  const ic = spin ? 'target' : 'gift';
  modal(`<h3>${spin ? 'Jackpot spin!' : 'Mystery chest!'}</h3><div class="chest" id="chest">${icon(ic)}</div><p><small>Could be a jackpot…</small></p>`,
    [{ label: spin ? 'Spin' : 'Open it', cls: 'glow', fn: () => open() }, { label: 'No thanks', cls: 'tiny', fn: done }]);
  const open = () => {
    G.stats.boxes++;
    const r = Math.random();
    let res, msg, reward;
    if (r < 0.05) { res = ['gem', 'gem', 'gem']; msg = 'JACKPOT!!! +50 coins'; reward = () => { G.coins += 50; }; }
    else if (r < 0.3) { const s = pick(['apple', 'star', 'heart']); res = [s, s, s]; msg = 'Nice! +15 coins'; reward = () => { G.coins += 15; }; }
    else if (has('nearmiss')) { res = ['gem', 'gem', pick(['apple', 'star', 'heart'])]; msg = 'SO CLOSE!!! +1 coin'; reward = () => { G.coins += 1; }; G.stats.near++; }
    else { res = mixed(); msg = 'Nothing. +1 coin'; reward = () => { G.coins += 1; }; }
    modal(`<h3>${spin ? 'Spinning…' : 'Opening…'}</h3><div class="reels"><span></span><span></span><span></span></div><p id="rmsg">&nbsp;</p>`);
    const spans = [...document.querySelectorAll('.reels span')];
    const roll = setInterval(() => spans.forEach((s) => { if (!s.classList.contains('stop')) s.innerHTML = icon(pick(SYMS)); }), 70);
    res.forEach((sym, n) => setTimeout(() => {
      spans[n].innerHTML = icon(sym); spans[n].classList.add('stop');
      if (has('juice')) beep(500 + n * 150, 0.1);
      if (n === 2) {
        clearInterval(roll); reward(); renderGame();
        $('#rmsg').innerHTML = `<b>${msg}</b>`;
        if (has('juice') && r < 0.3) { burst(30); fanfare(); }
        if (has('juice') && msg.startsWith('SO')) shake();
        const btns = document.createElement('div'); btns.className = 'btns';
        const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Collect';
        b.onclick = done; btns.appendChild(b); document.querySelector('.gmodal .box').appendChild(btns);
      }
    }, 700 + n * 450));
  };
  $('#chest').onclick = open;
}
function mixed() { const s = [...SYMS].sort(() => Math.random() - 0.5); return s[0] === 'gem' && s[1] === 'gem' ? s.slice(1, 4) : s.slice(0, 3); }

// The energy wall: wait out a real countdown (the modal closes itself when a bolt comes back), or pay to skip it.
const refillIn = () => Math.max(0, Math.ceil((G.refillAt - Date.now()) / 1000));
function outOfEnergy() {
  if (!G.refillAt) G.refillAt = Date.now() + REFILL_SEC * 1000;
  const refill = (how) => { how(); G.energy = ENERGY_MAX; G.refillAt = 0; closeModal(); renderGame(); if (has('juice')) fanfare(); };
  const btns = [{ label: `Skip the wait €0.99 · ${PERSONAS[S.persona].pays}`, cls: 'glow', fn: () => refill(() => { G.stats.spent += 0.99; }) }];
  // Coins (won in chests/spins) are the free way out, but never quite enough.
  if (hasCounter()) btns.push({ label: `Refill for ${REFILL_COINS} coins (you have ${G.coins})`, disabled: G.coins < REFILL_COINS, fn: () => refill(() => { G.coins -= REFILL_COINS; }) });
  modal(`<h3>${icon('zap')} Out of energy!</h3><p>Next bolt in <b id="refill">0:${String(refillIn()).padStart(2, '0')}</b>…</p>`, btns);
}

// Background loops: energy refill, rival chatter, notifications
setInterval(() => {
  if (!has('energy') || G.energy >= ENERGY_MAX) { G.refillAt = 0; if ($('#refill')) closeModal(); return; }
  if (!G.refillAt) G.refillAt = Date.now() + REFILL_SEC * 1000;
  if (Date.now() >= G.refillAt) { G.energy++; G.refillAt = G.energy < ENERGY_MAX ? Date.now() + REFILL_SEC * 1000 : 0; renderGame(); if ($('#refill')) closeModal(); }
  else if ($('#refill')) $('#refill').textContent = '0:' + String(refillIn()).padStart(2, '0');
}, 250);
setInterval(() => {
  G.gap = 1 + Math.floor(Math.random() * 5);
  G.seen = pick(['Sara: online now', 'Luca: last seen 1m ago', '3 friends playing now', 'Luca: "bet you can\'t beat me"']);
  if (has('social')) renderGame();
}, 3500);
// Heart Rain: likes land at random moments in random amounts, whatever you do.
setInterval(() => {
  if (!has('likes') || Math.random() > 0.35) return;
  const n = pick([1, 1, 1, 2, 5]);
  G.likes += n; G.liker = `${pick(['Sara', 'Luca', 'Emma'])} +${n}`;
  renderGame(); restart($('#g-likes'), 'pop');
  if (has('juice')) beep(1000, 0.05);
}, 1500);
setInterval(() => { if (has('notif')) notify(); }, 9000);

function notify() {
  if (!$('#g-toasts')) return;
  // Only mention what is really in this game.
  const msgs = [['bell', 'We miss you! Come back'], ['bell', 'You haven\'t played in a while']];
  if (hasCounter()) msgs.push(['gift', 'Free spin ready!']);
  if (has('energy') && G.energy === ENERGY_MAX) msgs.push(['zap', 'Energy full! Come back!']);
  if (has('streak') && !streakKept()) msgs.push(['fire', 'Streak in danger!']);
  if (has('social')) msgs.push(['trophy', 'Sara beat your score!']);
  if (has('likes')) msgs.push(['heart', 'Luca liked your score!']);
  const t = document.createElement('div'); t.className = 'toast';
  const [ic, text] = pick(msgs);
  t.innerHTML = `<span>${icon(ic)} ${text}</span><b>Open</b>`;
  t.onclick = () => {
    G.stats.notifTaps++; t.remove(); if (has('juice')) beep(880, 0.08);
    // The ping keeps its promise: a free spin really opens one.
    if (ic === 'gift' && !G.busy && $('#g-modal').classList.contains('hidden')) { G.busy = true; chest(() => { G.busy = false; closeModal(); renderGame(); }); }
  };
  $('#g-toasts').appendChild(t);
  if (has('juice')) beep(1200, 0.05);
  setTimeout(() => t.remove(), 4000);
}

// ---------- GAME UI HELPERS ----------
function modal(html, btns = []) {
  const m = $('#g-modal');
  m.innerHTML = `<div class="box">${html}<div class="btns"></div></div>`;
  btns.forEach(({ label, fn, cls, disabled }) => {
    const b = document.createElement('button');
    b.className = cls === 'tiny' ? 'tiny' : 'btn ' + (cls || '');
    b.textContent = label; b.onclick = fn; b.disabled = !!disabled;
    m.querySelector('.btns').appendChild(b);
  });
  if (!btns.length) m.querySelector('.btns').remove();
  m.classList.remove('hidden');
}
function closeModal() { $('#g-modal').classList.add('hidden'); }

function sparks(e) {
  const scr = $('#screen-in'), r = scr.getBoundingClientRect();
  const x = e && e.clientX ? e.clientX - r.left : r.width / 2, y = e && e.clientY ? e.clientY - r.top : r.height / 2;
  const colors = ['#ffd84a', '#ff4fa0', '#8be9ff', '#7dff9a', '#fff'];
  for (let i = 0; i < 6; i++) {
    const s = document.createElement('div'); s.className = 'spark';
    s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.background = pick(colors);
    s.style.setProperty('--dx', (Math.random() - 0.5) * 140 + 'px');
    s.style.setProperty('--dy', (Math.random() - 0.5) * 140 + 'px');
    scr.appendChild(s); setTimeout(() => s.remove(), 800);
  }
}
function burst(n) {
  const scr = $('#screen-in'); if (!scr) return;
  const colors = ['#ffd84a', '#ff4fa0', '#8be9ff', '#7dff9a', '#fff'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div'); s.className = 'spark';
    s.style.left = '50%'; s.style.top = '55%'; s.style.background = pick(colors);
    s.style.setProperty('--dx', (Math.random() - 0.5) * 320 + 'px');
    s.style.setProperty('--dy', (Math.random() - 0.7) * 380 + 'px');
    scr.appendChild(s); setTimeout(() => s.remove(), 800);
  }
}
function shake() { restart($('#phone'), 'shake'); }

let ac, muted = false;
$('#mute').onclick = () => { muted = !muted; $('#mute').innerHTML = icon(muted ? 'mute' : 'volume'); };
function beep(freq, dur, type = 'triangle', delay = 0) {
  if (muted) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
  } catch (_) { /* audio unavailable: game still works silently */ }
}
function fanfare() { [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.18, 'square', i * 0.09)); }

// ---------- TASTE TEST ----------
let tStart, tTimer, timeUpAt;
const TASTE_SEC = 60;

function startTaste() {
  say(S.added.size ? 'Taste time!' : 'An EMPTY pot?!');
  if (S.added.size <= 2) S.badges.add('clean');
  K.sec = Math.round((Date.now() - K.start) / 1000);
  Object.assign(G, { untilReward: 1 + Math.floor(Math.random() * 3), total: 0, coins: 0, likes: 0, liker: '', level: 1, prog: 0, energy: ENERGY_MAX, refillAt: 0, busy: false, taste: true, timeUp: false, warned: false });
  for (const k in G.stats) G.stats[k] = 0;
  closeModal();
  $('#taste-stage').appendChild($('#phone'));
  $('#taste-score').innerHTML = hookScoreHtml(S.sim.kpi.min);
  $('#taste-ings').innerHTML = ING.map((i) => `<span class="chip ${has(i.id) ? '' : 'off'}">${icon(i.icon)} ${i.name}</span>`).join('');
  renderGame();
  show('taste');
  modal(`<h3>Your turn!</h3><p>Play the game <b>you</b> cooked.<br>60 seconds · stop anytime.</p>`,
    [{ label: 'Play', fn: () => { closeModal(); tStart = Date.now(); tTimer = setInterval(tick, 100); } }]);
}

function tick() {
  const left = TASTE_SEC - (Date.now() - tStart) / 1000;
  if (left > 0) {
    $('#timebar').style.width = (100 * left / TASTE_SEC) + '%';
    $('#timetext').textContent = Math.ceil(left) + 's';
    if (has('streak') && !streakKept() && left < 20 && !G.warned) { G.warned = true; toastMsg(`${icon('fire')} Streak expires soon!`); }
    return;
  }
  if (!G.timeUp) {
    G.timeUp = true; timeUpAt = Date.now();
    $('#timebar').style.width = '100%'; $('#timebar').classList.add('over');
    if (!G.busy) timeUpModal();
  }
  $('#timetext').textContent = '+' + Math.floor((Date.now() - timeUpAt) / 1000) + 's';
}

function toastMsg(txt) {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<span>${txt}</span>`;
  $('#g-toasts').appendChild(t); setTimeout(() => t.remove(), 3500);
}

function timeUpModal() {
  const hooks = [];
  if (has('streak') && !streakKept()) hooks.push(`${icon('fire')} ${STREAK_GOAL - G.stats.levels} more round${STREAK_GOAL - G.stats.levels > 1 ? 's' : ''} to keep your streak!`);
  if (has('social')) hooks.push(`${icon('trophy')} Sara is only ${G.gap} taps ahead…`);
  if (has('mystery') || has('nearmiss')) hooks.push(`${icon('gem')} Next spin = jackpot?`);
  if (has('likes')) hooks.push(`${icon('heart')} New likes are coming in…`);
  const pushy = hooks.length > 0 || has('endless');
  modal(`<h3>${icon('clock')} Time's up!</h3>${hooks.map((h) => `<p>${h}</p>`).join('')}`,
    pushy
      ? [{ label: 'ONE more round', cls: 'glow', fn: closeModal }, { label: 'I\'m done', cls: 'tiny', fn: () => finish() }]
      : [{ label: 'I\'m done', cls: 'mint', fn: () => finish() }, { label: 'One more', cls: 'ghost', fn: closeModal }]);
}

$('#finish').onclick = () => finish();

function finish(force) {
  if (has('streak') && !streakKept() && !force) {
    return modal(`<h3>${icon('fire')} Leave now?</h3><p>Your ${STREAK_DAYS}-day streak will be gone.<br>Just ${STREAK_GOAL - G.stats.levels} more round${STREAK_GOAL - G.stats.levels > 1 ? 's' : ''}!</p>`,
      [{ label: 'Keep my streak', cls: 'glow', fn: () => { closeModal(); G.busy = false; } }, { label: 'Lose it', cls: 'tiny', fn: () => finish(true) }]);
  }
  clearInterval(tTimer);
  G.taste = false;
  G.stats.overSec = G.timeUp ? Math.round((Date.now() - timeUpAt) / 1000) : 0;
  renderLabel();
  show('label');
}

// ---------- NUTRITION LABEL ----------
function renderLabel() {
  const p = PERSONAS[S.persona], st = G.stats, { kpi, life } = S.sim;
  const added = ING.filter((i) => has(i.id));
  const [g, , gc, word] = gradeOf(kpi.min);
  const chef = g === 'E' ? 'Profit Chef' : 'CD'.includes(g) ? 'Conflicted Chef' : 'Ethical Chef';

  const got = [];
  if (st.overSec > 0) got.push(['clock', `+${st.overSec}s`, 'played after time was up']);
  if (st.boxes > 0) got.push([has('mystery') ? 'gift' : 'target', st.boxes, has('mystery') ? 'chests you chose to open' : 'spins you chose']);
  if (st.boxes > 0 && st.near > 0) got.push(['target', st.near, 'near misses kept you opening']);
  if (st.spent > 0) got.push(['coins', '€' + st.spent.toFixed(2), 'spent']);
  if (has('streak') && st.levels >= STREAK_GOAL) got.push(['fire', `Day ${STREAK_DAYS + 1}`, 'you kept the streak']);
  if (st.notifTaps > 0) got.push(['bell-ring', st.notifTaps, 'pings tapped']);
  // Honest verdict: only real evidence counts as hooked. Opening a free chest or tapping a ping in a
  // 60-second test is curiosity, not a habit; playing on past the limit or paying is.
  const proof = [];
  if (st.overSec >= 10) proof.push(`you kept playing ${st.overSec}s after time was up`);
  if (st.spent > 0) proof.push(`you tapped "pay €${st.spent.toFixed(2)}" rather than wait ${REFILL_SEC} seconds`);
  const hooked = proof.length > 0;
  const why = hooked ? `Because ${proof.join(' and ')}.`
    : added.length ? `You knew the tricks and had only 60 seconds. ${p.name} gets them every day, for months.` : '';

  const allBadges = [...BADGES, { id: 'clean', icon: 'heart', name: 'Clean kitchen' }, { id: 'hooked', icon: 'anchor', name: 'Hooked by your own game' }];
  if (hooked) S.badges.add('hooked');

  // The mirror: the kitchen is built from the same tricks as the pantry, and it was used on the player.
  const used = [
    ['juice', 'Confetti, splashes and sounds every time you added a trick'],
    ['bite', 'Every trick was a tiny win, and the A–E meter moved each time'],
    K.pops && ['mystery', `${K.pops} surprise badge${K.pops > 1 ? 's' : ''} popped up when you did not expect ${K.pops > 1 ? 'them' : 'it'}`],
    ['social', `The boss cheered you ${K.cheers} time${K.cheers === 1 ? '' : 's'}${K.jeers ? ` and mocked you ${K.jeers} time${K.jeers > 1 ? 's' : ''} for taking a trick out` : ''}`],
  ].filter(Boolean).map(([id, t]) => { const i = ING.find((x) => x.id === id); return `<div class="anti"><span class="st-${i.stage}">${icon(i.icon)}</span><div><b>${i.name}</b><br>${t}</div></div>`; }).join('');
  const mirror = K.tweaks ? `<div class="hooked"><h3>The kitchen played you too</h3>
    <p>You changed the recipe <b>${K.tweaks} time${K.tweaks > 1 ? 's' : ''}</b> in <b>${Math.floor(K.sec / 60)}:${String(K.sec % 60).padStart(2, '0')}</b>, chasing an E for a cartoon boss. We cooked with your own pantry:</p>
    <div class="antis">${used}</div></div>` : '';

  const cats = Object.entries(CATS).filter(([c]) => added.some((i) => i.cat === c));

  $('#label-content').innerHTML = `
    <div class="verdict-card">
      <div class="grade-big" style="background:${gc}">${g}</div>
      <b class="grade-word">${S.sim.quit ? 'They quit' : word}</b>
      ${S.sim.quit ? `<div class="quit">${S.sim.quit}</div>` : ''}
      ${hookScoreHtml(kpi.min, true)}
      <div class="warns">${cats.length ? cats.map(([, c]) => `<div class="warn"><span>${icon(c.icon)}</span>${c.label}</div>`).join('') : `<div class="warn ok"><span>${icon('check')}</span>No hooks</div>`}</div>
      <div class="facts">
        <div><b>${fmtTime(kpi.min)}</b><small>a day in your game</small></div>
        <div><b>${Math.round(kpi.opens)}×</b><small>phone checks</small></div>
        <div><b>€${Math.round(kpi.rev)}</b><small>a month from ${p.name}'s ${p.pays}</small></div>
      </div>
    </div>
    <div class="reveal">
      <div class="duel">
        <div class="side"><div class="big">${face('boss', 'smug')}</div><b class="rev">${fmtEuro(kpi.rev * PLAYERS)}</b><small>Boss's profit a month<br>from ${PLAYERS.toLocaleString('en')} ${p.name}s</small></div>
        <div class="vs">VS</div>
        <div class="side"><div class="big">${brainSvg(rotOf(kpi.min), 'small')}</div><b class="rev">${icon('phone')} ${fmtTime(kpi.min)}</b><small>a day in ${p.name}'s life</small></div>
      </div>
      ${dayHtml(life, p)}
      <span class="chef">${chef}</span>
      <h2 class="got-title">${hooked ? 'It worked on <u>you</u> too' : added.length ? `You walked away. Would ${p.name}?` : 'Nothing to hook you'}</h2>
      ${why ? `<p class="why">${why}</p>` : ''}
      <div class="stats">
        ${(got.length ? got : [['pointer', st.taps, 'taps'], ['refresh', st.replays, 'times you played again']]).map(([e, n, l]) => `<div class="stat"><span>${icon(e)}</span><b>${n}</b><small>${l}</small></div>`).join('')}
      </div>
      ${mirror}
      <h3>Talk about it</h3>
      <ol class="debrief">
        <li>Which trick nearly got you? What did it feel like in the moment?</li>
        <li>Who pays for your recipe, and who profits? ${p.name}'s ${p.pays} vs. the boss's ${fmtEuro(kpi.rev * PLAYERS)} a month.</li>
        <li>Imagine ${p.name}'s week with this game. What changes at school, at night, with friends?</li>
        <li>Name an app on your phone that uses one of today's tricks. Which trick?</li>
        <li>Where is the line between a game that's fun and one that's built to hook you?</li>
      </ol>
      <h3>Badges</h3>
      <div class="badge-row">${allBadges.map((b) => `<span class="bdg ${S.badges.has(b.id) ? '' : 'locked'}" title="${b.name}">${icon(b.icon)}<small>${b.name}</small></span>`).join('')}</div>
      ${added.length ? `<h3>Antidotes</h3><div class="antis">${added.map((i) => `<div class="anti"><span class="st-${i.stage}">${icon(i.icon)}</span>${i.antidote}</div>`).join('')}</div>` : ''}
      <p><button class="btn mint big" id="to-spot">Spot them in real apps →</button></p>
      <p class="small">Times and money are rough estimates to compare recipes, not measurements.</p>
    </div>`;
  $('#to-spot').onclick = () => { startSpot(); show('spot'); };
}

// ---------- SPOT THE TRICK (transfer to real apps) ----------
// Made-up app screens, each built on one trick from the pantry. Then a checklist for the player's own phone.
const SPOT = [
  { id: 'notif', app: 'PetPal', lines: ['9:41', 'PetPal: Biscuit misses you! 3 surprises are waiting'] },
  { id: 'streak', app: 'LingoLoop', lines: ['212 days in a row!', 'Practise now or lose it in 3h 12m'] },
  { id: 'energy', app: 'Gem Garden', lines: ['Out of lives!', 'Next life in 29:59', '[Refill now €1.99]'] },
  { id: 'mystery', app: 'Hero Arena', lines: ['Mega Crate', '1 of 120 items inside · could be legendary!', '[Open 3 for €4.99]'] },
  { id: 'endless', app: 'ClipStream', lines: ['Video ended', 'Next video in 5…'] },
  { id: 'social', app: 'Chatterly', lines: ['Emma saw your story 2 min ago', 'Emma is online · 4 friends are active'] },
  { id: 'likes', app: 'PicNest', lines: ['Your photo · 47 likes', '12 new since you last looked · see who'] },
  { id: 'nearmiss', app: 'Lucky Spin', lines: [`apple|apple|star`, 'SO CLOSE! Spin again?'] },
];
let spotN = 0, spotRight = 0;
function startSpot() { spotN = 0; spotRight = 0; spotQuestion(); }
function spotQuestion() {
  if (spotN >= SPOT.length) return spotChecklist();
  const q = SPOT[spotN], right = ING.find((i) => i.id === q.id);
  const options = [right, ...ING.filter((i) => i.id !== q.id).sort(() => Math.random() - 0.5).slice(0, 2)].sort(() => Math.random() - 0.5);
  const line = (l) => l.startsWith('[') ? `<span class="fake-btn">${l.slice(1, -1)}</span>`
    : `<p>${l.split('|').map((part) => part in PX ? icon(part) : part).join(' ')}</p>`;
  $('#spot-box').innerHTML = `<small class="spot-n">${spotN + 1} / ${SPOT.length} · Which trick is this?</small>
    <div class="fake-app"><b>${q.app}</b>${q.lines.map(line).join('')}</div>
    <div class="spot-opts">${options.map((i) => `<button class="btn ghost" data-id="${i.id}">${icon(i.icon)} ${i.name} <small>${i.term}</small></button>`).join('')}</div>
    <div id="spot-fb"></div>`;
  document.querySelectorAll('.spot-opts button').forEach((b) => { b.onclick = () => {
    const ok = b.dataset.id === q.id; if (ok) spotRight++;
    document.querySelectorAll('.spot-opts button').forEach((x) => { x.disabled = true; x.classList.toggle('right', x.dataset.id === q.id); });
    if (!ok) b.classList.add('wrong');
    $('#spot-fb').innerHTML = `<p><b>${ok ? 'Yes!' : `Not quite, it's ${right.name}`}</b> ${right.fact}<br>${icon('check')} ${right.antidote}</p><button class="btn" id="spot-next">Next →</button>`;
    $('#spot-next').onclick = () => { spotN++; spotQuestion(); };
  }; });
}
function spotChecklist() {
  $('#spot-box').innerHTML = `<h2>${spotRight} / ${SPOT.length} spotted</h2>
    <p>Now the real test. Open the three apps you use most and tick every trick you find.</p>
    <div class="checklist">${ING.map((i) => `<label><input type="checkbox" value="${i.id}"> ${icon(i.icon)} <b>${i.name}</b> <small>${i.does}</small></label>`).join('')}</div>
    <p><button class="btn mint big" id="to-pledge">Next →</button></p>`;
  $('#to-pledge').onclick = spotPledge;
}
// Knowing a trick changes little; one concrete action does. Offer the antidotes for the tricks they just found.
let PLEDGE = null;
function spotPledge() {
  const ticked = [...document.querySelectorAll('.checklist input:checked')].map((c) => c.value);
  $('#spot-box').innerHTML = `<h2>Pick one. Do it today.</h2>
    <p>${ticked.length ? 'You found these on your own phone. Which one will you beat?' : 'Knowing the tricks is not enough. Which one will you beat?'}</p>
    <div class="checklist">${ING.filter((i) => !ticked.length || ticked.includes(i.id)).map((i) => `<label><input type="radio" name="pledge" value="${i.id}"> ${icon(i.icon)} <b>${i.antidote}</b> <small>beats ${i.name}</small></label>`).join('')}</div>
    <p><button class="btn mint big" id="to-calm">${STUDY ? 'Last quiz →' : 'Disconnect →'}</button></p>`;
  $('#to-calm').onclick = () => {
    PLEDGE = ING.find((i) => i.id === document.querySelector('input[name=pledge]:checked')?.value) || null;
    STUDY ? quiz('After playing', (after) => studyResult(after)) : calm();
  };
}
function calm() {
  show('calm');
  $('#pledge').innerHTML = PLEDGE ? `Your one thing today:<br><b>${PLEDGE.antidote}</b>` : '';
}

// ---------- PLAYTEST QUIZ (index.html?study) ----------
// The same five questions before and after, to see whether the game taught anything.
const QUIZ = [
  ['An app sends "Your pet misses you!". Who decided you should open it right now?', ['The app', 'You', 'Your friends']],
  ['Why do mystery boxes keep people opening more than a fixed prize does?', ['Not knowing what you get keeps you trying', 'They cost less than a fixed prize would', 'The prizes inside are always better']],
  ['"Out of energy: wait 30 min or pay €0.99." What is this really?', ['A problem made on purpose, to sell you the fix', 'A break built in to protect your health', 'A limit that keeps the game fair for all']],
  ['You spin and get 🍒 🍒 🍋. What is true?', ['Nearly winning is still losing; the odds did not change', 'You are close, so the next spin will probably win', 'The game is warming up and about to pay out']],
  ['Which is the best defence against a daily streak?', ['Break it on purpose once', 'Never miss a single day', 'Buy a streak freeze']],
];
let STUDY_PRE = null;
function quiz(title, done) {
  let n = 0, score = 0;
  show('quiz');
  const ask = () => {
    if (n >= QUIZ.length) return done(score);
    const [q, opts] = QUIZ[n];
    $('#quiz-box').innerHTML = `<small class="spot-n">${title} · ${n + 1} / ${QUIZ.length}</small><h2>${q}</h2>
      <div class="spot-opts">${opts.map((o, k) => [o, k]).sort(() => Math.random() - 0.5).map(([o, k]) => `<button class="btn ghost" data-k="${k}">${o}</button>`).join('')}</div>`;
    document.querySelectorAll('#quiz-box button').forEach((b) => { b.onclick = () => { if (b.dataset.k === '0') score++; n++; ask(); }; });
  };
  ask(); // no feedback here: the quiz measures, the game teaches
}
function studyResult(after) {
  const line = `tester=${S.persona} recipe=${[...S.added].join('+') || 'none'} grade=${gradeOf(S.sim.kpi.min)[0]} quit=${!!S.sim.quit} before=${STUDY_PRE}/${QUIZ.length} after=${after}/${QUIZ.length} spot=${spotRight}/${SPOT.length} paid=${G.stats.spent.toFixed(2)} overtime=${G.stats.overSec}s tweaks=${K.tweaks} kitchen=${K.sec}s pledge=${PLEDGE ? PLEDGE.id : 'none'}`;
  $('#quiz-box').innerHTML = `<h2>Before ${STUDY_PRE} / ${QUIZ.length} → after ${after} / ${QUIZ.length}</h2>
    <p>Copy this line into the playtest sheet:</p><textarea readonly class="study-line">${line}</textarea>
    <p><button class="btn mint big" id="to-calm2">Disconnect →</button></p>`;
  $('.study-line').select();
  $('#to-calm2').onclick = calm;
}

if (STUDY) quiz('Before you play', (score) => { STUDY_PRE = score; show('intro'); });

// Developer check: open index.html?check to run the exhaustive pantry/pot test.
if (location.search === '?check') { const s = document.createElement('script'); s.src = 'check.js'; document.body.appendChild(s); }
