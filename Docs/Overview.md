# Overview

The launcher is one HTML file. It reads the signed `Latest.json` through the mirrors, checks the ECDSA signature, and downloads only the files missing from its IndexedDB cache (keyed by SHA-256): the patched port page and the 14 gzipped WebAssembly parts. It then mounts the page and the game starts as in the original port. The shipped release hashes are embedded as a baseline.

Not included: Rocket League's game data. The page streams it in 1 MB blocks from the original port author's bucket, so the game itself needs the network.

## Credits

- Rocket League is a trademark of Psyonix LLC. Shared with Psyonix's permission for educational and research purposes, non-commercial.
- The web port is by squidward5 (https://github.com/squidward5/rl-webport); this repository is a fork.
