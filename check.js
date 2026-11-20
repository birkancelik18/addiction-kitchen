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
    clickPotSlot: (id) => { const s = document.querySelector(`.slot.filled[data-id="${id}"]`); if (s) s.click(); },
  };

  // What each action should do (the rules of the pot).
  function expected(set, op, id) {
    const s = new Set(set);
    const addWithSwap = () => { for (const x of [...s]) if (stageOf(x) === stageOf(id)) s.delete(x); s.add(id); };
    if (op === 'tap' || op === 'key') { if (s.has(id)) s.delete(id); else addWithSwap(); }
    else if (op === 'dropInPot') { if (!s.has(id)) addWithSwap(); }
    else if (op === 'clickPotSlot') s.delete(id);
    return s;
  }

  function verify(model, label) {
    const key = [...model].sort().join(',');
    assert([...S.added].sort().join(',') === key, `${label}: pot has [${[...S.added]}], expected [${key}]`);
    const marked = [...document.querySelectorAll('.ing.used')].map((e) => e.dataset.id).sort().join(',');
    assert(marked === key, `${label}: cards marked [${marked}]`);
    const perStage = STAGES.map((st) => [...model].filter((x) => stageOf(x) === st.id).length);
    assert(perStage.every((c) => c <= 1), `${label}: two tricks in one stage`);
    for (const st of STAGES) {
      const slot = document.querySelector(`.slot.st-${st.id}`);
      const want = [...model].find((x) => stageOf(x) === st.id) || '';
      assert(slot && (slot.dataset.id || '') === want, `${label}: ${st.id} slot shows "${slot && slot.dataset.id}"`);
    }
    const fresh = simulate();
    assert(Math.abs(fresh.kpi.min - S.sim.kpi.min) < 1e-9, `${label}: score is stale`);
    assert($('#hook-score .on').textContent === gradeOf(fresh.kpi.min)[0], `${label}: wrong grade shown`);
    assert($('#pot').classList.contains('closed') === fresh.loop, `${label}: loop mark wrong`);
    const want = BADGES.filter((b) => b.test()).map((b) => b.id).sort().join(',');
    const have = [...S.badges].filter((x) => BADGES.some((b) => b.id === x)).sort().join(',');
    assert(have === want, `${label}: badges [${have}], expected [${want}]`);
    assert($('#badges').children.length === (want ? want.split(',').length : 0), `${label}: badge row out of sync`);
    assert(!document.querySelector('body > div.ghost'), `${label}: drag ghost left on screen`);
    assert($('#phone .hud').classList.contains('hidden') === !hasCounter(), `${label}: phone counter visibility`);
    assert($('#g-levelrow').classList.contains('hidden') === !has('bite'), `${label}: phone level bar visibility`);
  }

  const setRecipe = (set) => { S.added = new Set(set); refresh(false); renderGame(); };
  let checks = 0;

  // 1. Every reachable recipe (0 or 1 trick per stage) x every action x every card.
  const options = STAGES.map((st) => [null, ...ING.filter((i) => i.stage === st.id).map((i) => i.id)]);
  const recipes = options.reduce((acc, opts) => acc.flatMap((a) => opts.map((o) => [...a, o])), [[]]);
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

  const ok = !fails.length && !errors.length;
  document.title = ok ? `CHECK PASS (${checks} checks)` : `CHECK FAIL (${fails.length} failures, ${errors.length} errors)`;
  console.log(document.title, fails.slice(0, 20), errors.slice(0, 5));
  window.CHECK = { ok, checks, fails, errors };
})();
