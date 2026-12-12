# Addiction Kitchen 🍳

A browser serious game about the tricks that make apps and games addictive. You work at DopaMine Studios, and the boss wants the most addictive game possible. You cook it from real dark-pattern mechanics, then play it yourself, and then learn to spot the same tricks on your own phone.

![Pick your taste tester](screenshots/1-intro.png)

## How it plays

**1. Pick a taste tester.** Leo (9, Mum's tablet), Mia (14, always online), Sam (30, has a credit card) or Rosa (67, lives alone). Each one falls for different tricks.

**2. Cook.** Drag tricks into the pot to build a hook loop (Trigger → Action → Reward → Investment, after Nir Eyal's Hook model). The boss wants a Hook-Score of **E**. But each trick is pushy (red `!`), and each tester has limited patience and a spend limit. Push too hard and they quit: *"Leo got sick of the nagging and deleted it."* Winning takes a subtle mix, not everything at once. On the right you watch the tester's day change (sleep, mood, money, friends), and their brain rots as your game takes more of it.

![The kitchen: pantry, pot, phone preview and the tester's brain](screenshots/2-kitchen.png)

**3. Taste it.** Play the game you cooked for 60 seconds, with all its chests, likes, streaks, rivals, pings and energy walls. Stop whenever you like.

![Taste test: a mystery chest in the game you cooked](screenshots/3-taste.png)

**4. Read the label.** A Nutri-Score-style verdict: minutes a day, phone checks, what the tester pays a month and what the boss earns from 100,000 of them. It only says *"It worked on you too"* when there's evidence (you played on past the limit or you paid). It also shows what the kitchen did to *you*: how often you changed the recipe, and which of your own tricks (confetti, tiny wins, surprise badges, a cheering boss) kept you at it. Then come questions to talk about, and an antidote for each trick you used.

![Results: grade, boss's profit vs. the tester's day, discussion questions](screenshots/4-results.jpg)

**5. Spot the trick.** Eight made-up app screens, each built on one trick from the pantry. Then a checklist to look for them in your own three most-used apps, and one antidote to pick and do today.

![Spot the trick in a made-up app](screenshots/5-spot.png)

## Run

**Play it:** https://birkancelik18.github.io/addiction-kitchen/

Or open `index.html` in a browser. No build or server needed.

**Playtest:** open `index.html?study`. Players answer the same five questions (`QUIZ` in `game.js`) before and after the game. At the end they get one line (tester, recipe, grade, before/after score, spot score, money paid, overtime, recipe changes, kitchen time, pledge) to paste into your playtest sheet.

**Check:** open `index.html?check` to run the exhaustive test: each trick alone changes only its own part of the phone; all 1024 recipes × every action × every card; random sequences; every tester quits when everything is in the pot but can still be pushed to an E. The tab title shows PASS or FAIL.

## Edit

Content and balance live at the top of `game.js`: `ING` (the tricks, incl. each trick's `annoy`), `STAGES`, `GRADES`, `LOOP_BONUS`, `PERSONAS` (incl. `patience` and `budget`), `BADGES`, `SPOT` (the spot-the-trick screens) and `QUIZ`. The minutes, euros and tester reactions are illustrative, not measured.

**Icons:** pixel icons in `icons.js` are from [pixelarticons](https://github.com/halfmage/pixelarticons) by Gerrit Halfmann (MIT licence); the die, pot and faces are drawn in the same style.

## Evidence and limits

The tricks, the testers' weak spots and the wording of each fact follow peer-reviewed research on addictive design; the design itself borrows from inoculation games, where the player takes the manipulator's role. The background is written up at https://birkancelik18.github.io/birkancelik18/#project/13.

What the game does not claim: it has not been evaluated with players yet. Games like this reliably improve knowledge, while effects on behaviour are small and fade without repetition. The chests and spins pay out rarely on purpose (a jackpot in 1 of 50), because practice games with generous odds encourage real gambling.

## Licence

MIT, see `LICENSE`. Pixel icons from pixelarticons (MIT).
