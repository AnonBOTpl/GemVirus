<div align="center">
  <h1>💎 GemVirus</h1>
  <p>A highly polished, dependency-free vanilla JavaScript Match-3 puzzle game featuring a spreading ice virus, epic power-up combinations, and an integrated Web Audio API synthesizer.</p>

  <a href="https://AnonBOTpl.github.io/GemVirus/">
    <img src="https://img.shields.io/badge/🎮%20PLAY%20THE%20GAME-Click%20Here-2ecc71?style=for-the-badge" alt="Play the Game" />
  </a>
  <br><br>
  
  <p>
    <a href="README_PL.md">🇵🇱 Przeczytaj po polsku (Polish Version)</a>
  </p>
</div>

---

<p align="center"><img src="https://raw.githubusercontent.com/AnonBOTpl/GemVirus/main/screen.png" alt="GemVirus Gameplay" width="80%"></p>

## 🌟 Features

- **No Dependencies:** Built entirely with pure HTML5, CSS3, and Vanilla JS. No React, no external libraries, no image files.
- **Dynamic Virus Mechanic:** Frozen tiles (`Ice Blocks`) are obstacles. If you don't break them during your turn, the virus spreads to adjacent fruits!
- **Epic Combos & Power-ups:**
  - Match 4 ➡️ **Bomb** (3x3 explosion)
  - Match T or L shape ➡️ **Cross Bomb** (clears a row and column)
  - Match 5 ➡️ **Lightning** (clears all gems of a specific color)
  - **Combine Power-ups!** Swap two power-ups directly to unleash massive chain reactions (e.g., Armageddon, Infection).
- **SVG Graphics & Particles:** Fruit, power-ups, ice and the Virus Core are vector icons drawn in code; bursts, shockwaves and board shake are pure code too — still zero external assets.
- **Procedural Synthesizer Audio & Music:** Layered sound effects and a 16-bar background music loop with calm / low-moves tension / finale moods, generated in real time with the **Web Audio API** (separate Music toggle).
- **4 Game Modes:**
  - **📖 Story Mode:** A 30-level campaign in 3 chapters with increasing difficulty and specific goals.
- **🗺️ Level Map & Stars:** Pick any unlocked level, earn 1–3 stars (for moves to spare and score above the goal) and improve each level's best score. Total: ⭐ /90.
  - **⏱️ Arcade Mode:** Classic 30-move limit to get the highest score possible.
  - **📅 Daily Challenge:** One unique board per day — same for all players. Compete on a daily leaderboard!
  - **☕ Relax Mode:** Endless gameplay with no limits and no virus.
- **🏆 Global Leaderboard:** Arcade and Daily Challenge scores saved online. See how you rank against other players.
- **🔨 Boosters:** Hammer, Swap and +5 Moves — one of each per round in Story and Arcade, no inventory and no microtransactions. Daily stays booster-free so its leaderboard stays fair.
- **🏅 Achievements & Daily Streak:** 10 badges to unlock (first Virus Core, 500 ice broken, x5 combo, 90 stars, 7-day Daily streak…), shown in the stats panel.
- **📤 Share Your Daily:** Send today's Daily score and streak to friends with one tap.
- **📊 Player Stats:** Track your games played, best scores, average score, levels completed and favourite mode.
- **🎉 Confetti:** Celebrate new records and level completions in style.
- **📱 PWA Support:** Install GemVirus on your phone or desktop like a native app — works offline too.
- **🖱️ Swipe, Click or Keyboard:** Drag a gem towards its neighbour, use click-then-click, or play with arrow keys + Enter. Works with mouse, touch and stylus.
- **❓ In-Game Help:** A How to Play panel explains matches, power-ups, ice, the Virus Core, boosters, modes and stars (PL/EN).
- **💾 Persistent Campaign:** Story progress is saved — close the tab and pick up where you left off. Reset it any time from the menu.
- **Smart Engine:** Deadlock detector (auto-shuffles if no moves are possible) and a Hint System that suggests a move after 5 seconds of inactivity.
- **Quality of Life:** English/Polish localization, a dark "virus lab" look with one responsive board size that always fits the screen (phone, landscape, desktop), level progress counter in Story mode.

