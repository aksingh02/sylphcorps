# SylphCorps — image prompts for every picture on the site

Each section below is one picture slot. Generate the picture, save it anywhere inside this `artwork` folder (sub-folders such as `home-opening/` are fine) under the **exact file name** shown (PNG, JPG or WebP all work), then run:

```
node scripts/optimize-images.mjs
```

Keep file and folder names lowercase with dashes and no spaces. Remove any generator watermark before saving (the current set had the Gemini sparkle removed).

The script finds your file, crops it to the slot's shape around the focus point, compresses it and puts it in `public/images`. Any slot without a file keeps using a placeholder, so you can replace pictures one at a time.

## Before you start

**Make them big.** The pixel breaking you saw came from 1024 px pictures stretched across large screens. Generate at the largest size your tool allows, then upscale 2× with an AI upscaler (for example Upscayl, Topaz Gigapixel or Magnific) until each picture reaches at least the size listed.

**Keep one look across the set.** Add this style line to the end of every prompt:

> Style: cinematic fantasy realism, painterly yet detailed, soft volumetric light, gentle atmospheric haze, rich natural greens and blues with warm golden highlights, calm and hopeful mood, high dynamic range, ultra-detailed, sharp focus, 8k.

**Add this "avoid" line to every prompt** (as a negative prompt if your tool has one):

> Avoid: text, letters, logos, watermarks, signatures, frames, borders, white bands or banners at the bottom, UI elements, distorted anatomy, extra limbs, plastic look, oversaturation, heavy vignette.

**Leave room for text.** Many slots carry headings on top of the picture. Each slot below says where the text sits; keep that area calm, without bright spots or busy detail.

**Light and dark pairs.** Where a slot has a `-day` and a `-night` version, keep the same place and composition in both, so switching the theme feels like the same world at a different hour. The night version should look **clean and alive**, not gloomy: clear starry skies, moonlight, glowing fireflies and bioluminescence, deep blues and teals.

**Wide and tall pairs.** `-tall` files are only used on phones held upright. Compose them as their own portrait picture rather than a crop of the wide one, with the main subject in the middle third.

---

## Home — opening scene

Text sits on the **left half** (intro and buttons near the top) and across the **bottom quarter** (the large "Guardians of Nature" line). Keep the main subject right of centre and the bottom calm. On large screens this picture later closes into a tall arched window, so the centre should also look good on its own.

### hero-day.png
Wide landscape, 16:9, at least **3840 × 2160**. Light mode.

> A vast, healthy valley at sunrise seen from a high ridge: layered mountains with snow on the far peaks, a clear blue river winding through deep green forest, mist lifting from the valley floor, birds crossing a clean pale-blue sky. Just right of centre, a graceful translucent guardian spirit formed of swirling leaves and wind drifts above the valley, arms open, scattering a few glowing leaves. Golden morning light rakes from the upper right. Left side and lower quarter soft and uncluttered.

### hero-day-tall.png
Portrait, 9:16, at least **1440 × 2560**. Light mode, phones.

> The same sunrise valley in a tall frame: the leaf-and-wind guardian spirit in the middle third, drifting upward; below, the clear river curving through green forest toward the bottom of the frame; above, clean pale-blue sky with a few birds. Top fifth and bottom fifth calm and soft for text.

### hero-night.png
Wide landscape, 16:9, at least **3840 × 2160**. Dark mode.

> The same valley on a clear, clean night: a sky full of sharp stars and the Milky Way arching over the mountains, a bright moon high on the upper right, the river reflecting silver moonlight, fireflies over dark forest, faint blue bioluminescent glow along the riverbanks. The guardian spirit of leaves and wind glows softly with pale cyan light, just right of centre. Deep navy, teal and silver tones, crisp and clear, no fog or smog. Left side and lower quarter darker and calm.

### hero-night-tall.png
Portrait, 9:16, at least **1440 × 2560**. Dark mode, phones.

