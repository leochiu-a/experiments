# Motion spec: Wrack

Original work. *Wrack* is what the tide leaves behind, and the line it leaves it in.

## The idea

**Scroll lowers the sea.** One number, the waterline on the beach, drives everything on screen. The beach is
seen from straight above. You do not move the page; the water goes, and you walk down after it.

Three decisions make it more than a transition:

1. **The headlines are cut into the sand, so they hold water.** Below the line they are dark shapes that will not
   stay still. Just after the line has passed they are full: bright mirrors of the sky. Then they drain, and
   are only shadow. The same word reads three ways, and nothing but the water level decides which.
2. **Deeper is earlier.** The tide staff at the edge counts years, not metres. The further the sea goes out, the older
   what it uncovers. The story runs backwards, from last winter down to the first day.
3. **The first sentence and the last are made of the same four pieces.** *The sea left. You stayed.* The tide comes
   back over it, lifts the letters, and sets them down as *You left. The sea stayed.* At the top it describes the
   reader watching water go out. At the end it is what finally happened, and also what the reader does next.

Mood in three words: patient, dry, salt. Desktop and phone alike; on a phone the finger that scrolls is also the
finger that marks the sand.

## The story

"You" has been carrying things down to the sea for twenty-eight years, for Ines, who left by boat. A boot, forks, a
letter, a key: each kept or returned *in case*. The oldest thing, at the lowest water, is a chair to wait in.
The full copy is in `src/lib/story.ts`. Rules for it: a fact, then its consequence; one joke in each at most; never say
"wait", "grief" or "love"; the sea has manners, not feelings.

## Decisions, with reasons

| What | Decision | Why |
|---|---|---|
| Palette | Shell sand `#e2c8b4` dry, `#8c695b` wet; bottle-green water `#0b3a35`; foam `#f6efe4`; staff yellow `#f2b61f` with black `#201512` | Rose sand and green water are near-complements, so the line between them is the strongest edge on the page. No blue: blue is what a sea looks like in an advert. Yellow is only on instruments (staff, level, buttons), as on a real tide board |
| Sky | Never shown. Only reflected, pale lilac, in wet sand and in the letters | The reader looks down the whole time, like somebody searching |
| Headlines | Rammetto One | A stroke must be wide enough to hold water: it has no hairlines and round, full stops that become puddles. It looks cut by hand, not set |
| Text | Atkinson Hyperlegible Next, drawn in the black mineral sand that tides really do sort into lines | Made to be read by people who see badly. Here everybody does, for a while: it lies under water |
| Layout | By elevation. Each stretch of beach is one window tall and is a still life composed around one thing; the staff on the right is the only constant | No centred column, no cards. What decides where a thing lies is how long ago it was |
| Light | One low sun from the upper left, in the shader and in the Blender renders | Sand has no drawing of its own; ripples, letters and marks exist only as shadow |
| Sound | Off until asked. Surf from filtered noise, tied to the same waves the eye sees; muffled while the window is full, far off at low water | Your ears go under and come out with the page. One number again |
| Interface | The level rides on the waterline as a yellow tag. No menu, no progress bar | The waterline is the progress bar |

## Units

`S` = height of one stretch = `max(window, 620px)`. Six stretches, `y` runs down the beach. `line` = where
still water meets the beach, `cam` = the top of the window on the beach, both in `S`. `v` = scroll in windows.
Slope of the beach 0.16: at one window below the line the water is about 145 px deep.

## The tide table

`line` and `cam` are functions of `v` and nothing else, so any moment can be opened with one `scrollTo` and scrubs both ways.

| Phase | Length (windows) | `line` | `cam` | What happens |
|---|---|---|---|---|
| High water | 0.15 | −0.42 | 0 | Window full of water. Tag: "High water. Scroll to let it out." |
| Ebb 0…5 | 1.4 each, the first 1.8 | n + 0.05 → n + 0.99 | n (held) | The line falls through the window. The ground does not move |
| Walk | 0.85 between | + 0.06 | n → n + 1, smooth, after a rest | You follow. The line climbs back up the window because you walked to it |
| Low water | 0.9 | 5.83 → 5.86 | 5 | Nothing falls any more. Wet sand all over the window: write in it |
| Flood | 0.95 | 5.86 → 4.75 | 5 | The sea comes over what was written; the chair lifts and goes |
| Home | 2.0 | stays 0.25 above the window | 5 → 0 | Back up the beach under water, past everything, the years counting up |
| The swap | 1.3 | −0.25 | 0 | Silt; the letters lift, cross, and settle in the other order |
| Backwash | 1.2 | −0.25 → `rest` | 0 | The water draws off the new sentence and stops just short of its last word |
| The end | 0.3 | `rest` | 0 | Waves go on lapping at STAYED. for as long as the page is open |