## 🕹️ How to Play

1. **Swipe** a gem towards the neighbour you want to swap it with — or **click** a gem and then click an adjacent one.
2. **Form a line of 3** or more matching items to destroy them and earn points.
3. **Break the Ice!** Match items directly next to frozen blocks to shatter the ice. Don't ignore it, or the virus will spread. In Chapter 3, **Thick Ice** needs two hits (or one power-up), and the **Virus Core** infects a neighbour every few moves until you destroy it.
4. **Stuck? Use a booster** from the bar under the board (Story and Arcade): 🔨 Hammer destroys one tile or hits ice/a Core, 🔄 Swap exchanges any two fruits, ⏩ adds 5 moves. Each booster works once per game and doesn't use up a move.
5. When you run out of moves, any power-ups left on the board detonate automatically. Hit **⏩ Speed up** if you'd rather not watch — your score is exactly the same either way.

## 🛠️ Local Development

To run the game locally, you just need a web browser! No installation required.

1. Clone the repository:
   ```bash
   git clone https://github.com/AnonBOTpl/GemVirus.git
   ```
2. Open the folder and double-click `index.html`.
3. Enjoy!

## 📋 Changelog

### v2.0.3
- In-game confirmation dialog instead of native confirm() (blocked in iframes such as itch.io, which prevented quitting to menu).

### v2.0.2
- PNG PWA icons (192/512/maskable) so Chrome offers installation; install button now appears on PC and Android.

### v2.0.1
- **Stable HUD on phones:** the combo multiplier now grows with a transform instead of a bigger font, and the stats bar has a fixed height with reserved space for numbers — the whole game no longer resizes vertically when the combo changes
- **Install button:** Chrome (PC/Android) offers “📲 Install game” in the main menu when the browser allows PWA installation; on iPhone/iPad the button shows the Share → Add to Home Screen instructions. Hidden once installed
- **Leaderboard resilience:** score download retries once automatically, waits up to 12 s, and the error message now includes a small diagnostic (HTTP code / timeout / network) to tell a blocked connection from a server problem

### v2.0.0 — The Definitive Edition
- **Boosters, one of each per round:** Story and Arcade now start every round with a Hammer, a Swap and +5 Moves. The global inventory and booster rewards are gone (achievements stay as badges) — a small relief on the harder late levels
- **Session isolation:** restarting or going back to the menu mid-animation can no longer let the old game leak into the new one
- **Smoother performance:** tiles move with `transform` instead of `top/left`, particles are capped, glows are cheaper — same dark-lab look, less frame stutter
- **Leaderboard safety:** a failed download can no longer wipe the ranking, entries are sanitised and merged, and the panel now shows a connection error instead of an empty list
- **Daily fixed:** exactly one attempt per day, the hint no longer changes the seeded board, and the day follows your local time zone
- **Balance:** score goals on the difficulty walls (levels 13, 15, 17, 19, 20, 27–30) lowered to a fair pace and Chapter 2 smoothed out; bosses stay the hardest in each chapter
- **Help, keyboard and accessibility:** in-game How to Play (PL/EN), a readable level-goal banner, changeable nick, Esc/focus-trapped dialogs, full keyboard play (arrows + Enter), screen-reader announcements, better contrast and a refreshed main menu with per-mode accents
- **Small screens & i18n:** HUD wraps instead of overflowing, Daily shows its real goal, the board grows when there is no booster bar, language starts from your browser (PL/EN), and remaining hardcoded texts are translated
- **Under the hood:** lookahead music scheduler (steadier tempo), confetti respects `prefers-reduced-motion`, corrupted save data can no longer break the campaign, thick ice takes full bomb damage, PWA icons/manifest refreshed

