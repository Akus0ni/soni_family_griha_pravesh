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

By default the music is generated live in the browser: a soft string pad, a
mellow tanpura, a bansuri-style flute gliding through Raag Bhupali and the odd
wind-chime sparkle, so there is no audio file to license. It swells in as the
doors open (ringing the bell or tapping **Open invitation** is the tap browsers
need before they allow sound), and guests can pause it with the music button.

## Use your own music

You can replace the built-in music with any recording, such as a shehnai,
santoor or flute track. It starts the same way, fading in as the doors open.

### 1. Choose a track

- Use music you have the rights to share: your own recording, or a track from
  a royalty-free library such as Pixabay Music, the YouTube Audio Library or
  Free Music Archive. Read each track's licence; some ask for credit.
- Calm, instrumental and 2–5 minutes long works best. The track loops, so one
  that ends softly sounds better when it starts again.

### 2. Prepare the file

- **Format:** MP3. It plays on every phone and browser.
- **Size:** keep it under about 5 MB, since guests on mobile data load it in
  full. At 128 kbps, a 4-minute track is about 4 MB.
- **File name:** lowercase, no spaces, e.g. `welcome.mp3`. Web hosts treat
  `Welcome.MP3` and `welcome.mp3` as different files.
- To trim or convert a track, the free app [Audacity](https://www.audacityteam.org/)
  works well (File → Export → Export as MP3).

### 3. Add it to the project

Put the file in the `audio/` folder:

```
audio/
  welcome.mp3
```

### 4. Point the invitation at it

Open `js/content.js`, find the `music` line near the bottom and set `src`:

```js
music: { src: "audio/welcome.mp3", volume: 0.7 },
```

`volume` goes from `0` (silent) to `1` (full). Around `0.5`–`0.7` keeps it
gentle under the doorbell chime.

### 5. Test it

Start the local server (see **Run it locally**), open
http://localhost:5173, ring the bell, and listen as the doors open. Check
that the music button pauses and resumes it.

If the file name or path is wrong, the page doesn't go silent: it falls back
to the built-in music and logs a warning in the browser console (F12 →
Console) naming the file it couldn't find.

### 6. Publish it

**From the command line:**

```sh
git add audio/welcome.mp3 js/content.js
git commit -m "Use our own background music"
git push
```

**Or on github.com, with no tools:**
1. Open the repository, go into the `audio` folder, then choose
   **Add file → Upload files**, drop in your MP3 and **Commit changes**.
2. Open `js/content.js`, click the pencil icon, change the `music` line as in
   step 4 and **Commit changes**.

If the site is published with GitHub Pages, the new music is live a minute or
two later.

To go back to the built-in music, set `src: ""` again.

## Files

| File | What it holds |
|---|---|
| `js/content.js` | **All event details (edit here)** |
| `index.html` | Page structure, door frame and kalash artwork |
| `css/styles.css` | Colours, type, layout, ambient motion, reduced-motion rules |
| `js/main.js` | Rendering, illustrations (toran, doors, rangoli), opening sequence, countdown, footprints |
| `js/audio.js` | Doorbell chime and background music |
| `audio/` | Your own music file, if you add one (see **Use your own music**) |

## Accessibility notes

- Guests who have asked their device for reduced motion get a still version:
  no petals, door swing or camera move, and the invitation simply fades in.
- The doorbell, skip and music controls are real buttons with visible focus,
  each at least 44px tall.
- The countdown stops at the start time and shows the celebration message.
