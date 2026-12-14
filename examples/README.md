# devGraph animation examples

Every GIF includes the expanded tree selectors and square dark interface. One set of controls drives both the blue and monochrome charts. The [snapshot](bitzzzdev.json) comes from [@bitzzzdev’s public GitHub contributions](https://github.com/bitzzzdev) through December 13, 2026. Calendar uses 365 days. The other charts use the last 30. Contributions include activity beyond commits.

## Browse every combination

Start the app from the repository root with Node.js 24.

```sh
npm ci
npm run build
npm start
```

Open [the local gallery](http://localhost:3000/examples). JetBrains Mono is selected by default. Switch to Paper Mono in **Typeface**. Choose a swatch in **Color** or type a custom hex code. Choose 7, 30, 90 or 365 days under **Date range**. The link preserves the typeface, color and period. Search the graph style tree and select an animation from any category. Choose HD or Pixelated, then switch between Single, style-specific motion and Off. Use **Compare all animations** to browse every effect on one chart. Select a chart title to return to the full controls. Try [Calendar with Serpent](http://localhost:3000/examples?chart=Calendar&effect=Serpent&variant=Pixelated) or [Koi with Sun](http://localhost:3000/examples?chart=Koi&effect=Sun&variant=HD).

The live gallery renders 24 charts × 24 animations × 2 art variants × 2 palettes. The files below show the 48 matching chart and effect pairs, each with both palettes. The live component honors reduced motion. GIFs loop independently.

## Mixed examples

### Calendar with Serpent · Pixelated

![Calendar with Serpent](gallery/Calendar-Serpent-Pixelated.gif)

### Koi with Sun · HD

![Koi with Sun](gallery/Koi-Sun-HD.gif)

## Render GIFs

Install FFmpeg on your PATH and run these commands in another terminal with the app running. Playwright samples 32 frames over one loop. FFmpeg encodes a four-second GIF at 8 fps.

```sh
npx playwright install chromium

# Regenerate the 48 GIFs linked below
npm run examples

# Export one pair
CHART=Calendar EFFECT=Serpent VARIANT=Pixelated OUT=exports npm run examples

CHART=Koi EFFECT=Sun VARIANT=HD OUT=exports npm run examples

# Compare every effect on Fire in both art variants
CHART=Fire EFFECT=All OUT=exports npm run examples

# Render all 1,152 two-palette GIFs locally
EFFECT=All OUT=exports npm run examples
```

Use the case-sensitive chart names below for CHART and EFFECT. Omit EFFECT to follow the chart. Omit VARIANT for both HD and Pixelated. OUT defaults to examples/gallery. Existing matching files are replaced. Set BASE_URL for a different server and CHROMIUM_PATH for a system browser. The full export can take hours. To check the live gallery without encoding GIFs, run `node examples/gallery-check.mjs`.

## General

### Area

![Area HD in blue and B&W](gallery/Area-Area-HD.gif)

![Area Pixelated in blue and B&W](gallery/Area-Area-Pixelated.gif)

### Bars

![Bars HD in blue and B&W](gallery/Bars-Bars-HD.gif)

![Bars Pixelated in blue and B&W](gallery/Bars-Bars-Pixelated.gif)

### Calendar

![Calendar HD in blue and B&W](gallery/Calendar-Calendar-HD.gif)

![Calendar Pixelated in blue and B&W](gallery/Calendar-Calendar-Pixelated.gif)

### Candles

![Candles HD in blue and B&W](gallery/Candles-Candles-HD.gif)

![Candles Pixelated in blue and B&W](gallery/Candles-Candles-Pixelated.gif)

### Dots

![Dots HD in blue and B&W](gallery/Dots-Dots-HD.gif)

![Dots Pixelated in blue and B&W](gallery/Dots-Dots-Pixelated.gif)

### Line

![Line HD in blue and B&W](gallery/Line-Line-HD.gif)

![Line Pixelated in blue and B&W](gallery/Line-Line-Pixelated.gif)

### Pie

![Pie HD in blue and B&W](gallery/Pie-Pie-HD.gif)

![Pie Pixelated in blue and B&W](gallery/Pie-Pie-Pixelated.gif)

### Wave

![Wave HD in blue and B&W](gallery/Wave-Wave-HD.gif)

![Wave Pixelated in blue and B&W](gallery/Wave-Wave-Pixelated.gif)

## Demon Slayer

### Fire

![Fire HD in blue and B&W](gallery/Fire-Fire-HD.gif)

![Fire Pixelated in blue and B&W](gallery/Fire-Fire-Pixelated.gif)

### Flower

![Flower HD in blue and B&W](gallery/Flower-Flower-HD.gif)

![Flower Pixelated in blue and B&W](gallery/Flower-Flower-Pixelated.gif)

### Insect

![Insect HD in blue and B&W](gallery/Insect-Insect-HD.gif)

![Insect Pixelated in blue and B&W](gallery/Insect-Insect-Pixelated.gif)

### Mist

![Mist HD in blue and B&W](gallery/Mist-Mist-HD.gif)

![Mist Pixelated in blue and B&W](gallery/Mist-Mist-Pixelated.gif)

### Moon

![Moon HD in blue and B&W](gallery/Moon-Moon-HD.gif)

![Moon Pixelated in blue and B&W](gallery/Moon-Moon-Pixelated.gif)

### Serpent

![Serpent HD in blue and B&W](gallery/Serpent-Serpent-HD.gif)

![Serpent Pixelated in blue and B&W](gallery/Serpent-Serpent-Pixelated.gif)

### Sound

![Sound HD in blue and B&W](gallery/Sound-Sound-HD.gif)

![Sound Pixelated in blue and B&W](gallery/Sound-Sound-Pixelated.gif)

### Stone

![Stone HD in blue and B&W](gallery/Stone-Stone-HD.gif)

![Stone Pixelated in blue and B&W](gallery/Stone-Stone-Pixelated.gif)

### Sun

![Sun HD in blue and B&W](gallery/Sun-Sun-HD.gif)

![Sun Pixelated in blue and B&W](gallery/Sun-Sun-Pixelated.gif)

### Thunder

![Thunder HD in blue and B&W](gallery/Thunder-Thunder-HD.gif)

![Thunder Pixelated in blue and B&W](gallery/Thunder-Thunder-Pixelated.gif)

### Water

![Water HD in blue and B&W](gallery/Water-Water-HD.gif)

![Water Pixelated in blue and B&W](gallery/Water-Water-Pixelated.gif)

### Wind

![Wind HD in blue and B&W](gallery/Wind-Wind-HD.gif)

![Wind Pixelated in blue and B&W](gallery/Wind-Wind-Pixelated.gif)

## Original Anime

### Kitsune

![Kitsune HD in blue and B&W](gallery/Kitsune-Kitsune-HD.gif)

![Kitsune Pixelated in blue and B&W](gallery/Kitsune-Kitsune-Pixelated.gif)

### Koi

![Koi HD in blue and B&W](gallery/Koi-Koi-HD.gif)

![Koi Pixelated in blue and B&W](gallery/Koi-Koi-Pixelated.gif)

### Sigil

![Sigil HD in blue and B&W](gallery/Sigil-Sigil-HD.gif)

![Sigil Pixelated in blue and B&W](gallery/Sigil-Sigil-Pixelated.gif)

### Spirit

![Spirit HD in blue and B&W](gallery/Spirit-Spirit-HD.gif)

![Spirit Pixelated in blue and B&W](gallery/Spirit-Spirit-Pixelated.gif)
