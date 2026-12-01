# Griha Pravesh · Soni Family

A single-page digital invitation. Guests ring the doorbell, the carved doors open
with a shower of marigold petals, and the invitation card appears inside the arch.

## Edit the details

Everything guests read is in **`js/content.js`**: hosts, title, start/end time,
venue lines, map link, countdown message, closing message and music.

- Write the time once (`start`, `end`, with `+05:30`). The weekday, date card,
  time range and countdown are all derived from it.
- If you rename the hosts or ceremony, also update `<title>` and the `og:` tags
  at the top of `index.html` (WhatsApp link previews can't run JavaScript).

## Run it locally

No build step. From this folder:

```sh
python -m http.server 5173
# then open http://localhost:5173
```

(Opening `index.html` directly also works.) It needs an internet connection for
Google Fonts and GSAP (loaded from cdnjs). If GSAP can't load, the page falls
back to the still version automatically.

## Share it

Upload the folder to any static host and send the link, e.g.
**Netlify Drop** (drag the folder onto app.netlify.com/drop), **GitHub Pages**,
or **Vercel**.

## Music

By default the music is generated live in the browser: a tanpura drone with a
santoor-style melody in Raag Bhupali, so there is no audio file to license. It
starts only when a guest taps **Play music**. To use a recording instead, put
an MP3 in `audio/` and set `music: { src: "audio/your-file.mp3" }` in
`js/content.js`. Only use music you have the rights to.

## Files

| File | What it holds |
|---|---|
| `js/content.js` | **All event details (edit here)** |
| `index.html` | Page structure, door frame and kalash artwork |
| `css/styles.css` | Colours, type, layout, ambient motion, reduced-motion rules |
| `js/main.js` | Rendering, illustrations (toran, doors, rangoli), opening sequence, countdown, footprints |
| `js/audio.js` | Doorbell chime and background music |

## Accessibility notes

- Guests who have asked their device for reduced motion get a still version:
  no petals, door swing or camera move, and the invitation simply fades in.
- The doorbell, skip and music controls are real buttons with visible focus,
  each at least 44px tall.
- The countdown stops at the start time and shows the celebration message.
