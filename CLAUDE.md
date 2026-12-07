# Rocket

Offline-first launcher for the Rocket League WebAssembly port, shared with Psyonix's written permission: educational and research use only, no commercial use, no official assets in this repository, credit to Psyonix. The port itself is squidward5/rl-webport; this repository is a fork of it.

## Layout

- `Platform/Zero/` launcher source: Config, Motion, Errors, Backend, Runtime, Frontend, Launcher.html, plus the Publish, Bundle and Prepare tools. `Console.js` and `Console.css` are developer-console code that Prepare bakes into the release page (press / on the loading screen), so they update with releases.
- `Platform/SDK/` node tests for Backend and Bundle.
- `Platform/Releases/<YY>/<M>/<N>/` one folder per release, changed files only, with a `Signed.json`: `Page.html` and `Code/game.wasm.N.gz`.
- `Platform/Dist/` built launcher, gitignored.
- `Latest.json` signed manifest the launcher fetches.
- `Docs/` documentation.

## Shipping

1. `node Platform/Zero/Prepare.js <upstream index.html>` writes the release's `Page.html`.
2. `node Platform/Zero/Publish.js` signs it (key from `ZEROKEY` or `~/.zero/Signing.json`) and writes `Latest.json`.
3. `node Platform/Zero/Bundle.js` builds `Platform/Dist/Launcher.html`.
4. Push to `main`; the launcher reads `Latest.json` from `main` through the mirrors.

The private signing key is never committed.

## Rules

- Mirrors are untrusted transports; only the ECDSA signature and SHA-256 hashes are trusted.
- No rollbacks; a failed update falls back to the saved release.
- Never commit official game assets. Game data streams from the port author's bucket and is not republished here.
- Keep Psyonix credit.

## Commands

- `node --test Platform/SDK/Backend.js Platform/SDK/Bundle.js`
- `node Platform/Zero/Bundle.js`

## Console

`Console.js` and `Console.css` are the developer console (press / on the loading screen). Bundle embeds it in `Launcher.html` so it is open during updates, and Prepare bakes the same copy into the release payload. The newer `Version` constant wins and takes over the older instance, so bump `Version` in `Console.js` whenever the console changes. The launcher writes clean PascalCase update lines to `window.Arx`, which the console shows.
