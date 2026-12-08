# Graphic design collection

These artworks are copied from the original `graphicdesign/` folder and registered in `src/collections.js`. All 34 entries hang frameless in one square gallery, one series per painted wall (purple, burgundy, navy, dark green): 8 standalone posters on the back wall, 9 desserts on the left, 9 sushi posters on the right and 8 Claude slides on the entrance wall either side of the return door. The room navigation turns you to face a wall; the Posters panel lists everything with thumbnails. Layout lives in `src/galleryLayout.js`, the room itself in `src/galleryMuseum.js`. Keep artwork proportions intact and do not replace them with invented work.

## Adding or editing a poster

Each entry in `graphicWorks` has a `title`, a `series` (`main`, `dessert`, `sushi` or `claude`, which picks the museum room), an English `description` and a Kazakh `descriptionKk`. Series intros live in `src/galleryLayout.js` (`about`).

Grids and the museum walls use light WebP copies, not the PNG. After adding `name.png`, run:

```sh
cwebp -q 78 -resize 360 0 name.png -o thumbs/name.webp
cwebp -q 82 -resize 900 0 name.png -o medium/name.webp
```