`rest` is measured from the letters, so it is right for every layout. The whole tide is 19.85 windows.

## Effects

| # | Element | Trigger | What moves | Timing | Motion off |
|---|---|---|---|---|---|
| 1 | Everything on the ground | depth of water over it | refraction, absorption, caustics, all from depth | scroll-mapped | still picture |
| 2 | Waves | always, while in view | runs 20–60 px up the sand, quick up, slow back; leaves foam lace and a film that shines for ~5 s. Above still water the foam thins towards small text and none stays on it | 6.5 s period, two waves overlapping | none |
| 3 | Cut letters | depth against the water table, which sinks slower than the sea | dark → mirror → empty | drained 0.5 S after the line | empty |
| 4 | Sand | distance above the line | wet, dark → dry, pale | over 1.1 S | dry |
| 5 | Things (boot, forks, bottle, key, chair) | they have height, so they break the surface before the sand does | waterline closes round them | scroll-mapped | photograph |
| 6 | Marks | drag; a finger that scrolls; arrow keys on the draw button | a groove with a lip; grooves near the line fill | at once; washed out by the water | not offered |
| 7 | Water under the pointer | pointer over water | a ring | 1.2 s | none |
| 8 | The swap | `v` | each letter has its own path, 0–0.35 stagger, turns up to 40° | scroll-mapped | both sentences are on the page, first and last |
| 9 | The tag | `line` | year, "falling" / "low water" / "rising" | scroll-mapped | hidden |

## Key frames

1. `v 0`: green, all of it. Caustics. Something large and dark lies below: letters, legible only if you know.
2. `v 0.9`: the line is at 55 %. Above it THE SEA / LEFT. in bright puddles on dark sand; below it YOU / STAYED. bends.
3. `v 1.6`: the first word already empty, the last one full. The whole sentence reads. Dry sand pales from the top.
4. `v 4.4`: forks stand in the last centimetre of water, foam round the tines.
5. `v 13.6`: low water. A chair and its long shadow. The reader's strokes shine.
6. `v 16`: under water, going home; the key passes, then the bottle.
7. `v 17.8`: letters in the silt, none of them in a word.
8. end: YOU / LEFT. / THE SEA / STAYED. the last word at the edge of the water. One line under it says what the tide took, with the
   length of what the reader wrote.

## Still version (reduced motion, no WebGL2)

An ordinary page of the same sections in the same order, on dry sand, each thing a photograph. The first section
stands on dry sand and the last one in water, so the ending is still the same words the other way round. No waves, no
canvas, no spacers. The last paragraph uses the version in which nothing was written.

## Review before building

- *Is it only a wipe?* It would be, if the line only revealed. Hence the letters that hold water and things with height:
  the edge has to go round what it uncovers.
- *Six times the same movement?* Each stretch is composed differently, and the thing breaks the surface at another
  place and moment. If it drags in the first full pass, shorten the ebbs before adding anything.
- *Does the ending land if nobody drew?* Yes: the swap carries it. The length of the writing is a bonus.
- *Is the letter swap legible?* The reader has to remember the first sentence. So it is the largest thing on the page, fills a
  window, is read slowly, and nothing else on the page is a full sentence of that size.
- *Risk:* text under water that never becomes readable quickly enough. The first ebb must start within the first notch
  of the wheel, and the tag says what to do.

## Acceptance

Frames 1–8 at 1440 × 900 and 390 × 844, looked at; p95 ≤ 16.7 ms at 1440 on a laptop GPU; no console errors; the same story
readable with motion off, without WebGL and by a screen reader; drawing possible with mouse, finger and arrow keys.