### v1.9.0 — New Sounds & Background Music
- **Richer synth sound effects, still no external files:** layered matches and combos that climb with the multiplier, deep bomb and cross-bomb explosions, crackling lightning, ice cracking and shattering, Virus Core hits, alarm and destruction, virus spread, boosters, the hammer, +5 moves, bomb conversion, shuffling, stars and win/lose jingles. A compressor and a touch of reverb keep overlapping cascades from turning into a cacophony
- **Background music with three moods:** a 16-bar chord progression (Am–F–C–G …) plays calmly during the game, speeds up with tension when you are down to 5 moves or fewer (and calms back down after a +5 booster), and switches to a fast finale during move conversion and the end-of-level detonation. It stops on the game-over screen and back in the menu
- **Separate Music toggle** in Settings next to Sound Effects (on by default, also for existing players); turning music off stops the loop immediately

### v1.8.0 — SVG Graphics & Particles
- **Hand-drawn SVG fruit:** apples, gems, grapes, lemons and cherries are now vector icons drawn in code (gradients and gloss, dark-lab style) instead of emoji — they look identical on every system and stay sharp at any board size. Bombs and cross bombs are badges in the tile corner, so the fruit color underneath stays visible; lightning replaces the fruit. Ice is a translucent cracked layer over the fruit, thick ice has a heavier frame and more cracks, and the Virus Core is a spiky green virus with its counter
- **Particles and juice:** destroyed fruit bursts into particles in its own color, bombs and cross bombs explode with a shockwave and a subtle board shake, lightning flashes, ice breaks into shards, the Core pulses and bursts when destroyed, and combos ring out from the center. All effects are pure code (no external assets), respect `prefers-reduced-motion`, and speed up with the endgame "Speed up" button without affecting game logic
- Sounds unchanged — a separate discussion

### v1.7.1
- **End-of-level detonation in Story:** when you meet a level goal with moves to spare, the remaining bombs/power-ups on the board now detonate first (one by one, with cascades) and only then does the victory screen appear — their points count toward your score, stars and level record. Previously they only fired when you ran out of moves. Arcade/Daily are unchanged, and the deadlock shuffle no longer interrupts the final detonation
- **Leftover moves become bombs:** in Story, moves you didn't need no longer go to waste — after meeting the goal they count down in the HUD and each one turns a random fruit into a bomb (up to 12; every move beyond that is worth +100 points), then everything detonates. Stars and your best-moves record still count the moves you had left

### v1.7.0 — Dark Lab
- **New look:** one dark "virus lab" style everywhere — dark board with a subtle checkerboard, neon-rimmed rounded tiles, glowing selection, consistent buttons/modals/HUD and a rounded system font. The tile-theme (white/gray) setting is gone
- **One responsive board size:** the Normal/Large/Huge zoom setting is gone. The board now sizes itself to the screen (width *and* height), so the stats bar, boosters and buttons always fit without scrolling — on phones, in landscape (HUD moves beside the board) and on desktop
- **Fruits scale with the tiles:** gems, the Virus Core, its counter, power-up badges and floating score text grow with the board instead of staying a fixed size, so they stay big and readable on large screens
- Visible keyboard focus and `prefers-reduced-motion` support; old theme/zoom settings are ignored, progress/boosters/achievements unchanged

### v1.6.0
- Added **boosters** — 🔨 Hammer (destroy one tile, or 1 damage to ice/a Virus Core), 🔄 Swap (exchange any two fruits, even without a match) and ⏩ +5 Moves; none of them uses up a move, ticks the Core or spreads the virus, and each works **once per game**
- Boosters are **earned in game**, never bought: a starter pack of one each (also for existing players), star milestones every 10 ⭐ (counted retroactively), one for finishing the Daily Challenge, and a few from achievements
- Boosters work in **Story and Arcade only** — Daily stays booster-free so its leaderboard stays fair, and Relax doesn't need them
- Added **10 achievements** in the stats panel (first Core destroyed, 100/500 ice broken, x5 combo, 30/90 stars, Chapter 3 finished, Daily streaks…), with a toast on unlock; ones you already earned unlock automatically on first launch
- Added a **Daily streak** counter and a **Share result** button after the Daily Challenge (system share sheet on phones, clipboard on desktop)