> The same moonlit valley in a tall frame: the glowing leaf-and-wind spirit in the middle third, starry sky and Milky Way above, the river reflecting moonlight below, fireflies around. Top fifth and bottom fifth calm and dark for text.

---

## Home — "What we guard" (six realms)

On large screens these show as tall, narrow folded panels that open to a wide panel. On phones they are upright cards. Text (icon, title, two lines) sits in the **bottom third**, so keep the subject in the **centre and upper middle**. One version of each works in both themes, because the site darkens them.

Landscape 4:3, at least **2400 × 1800**.

### realm-air.png
> Clean, crystal-clear air over rolling green hills: deep blue sky with soft white clouds, sunlight streaming through, a flock of birds high up, wind moving through tall grass. A faint, almost invisible wind spirit drawn in the motion of the clouds and grass. The feeling of breathing deeply.

### realm-water.png
> A clear mountain river running over smooth stones through an old green forest, water so clean every pebble is visible, ferns and moss on the banks, sunbeams through the canopy touching the water, a small waterfall in the background.

### realm-ocean.png
> A split view at the water line: above, a calm turquoise sea and clean white beach under a clear sky; below the surface, a thriving coral reef with colourful corals, a sea turtle and shoals of fish, light rays dancing through the water.

### realm-mountain.png
> Majestic snow-capped mountains above alpine meadows full of wildflowers, a glacier lake reflecting the peaks, clean air with sharp distant detail, soft morning light, a few wild goats on a ridge.

### realm-forest.png
> Deep inside an ancient, healthy forest: towering trees, layers of moss and ferns, shafts of golden light through the canopy, a soft green glow, small hints of life (a bird, a squirrel, mushrooms). Lush, protected and alive.

### realm-wildlife.png
> A wide, healthy grassland at golden hour with a herd of deer and other wild animals grazing peacefully, birds above, a few trees and distant hills, warm light and long soft shadows. Animals natural and calm, not posed.

---

## Home — "Kindred" mosaic

Six pictures arranged around a text card. Each has a small caption in the **bottom-left corner**, so keep that corner darker. On phones they show as small 4:3 tiles, so keep the subject centred.

### kin-deer.png
Portrait 3:4, at least **1800 × 2400**.
> A deer standing in a misty forest clearing at dawn, sunlight behind it, dew on the grass, a gentle and alert expression. Optional: subtle leaves swirling around it like a forest spirit.

### kin-night.png
Landscape 4:3, at least **2400 × 1800**. Night scene, works in both themes.
> An owl perched on a mossy branch above a still lake on a clear starry night, the moon reflected in the water, fireflies in the reeds, deep blue and silver tones.

### kin-ocean.png
Wide 2:1, at least **3200 × 1600**.
> A sea turtle gliding over a living coral reef in clear turquoise water, shoals of small fish, sun rays from above. Turtle slightly left of centre.

### kin-bird.png
Portrait 3:4, at least **1800 × 2400**.
> A kingfisher perched on a branch above a clear stream, bright blue and orange feathers, soft green background blur, droplets on the branch.

### kin-meadow.png
Wide 2:1, at least **3200 × 1600**.
> A flowering wild meadow buzzing with bees and butterflies, close and low to the ground, wildflowers in purple, yellow and white, warm afternoon light, gentle depth of field.

### kin-people.png
Landscape 4:3, at least **2400 × 1800**.
> Hands of different people planting a young sapling together in dark, rich soil, a watering can nearby, soft daylight, green hills in the background blur. Faces not shown. Hopeful and real.

---

## Home — "Breathe" pledge

Full-screen picture behind the pledge sentence, which sits in the **centre**. The same picture also fills the giant word "Breathe" at the start of the animation, so it should be rich in colour and detail everywhere. Keep the centre slightly calmer and a little darker so white text reads.

### breathe-day.png
Wide 16:9, at least **3840 × 2160**. Light mode.
> Sunlight falling through an old forest beside a clear, gently flowing stream; sunbeams and floating pollen in the air; ferns, wildflowers and mossy stones; a faint leaf-formed spirit walking by the water in the lower right. Calm, fresh, deeply green.

