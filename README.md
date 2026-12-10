# NYC Mosaic Fighter

2D mosaic-tile street fighter set in a New York City subway station.

Play in the browser: character select, prop-based attacks, health bars, and KO — 1P vs AI or local 2P.

## Run locally

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080`.

## Controls

| Action | P1 | P2 |
|--------|----|----|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Light | F | J |
| Heavy | G | K |
| Special | H | L |

Title: **1** = vs AI, **2** = local 2P (or click). Select: move + **F/Enter** to lock.

## Roster

- **Hardhat Hank** — wrench
- **Cart Connie** — hot-dog tongs
- **Snap Sammy** — camera strap
- **Tunnel Tunes** — trumpet
- **Scoop Rivera** — newspaper
- **Raincoat Rita** — umbrella

## Tech

Plain HTML Canvas + ES modules. No build step.
