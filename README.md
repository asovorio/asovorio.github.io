# Cristian Izquierdo

[Portfolio page](https://cristian-izquierdo.github.io/) with an animated pixel-art Barcelona skyline and one illustration per project.

## Local preview

Run `python3 -m http.server 8000` in this folder and visit [localhost](http://localhost:8000). There is no build step, so GitHub Pages can serve the files directly.

## Files

- `index.html` holds all the text and links.
- `assets/barcelona.js` draws the skyline. The clock uses Barcelona time.
- `assets/thumbs/` has one script per project animation (160 × 120 pixels, eight seconds). `pixels.js` handles drawing and timing.
- `assets/page.js` runs the day and night switch, the pause button and the gallery.
- `assets/cristian.jpg` is the portrait.
- The PNG files are stills for visitors without JavaScript and for link previews. Export them again after changing the artwork.

The illustrations are schematic and use invented data. They contain no client data.

## Credits

The layout, the drawing engine and the page controls are adapted, with permission, from [Alex Melendez Ramos's website](https://mele0.github.io/). The Barcelona scene and the project illustrations were drawn for this site.

Newsreader, Silkscreen and Source Sans 3 are self-hosted under the SIL Open Font License (see `assets/fonts/`). The land on the fraud detection map comes from Natural Earth, which is in the public domain. The affiliation icons are informal pixel-art interpretations. The UPC icon comes from Alex's website.
