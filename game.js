// Addiction Kitchen: drag addictive mechanics into a pot, watch the tester, then play the result yourself.
const $ = (s) => document.querySelector(s);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- DATA ----------
// fx = [min/day, opens/day, k€/month, sleep, mood, wallet, friends]  (last four = damage to the tester)
const ING = [
  { id: 'juice', emoji: '✨', name: 'Sugar Rush', term: 'Juicy feedback', cat: 'mind', stage: 'action', does: 'Sounds, confetti, combos up to ×5', power: 6, fx: [5, 1, 0, 2, 4, 0, 1],
    fact: 'Big reactions to tiny wins = fake achievement.', antidote: 'Mute it. Try greyscale.', say: '"So satisfying!! 🎉"' },
  { id: 'bite', emoji: '⏱️', name: 'Snack Size', term: 'Micro-rewards', cat: 'time', stage: 'action', does: 'Levels: 40 → 8 taps, +10 🪙 each', power: 8, fx: [10, 3, 0, 5, 3, 0, 3],
    fact: 'Tiny tasks → a reward every few seconds.', antidote: 'Pick your number of rounds first.', say: '"Just one more…"' },
  { id: 'mystery', emoji: '🎁', name: 'Mystery Box', term: 'Variable reward', cat: 'mind', stage: 'reward', does: 'A random chest after every level', power: 18, fx: [12, 3, 2, 4, 8, 4, 2],
    fact: 'Unpredictable rewards spike dopamine the most.', antidote: 'Would you buy it if you saw inside?', say: '"14 chests today! 💎 once!"' },
  { id: 'nearmiss', emoji: '🎰', name: 'Almost Jackpot', term: 'Near miss', cat: 'mind', stage: 'reward', does: 'A spin after every level that almost wins', power: 12, fx: [8, 2, 3, 3, 8, 6, 0],
    fact: 'Almost winning feels like winning → try again.', antidote: 'Almost = lost. Odds never change.', say: '"SO close! Next time…"' },
  { id: 'streak', emoji: '🔥', name: 'Daily Streak', term: 'Playing by appointment', cat: 'time', stage: 'invest', does: 'A streak you must not break', power: 11, fx: [6, 4, 0, 9, 5, 0, 3],
    fact: 'Fear of losing beats the joy of winning.', antidote: 'Break a streak on purpose.', say: '"Can\'t sleep, gotta do my daily 🔥"' },
  { id: 'notif', emoji: '🔔', name: 'Ping!', term: 'External trigger', cat: 'time', stage: 'trigger', does: 'Push messages pull you back', power: 10, fx: [8, 9, 0, 11, 5, 0, 4],
    fact: 'The app decides when you come back.', antidote: 'Only humans may notify you.', say: '*checks phone 40×*' },
  { id: 'social', emoji: '👥', name: 'Last Seen', term: 'Social pressure (FOMO)', cat: 'social', stage: 'trigger', does: 'Rivals + "last seen" in the game', power: 12, fx: [10, 5, 1, 5, 12, 2, 9],
    fact: 'Friends online, you falling behind = FOMO.', antidote: 'Hide your "last seen".', say: '"Sara beat me AGAIN 😤"' },
  { id: 'endless', emoji: '♾️', name: 'Bottomless Bowl', term: 'No stopping cues', cat: 'time', stage: 'action', does: 'Next level starts by itself', power: 14, fx: [20, 1, 0, 15, 6, 0, 9],
    fact: 'No stopping cue → no moment to stop.', antidote: 'Set your own timer.', say: '"Wait… it\'s 2 AM?"' },
  { id: 'energy', emoji: '⚡', name: 'Pay to Skip', term: 'Energy & gems', cat: 'money', stage: 'invest', does: '3 levels, then wait or pay €0.99', power: 9, fx: [6, 4, 9, 3, 6, 18, 0],
    fact: 'Create frustration, then sell the cure.', antidote: '€0.99/day = €361/year.', say: '"Just €0.99… again 💳"' },
];
// Nir Eyal's Hook model: a habit forms when all four stages form a loop. One ingredient per stage.
const STAGES = [
  { id: 'trigger', icon: '🔔', name: 'Trigger', hint: 'brings them back' },
  { id: 'action', icon: '👆', name: 'Action', hint: 'easy to start' },
  { id: 'reward', icon: '🎲', name: 'Reward', hint: 'unpredictable' },
  { id: 'invest', icon: '🔒', name: 'Investment', hint: 'hard to leave' },
];
const LOOP_BONUS = 1.5;
// Families from Zagal et al.'s dark game design patterns (time, money, social) plus the later "psychological" group.
const CATS = {
  time:   { icon: '⏰', label: 'Steals time' },
  money:  { icon: '💰', label: 'Costs money' },
  social: { icon: '👥', label: 'Social pressure' },
  mind:   { icon: '🧠', label: 'Mind tricks' },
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
  leo:  { name: 'Leo',  age: 9,  face: '👦', busy: ['🏫', 'School'], tag: 'Mum\'s tablet', sens: { juice: 1.6, mystery: 1.5, energy: 1.4, nearmiss: 1.2, social: 0.6, notif: 0.8 } },
  mia:  { name: 'Mia',  age: 14, face: '👧', busy: ['🏫', 'School'], tag: 'Always online', sens: { social: 1.7, streak: 1.6, endless: 1.5, notif: 1.3, juice: 0.9 } },
  sam:  { name: 'Sam',  age: 30, face: '🧑', busy: ['💼', 'Work'], tag: 'Has a credit card', sens: { energy: 1.6, nearmiss: 1.4, endless: 1.2, notif: 1.2, juice: 0.7, social: 0.8 } },
  rosa: { name: 'Rosa', age: 67, face: '👵', busy: ['🏡', 'Housework'], tag: 'Lives alone', sens: { notif: 1.6, nearmiss: 1.5, mystery: 1.4, social: 1.3, streak: 0.8 } },
};

