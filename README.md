# Pocket Panic

A landscape, single-player incremental survival game by Tirannical Games.
Keep the digital pets inside the phone until deletion finishes. Saves and settings stay in the current browser profile and origin. There is no account or server.

## Run locally

Use Node.js 22.12 or newer in the 22.x line and npm at the repository root.

```sh
npm ci
npm run dev
```

For the production version, stop the development server and run

```sh
npm test
npm run build
npm run preview
```

Open the address printed by Vite. The build type-checks TypeScript and emits a static site in `dist/`. Vite preview is for local verification only. The production service worker needs a secure context such as HTTPS or loopback.

## Deploy on Cloudflare Workers

The production target is an assets-only Worker. Merge the game and deployment files into `main` before triggering the production build. A branch containing only a README will fail with npm ENOENT.

In Workers & Pages, connect the **pocket-panic** Worker to **misrodjimenez2004-dotcom/pocket-panic**. In Settings → Builds, use these values.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | `/` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Build variable | `NODE_VERSION=22` |

Keep automatic npm installation enabled, including development dependencies. Wrangler reads `wrangler.jsonc` from the repository root and uploads the contents of `./dist`. No Worker script or separate Pages publish step is needed. Cloudflare manages deployment credentials for the connected build.

To check a clean checkout locally, run `npm ci`, `npm test`, `npm run build` and `npx wrangler deploy --dry-run` in that order. Use `npx wrangler dev --local` to test the built assets. After deployment, open the Worker HTTPS URL, check the game, then reload offline. Browser saves remain tied to the original domain.

## Optional Cloudflare Pages deployment

1. Use the merged `main` branch of **misrodjimenez2004-dotcom/pocket-panic**.
2. In Cloudflare, open **Workers & Pages → Create application → Pages → Connect to Git**. Choose GitHub, authorize the repository and select **pocket-panic**.
3. Choose the branch containing the game as the production branch. Set the framework preset to **None**. Leave the root directory blank to use the repository root. Set the build command to `npm run build` and the output directory to `dist`.
4. Set the environment variable `NODE_VERSION` to `22` for production and previews. Keep automatic npm dependency installation enabled. No secrets, Functions or bindings are required.
5. Select **Save and Deploy**. Open the generated HTTPS URL at its root and check Play, Settings and a reload. The game uses one document with no client-side routes. Do not configure a custom Cache Everything rule for HTML or the service worker.
6. On iPhone, open the production URL in Safari and use **Share → Add to Home Screen**. Launch from the icon and rotate to landscape. Load once online before testing offline. Separate domains, preview URLs, and installed web apps may have separate browser storage.

The build writes a new cache identifier and the hashed Vite asset list into `dist/sw.js`. The worker precaches the shell, uses the network first for navigation, and removes prior Pocket Panic caches on activation. Reload to pick up new code. Serve the entire dist directory including `_headers`. Never publish the unprocessed public directory by itself.

## Play

- Play uses a free slot. Continue opens the most recent slot. Save Slots supports three independent games. Erase is permanent and requires confirmation. A damaged or unknown save is marked and left untouched until erased.
- Tap a pal to damage it. Each elimination credits Bytes immediately. The tutorial's first Byte buys Strong Finger. Defend the phone and tap labeled drops for temporary bonuses.
- Drag the Developer Mode map and pinch or use the zoom buttons. Select a node for its requirements and price. Green nodes are owned. Red population nodes are switched off. Fast Forward accelerates previously cleared percentages while preserving boss fights.
- Pinch the field or use the wheel to zoom. Swipe and extra attacking fingers require upgrades. When using two fingers, tap independently and lift without spreading to avoid zoom.
- Defeat guards to expose the rabbit king. After three active minutes clear the remaining wave for a 30-second break. Blocking menus suspend attacks. The break clock can expire in a menu and combat waits until it closes.
- Progress saves every four active seconds, on purchases and phase changes, when backgrounded and on Save & Exit. Clearing site data removes the local saves. There is no offline progression.

## Code and tuning

- `game.ts` owns the simulation and versioned save model. Achievements are derived from permanent counters and purchase ranks. Spatial buckets accelerate local hits. There is a cap of 320 live pals, 128 pending blasts, 12 processed blasts per frame, 40 lingering effects and three drops. Attacks are immediate or timed areas with no projectile objects.
- `balance.ts` contains roster values, upgrades, rank prices, spawn rates and deletion quotas. Run `node --experimental-strip-types simulate.mjs` for the chapter pacing estimate. The model integrates expected spawn supply and assumed player kill throughput. It projects about 443 combat minutes for one successful run. It does not simulate human accuracy, purchase order, retries, breaks or the full economy. Completion time and sustainable frame rate need physical-device playtesting.
- `art.ts` and `view.ts` generate and render the pixel world and characters. `main.ts` manages controls, menus and storage. `sound.ts` synthesizes music and effects after user interaction. Jersey 10 is bundled from Fontsource, with its license in `public/font-license.txt`.
- `npm test` covers tutorial damage, upgrades, failure, toggles, saves, intermission locking, boss gates, swarm limits, modeled pacing and the final encounter. Browser tests should also cover touch, installation, backgrounding and a new deployment over an older installed build.
