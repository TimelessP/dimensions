# Working on Dimensions

Augmented and virtual reality for a phone in a VR viewer, in one file, `index.html`, shipped as an offline PWA on GitHub Pages. `README.md`
says what it is and how it works. This file has what you can't guess from it.

## The rule that comes first

**Whoever uses this has a phone strapped to their face.** They can't see a dialogue, tap a small button or read small print.

- Ask for every permission on the front page, before the phone goes in.
- Everything can be reached by looking. The way out is always at your feet.
- Never move the view by itself, except in Glide, which says so. Never turn it. The picture must follow the head at once.
- Text in there: a line of at least .085 m at 2 m, and few words. Put it at the depth of what it belongs to.

## Where things are

- Search for `§9` and so on: the first comment of `index.html` is an index of the sections. A place is an object with `start`, `update(dt)`, `draw()`
  (once for each eye), and if it needs them `lights()` (dots and beams, once for each frame), `stop` and `menu`. Add it
  to the end of `PLACES`, to `CARDS` (same order) and to a theme in `HALLS`, and give it a picture in `world()`.
- `kit` (§16) draws solid shapes: put them there in `update`, draw them all with `kit.draw()`. `onDesk({...})` makes a place that stands on the
  table, and `holdStill` chooses a point in the open.
- Fonts and sky data are inside the page. `vendor/hand_landmarker.task` is MediaPipe's hand model.
- `dist/` is written by the build. Never edit it.

## Easy to break

- The camera's picture hangs at `cam.dist` metres. Things that belong to it, such as the hands, must be drawn near that depth, or the two eyes see
  two of them.
- `head.qs` is in the sensor's world, `head.q` in the app's. The memory of the room and the compass live in the first, everything else in the second.
- Windows show a wider piece of their world than is really behind them (`wide`, `into`). Both eyes must use the same centre, or it can't be fused.
- Going in (`goIn`) must never wait for something that may not finish: a question, the camera, turning the screen. Ask each question once, give
  everything a limit, and let another tap go on without it.
- No sliders on the front page: a finger that scrolls moves them. And every setting needs a way back that says "Reset to defaults".
- `gaze.wait = true` after anything that puts new buttons under the gaze, or the next one is chosen by accident.
- The views in New Windows are painted a strip at a time into a texture, because they are far too slow for every frame. Their alpha says
  what is sky, land and water.
- The land in Glide is worked out twice, in `landAt` and in `landP`. Change both.
- Software drawing in a headless browser says nothing about the speed on a phone.

## Agreements

- **The version in `package.json` is the owner's to change.** It is the only place a version is written.
- **Commit or push only if the person you work for has said you may.** A push to `main` goes live.
- **No CDN, no tracking, no account.** Whatever the page needs is in the build, and the build checks it.
- **Other apps share this origin** (`timelessp.github.io`), and so one localStorage and one Cache Storage. Touch only keys under `dimensions/v1/`
  (`settings`, `works`, `bonsai`) and caches named `Dimensions-*`. When the settings change shape, make it `v2` and read `v1` once.
- **Plain words**, British spelling, no emoji in the page, and never a number nobody measured.
- The page and its texts are public. Keep private details about anyone out of code, documents and commit messages.

## Before you say it's done

`npm test`, `npm run build`, and look at it in a browser. Then say what you tested, what you didn't, and what a person should try with the viewer on.
