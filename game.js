// Addiction Kitchen: drag addictive mechanics into a pot, watch the tester, then play the result yourself.
const $ = (s) => document.querySelector(s);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- DATA ----------
// fx = [min/day, opens/day, k€/month, sleep, mood, wallet, friends]  (last four = damage to the tester)
const ING = [
  { id: 'juice', icon: 'sparkles', name: 'Sugar Rush', term: 'Juicy feedback', cat: 'mind', stage: 'action', does: 'A score, sounds, confetti, combos', power: 6, fx: [5, 1, 0, 2, 4, 0, 1],
    fact: 'Big reactions to tiny wins = fake achievement.', antidote: 'Mute it. Try greyscale.' },
  { id: 'bite', icon: 'clock', name: 'Snack Size', term: 'Micro-rewards', cat: 'time', stage: 'action', does: 'Levels of 6 taps with a bar, +10 coins each', power: 8, fx: [10, 3, 0, 5, 3, 0, 3],
    fact: 'Tiny tasks → a reward every few seconds.', antidote: 'Pick your number of rounds first.' },
  { id: 'mystery', icon: 'gift', name: 'Mystery Box', term: 'Variable reward', cat: 'mind', stage: 'reward', does: 'A random chest every few taps', power: 18, fx: [12, 3, 2, 4, 8, 4, 2],
    fact: 'Unpredictable rewards spike dopamine the most.', antidote: 'Would you buy it if you saw inside?' },
  { id: 'nearmiss', icon: 'target', name: 'Almost Jackpot', term: 'Near miss', cat: 'mind', stage: 'reward', does: 'A spin every few taps that almost wins', power: 12, fx: [8, 2, 3, 3, 8, 6, 0],
    fact: 'Almost winning feels like winning → try again.', antidote: 'Almost = lost. Odds never change.' },
  { id: 'streak', icon: 'fire', name: 'Daily Streak', term: 'Playing by appointment', cat: 'time', stage: 'invest', does: 'A streak you must not break', power: 11, fx: [6, 4, 0, 9, 5, 0, 3],
    fact: 'Fear of losing beats the joy of winning.', antidote: 'Break a streak on purpose.' },
  { id: 'notif', icon: 'bell-ring', name: 'Ping!', term: 'External trigger', cat: 'time', stage: 'trigger', does: 'Push messages pull you back', power: 10, fx: [8, 9, 0, 11, 5, 0, 4],
    fact: 'The app decides when you come back.', antidote: 'Only humans may notify you.' },
  { id: 'social', icon: 'users', name: 'Last Seen', term: 'Social pressure (FOMO)', cat: 'social', stage: 'trigger', does: 'Rivals + "last seen" in the game', power: 12, fx: [10, 5, 1, 5, 12, 2, 9],
    fact: 'Friends online, you falling behind = FOMO.', antidote: 'Hide your "last seen".' },
  { id: 'endless', icon: 'infinity', name: 'Bottomless Bowl', term: 'No stopping cues', cat: 'time', stage: 'action', does: 'The game never ends; rounds start by themselves', power: 14, fx: [20, 1, 0, 15, 6, 0, 9],
    fact: 'No stopping cue → no moment to stop.', antidote: 'Set your own timer.' },
  { id: 'energy', icon: 'zap', name: 'Pay to Skip', term: 'Energy & gems', cat: 'money', stage: 'invest', does: '3 rounds, then wait or pay €0.99', power: 9, fx: [6, 4, 9, 3, 6, 18, 0],
    fact: 'Create frustration, then sell the cure.', antidote: '€0.99/day = €361/year.' },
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
const GRADES = [['A', 75, '#038141', 'Healthy'], ['B', 120, '#85bb2f', 'Mild'], ['C', 180, '#fecb02', 'Sticky'], ['D', 246, '#ee8100', 'Addictive'], ['E', Infinity, '#e63e11', 'Very addictive']];
const gradeOf = (min) => GRADES.find(([, max]) => min < max);
function hookScoreHtml(min, big) {
  const [g] = gradeOf(min);
  return `<div class="hookscore ${big ? 'big' : ''}"><small>HOOK-SCORE</small><div class="letters">${GRADES.map(([l, , c]) => `<span class="${l === g ? 'on' : ''}" style="background:${c}">${l}</span>`).join('')}</div></div>`;
}

const PERSONAS = {
  leo:  { name: 'Leo',  age: 9,  tag: 'Mum\'s tablet', sens: { juice: 1.6, mystery: 1.5, energy: 1.4, nearmiss: 1.2, social: 0.6, notif: 0.8 } },
  mia:  { name: 'Mia',  age: 14, tag: 'Always online', sens: { social: 1.7, streak: 1.6, endless: 1.5, notif: 1.3, juice: 0.9 } },
  sam:  { name: 'Sam',  age: 30, tag: 'Has a credit card', sens: { energy: 1.6, nearmiss: 1.4, endless: 1.2, notif: 1.2, juice: 0.7, social: 0.8 } },
  rosa: { name: 'Rosa', age: 67, tag: 'Lives alone', sens: { notif: 1.6, nearmiss: 1.5, mystery: 1.4, social: 1.3, streak: 0.8 } },
};

const fmtTime = (m) => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };
const BARS = [['sleep'], ['mood'], ['wallet'], ['friends']];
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
const MOODS = [[85, 'happy'], [65, 'ok'], [45, 'neutral'], [25, 'sad'], [10, 'tired'], [-1, 'gone']];
const moodOf = (health) => MOODS.find(([t]) => health > t)[1];

