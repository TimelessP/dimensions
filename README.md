# Dimensions

**Six windows in your own room, each into somewhere else.** Augmented and virtual reality in the browser, for a phone in a VR
viewer. Made for a VR Shinecon and a Pixel 8a, and adjustable for others.

Try it at <https://timelessp.github.io/dimensions/>. It installs as an app and works offline.

![The view inside the headset: six stereo windows hanging in a room, once for each eye](docs/screenshot.png)

Behind the six windows are twenty places.

| Your Room | |
|---|---|
| **New Windows** | Look at a blank wall and it gets a window: a lake, the coast, lavender, birches, winter or the clouds. The sun falls through it onto your floor and walls, and moves as the day passes |
| **Open Doors** | Four doors around you. The wider they open, the more comes out |
| **Two Doors** | What goes in at one comes out at the other: balls, and your own line of sight |
| **Other Eyes** | Your room in ink, as a dog sees it, with only what moves, by echo, in false heat, or in six mirrors |

| Your Table | |
|---|---|
| **Pocket Works** | A small factory: from ore to clocks to rockets. It goes on working while you are away |
| **Marble Run** | Marbles that ring bells. Look at a bell to change its note |
| **Bonsai** | A tree that grows towards where you look, and a little on its own |

| Games | |
|---|---|
| **Rift Patrol** | Cracks open in your walls and things come out. Look at them to shoot |
| **Brick Room** | A ball, a wall of bricks, and your gaze for a bat |
| **Labyrinth** | A board that leans towards where you look |
| **Echo Stones** | Five stones sing. Give the tune back to them |

| Making | |
|---|---|
| **Conjure** | Hand tracking: pinch to grow a ball of light, let go to throw it |
| **Air Drawing** | Lines that hang in the air, drawn with a pinch or with your gaze |
| **Music Box** | Eight steps of drums and bells, all around you |

| Quiet | |
|---|---|
| **Night Sky** | The real stars, planets and Moon above you now, through the ceiling. Look at one to read its name |
| **Campfire** | Marshmallows, fireflies and an owl |
| **Sand Garden** | Rake the sand around the stones with your gaze |

| Journeys | |
|---|---|
| **The Deep** | The sea bed, a shoal that shies away from your gaze, and a whale |
| **Glide** | Fly over endless hills at sunset, wherever you look |
| **The Lift** | From your room up to the height of the space station. Look up to rise |

![Six of the places, in the drawn room that stands in when there is no camera](docs/places.jpg)

## Using it

1. Take the front cover off the viewer, so the camera on the back of the phone can see out.
2. Open the page in Chrome, tap **Enter with the headset**, and allow the camera. For the night sky, allow your place too.
3. Turn the phone on its left side, lay the line in the middle of the picture on the middle of the viewer, and close it.
4. **Look at something and hold still to choose it.** A tap on the screen, or a button on a paired remote, chooses at once.
5. **Look at your feet** to leave a place, or to turn everything to face you.
6. For the things on your table, look at a clear place on it and hold still. They stay there.

If you see double, or straight lines bend, look at **Fit the lenses** under the windows. The numbers it starts with come from the size of the
Pixel's screen and from typical viewers, because nobody publishes the measures of the Shinecon's lenses.
**Reset to defaults**, there and on the front page, brings them back.

"Look around without it" shows the same without a viewer, also on a computer: drag to look, Enter to choose, Backspace to leave.

Pictures from the camera and your place stay on the phone. There is no account, no tracking and no server.

## How it works

Browsers offer WebXR, but on a phone its augmented reality is flat and hand-held, and its virtual reality for viewers has no camera. So this
page does its own:

- **Two eyes.** Each is drawn from its own place, then bent the opposite way to what the lenses do.
- **Your head.** The gyroscope turns the picture every frame, the orientation sensor keeps it true, and the picture is drawn for
  where your head will be 25 ms later.
- **Your room.** The camera sees less than your eyes do. Every picture is also painted on the inside of a ball around you, where it
  was taken, so past its edge you see the room as you last saw it. That also hides most of the camera's delay.
- **The sky.** 2,321 stars, 88 constellations, and the planets from their orbits. A model of the Earth's magnetic field turns the compass's
  north into true north.

- **The sunlight.** Your room is taken to be a box. For every point of the camera's picture the page works out where it is on that box, and
  whether the sun reaches it through one of the windows. "Measure the room" fits the box to yours: look at three corners of the floor and
  one of the ceiling. Furniture is not known, so light falls across it as if it were the wall or the floor behind.

It only follows how your head turns, not where it goes. One camera also can't see depth: your room looks like a picture around
you, and the things in it have real depth.

## Build

Node 22 or newer.

```sh
npm install
npm run build     # dist/: the page, hand tracking and the service worker
npm run serve     # the same, served on http://localhost:4177
npm test          # the sky against JPL Horizons, the compass against NOAA's test values, and the page's own rules
```

Browsers give the camera and the sensors only to https or to localhost. To try a build on a phone with a cable, run
`adb reverse tcp:4177 tcp:4177` and open `http://localhost:4177` on the phone.

The whole app is `index.html`, with an index of its sections in the first comment, and it also works opened from any web server without a
build. Only hand tracking needs one. Pushing to `main` tests, builds and deploys to GitHub Pages.

## Made with

- Stars from the [HYG database](https://github.com/astronexus/HYG-Database) (CC BY-SA 4.0). Constellation lines from
  [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD 3-clause).
- [Approximate orbits of the planets](https://ssd.jpl.nasa.gov/planets/approx_pos.html) from JPL, and the
  [World Magnetic Model 2025](https://www.ncei.noaa.gov/products/world-magnetic-model) from NOAA.
- [MediaPipe](https://github.com/google-ai-edge/mediapipe) hand tracking (Apache 2.0).
- [Bowlby One](https://github.com/googlefonts/BowlbyOne) and [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next)
  (SIL Open Font Licence).

The idea is by Timeless Prototype. Claude Opus 5.6 built this version. MIT licence, see [LICENSE](LICENSE); the star data keeps its own.
