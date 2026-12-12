# Maison Crumb

A croissant from cracked egg to plate, told as one scroll: a remake of the Maison Crumb site in
[Viktor Oddy's post](https://x.com/viktoroddy/status/2130488528811548980), with its own footage,
code and copy. Built with TanStack Start on Cloudflare Workers, served under `/crumb/` on the
experiments site (see the repository README).

```bash
npm run dev       # http://localhost:3203/crumb/
npm run build     # the page prerendered + Worker in .cloudflare/output
npm run preview   # the build in workerd
```

## How it works

- `.story` is 1100vh tall with a sticky stage inside. One GSAP timeline, scrubbed by
  ScrollTrigger over `.story`, places the picture and all the copy (`src/components/Story.tsx`).
  Lenis smooths the scroll and runs on GSAP's ticker.
- The picture is an image sequence on one canvas (`src/lib/sequence.ts`): 683 webp frames in
  `public/frames`. The first frame is preloaded; the rest load coarse to fine (every 16th, then
  every 8th, …) on six workers, and the canvas draws the nearest frame that has arrived.
- `KEYS` maps timeline positions to frames, keyed to what happens in the clips. `SECTIONS` sets
  where each of the six sections starts; inside `DARK` (the oven) the header and rail turn light.

## Footage

Every clip is AI video, each generated from the last frame of the one before so they join.

| Frames | Clip | Shows | Made with |
|---|---|---|---|
| `public/frames/01` | `media/clip-01.mp4` | an egg cracks, butter and flour fall into a bowl | Gemini Veo |
| `public/frames/02` | `media/clip-02.mp4` | mixed into dough | Gemini Veo |
| `public/frames/03` | `media/clip-03.mp4` | rolled out, rolled up, the croissant floats | Gemini Veo |
| `public/frames/04` | `media/clip-04.mp4` | into the oven, baked golden, a white flash, plated | Muse |

`media/muse-inputs` holds the start and end stills given to Muse. Frames are cut at 12fps, except
clip-03 at its full 24fps: the scroll lingers on the rolling, so at 12fps each frame stayed on
screen long enough to see it step. Below quality 90 the edges go soft:

```bash
ffmpeg -i media/clip-01.mp4 -vf "fps=12" -c:v libwebp -quality 90 -compression_level 6 public/frames/01/%03d.webp
```

Veo dissolved clip-03 from the folded dough to the flat dough over a quarter second, which left a
double-exposed rolling pin on screen. Those eight frames (061–068 at 24fps) are dropped and the rest
renumbered, so the picture cuts straight from the folded dough to the flat one.

### clip-04

Muse made two 10-second clips: the bake (05) and the oven glowing into the plate (06). Their ovens
differ, so 06's first 1.8 seconds are cut and the rest dissolves in over 0.6 seconds as it turns
orange. On the plate the jam bowl sat under the closing headline and button, so from the white
frame (10.45s) on, the shot is scaled to 74% and moved to the bottom left, with the edge pixels
smeared out to fill the right and top and the top blurred sideways to hide the streaks.
`PLATE_FROM` and `PLATE_FOCUS_X` in `sequence.ts` keep the croissant in frame on portrait screens.

```bash
ffmpeg -i 05.mp4 -ss 1.8 -i 06.mp4 -filter_complex \
 "[0]scale=1280:720,setsar=1,fps=24,format=yuv420p[a];[1]scale=1280:720,setsar=1,fps=24,format=yuv420p,setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=0.6:offset=9.4,split[c][d];\
[d]scale=948:532,pad=1280:720:0:188,fillborders=top=188:right=332:mode=smear,split[s1][s2];\
[s2]crop=1280:230:0:0,gblur=sigma=80:sigmaV=2[top];[s1][top]overlay=0:0[s];\
[c][s]overlay=enable='gte(t,10.45)',format=yuv420p[out]" \
 -map "[out]" -c:v libx264 -crf 14 -preset slow media/clip-04.mp4
```

The clips are 720p, so the picture is a little soft on large high-density screens. The frames
weigh about 22 MB in all, streamed in behind the first.
