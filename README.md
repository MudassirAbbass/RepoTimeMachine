# RepoTimeMachine

Git architecture explorer · by Mudassir Abbas

From a trusted Git working tree, run node followed by the full path to snapshot.mjs and an optional commit count (default 50, maximum 200). It creates architecture.json without overwriting. Open that file here. Select a bar, pin it, then select a later commit. Press Play history for a walkthrough.

The helper queries first-parent commit trees without checkout. Each segment counts tracked files under a top-level folder, with the seven largest peak folders colored separately. The table shows all folders. This describes physical organization, not runtime calls or code quality. A rename may look like removal and addition. The import contains commit subjects and directory names but no file bodies.

## Launch

Use Node.js 24 or newer. No package downloads are required. Extract the folder first. On Windows double-click **Start.cmd**, or run `node server.mjs` from this folder and open [the workspace](http://127.0.0.1:4316). Stop with Ctrl+C. Change the PORT environment variable when launching manually to pick another port.

## Verification and internals

Run `node --test test.mjs`. The suite checks the engine, a real HTTP round trip, local origin controls and storage behavior. The front end is in index.html, style.css and ui.js. The server calls run(input) in engine.mjs. See the sample object in test.mjs for a request. POST /api/run accepts JSON up to 8 MiB, with the X-Session value from the local page. Responses provide a title and project-specific fields.

Responses are retained locally in .data/history.sqlite in plain text. History can open or delete any of the latest 60 saved results. GET /api/history lists results, GET or DELETE /api/history/{id} opens or removes one. Send save=false as a JSON boolean to skip persistence. Keep the data folder private. This single-user tool listens on loopback. Do not expose it through a public tunnel or share the session token.
