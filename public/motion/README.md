# Visual / Motion archive

The Mystery Shack television opens Videos; the crystal specimen opens Code. The top navigation opens Videos, Code or Notes without navigating the 3D room. Videos have native playback and fullscreen controls. Code is displayed as plain text (never executed), with a Copy button.

## Included work

Six works live in this folder (each a video plus its HTML source) and are registered in `src/collections.js` as `motionPosts`: **Harley Quinn**, **Уақытың бар ма**, **All of the Lights**, **Mug Ad**, **Transitions Lab** and **6words2learn**, plus the live **Glitch Type Machine**. Captions and tags are edited in `collections.js`; feed order is `motionFeedOrder`. A post can also carry a `process` write-up, shown as "How it was made" in the feed and on `/work`.

## Add and preview from the page

Open the archive and choose **Материал қосу / Add material**. Select Video, Code or Notes, enter a title and save. Video files and text are stored in IndexedDB in this browser, survive a reload, and are **local drafts**, not published content. Clearing site data deletes these drafts. Browser storage limits apply; MP4/H.264 is recommended. Keep original files separately.

## Publish portfolio content

Put video files, poster images and optional WebVTT captions in `public/motion/`. Add records to `motionWorks` at the end of `src/collections.js`, then build/deploy the site normally. No backend or account is required for the published collection.

```js
export const motionWorks = [
  {
    id: 'film-01',
    type: 'video',
    title: 'Film title',
    description: 'A short description of the film.',
    src: '/motion/film.mp4',
    poster: '/motion/film-poster.jpg', // optional
    captions: '/motion/film.kk.vtt', // optional
    captionLanguage: 'kk',
  },
  {
    id: 'code-01',
    type: 'code',
    title: 'Animation study',
    description: 'How the motion is made.',
    language: 'javascript',
    code: `const progress = Math.min(time / duration, 1);\nconst eased = progress * progress * (3 - 2 * progress);`,
  },
  {
    id: 'notes-01',
    type: 'text',
    title: 'Process notes',
    text: 'Write your notes here.\nLine breaks are preserved.',
  },
]
```

Existing `image` and `file` records using `src` remain supported in All. Use unique stable IDs. No sample projects are presented as real portfolio work.

## Projects as physical gifts

The SOUVENIRS cabinet now displays each published project and each local draft as an individual selectable gift. Video records use red mystery boxes; code records use green gift boxes; notes use glass specimens. Name tags show the project title. Clicking a gift opens that exact record. Clicking an empty slot opens the add form. The MORE GIFTS sign cycles groups of 12 when there are more projects. Adding or deleting a draft refreshes the shelf immediately. The Counter / Project gifts / Other side buttons switch viewing positions on desktop and mobile.

The scene follows the supplied gift-shop references: pale horizontal boards, dark timber outlines, cash counter, ice chest, horned trophy, souvenir cabinet, eye rug, diving helmet, map bin, footprint, vending machine, and the opposite employees door.

Projects open in a souvenir display panel, with gift-shaped selectors and no journal/book styling. The journal on the table is decorative.