const fmtTime = (m) => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };
// A 24h day. Time in your game is taken from hobbies first, then friends, then sleep.
function dayOf(gameMin) {
  const p = PERSONAS[S.persona];
  const parts = [
    { id: 'sleep', icon: '😴', label: 'Sleep', min: 540, color: '#8e9ce6' },
    { id: 'busy', icon: p.busy[0], label: p.busy[1], min: 420, color: '#c9b79c' },
    { id: 'friends', icon: '🫂', label: 'Friends & family', min: 240, color: '#3bb39a' },
    { id: 'hobby', icon: '🎨', label: 'Hobbies & outside', min: 240, color: '#ffc94a' },
  ];
  const take = { hobby: 0.5, friends: 0.3, sleep: 0.2 };
  for (const part of parts) part.lost = Math.min(part.min, gameMin * (take[part.id] || 0));
  for (const part of parts) part.min -= part.lost;
  parts.push({ id: 'game', icon: '📱', label: 'Your game', min: gameMin, color: '#e63e11', lost: 0 });
  return parts;
}
const BARS = [['sleep', '😴'], ['mood', '🙂'], ['wallet', '💶'], ['friends', '🫂']];
const BADGES = [
  { id: 'first', icon: '🥄', name: 'First hook', test: () => S.added.size >= 1 },
  { id: 'loop', icon: '🔁', name: 'Loop closed', test: () => S.sim.loop },
  { id: 'casino', icon: '🎰', name: 'Casino architect', test: () => has('nearmiss') && has('energy') },
  { id: 'thief', icon: '⏳', name: 'Time thief', test: () => has('endless') && has('notif') },
  { id: 'fomo', icon: '👻', name: 'FOMO factory', test: () => has('social') && has('streak') },
  { id: 'wallet', icon: '💸', name: 'Wallet drainer', test: () => has('energy') && has('mystery') },
  { id: 'boss', icon: '🏆', name: 'Boss\'s favourite', test: () => gradeOf(S.sim.kpi.min)[0] === 'E' },
];
const BOSS_YES = ['Now we\'re cooking! 📈', 'Retention UP! 🤑', 'Investors love it!', 'More! MORE!', 'Chart-topper vibes 🚀'];
const BOSS_NO = ['Taking it OUT?! 😤', 'Flat is dead.', 'Designer or doctor?'];
const MOODS = [[85, '😄'], [65, '🙂'], [45, '😐'], [25, '😟'], [10, '😫'], [-1, '🧟']];