### breathe-day-tall.png
Portrait 9:16, at least **1440 × 2560**. Light mode, phones.
> The same sunlit forest stream in a tall frame: sunbeams from the top, the stream winding from the bottom toward the middle, the leaf spirit small in the lower third. Centre soft for text.

### breathe-night.png
Wide 16:9, at least **3840 × 2160**. Dark mode.
> The same forest stream on a clear night: moonlight through the canopy, glowing fireflies, softly bioluminescent mushrooms and plants, the stream reflecting the moon, the leaf spirit glowing faintly in the lower right. Deep teal and blue, clean and magical, not dark or scary.

### breathe-night-tall.png
Portrait 9:16, at least **1440 × 2560**. Dark mode, phones.
> The same moonlit forest stream in a tall frame, fireflies and glowing plants, the spirit small in the lower third, centre calm for text.

---

## Home — "Join the Corps"

Fills the left half of the screen on large screens and a short band on phones. The line "A living Earth, for every living being." sits in the **bottom-left**.

### join-day.png
Portrait 4:5, at least **2000 × 2500**. Light mode.
> A single young tree growing strong on a green hillside above a wide valley, morning light, clear sky, a translucent wind spirit gently curling around the tree, leaves lifting into the air. Bottom third calm.

### join-night.png
Portrait 4:5, at least **2000 × 2500**. Dark mode.
> The same young tree on the hillside under a clear starry sky with the Milky Way, fireflies around its branches, the valley below lit softly by moonlight, a faint glowing wind spirit around the tree. Bottom third calm and dark.

---

## About page

### about-day.png
Ultra-wide 21:9, at least **3840 × 1650**. Light mode. Header picture: the title sits in the **lower-left half**.
> A panoramic view from a high ridge at first light: mountains, an old forest, a clear lake and a river leading toward the sea on the horizon, mist in the valleys, birds in a clean sky. The whole living world in one view. Lower-left calm.

### about-night.png
Ultra-wide 21:9, at least **3840 × 1650**. Dark mode.
> The same panorama on a clear night: stars and the Milky Way, moonlight on the lake and river, faint glow of fireflies over the forest. Lower-left calm and dark.

### name-sylph.png
Portrait 3:4, at least **1800 × 2400**. Shown in a tall arched window beside the word "Sylph".
> A sylph: a graceful, airy guardian spirit formed of wind, light and translucent leaves, rising over a meadow, flowing hair becoming clouds, soft pastel sky. Ethereal, gentle, not human-realistic. Centred.

### name-corps.png
Square 1:1, at least **2400 × 2400**. Shown inside a circle, so keep everything important in the **central circle**.
> Seen from above, many people of all ages and backgrounds standing together in a circle on a green meadow, holding hands, a young tree at the centre. Warm daylight. Faces small or not visible.

---

## Meaning pages (/meaning and the Sylph, Corps and SylphCorps pages)

Header picture: the large title sits in the **lower-left half**.

### meaning-day.png
Ultra-wide 21:9, at least **3840 × 1650**. Light mode.
> Wind moving through tall golden grass and trees on a hillside under a soft blue sky; leaves and petals carried on the breeze form the faint shape of a flying spirit. Airy and light. Lower-left calm.

### meaning-night.png
Ultra-wide 21:9, at least **3840 × 1650**. Dark mode.
> The same windy hillside on a clear moonlit night, starry sky, grass silvered by moonlight, glowing seeds carried on the wind forming a faint spirit shape. Lower-left calm and dark.

---

## Logo

The site uses a drawn leaf mark and a "SylphCorps" wordmark in code, so it stays sharp at any size and switches with the theme. If you want a new logo made with an image tool, export it as an **SVG**, or as a transparent PNG at least **1024 × 1024**, with a version for light backgrounds and one for dark backgrounds.

> A minimal emblem for "SylphCorps", guardians of nature: a single leaf whose midrib curls into a wisp of wind, clean vector shapes, leaf green to teal gradient, no text, flat, centred on a transparent background.
