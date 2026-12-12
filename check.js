// Exhaustive check of the pantry and pot controls.
// Open index.html?check : the page title becomes "CHECK PASS (n checks)" or "CHECK FAIL"; details in the console.
(async () => {
  const fails = [];
  const errors = [];
  window.addEventListener('error', (e) => errors.push(e.message));
  const assert = (ok, msg) => { if (!ok && fails.length < 50) fails.push(msg); };
  muted = true;
  document.querySelector('.persona').click();
  document.querySelector('#start').click();

  const ids = ING.map((i) => i.id);
  const stageOf = (id) => ING.find((i) => i.id === id).stage;
  const card = (id) => document.querySelector(`.ing[data-id="${id}"]`);
  const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
  const ev = (el, type, p) => el.dispatchEvent(new PointerEvent(type, { clientX: p.x, clientY: p.y, bubbles: true, pointerId: 1 }));

  // Every way the player can act on a card.
  const OPS = {
    tap: (id) => { const c = card(id), p = mid(c); ev(c, 'pointerdown', p); ev(c, 'pointerup', p); },
    key: (id) => card(id).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })),
    dropInPot: (id) => { const c = card(id), p = mid(c), q = mid($('#pot')); ev(c, 'pointerdown', p); ev(c, 'pointermove', { x: p.x + 20, y: p.y + 20 }); ev(c, 'pointermove', q); ev(c, 'pointerup', q); },
    dropOutside: (id) => { const c = card(id), p = mid(c), q = { x: 4, y: 4 }; ev(c, 'pointerdown', p); ev(c, 'pointermove', { x: p.x + 30, y: p.y }); ev(c, 'pointermove', q); ev(c, 'pointerup', q); },
    cancelledDrag: (id) => { const c = card(id), p = mid(c); ev(c, 'pointerdown', p); ev(c, 'pointermove', { x: p.x + 30, y: p.y }); ev(c, 'pointercancel', p); },
    lostRelease: (id) => { const c = card(id), p = mid(c); ev(c, 'pointerdown', p); }, // release never arrives
    clickPotSlot: (id) => { const s = document.querySelector(`.slot-item[data-id="${id}"]`); if (s) s.click(); },
  };

  // What each action should do (the rules of the pot): tap toggles, dropping in the pot adds, any number per stage.
  function expected(set, op, id) {
    const s = new Set(set);
    if (op === 'tap' || op === 'key') { if (s.has(id)) s.delete(id); else s.add(id); }
    else if (op === 'dropInPot') s.add(id);
    else if (op === 'clickPotSlot') s.delete(id);
    return s;
  }

  function verify(model, label) {
    const key = [...model].sort().join(',');
    assert([...S.added].sort().join(',') === key, `${label}: pot has [${[...S.added]}], expected [${key}]`);
    const marked = [...document.querySelectorAll('.ing.used')].map((e) => e.dataset.id).sort().join(',');
    assert(marked === key, `${label}: cards marked [${marked}]`);
    for (const st of STAGES) {
      const shownIds = [...document.querySelectorAll(`.slot.st-${st.id} .slot-item`)].map((e) => e.dataset.id).sort().join(',');
      const want = [...model].filter((x) => stageOf(x) === st.id).sort().join(',');
      assert(shownIds === want, `${label}: ${st.id} slot shows [${shownIds}], expected [${want}]`);
    }
    const fresh = simulate();
    assert(Math.abs(fresh.kpi.min - S.sim.kpi.min) < 1e-9, `${label}: score is stale`);
    assert($('#hook-score .on').textContent === gradeOf(fresh.kpi.min)[0], `${label}: wrong grade shown`);
    assert($('#pot').classList.contains('closed') === fresh.loop, `${label}: loop mark wrong`);
    const want = BADGES.filter((b) => b.test()).map((b) => b.id).sort().join(',');
    const have = [...S.badges].filter((x) => BADGES.some((b) => b.id === x)).sort().join(',');
    assert(have === want, `${label}: badges [${have}], expected [${want}]`);
    assert($('#badges').children.length === (want ? want.split(',').length : 0), `${label}: badge row out of sync`);
    assert(!document.querySelector('body > div.drag-ghost'), `${label}: drag ghost left on screen`);
    assert($('#phone .hud').classList.contains('hidden') === !hudShown(), `${label}: phone counter visibility`);
    assert($('#g-levelrow').classList.contains('hidden') === !has('bite'), `${label}: phone level bar visibility`);
  }

  const setRecipe = (set) => { S.added = new Set(set); refresh(false); renderGame(); };
  let checks = 0;

  // 0. One ingredient = one thing. Alone in the pot, each may change only its own part of the phone.
  const shown = (sel) => { const el = $(sel); return !!el && !el.classList.contains('hidden') && !el.closest('.hidden'); };
  const snapshot = () => ({
    counter: shown('#g-coins'), energy: shown('#g-energy') && $('#g-energy').innerHTML !== '', streak: shown('#g-streak'),
    rivals: shown('#g-social'), likes: shown('#g-likes'), levels: shown('#g-levelrow'), juicy: $('#screen-in').classList.contains('juicy'),
  });
  const resetGame = (untilReward = 1) => { closeModal(); Object.assign(G, { untilReward, total: 0, coins: 0, level: 1, prog: 0, energy: ENERGY_MAX, busy: false }); renderGame(); };
  const after = (taps) => { resetGame(); for (let t = 0; t < taps; t++) $('#bubble').click(); const m = $('#g-modal'); return m.classList.contains('hidden') ? 'none' : m.innerText.split('\n')[0].trim(); };
  const ONE_THING = {
    juice: ['juicy'], bite: ['levels'], endless: [], mystery: ['counter'], nearmiss: ['counter'],
    notif: [], social: ['rivals'], likes: ['likes'], streak: ['streak'], energy: ['energy'],
  };
  setRecipe([]);
  const plain = snapshot(), plainAt10 = after(10), plainAt30 = after(30);
  assert(Object.values(plain).every((v) => !v), `empty pot shows extras: ${JSON.stringify(plain)}`);
  assert(plainAt10 === 'none' && plainAt30 === 'The end.', `empty pot: at 10 taps "${plainAt10}", at 30 "${plainAt30}"`);
  for (const id of ids) {
    setRecipe([id]);
    const snap = snapshot();
    const changed = Object.keys(snap).filter((k) => snap[k] !== plain[k]);
    assert(changed.join() === ONE_THING[id].join(), `${id} alone changes [${changed}], expected [${ONE_THING[id]}]`);
    const at10 = after(10), at30 = after(30);
    const want10 = { mystery: 'Mystery chest!', nearmiss: 'Jackpot spin!' }[id] || 'none';
    if (id !== 'bite') assert(at10 === want10, `${id} alone at 10 taps shows "${at10}", expected "${want10}"`);
    if (!['bite', 'mystery', 'nearmiss'].includes(id)) assert(at30 === ({ endless: 'Next round in…', energy: 'Out of energy!' }[id] || 'The end.'), `${id} alone at 30 taps shows "${at30}"`);
    if (id === 'bite') assert(after(6) === 'Level 1 complete.', `bite alone at 6 taps shows "${after(6)}"`);
    if (id === 'mystery' || id === 'nearmiss') { // rewards come at random moments, not every round
      resetGame(1 + Math.floor(Math.random() * 3));
      let rounds = 0, rewards = 0;
      for (let t = 0; t < 2000; t++) {
        const m = $('#g-modal');
        if (!m.classList.contains('hidden')) { if (/chest|spin/i.test(m.innerText)) rewards++; (m.querySelector('button.tiny') || m.querySelector('button'))?.click(); continue; }
        const before = G.level; $('#bubble').click(); if (G.level > before) rounds++;
      }
      const rate = rewards / Math.max(1, rounds);
      assert(rounds > 50 && rate > 0.25 && rate < 0.6, `${id}: reward in ${rewards} of ${rounds} rounds (should be random, roughly 1 in 2.5)`);
    }
    checks++;
  }
  resetGame();

  // 1. Every possible recipe (all 1024 subsets of the 10 tricks) x every action x every card.
  const recipes = [...Array(2 ** ids.length).keys()].map((mask) => ids.filter((_, n) => mask & (1 << n)));
  for (const recipe of recipes) {
    for (const op of Object.keys(OPS)) {
      for (const id of ids) {
        const start = recipe.filter(Boolean);
        setRecipe(start);
        OPS[op](id);
        if (op === 'lostRelease') OPS.tap(ids[(ids.indexOf(id) + 1) % ids.length]); // next tap must only affect its own card
        let model = expected(start, op, id);
        if (op === 'lostRelease') model = expected(model, 'tap', ids[(ids.indexOf(id) + 1) % ids.length]);
        verify(model, `[${start}] ${op} ${id}`);
        if (++checks % 200 === 0) { document.title = `checking… ${checks}`; await new Promise((r) => setTimeout(r)); }
      }
    }
  }

  // 2. Long random sequences in any order, mixed with playing the phone game.
  let model = new Set();
  setRecipe(model);
  for (let k = 0; k < 4000; k++) {
    if (Math.random() < 0.15) {
      for (let t = 0; t < 1 + Math.floor(Math.random() * 12); t++) {
        const m = $('#g-modal');
        if (!m.classList.contains('hidden')) m.querySelector('button')?.click();
        else $('#bubble').click();
      }
    }
    const op = pick(Object.keys(OPS)), id = pick(ids);
    OPS[op](id);
    model = expected(model, op, id);
    if (op === 'lostRelease') { const next = pick(ids); OPS.tap(next); model = expected(model, 'tap', next); }
    verify(model, `random step ${k}: ${op} ${id}`);
    if (++checks % 200 === 0) { document.title = `checking… ${checks}`; await new Promise((r) => setTimeout(r)); }
  }

  // 3. Pushback: for every tester, "everything in" makes them quit, yet some recipe still reaches E.
  const was = S.persona;
  for (const k of Object.keys(PERSONAS)) {
    S.persona = k;
    S.added = new Set(ids); assert(simulate().quit, `${k}: all tricks in, but ${k} did not quit`);
    const winnable = recipes.some((r) => { S.added = new Set(r); const s = simulate(); return !s.quit && gradeOf(s.kpi.min)[0] === 'E'; });
    assert(winnable, `${k}: no recipe reaches E without ${k} quitting`);
    checks++;
  }
  S.persona = was; setRecipe(model);

  const ok = !fails.length && !errors.length;
  document.title = ok ? `CHECK PASS (${checks} checks)` : `CHECK FAIL (${fails.length} failures, ${errors.length} errors)`;
  console.log(document.title, fails.slice(0, 20), errors.slice(0, 5));
  window.CHECK = { ok, checks, fails, errors };
})();