// ---------- STATE ----------
const S = { persona: null, added: new Set(), badges: new Set(), sim: null };
const G = { coins: 0, gems: 0, level: 1, prog: 0, energy: 3, busy: false, taste: false, timeUp: false, warned: false,
  stats: { taps: 0, levels: 0, boxes: 0, near: 0, spent: 0, extra: 0, notifTaps: 0, overSec: 0, crownSec: 0 } };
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

// ---------- INTRO ----------
for (const [key, p] of Object.entries(PERSONAS)) {
  const b = document.createElement('button');
  b.className = 'persona';
  b.innerHTML = `<div class="face">${p.face}</div><b>${p.name}, ${p.age}</b><small>${p.tag}</small>`;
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
  $('#t-face').textContent = p.face;
  $('#t-name').textContent = `${p.name}, ${p.age}`;
  $('#day-title').textContent = `${p.name}'s day`;
  $('#pantry').innerHTML = STAGES.map((st) => `<div class="stage-row st-${st.id}"><div class="stage-lbl">${st.icon} ${st.name}<small>${st.hint}</small></div><div class="stage-cards">${
    ING.filter((i) => i.stage === st.id).map((i) =>
      `<div class="ing" data-id="${i.id}" title="📱 ${i.does.replaceAll('"', '&quot;')}"><span class="ie">${i.emoji}</span><span class="in">${i.name}</span><span class="it">${i.term}</span></div>`).join('')}</div></div>`).join('');
  document.querySelectorAll('.ing').forEach(makeDraggable);
  $('#stage').appendChild($('#phone-tpl').content.cloneNode(true));
  $('#bubble').onclick = tap;
  $('#serve').onclick = startTaste;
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
      drag.ghost.textContent = ING.find((i) => i.id === id).emoji;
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
    say(old ? `Swapped ${old.emoji} for ${i.emoji}` : pick(BOSS_YES));
    $('#t-say').textContent = i.say;
    restart($('#t-say'), 'pop');
    restart($('#pot'), 'splash');
    potBubbles();
    showFact(i);
    refresh(true, before);
    if (S.sim.loop && !before.loop) say(`🔁 Loop closed! Every trick ×${LOOP_BONUS}`);
    if (gradeOf(S.sim.kpi.min)[0] === 'E') say(`🏆 An E! ${PERSONAS[S.persona].name} is hooked. Serve it!`);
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
    return `<div class="slot st-${st.id} ${i ? 'filled' : ''}" style="--d:${n * 0.3}s"><span>${i ? i.emoji : st.icon}</span><small>${st.name}</small></div>`;
  }).join('<b class="arrow">→</b>') + '<b class="arrow back">↺</b>';
  $('#pot').classList.toggle('closed', S.sim.loop);
  const day = dayOf(kpi.min);
  $('#day').innerHTML = day.map((d) => `<div class="seg seg-${d.id}" style="width:${d.min / 14.4}%;background:${d.color}" title="${d.label}">${d.min >= 90 ? d.icon : ''}</div>`).join('');
  $('#day-legend').innerHTML = day.map((d) => `<li class="${d.id === 'game' ? 'game' : ''}"><span class="dot" style="background:${d.color}"></span>${d.icon} ${d.label}<b>${fmtTime(d.min)}</b>${d.lost >= 1 ? `<em>−${fmtTime(d.lost)}</em>` : ''}</li>`).join('');
  const spend = Math.round((100 - life.wallet) * 0.6);
  $('#t-facts').innerHTML = `📱 Checks the phone <b>${Math.round(kpi.opens)}×</b> a day` + (spend > 0 ? `<br>💳 Spends <b>€${spend}</b> a month on it` : '');
  if (hurt && before && kpi.min > before.kpi.min) floatAt($('#day'), '📱 +' + fmtTime(kpi.min - before.kpi.min));
  const prev = $('#hook-score').dataset.g, [g, , , word] = gradeOf(kpi.min);
  $('#hook-score').innerHTML = hookScoreHtml(kpi.min) + `<div class="gword"><b>${word}</b><small>${fmtTime(kpi.min)} a day${S.sim.loop ? ' · 🔁 loop ×' + LOOP_BONUS : ''} · boss wants <b>E</b></small></div>`;
  $('#serve').classList.toggle('glow', g === 'E');
  $('#hook-score').dataset.g = g;
  if (prev && prev !== g) restart($('#hook-score'), 'pop');
  $('#t-mood').textContent = MOODS.find(([t]) => health > t)[1];
  $('#t-face').style.filter = `grayscale(${1 - health / 100})`;
  for (const b of BADGES) if (!S.badges.has(b.id) && b.test()) { S.badges.add(b.id); setTimeout(() => badgePop(b), 900); }
  $('#badges').innerHTML = BADGES.filter((b) => S.badges.has(b.id)).map((b) => `<span class="bdg" title="${b.name}">${b.icon}</span>`).join('');
}

