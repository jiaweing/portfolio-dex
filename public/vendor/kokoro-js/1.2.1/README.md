# kokoro-js 1.2.1

`kokoro.web.js` is the file `dist/kokoro.web.js` from the npm package
`kokoro-js` version 1.2.1 (https://www.npmjs.com/package/kokoro-js), unchanged.

- sha256 of the file is `6067712fe4c43cdb36c762f860a5ab8d96ea1d9c8882466438eb9f3d0d20be8f`
- License of kokoro-js is Apache-2.0 (see `LICENSE`)
- It bundles transformers.js 3.5.1 (Apache-2.0), onnxruntime-web (MIT) and
  phonemizer, which holds a WebAssembly build of espeak-ng (GPL-3.0-or-later)

The blog's read-aloud player loads this file in a Web Worker when a reader
presses Listen with the in-browser voice (`lib/tts/kokoro.worker.ts`). It is
kept here instead of in `package.json` because the npm package pulls in about
380 MB of server-side dependencies that the site never runs.

To update it, take `dist/kokoro.web.js` from the new package version, put it
in a folder named after that version and change `KOKORO_LIBRARY` in
`lib/tts/kokoro-protocol.ts`.
