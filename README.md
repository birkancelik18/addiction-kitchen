# Addiction Kitchen 🍳

A browser serious game: build a hook loop (Trigger → Action → Reward → Investment, after Nir Eyal's
Hook model) from real addictive mechanics, aiming for the boss's Hook-Score "E" for one taste tester.
Each tester is vulnerable to different tricks, and only a closed loop of the right ones reaches E.
Then you play the game you cooked and see whether it hooks you too.

**Run:** open `index.html` in a browser. No build or server needed.

**Edit content and balance:** `ING`, `STAGES`, `GRADES`, `LOOP_BONUS`, `PERSONAS` and `BADGES` at the top of `game.js`.

**Icons:** pixel icons in `icons.js` are from [pixelarticons](https://github.com/halfmage/pixelarticons) by Gerrit Halfmann (MIT licence); the die, pot and faces are drawn in the same style.

**Check:** open `index.html?check` to run the exhaustive pantry/pot test (each trick alone changes only its own part of the phone; all 512 recipes × every action × every card; random sequences). The tab title shows PASS or FAIL.