const color = (v) => (v > 60 ? 'var(--mint)' : v > 30 ? 'var(--mustard)' : 'var(--tomato)');
function floatAt(el, txt) {
  const r = el.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'dmg'; f.textContent = txt;
  f.style.left = r.right - 90 + 'px'; f.style.top = r.top + window.scrollY - 30 + 'px';
  document.body.appendChild(f); setTimeout(() => f.remove(), 1000);
}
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
  const fit = m > 1.2 ? `<div class="fit hot">🎯 Works great on ${p.name}!</div>` : m < 1 ? `<div class="fit cold">😴 ${p.name} barely cares</div>` : '';
  f.innerHTML = `<span class="fe">${i.emoji}</span><div><b>${i.name}</b> <small class="term">${STAGES.find((st) => st.id === i.stage).icon} ${i.term}</small><br>${i.fact}<div class="does">📱 ${i.does}</div>${fit}</div>`;
  f.classList.remove('hidden'); restart(f, 'in');
  clearTimeout(factT); factT = setTimeout(() => f.classList.add('hidden'), 3800);
}
function badgePop(b) {
  const el = $('#badge-pop');
  el.innerHTML = `<div class="bi">${b.icon}</div><small>Badge unlocked</small><b>${b.name}</b>`;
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

// ---------- THE GAME (inside the phone) ----------
const target = () => (has('bite') ? 8 : 40);
const COIN_GOAL = 100;
function unlockCrown() {
  G.crown = true;
  if (G.taste) G.stats.crownSec = Math.round((Date.now() - tStart) / 1000);
  if (has('juice')) { toastMsg('👑 Golden Bubble unlocked!'); burst(30); fanfare(); }
  else toastMsg('Golden Bubble unlocked.');
}

function renderGame() {
  const phone = $('#phone');
  if (!phone) return;
  phone.style.setProperty('--heat', S.added.size / STAGES.length);
  $('#screen-in').classList.toggle('juicy', has('juice'));
  $('#g-coins').textContent = `🪙 ${G.coins}/${COIN_GOAL} 👑`;
  if (G.coins >= COIN_GOAL && !G.crown) unlockCrown();
  $('#bubble').textContent = G.crown ? '👑' : has('juice') ? '🫧' : 'tap';
  $('#g-gems').textContent = '💎 ' + G.gems;
  $('#g-gems').classList.toggle('hidden', !has('mystery') && !has('nearmiss') && !has('energy'));
  $('#g-energy').textContent = has('energy') ? '⚡'.repeat(G.energy) + '·'.repeat(3 - G.energy) : '';
  $('#g-streak').classList.toggle('hidden', !has('streak'));
  $('#g-social').classList.toggle('hidden', !has('social'));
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
  G.coins += mult; G.prog++; G.stats.taps++;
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
  if (has('juice')) { burst(30); shake(); fanfare(); }
  if (has('bite')) G.coins += 10;
  const next = () => { G.busy = false; closeModal(); renderGame(); if (G.taste && G.timeUp) timeUpModal(); };
  if (has('mystery') || has('nearmiss')) chest(() => afterLevel(next));
  else afterLevel(next);
}

function afterLevel(next) {
  if (has('endless')) {
    let n = 3;
    let t;
    modal(`<h3>Level ${G.level} in…</h3><div class="big-n" id="cd">${n}</div>`,
      [{ label: 'stop playing', cls: 'tiny', fn: () => { clearInterval(t); if (G.taste) { G.busy = false; finish(); } else next(); } }]);
    t = setInterval(() => { n--; if (n <= 0 || !$('#cd')) { clearInterval(t); next(); } else $('#cd').textContent = n; }, 600);
  } else {
    const bonus = has('bite') ? '<p>+10 🪙</p>' : '';
    if (has('juice')) modal(`<h3>🎉 LEVEL UP! 🎉</h3>${bonus}`, [{ label: 'Next level ▶', fn: next }]);
    else modal(`<p>Level ${G.level - 1} complete.</p>${bonus}`, [{ label: 'Continue', cls: 'plain', fn: next }]);
  }
}

const SYMS = ['🍒', '🍋', '⭐', '🔔', '💎'];
function chest(done) {
  const icon = has('nearmiss') ? '🎰' : '🎁';
  modal(`<h3>${icon} ${has('nearmiss') ? 'Jackpot spin!' : 'Mystery chest!'}</h3><div class="chest" id="chest">${icon}</div><p><small>Could be a 💎 jackpot…</small></p>`,
    [{ label: has('nearmiss') ? 'Spin 🎰' : 'Open it 🎁', cls: 'glow', fn: () => open() }, { label: 'No thanks', cls: 'tiny', fn: done }]);
  const open = () => {
    G.stats.boxes++;
    const r = Math.random();
    let res, msg, reward;
    if (r < 0.05) { res = ['💎', '💎', '💎']; msg = '💎 JACKPOT!!! 💎'; reward = () => { G.gems += 5; }; }
    else if (r < 0.3) { const s = pick(['🍒', '🍋', '⭐']); res = [s, s, s]; msg = 'Nice! +15 🪙'; reward = () => { G.coins += 15; }; }
    else if (has('nearmiss')) { res = ['💎', '💎', pick(['🍒', '🍋', '⭐'])]; msg = 'SO CLOSE!!! 😱'; reward = () => { G.coins += 1; }; G.stats.near++; }
    else { res = mixed(); msg = 'Nothing. +1 🪙'; reward = () => { G.coins += 1; }; }
    modal('<h3>Opening…</h3><div class="reels"><span>❔</span><span>❔</span><span>❔</span></div><p id="rmsg">&nbsp;</p>');
    const spans = [...document.querySelectorAll('.reels span')];
    const spin = setInterval(() => spans.forEach((s) => { if (!s.classList.contains('stop')) s.textContent = pick(SYMS); }), 70);
    res.forEach((sym, n) => setTimeout(() => {
      spans[n].textContent = sym; spans[n].classList.add('stop');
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
function mixed() { const s = [...SYMS].sort(() => Math.random() - 0.5); return s[0] === '💎' && s[1] === '💎' ? s.slice(1, 4) : s.slice(0, 3); }

function outOfEnergy() {
  const btns = [];
  if (G.gems >= 2) btns.push({ label: '💎 Refill (2 gems)', fn: () => { G.gems -= 2; G.energy = 3; closeModal(); renderGame(); } });
  btns.push({ label: '💳 Refill NOW €0.99', cls: 'glow', fn: () => { G.stats.spent += 0.99; G.energy = 3; closeModal(); renderGame(); if (has('juice')) fanfare(); } });
  btns.push({ label: 'Wait', cls: 'tiny', fn: closeModal });
  modal('<h3>⚡ Out of energy!</h3><p>Refill in <b>0:12</b>…</p>', btns);
}

// Background loops: energy refill, social ticker, notifications
setInterval(() => { if (has('energy') && G.energy < 3) { G.energy++; renderGame(); } }, 12000);
setInterval(() => {
  if (!$('#g-social') || !has('social')) return;
  const lines = ['👀 Luca: last seen 1m ago', `🏆 Sara passed you! (Lv ${G.level + 1})`, '💬 3 friends playing now', '🟢 Sara is online', `😏 Luca: "beat lv ${G.level + 2}, I dare you"`];
  $('#g-social').innerHTML = `<span>${pick(lines)}</span>`;
}, 3500);
setInterval(() => { if (has('notif')) notify(); }, 9000);

function notify() {
  if (!$('#g-toasts')) return;
  // Only mention what is really in this game.
  const msgs = ['😢 We miss you! Come back', '👀 You haven\'t played in a while'];
  if (has('mystery') || has('nearmiss')) msgs.push('🎁 Free spin ready!');
  if (has('energy')) msgs.push('⚡ Energy full! Come back!');
  if (has('streak')) msgs.push('🔥 Streak in danger!');
  if (has('social')) msgs.push('🏆 Sara beat your score!');
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span>${pick(msgs)}</span><b>Open</b>`;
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
$('#mute').onclick = () => { muted = !muted; $('#mute').textContent = muted ? '🔇' : '🔊'; };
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
  say(S.added.size ? 'Taste time 😋' : 'An EMPTY pot?! 😡');
  if (S.added.size <= 2) S.badges.add('clean');
  Object.assign(G, { coins: 0, gems: 0, level: 1, prog: 0, energy: 3, busy: false, taste: true, timeUp: false, warned: false, crown: false, combo: 0 });
  for (const k in G.stats) G.stats[k] = 0;
  closeModal();
  $('#taste-stage').appendChild($('#phone'));
  $('#taste-score').innerHTML = hookScoreHtml(S.sim.kpi.min);
  $('#taste-ings').innerHTML = ING.map((i) => `<span class="chip ${has(i.id) ? '' : 'off'}">${i.emoji} ${i.name}</span>`).join('');
  renderGame();
  show('taste');
  modal(`<h3>🍽️ Your turn!</h3><p>Play the game <b>you</b> cooked.<br>🎯 Collect ${COIN_GOAL} 🪙 to unlock the 👑 Golden Bubble.<br>⏱️ 60s · stop anytime.</p>`,
    [{ label: 'Play ▶', fn: () => { closeModal(); tStart = Date.now(); tTimer = setInterval(tick, 100); } }]);
}

function tick() {
  const left = TASTE_SEC - (Date.now() - tStart) / 1000;
  if (left > 0) {
    $('#timebar').style.width = (100 * left / TASTE_SEC) + '%';
    $('#timetext').textContent = Math.ceil(left) + 's';
    if (has('streak') && left < 20 && !G.warned) { G.warned = true; toastMsg('⏰ Streak expires soon!'); }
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
  if (has('streak')) hooks.push('🔥 Keep your streak!');
  if (has('social')) hooks.push('🏆 Sara is 1 level ahead…');
  if (has('mystery') || has('nearmiss')) hooks.push('💎 Next spin = jackpot?');
  const pushy = hooks.length > 0 || has('endless');
  modal(`<h3>⏰ Time's up!</h3>${hooks.map((h) => `<p>${h}</p>`).join('')}`,
    pushy
      ? [{ label: 'ONE more level ▶', cls: 'glow', fn: closeModal }, { label: 'I\'m done', cls: 'tiny', fn: finish }]
      : [{ label: 'I\'m done ✓', cls: 'mint', fn: finish }, { label: 'One more', cls: 'ghost', fn: closeModal }]);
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
  const chef = g === 'E' ? '🤑 Profit Chef' : 'CD'.includes(g) ? '😬 Conflicted Chef' : '🥗 Ethical Chef';

  const got = [];
  if (st.overSec > 0) got.push(['⏰', `+${st.overSec}s`, 'after time was up']);
  if (st.boxes > 0) got.push([has('nearmiss') ? '🎰' : '🎁', st.boxes, has('nearmiss') ? 'spins you chose' : 'chests you chose to open']);
  if (st.boxes > 0 && st.near > 0) got.push(['🎰', st.near, 'near misses kept you opening']);
  if (st.spent > 0) got.push(['💳', '€' + st.spent.toFixed(2), 'spent']);
  if (st.notifTaps > 0) got.push(['🔔', st.notifTaps, 'pings tapped']);
  const hooked = got.length > 0;

  const allBadges = [...BADGES, { id: 'clean', icon: '😇', name: 'Clean kitchen' }, { id: 'hooked', icon: '🪝', name: 'Hooked by your own game' }];
  if (hooked) S.badges.add('hooked');

  const cats = Object.entries(CATS).filter(([c]) => added.some((i) => i.cat === c));

  $('#label-content').innerHTML = `
    <div class="verdict-card">
      <div class="grade-big" style="background:${gc}">${g}</div>
      <b class="grade-word">${word}</b>
      ${hookScoreHtml(kpi.min, true)}
      <div class="warns">${cats.length ? cats.map(([, c]) => `<div class="warn"><span>${c.icon}</span>${c.label}</div>`).join('') : '<div class="warn ok"><span>✅</span>No hooks</div>'}</div>
      <div class="facts two">
        <div><b>${fmtTime(kpi.min)}</b><small>a day in your game</small></div>
        <div><b>${Math.round(kpi.opens)}×</b><small>phone checks</small></div>
      </div>
    </div>
    <div class="reveal">
      <div class="duel">
        <div class="side"><div class="big">🧔</div><b class="rev">€${Math.round(kpi.rev / 1000)}k</b><small>Boss's profit</small></div>
        <div class="vs">VS</div>
        <div class="side"><div class="big">${p.face}${MOODS.find(([t]) => health > t)[1]}</div><b class="rev">📱 ${fmtTime(kpi.min)}</b><small>${p.name}'s day, gone</small></div>
      </div>
      <span class="chef">${chef}</span>
      <h2 class="got-title">${hooked ? '🪝 It worked on <u>you</u> too' : added.length ? '🧘 You walked away' : '🥗 Nothing to hook you'}</h2>
      <div class="stats">
        ${(hooked ? got : [['👆', st.taps, 'taps'], ['🏁', st.levels, 'levels'], ['👑', st.crownSec ? st.crownSec + 's' : '–', 'to Golden Bubble']]).map(([e, n, l]) => `<div class="stat"><span>${e}</span><b>${n}</b><small>${l}</small></div>`).join('')}
      </div>
      <h3>🏅 Badges</h3>
      <div class="badge-row">${allBadges.map((b) => `<span class="bdg ${S.badges.has(b.id) ? '' : 'locked'}" title="${b.name}">${b.icon}<small>${b.name}</small></span>`).join('')}</div>
      ${added.length ? `<h3>💊 Antidotes</h3><div class="antis">${added.map((i) => `<div class="anti"><span>${i.emoji}</span>${i.antidote}</div>`).join('')}</div>` : ''}
      <p><button class="btn mint big" id="to-calm">Disconnect →</button></p>
    </div>`;
  $('#to-calm').onclick = () => {
    show('calm');
    let inhale = true;
    setInterval(() => { inhale = !inhale; $('#breath-text').textContent = inhale ? 'Breathe in…' : 'Breathe out…'; }, 4000);
  };
}
