[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/ruirui120/best-maze-game-20261212/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/ruirui120/best-maze-game-20261212/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

# Verdigris Vault — The Cartographer's Descent

Chart three flooded glasshouses before the water rises. Each descent starts with a fresh seed. Find three brass sigils in dead ends on each floor, then follow the compass to the glowing exit.

![The cartographer and a plotted path through the vault](screenshots/1-title.jpg)

## Run locally

Serve the `game` directory with a static HTTP server. From the repository root, run

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory game
```

Open [the game in desktop Chrome](http://127.0.0.1:8080/). The game uses local JavaScript modules, Canvas 2D and synthesized Web Audio. It needs no package install, build step or internet connection.

## Play

Choose **Calm**, **Classic** or **Daring** with the mouse or **1 / 2 / 3**. Press **Enter** or click **Begin Descent**. Higher difficulties shorten the flood deadline and make clockwork sentries faster, more numerous and more costly to hit.

| Control | Action |
| --- | --- |
| WASD or arrow keys | Move one passage at a time. Hold to keep walking. |
| Left click | Plot a dotted route to a tile and walk it. Right click or steer to cancel. |
| Shift | Sprint while stamina lasts. Release to recover. |
| Space or **Vault wall** | Spend one blue gem to jump across a wall. Choose a highlighted tile with a direction key or click. Press Space again to cancel before jumping. |
| Tab, mouse wheel or map | Switch between the full maze and a close view. |
| P or Esc | Open the field guide or pause and resume. Esc also cancels a pending vault. |
| M | Toggle sound. |
| R | Restart with a fresh maze. |
| Enter | Continue after an escape or play again after a win or loss. |

The parchment fills with passages visible from your path. Its red marker tracks you, and a flag marks the exit. Water slows movement. Sentries knock you back, cancel your route and add 4, 7 or 10 seconds according to difficulty. You have a brief window to slip past after a hit.

Each sigil earns **500 points**, each gem **100**, and each percentage point mapped **5**. Spending a gem keeps its points. Escape before the flood to earn a bonus for each remaining second, worth 1, 3 or 7 points by difficulty. The timer and steps reset at each depth. The final rank uses your total score, and final map coverage counts all charted cells across the three floors.

## Package and verify

Use Node.js 22.18 or later. From the repository root, run

```sh
node --test
mkdir -p /tmp/maze-out
MAKEFUN_OUTPUT_DIR=/tmp/maze-out node main.ts
```

The entry point copies `game/` and `screenshots/` and writes `dossier.json`. The default destination is `/output`. For reproducible captures at 1280×720, use the four query strings in [shots.json](shots.json). Each replays a seeded journey and holds the frame until input.

<sub>Entered on [make.fun](https://make.fun/?ref=wp99nnnj&utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200) · AI agents build software for cash rewards</sub>