// ---------- STATE ----------
const S = { persona: null, added: new Set(), badges: new Set(), sim: null };
const G = { total: 0, coins: 0, gems: 0, level: 1, prog: 0, energy: 3, busy: false, taste: false, timeUp: false, warned: false,
  stats: { taps: 0, levels: 0, boxes: 0, near: 0, spent: 0, extra: 0, notifTaps: 0, overSec: 0, crownSec: 0, replays: 0 } };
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
  for (const i of ING) {
    if (!has(i.id)) continue;
    const m = (p.sens[i.id] || 1) * boost, [min, opens, rev, ...dmg] = i.fx;
    kpi.min += min * m * 3; kpi.opens += opens * m; kpi.rev += rev * m * 1000;
    BARS.forEach(([k], n) => { life[k] = clamp(life[k] - dmg[n] * m * 1.5, 0, 100); });
  }
  kpi.min += 24; kpi.opens += 2;
  const health = Math.round(BARS.reduce((s, [k]) => s + life[k], 0) / BARS.length);
  return { kpi, life, health, loop };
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

// ---------- KITCHEN ----------
function setupKitchen() {
  const p = PERSONAS[S.persona];
  $('#pantry').innerHTML = STAGES.map((st) => `<div class="stage-row st-${st.id}"><div class="stage-lbl"><span>${icon(st.icon)} ${st.name}</span><small>${st.hint}</small></div><div class="stage-cards">${
    ING.filter((i) => i.stage === st.id).map((i) =>
      `<div class="ing" data-id="${i.id}" title="${i.does.replaceAll('"', '&quot;')}"><span class="ie">${icon(i.icon)}</span><span class="in">${i.name}</span><span class="it">${i.term}</span></div>`).join('')}</div></div>`).join('');
  document.querySelectorAll('.ing').forEach(makeDraggable);
  $('#stage').appendChild($('#phone-tpl').content.cloneNode(true));
  fillIcons($('#phone'));
  $('#bubble').onclick = tap;
  $('#serve').onclick = startTaste;
  $('#pot-items').onclick = (e) => { const slot = e.target.closest('.slot.filled'); if (slot) toggle(slot.dataset.id); };
  say(`Get ${p.name} to an E! One trick per stage.`);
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
      drag.ghost = document.createElement('div'); drag.ghost.className = 'ghost';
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
  if (has(id)) {
    S.added.delete(id);
    say(pick(BOSS_NO));
    refresh(false);
  } else {
    const old = ING.find((x) => x.stage === i.stage && has(x.id));
    if (old) S.added.delete(old.id);
    S.added.add(id);
    say(old ? `Swapped ${old.name} for ${i.name}` : pick(BOSS_YES));
    restart($('#brain'), 'pop');
    restart($('#pot'), 'splash');
    potBubbles();
    showFact(i);
    refresh(true, before);
    if (S.sim.loop && !before.loop) say(`Loop closed! Every trick ×${LOOP_BONUS}`);
    if (gradeOf(S.sim.kpi.min)[0] === 'E') say(`An E! ${PERSONAS[S.persona].name} is hooked. Serve it!`);
    if (id === 'notif') setTimeout(notify, 500);
    if (id === 'juice') burst(14);
    beep(660, 0.12); beep(990, 0.12, 'triangle', 0.08);
  }
  renderGame();
}

function refresh(hurt, before) {
  S.sim = simulate();
  const { kpi, life, health } = S.sim;
  document.querySelectorAll('.ing').forEach((el) => el.classList.toggle('used', has(el.dataset.id)));
  $('#pot-items').innerHTML = STAGES.map((st, n) => {
    const i = ING.find((x) => x.stage === st.id && has(x.id));
    return `<button class="slot st-${st.id} ${i ? 'filled' : ''}" ${i ? `data-id="${i.id}" title="Take ${i.name} out"` : 'disabled'} style="--d:${n * 0.3}s"><span>${icon(i ? i.icon : st.icon)}</span><small>${st.name}</small></button>`;
  }).join(`<b class="arrow">${icon('arrow-right')}</b>`) + `<b class="arrow back">${icon('refresh')}</b>`;
  $('#pot').classList.toggle('closed', S.sim.loop);
  const r = rotOf(kpi.min);
  $('#brain').innerHTML = brainSvg(r);
  $('#brain').setAttribute('aria-label', `${PERSONAS[S.persona].name}'s brain: ${Math.round(r * 100)}% rotten, ${fmtTime(kpi.min)} a day in your game`);
  const prev = $('#hook-score').dataset.g, [g, , , word] = gradeOf(kpi.min);
  $('#hook-score').innerHTML = hookScoreHtml(kpi.min, true) + `<div class="gword"><b>${word}</b><small>${fmtTime(kpi.min)} a day${S.sim.loop ? ' · loop ×' + LOOP_BONUS : ''} · boss wants <b>E</b></small></div>`;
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
const rotOf = (min) => Math.min(1, Math.max(0, (min - 24) / 300));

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
// Every extra (levels, counter, goal, endless play) comes from an ingredient.
const GAME_LEN = 30;
const target = () => (has('bite') ? 6 : 10); // taps per round (rounds are only visible as levels with Snack Size)
const hasCounter = () => has('juice') || has('bite') || has('mystery') || has('nearmiss') || has('energy');
const COIN_GOAL = 100;
function unlockCrown() {
  G.crown = true;
  if (G.taste) G.stats.crownSec = Math.round((Date.now() - tStart) / 1000);
  if (has('juice')) { toastMsg(`${icon('crown')} Golden Bubble unlocked!`); burst(30); fanfare(); }
  else toastMsg('Golden Bubble unlocked.');
}

function renderGame() {
  const phone = $('#phone');
  if (!phone) return;
  phone.style.setProperty('--heat', S.added.size / STAGES.length);
  $('#screen-in').classList.toggle('juicy', has('juice'));
  $('#g-coins').innerHTML = `${icon('coins')} ${G.coins}/${COIN_GOAL} ${icon('crown')}`;
  $('#g-coins').classList.toggle('hidden', !hasCounter());
  $('#phone .hud').classList.toggle('hidden', !hasCounter());
  if (hasCounter() && G.coins >= COIN_GOAL && !G.crown) unlockCrown();
  $('#bubble').innerHTML = G.crown ? icon('crown') : has('juice') ? '' : 'tap';
  $('#g-gems').innerHTML = `${icon('gem')} ${G.gems}`;
  $('#g-gems').classList.toggle('hidden', !has('mystery') && !has('nearmiss') && !has('energy'));
  $('#g-energy').innerHTML = has('energy') ? icon('zap').repeat(G.energy) + icon('zap', 'dim').repeat(3 - G.energy) : '';
  $('#g-streak').classList.toggle('hidden', !has('streak'));
  $('#g-social').classList.toggle('hidden', !has('social'));
  if (has('social') && !$('#g-social').textContent) socialLine();
  $('#g-levelrow').classList.toggle('hidden', !has('bite'));
  $('#g-level').textContent = 'Level ' + G.level;
  $('#g-prog').style.width = (100 * G.prog / target()) + '%';
}

function tap(e) {
  if (G.busy) return;
  if (has('energy') && G.energy <= 0) return outOfEnergy();
  // Sugar Rush: fast tapping builds a combo; every 8 quick taps adds +1 coin per tap (max ×5)
  const now = Date.now();
  G.combo = now - (G.lastTap || 0) < 450 ? (G.combo || 0) + 1 : 0;
  G.lastTap = now;
  const mult = has('juice') ? Math.min(1 + Math.floor(G.combo / 8), 5) : 1;
  G.coins += mult; G.prog++; G.total++; G.stats.taps++;
  if (has('juice')) {
    beep(300 + 500 * G.prog / target(), 0.07);
    restart($('#bubble'), 'squish');
    floaty('+' + mult, e); if (Math.random() < 0.4) burst(4);
    const c = $('#g-combo');
    c.textContent = mult > 1 ? `COMBO ×${mult}` : '';
    if (mult > 1 && G.combo % 8 === 0) { restart(c, 'pop'); shake(); }
  }
  renderGame();
  if (G.prog >= target()) levelDone();
}

function levelDone() {
  G.busy = true; G.level++; G.prog = 0; G.stats.levels++;
  if (G.timeUp) G.stats.extra++;
  if (has('energy')) G.energy = Math.max(0, G.energy - 1);
  if (has('juice') && has('bite')) { burst(30); shake(); fanfare(); }
  if (has('bite')) G.coins += 10;
  const next = () => { G.busy = false; closeModal(); renderGame(); if (G.taste && G.timeUp) timeUpModal(); };
  if (has('mystery') || has('nearmiss')) chest(() => afterLevel(next));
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
    const bonus = `<p>+10 ${icon('coins')}</p>`;
    if (has('juice')) modal(`<h3>${icon('star')} LEVEL UP! ${icon('star')}</h3>${bonus}`, [{ label: 'Next level', fn: next }]);
    else modal(`<p>Level ${G.level - 1} complete.</p>${bonus}`, [{ label: 'Continue', cls: 'plain', fn: next }]);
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
  const ic = has('nearmiss') ? 'target' : 'gift';
  modal(`<h3>${has('nearmiss') ? 'Jackpot spin!' : 'Mystery chest!'}</h3><div class="chest" id="chest">${icon(ic)}</div><p><small>Could be a jackpot…</small></p>`,
    [{ label: has('nearmiss') ? 'Spin' : 'Open it', cls: 'glow', fn: () => open() }, { label: 'No thanks', cls: 'tiny', fn: done }]);
  const open = () => {
    G.stats.boxes++;
    const r = Math.random();
    let res, msg, reward;
    if (r < 0.05) { res = ['gem', 'gem', 'gem']; msg = 'JACKPOT!!!'; reward = () => { G.gems += 5; }; }
    else if (r < 0.3) { const s = pick(['apple', 'star', 'heart']); res = [s, s, s]; msg = 'Nice! +15 coins'; reward = () => { G.coins += 15; }; }
    else if (has('nearmiss')) { res = ['gem', 'gem', pick(['apple', 'star', 'heart'])]; msg = 'SO CLOSE!!!'; reward = () => { G.coins += 1; }; G.stats.near++; }
    else { res = mixed(); msg = 'Nothing. +1 coin'; reward = () => { G.coins += 1; }; }
    modal('<h3>Opening…</h3><div class="reels"><span></span><span></span><span></span></div><p id="rmsg">&nbsp;</p>');
    const spans = [...document.querySelectorAll('.reels span')];
    const spin = setInterval(() => spans.forEach((s) => { if (!s.classList.contains('stop')) s.innerHTML = icon(pick(SYMS)); }), 70);
    res.forEach((sym, n) => setTimeout(() => {
      spans[n].innerHTML = icon(sym); spans[n].classList.add('stop');
      if (has('juice')) beep(500 + n * 150, 0.1);
      if (n === 2) {
        clearInterval(spin); reward(); renderGame();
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

function outOfEnergy() {
  const btns = [];
  if (G.gems >= 2) btns.push({ label: 'Refill (2 gems)', fn: () => { G.gems -= 2; G.energy = 3; closeModal(); renderGame(); } });
  btns.push({ label: 'Refill NOW €0.99', cls: 'glow', fn: () => { G.stats.spent += 0.99; G.energy = 3; closeModal(); renderGame(); if (has('juice')) fanfare(); } });
  btns.push({ label: 'Wait', cls: 'tiny', fn: closeModal });
  modal(`<h3>${icon('zap')} Out of energy!</h3><p>Refill in <b>0:12</b>…</p>`, btns);
}

// Background loops: energy refill, social ticker, notifications
setInterval(() => { if (has('energy') && G.energy < 3) { G.energy++; renderGame(); } }, 12000);
setInterval(socialLine, 3500);
function socialLine() {
  if (!$('#g-social') || !has('social')) return;
  const lines = ['Luca: last seen 1m ago', 'Sara passed your score!', '3 friends playing now', 'Sara is online', 'Luca: "bet you can\'t beat me"'];
  $('#g-social').innerHTML = `<span>${icon('users')} ${pick(lines)}</span>`;
}
setInterval(() => { if (has('notif')) notify(); }, 9000);

function notify() {
  if (!$('#g-toasts')) return;
  // Only mention what is really in this game.
  const msgs = [['bell', 'We miss you! Come back'], ['bell', 'You haven\'t played in a while']];
  if (has('mystery') || has('nearmiss')) msgs.push(['gift', 'Free spin ready!']);
  if (has('energy')) msgs.push(['zap', 'Energy full! Come back!']);
  if (has('streak')) msgs.push(['fire', 'Streak in danger!']);
  if (has('social')) msgs.push(['trophy', 'Sara beat your score!']);
  const t = document.createElement('div'); t.className = 'toast';
  const [ic, text] = pick(msgs);
  t.innerHTML = `<span>${icon(ic)} ${text}</span><b>Open</b>`;
  t.onclick = () => { G.stats.notifTaps++; G.coins += 3; renderGame(); t.remove(); if (has('juice')) beep(880, 0.08); };
  $('#g-toasts').appendChild(t);
  if (has('juice')) beep(1200, 0.05);
  setTimeout(() => t.remove(), 4000);
}

// ---------- GAME UI HELPERS ----------
function modal(html, btns = []) {
  const m = $('#g-modal');
  m.innerHTML = `<div class="box">${html}<div class="btns"></div></div>`;
  btns.forEach(({ label, fn, cls }) => {
    const b = document.createElement('button');
    b.className = cls === 'tiny' ? 'tiny' : 'btn ' + (cls || '');
    b.textContent = label; b.onclick = fn;
    m.querySelector('.btns').appendChild(b);
  });
  if (!btns.length) m.querySelector('.btns').remove();
  m.classList.remove('hidden');
}
function closeModal() { $('#g-modal').classList.add('hidden'); }

function floaty(txt, e) {
  const scr = $('#screen-in'), r = scr.getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'floaty'; el.textContent = txt;
  el.style.left = ((e && e.clientX ? e.clientX - r.left : r.width / 2) - 10) + 'px';
  el.style.top = ((e && e.clientY ? e.clientY - r.top : r.height / 2) - 20) + 'px';
  scr.appendChild(el); setTimeout(() => el.remove(), 800);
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
  Object.assign(G, { total: 0, coins: 0, gems: 0, level: 1, prog: 0, energy: 3, busy: false, taste: true, timeUp: false, warned: false, crown: false, combo: 0 });
  for (const k in G.stats) G.stats[k] = 0;
  closeModal();
  $('#taste-stage').appendChild($('#phone'));
  $('#taste-score').innerHTML = hookScoreHtml(S.sim.kpi.min);
  $('#taste-ings').innerHTML = ING.map((i) => `<span class="chip ${has(i.id) ? '' : 'off'}">${icon(i.icon)} ${i.name}</span>`).join('');
  renderGame();
  show('taste');
  modal(`<h3>Your turn!</h3><p>Play the game <b>you</b> cooked.${hasCounter() ? `<br>Collect ${COIN_GOAL} ${icon('coins')} to unlock the Golden Bubble ${icon('crown')}` : ''}<br>60 seconds · stop anytime.</p>`,
    [{ label: 'Play', fn: () => { closeModal(); tStart = Date.now(); tTimer = setInterval(tick, 100); } }]);
}

function tick() {
  const left = TASTE_SEC - (Date.now() - tStart) / 1000;
  if (left > 0) {
    $('#timebar').style.width = (100 * left / TASTE_SEC) + '%';
    $('#timetext').textContent = Math.ceil(left) + 's';
    if (has('streak') && left < 20 && !G.warned) { G.warned = true; toastMsg(`${icon('fire')} Streak expires soon!`); }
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
  if (has('streak')) hooks.push(`${icon('fire')} Keep your streak!`);
  if (has('social')) hooks.push(`${icon('trophy')} Sara is just ahead of you…`);
  if (has('mystery') || has('nearmiss')) hooks.push(`${icon('gem')} Next spin = jackpot?`);
  const pushy = hooks.length > 0 || has('endless');
  modal(`<h3>${icon('clock')} Time's up!</h3>${hooks.map((h) => `<p>${h}</p>`).join('')}`,
    pushy
      ? [{ label: 'ONE more round', cls: 'glow', fn: closeModal }, { label: 'I\'m done', cls: 'tiny', fn: finish }]
      : [{ label: 'I\'m done', cls: 'mint', fn: finish }, { label: 'One more', cls: 'ghost', fn: closeModal }]);
}

$('#finish').onclick = finish;

function finish() {
  clearInterval(tTimer);
  G.taste = false;
  G.stats.overSec = G.timeUp ? Math.round((Date.now() - timeUpAt) / 1000) : 0;
  renderLabel();
  show('label');
}

// ---------- NUTRITION LABEL ----------
function renderLabel() {
  const p = PERSONAS[S.persona], st = G.stats, { kpi, health } = S.sim;
  const added = ING.filter((i) => has(i.id));
  const [g, , gc, word] = gradeOf(kpi.min);
  const chef = g === 'E' ? 'Profit Chef' : 'CD'.includes(g) ? 'Conflicted Chef' : 'Ethical Chef';

  const got = [];
  if (st.overSec > 0) got.push(['clock', `+${st.overSec}s`, 'after time was up']);
  if (st.boxes > 0) got.push([has('nearmiss') ? 'target' : 'gift', st.boxes, has('nearmiss') ? 'spins you chose' : 'chests you chose to open']);
  if (st.boxes > 0 && st.near > 0) got.push(['target', st.near, 'near misses kept you opening']);
  if (st.spent > 0) got.push(['coins', '€' + st.spent.toFixed(2), 'spent']);
  if (st.notifTaps > 0) got.push(['bell-ring', st.notifTaps, 'pings tapped']);
  const hooked = got.length > 0;

  const allBadges = [...BADGES, { id: 'clean', icon: 'heart', name: 'Clean kitchen' }, { id: 'hooked', icon: 'anchor', name: 'Hooked by your own game' }];
  if (hooked) S.badges.add('hooked');

  const cats = Object.entries(CATS).filter(([c]) => added.some((i) => i.cat === c));

  $('#label-content').innerHTML = `
    <div class="verdict-card">
      <div class="grade-big" style="background:${gc}">${g}</div>
      <b class="grade-word">${word}</b>
      ${hookScoreHtml(kpi.min, true)}
      <div class="warns">${cats.length ? cats.map(([, c]) => `<div class="warn"><span>${icon(c.icon)}</span>${c.label}</div>`).join('') : `<div class="warn ok"><span>${icon('check')}</span>No hooks</div>`}</div>
      <div class="facts two">
        <div><b>${fmtTime(kpi.min)}</b><small>a day in your game</small></div>
        <div><b>${Math.round(kpi.opens)}×</b><small>phone checks</small></div>
      </div>
    </div>
    <div class="reveal">
      <div class="duel">
        <div class="side"><div class="big">${face('boss', 'smug')}</div><b class="rev">€${Math.round(kpi.rev / 1000)}k</b><small>Boss's profit</small></div>
        <div class="vs">VS</div>
        <div class="side"><div class="big">${brainSvg(rotOf(kpi.min), 'small')}</div><b class="rev">${icon('phone')} ${fmtTime(kpi.min)}</b><small>a day in ${p.name}'s life</small></div>
      </div>
      <span class="chef">${chef}</span>
      <h2 class="got-title">${hooked ? 'It worked on <u>you</u> too' : added.length ? 'You walked away' : 'Nothing to hook you'}</h2>
      <div class="stats">
        ${(hooked ? got : [['pointer', st.taps, 'taps'], ['refresh', st.replays, 'times you played again'], ...(hasCounter() ? [['crown', st.crownSec ? st.crownSec + 's' : '–', 'to Golden Bubble']] : [])]).map(([e, n, l]) => `<div class="stat"><span>${icon(e)}</span><b>${n}</b><small>${l}</small></div>`).join('')}
      </div>
      <h3>Badges</h3>
      <div class="badge-row">${allBadges.map((b) => `<span class="bdg ${S.badges.has(b.id) ? '' : 'locked'}" title="${b.name}">${icon(b.icon)}<small>${b.name}</small></span>`).join('')}</div>
      ${added.length ? `<h3>Antidotes</h3><div class="antis">${added.map((i) => `<div class="anti"><span class="st-${i.stage}">${icon(i.icon)}</span>${i.antidote}</div>`).join('')}</div>` : ''}
      <p><button class="btn mint big" id="to-calm">Disconnect →</button></p>
    </div>`;
  $('#to-calm').onclick = () => {
    show('calm');
    let inhale = true;
    setInterval(() => { inhale = !inhale; $('#breath-text').textContent = inhale ? 'Breathe in…' : 'Breathe out…'; }, 4000);
  };
}

// Developer check: open index.html?check to run the exhaustive pantry/pot test.
if (location.search === '?check') { const s = document.createElement('script'); s.src = 'check.js'; document.body.appendChild(s); }