### v1.5.0
- **Chapter 3** — 10 new Story levels (21–30), 3 chapters on the level map, total stars now ⭐ /90; finishing level 20 unlocks level 21, including for players who beat the old finale in v1.4
- Added **Thick Ice (2 HP)** — darker with a heavier frame; the first hit cracks it (+25), the second destroys it (+50), and a single power-up blast destroys it outright
- Added the **Virus Core** — a pulsing tile with a visible counter that infects a random neighbour with ice every few moves (with a warning at 1); it has 2 HP, and on Core levels ordinary ice no longer spreads by itself
- Core levels are won by destroying the Core(s) and reaching the score goal — leftover ice does not need clearing; level 30 is a boss fight against **two Cores** with offset counters
- New obstacles appear only in Story Chapter 3 — Arcade, Daily, Relax and levels 1–20 play exactly as before

### v1.4.0
- Added a **level map** — the Story tile opens a map of all 20 levels (2 chapters, bosses marked 🔥), with a Continue button and locked levels greyed out
- Added **1–3 stars** per level: ★ for finishing, ★★ for at least 25% of moves left or 150% of the score goal, ★★★ for 40% of moves left (or 25% left plus 150% of the goal)
- Added a **best score and star record per level** — replaying a level can only improve its record, never lower it
- Total stars (⭐ /60) shown in the menu and on the map; stars and best score also shown on the level-complete screen, with Play Again and Map buttons
- Pre-v1.4 players: previously finished levels are automatically marked completed with 1 star
- Campaign reset now also clears stars and level records (your record level is still kept)

### v1.3.0
- Added **swipe controls** — drag a gem towards its neighbour to swap. Works with mouse, touch and stylus, alongside the existing click-to-select
- Added **⏩ Speed up** button during the end-of-game power-up detonation — shortens the animations only, the score is unchanged
- Added **campaign reset** button in the Story Mode tile (your record is kept)
- **Story progress is now saved** — returning to the menu or closing the page no longer sends you back to level 1
- Fixed the game over modal staying open after **Play Again**, leaving the new board hidden behind it
- Fixed **updates never reaching players**: the service worker cached under a fixed name and served stale files forever. Now versioned and network-first, so a reload always shows the current version (still works offline)
- Player nicknames are now **escaped before display** — a crafted nickname could previously run code in other players' browsers
- Replaced the JSONBin **master key** with a scoped access key, so the leaderboard can no longer be deleted by anyone reading the source
- Completed **Polish localization** — leaderboard, Daily Challenge, stats panel and table headers were partly hardcoded English

### v1.2.0
- Added **Daily Challenge** mode — unique seeded board every day, shared leaderboard
- Expanded **Story Mode** from 10 to **20 levels**
- Added **Global Leaderboard** with Arcade and Daily filters
- Added **Player Stats** panel (games played, best scores, avg score, fav mode)
- Added **Confetti animation** on new records and level completions
- Added **PWA support** — install as a native app, works offline
- Added **level progress counter** (e.g. Level 4/20) in Story Mode HUD
- Fixed full Polish localization for all new UI buttons

### v1.1.0
- Added player **nick system** for leaderboard identification
- Fixed `STARTING_MOVES` not defined error in Arcade mode
- Fixed game-over modal not closing on "Play Again"

### v1.0.0
- Initial release

## 🔒 Privacy

Your progress, settings, stats and nick are stored locally in your browser (`localStorage`). Only leaderboard results leave the device: when you finish an Arcade or Daily game, your **nick, score, mode and date** are sent to a JSONBin bin so other players can see the ranking. No accounts, no tracking, no ads.

## 📜 License & Credits

Created by **AnonBOTpl**. Released under the [MIT License](LICENSE) — feel free to fork, modify, and learn from the code!
