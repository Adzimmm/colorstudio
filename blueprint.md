# ColorStudio blueprint

Version 1 · Built · Updated 29 December 2026

## 1. Product

**Promise:** enter one colour, as a code or a name, and get everything you need, with correct results.

**For:** web designers and front-end developers (assumed, not yet tested with users).

**Form:** a web app that installs, works offline, and needs no account or server.

**Interface language:** English.

### Version 1 scope

| In | Later | Not planned |
|---|---|---|
| Colour input and conversion | Palette generator | Button generator |
| Tints, shades, tones, and a 50–950 scale | Colour names in Malay | Accounts |
| Sliders for finding a colour by eye, and for CMYK | Quizzes, dragging the colours of a gradient, gradients as PNG, mesh gradients | |
| Related colours from colour theory, on a colour wheel | Saved palettes on the device | Ads and session recording |
| Gradients from 2 to 5 colours | | |
| Contrast check and Auto adjust | Colour-blindness simulation | "Exact" CMYK without an ICC profile |
| Colours and a palette from an image | Dark interface | |
| Colour name dictionary in English | | |
| CMYK codes, as an estimate | | |
| Copy, export, share links | | |

## 2. Structure

```
ColorStudio
├── Color      /?c=70e6d2
├── Contrast   /contrast?t=70e6d2&b=ffffff
├── Image      /image?c=70e6d2
├── Gradients  /gradients?c=70e6d2-7084e6&g=conic&a=45&m=classic
├── Library    /library?q=sea&f=blue
└── Export     panel, opens over Color, Contrast and Image
```

**Main flow:** enter a colour, or pick one from an image → explore ramps → check contrast → fix it → export.

- "Check contrast" on Color opens Contrast with that colour as the text and white as the background.
- "Open" above either colour on Contrast opens it in Color. On narrow fields only its arrow shows.
- "Open in Color" on Image opens the picked colour in Color. The image stays open until the page is reloaded or closed.
- The link on Image holds only the picked colour, never the image. With an image open, Copy link gives the link of that colour in Color.
- Back to Library returns to the same search and the same place on the page.
- Library has no colour of its own, so the other tabs return to the last colour used.
- Links never contain `#`. Unknown parameters such as `utm_source` are ignored.
- Choosing a new colour adds one browser history entry. One drag of a slider or the wheel, one run of arrow keys or one press of Auto adjust adds one entry. A search adds none, because it updates the current entry. Picking from an image adds none either, so Back leaves the screen.

## 3. Screens

Every screen has the same frame. Color, Contrast, Image and Gradients fill the top with the colour itself, and a white sheet with the results slides over it. Navigation, input and actions float above as glass.

### 3.1 Color

```
Desktop
┌──────────────────────────────────────────────────────────────────────────┐
│ (ColorStudio)          (Color  Tools▾  Library)           (☺ Coffee) (≡) │
│                                                                          │
│  #70E6D2                                       the colour, edge to edge  │
│  Close to (● Light teal)                                                 │
├─────────────────────────────┬────────────────────────────────────────────┤
│ (● #70E6D2                ) │ Tints   ■■■■■■■■                           │
│                             │ Shades  ■■■■■■■■                           │
│ Adjust color                │ Tones   ■■■■■■■■                           │
│          ( ◯ wheel )        │                                            │
│ [ Basic | CMYK for print ]  │                                            │
│ Hue         ━━━━━━●━━━━━    │                                            │
│ Saturation  ━━━━━━━━●━━━    │                                            │
│ Brightness  ━━━━━━━━━●━━    │ Related colors                             │
│ Temperature ━━━━━━●━━━━━    │ ◯ Complementary      ◯ Split complementary │
│                             │   ■■                   ■■■                 │
│ HEX  RGB  HSL               │ ◯ Analogous          ◯ Triadic             │
│ CMYK  OKLCH                 │   ■■■                  ■■■                 │
│                             │ ◯ Square             ◯ Tetradic            │
│ Contrast as text            │   ■■■■                 ■■■■                │
│                             │ ◯ Monochromatic      Inverse               │
│                             │   ■■■■■                ■                   │
└─────────────────────────────┴────────────────────────────────────────────┘

Phone: one column in the same order. Input, coffee and the menu stay
at the top. The tabs stay at the bottom.
```

- **Color wheel:** above the sliders. It is the classic wheel, as in the Colors panel of macOS: white in the middle and pure colours at the edge, with red at the right and the other hues counterclockwise. It dims with the brightness of the colour, but never below 40%, so that black still offers colours. A press gives the colour that is painted there. One drag adds one history entry. **Reset to white**, in the corner beside the wheel, goes back to `#FFFFFF`, and Back undoes it. Keyboards and screen readers use the sliders, which do the same.
- **Adjust color:** Hue, Saturation, Brightness and Temperature. The first three belong to the wheel: hue moves its marker around, saturation moves it in and out, and brightness dims the wheel. The colour changes while dragging, with no Update button, and each track shows the colours its slider would give. Temperature always starts at 0 for a new colour. **CMYK for print** swaps them for Cyan, Magenta, Yellow and Black.
- **Codes:** HEX, RGB, HSL, CMYK and OKLCH in one table. A note says that CMYK is an estimate, because printed colours depend on the printer and the paper.
- **Related colors:** one card for each palette of colour theory. A small wheel shows where its colours sit, with the main colour as the large dot, and one sentence says what the palette is good for.
- The input sits above the sliders, and on phones in the header. Its circle only shows the colour. On Contrast, the circle opens a panel with the same color wheel and a Brightness slider, below the field or above it where that has more room. It reads codes and names, and suggests up to five names with their colors while typing. For a code, these are the nearest names. A pressed suggestion applies at once; typed text waits for Enter or for leaving the field. A field that is left empty gets the code of the current color back.
- A press on the large code copies it, here and on Image. The copy sign shows beside it under the mouse, and always on touch screens. Enter takes the marked suggestion where the text itself is not a color.
- The nearest name shows under the code, and opens that colour. The wording says how near it is: the name alone when exact, then "Almost exactly", "Close to" or "Nearest name:".
- Click a code to copy it. Click a swatch to make it the main colour.
- Phone keeps all three ramps. Tapping a swatch shows its HEX with Copy and Use actions.

### 3.2 Contrast

```
Desktop
┌──────────────────────────────────────────────────────────────────────────┐
│ (ColorStudio)          (Color  Tools▾  Library)           (☺ Coffee) (≡) │
│                                                                          │
│  Can you read this?                                     the pair in use  │
│  What contrast is for, in one sentence                                   │
│  [Filled button]  [Button]  ☆                                            │
├──────────────────────────────────────────────────────────────────────────┤
│ Text        ⇄  Background          Goal                                  │
│ (● #70E6D2)    (○ #FFFFFF)         [Headings 3 | Body 4.5 | Extra 7]     │
│                                                                          │
│ ✕ Hard to read          1.50:1     Before             After              │
│ Body text needs at least 4.5:1.    Sample text        Sample text        │
│ [         Auto adjust          ]   ✕ 1.50:1           ✓ 4.54:1           │
│                                                                          │
│ How it works                                  Change [Text | Background] │
│ Text is easy to read when it is much darker or lighter than …            │
│                                                                          │
│ ━━━━━━━━━━ ✓ Clear enough ━━━━━━━━━━ ━━ ✕ Too close to the background ━━ │
│ ████████████████████████████████████│╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱●╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱╱ │
│                                                            Background ○  │
└──────────────────────────────────────────────────────────────────────────┘

Phone: preview → colours → goal → answer and Auto adjust → samples →
how it works, in one column. The answer and the button need no scrolling.
```

The page is for people who have never heard of contrast. From top to bottom it says what contrast is for, whether this pair is good enough, what to press, and why that works.

- The answer is in words: "Hard to read" below 3:1, "Only clear when large" below 4.5:1, then "Easy to read", and "Very easy to read" from 7:1. The ratio stands next to it.
- **Goal:** Headings (3:1), Body text (4.5:1) or Extra clear (7:1). Each one shows whether the pair reaches it. Body text is chosen first. The WCAG level, AA or AAA, appears only in the sentence below the result. On Color, each contrast tile lists what the color is good for: Body text, Headings, Icons.
- **Auto adjust** reaches the goal in one press, with the smallest change of lightness. It changes the text, or the background when that is chosen under Change. Where that is not enough it changes the other colour, or both, and says so before it is pressed. There is always an answer. While there is something to fix, the button is blue, glows and sends out soft ripples. With less motion it only glows.
- Before and After stand side by side, already before the press. Afterwards the button says Undo, and the browser Back button does the same. A double click counts as one press.
- **The track** shows every lightness of the chosen colour, from black to white. The part that is too close to the other colour is hatched, and a dot below shows where that other colour is. The colour passes exactly when the whole circle is inside a green zone. Dragging changes the pair live, with one history entry.
- When Auto adjust is pressed, the circle glides into the green zone while the text at the top changes with it.
- Status always uses an icon and a word or a ratio, never colour alone.

### 3.3 Image

```
Desktop
┌──────────────────────────────────────────────────────────────────────────┐
│ (ColorStudio) (Change image) (Color  Tools▾  Library)     (☺ Coffee) (≡) │
│                                                                          │
│  ┌───────────────────────────────┐                                       │
│  │                    ╭───────╮  │                                       │
│  │  the image         │ loupe │  │                                       │
│  │                    ╰───────╯  │  #D1D728                              │
│  │                        ◎      │  Nearest name: ● Dirty yellow         │
│  └───────────────────────────────┘                                       │
├────────────────────────────────────────────┬─────────────────────────────┤
│ Palette                                    │ Picked color  Open in Color │
│ ■ ■ ■ ■ ■ ■                                │ HEX RGB HSL CMYK OKLCH      │
└────────────────────────────────────────────┴─────────────────────────────┘

Phone: image → colour → palette → codes, in one column.
Before an image is open, a large "Choose image" button takes its place.
```

- Open an image by choosing it, dropping it anywhere on the page or pasting it. Every format that the browser shows works.
- **Your image stays on this device.** It is never sent or saved, and the screen says so.
- Press or drag on the image to pick a colour. The top of the screen shows it while the press goes on, and releasing picks it.
- A round loupe floats above the finger and shows the area enlarged, with a frame around the square that is picked. Near the top of the screen it moves to the side of the finger. It keeps its size when the page is zoomed.
- Arrow keys move the marker by one square, or by ten with Shift.
- **Palette:** up to six main colours, largest area first, each with its nearest name. Using one also moves the marker to a place that shows it.
- A new image starts with the strongest colour of its palette, because the largest area is often a plain background.
- The marker hides while the colour comes from another screen.

### 3.4 Gradients

```
Desktop
┌──────────────────────────────────────────────────────────────────────────┐
│ (ColorStudio)          (Color  Tools▾  Library)           (☺ Coffee) (≡) │
│                                                                          │
│                      the gradient, edge to edge                          │
├────────────────────────────────────┬─────────────────────────────────────┤
│ Colors                   ⇄ Reverse │ Ready-made                          │
│ (● #70E6D2     ) (● #7084E6     )  │ Favorites                           │
│ [+ Add color] [⤨ Random]           │ ▭ Sunset    ▭ Peach     ▭ Candy     │
│                                    │ ▭ Twilight  ▭ Ocean     ▭ Lagoon    │
│ Style                              │ ▭ Northern  ▭ Ember     ▭ Lilac     │
│ [ Linear | Radial | Conic ]        │ ▭ Gold      ▭ Rose gold ▭ Silver    │
│ Angle ━━━●━━━━━━━━━ 90°            │ From your first color               │
│ [ Smooth | Classic ]               │ ▭ Glow      ▭ Fresh     ▭ Vivid     │
│                                    │ ▭ Pastel    ▭ Mist      ▭ Night     │
│ CSS                                │                                     │
│ background: linear-gradient(…);    │                                     │
│ [            Copy CSS            ] │                                     │
└────────────────────────────────────┴─────────────────────────────────────┘

Phone: colours → ready-made → style → CSS, in one column.
```

- It opens with the colour from the other screens, and a second one that goes with it. The other screens go on with the first colour.
- Two to five colours, always spread evenly. Each has the same field as on Contrast. A new one goes at the end. Remove shows from three colours, and Add color hides at five.
- **Ready-made:** twelve favorites that never change, three of them metals: Gold, Rose gold and Silver, and six made from the first colour. Those six all start with it, so using one leaves the others in place. Using any of them changes only the colours, not the style. A neutral colour goes on to blue.
- **Random** gives two to four new colours and keeps the style. They are always close in hue: half of them clear, and the others pale or with a dark start. Every press adds a history entry, so Back returns to one that was better.
- Angle is hidden for Radial, and comes back with the same value.
- The link leaves out what is as usual: linear, 90° and Smooth.
- **Copy CSS** copies what is on screen. Smooth has a plain line first, for browsers that cannot mix in OKLab.
- Over a gradient, the glass keeps dark text on a white tint, because no clear glass is safe there.

### 3.5 Library

```
Desktop
┌──────────────────────────────────────────────────────────────────────────┐
│ (ColorStudio)          (Color  Tools▾  Library)           (☺ Coffee) (≡) │
│                                                                          │
│  Library                                                                 │
│  2,240 names                                                             │
│  ◉ All  ● Red  ● Orange  ● Yellow  …  ● Brown  ● Neutral                 │
│                                                                          │
│  Red 187                                                                 │
│  Soft 47                                                                 │
│■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│
│■■ tiles, edge to edge ■■■■( ⌕ Name or code          )■■■■■■■■■■■■■■■■■■■■│
└──────────────────────────────────────────────────────────────────────────┘

Phone: two or three tiles per row. The families scroll sideways.
```

- Ten families: red, orange, yellow, green, teal, blue, purple, pink, brown, neutral. Each is split by tone: Light, Soft, Vivid and Dark, or Light, Medium and Dark for neutral. Inside a tone, neighbours look alike.
- A press on a colour copies its code. The copy sign shows under the mouse, and always on touch screens.
- The search floats as glass in the middle at the bottom, also while scrolling. On phones it is in the header, so the tabs and the keyboard leave room for the results. Typing returns to the top, where the results start.
- Search runs while typing. Words can be in any order, and "grey" and "gray" are the same, and accents and apostrophes can be left out. Exact names come first, then names that start with the text.
- A colour code in the search shows the 24 nearest names.
- The page names its sources and links to them, and to the licence of the names.
- It is made ready in spare time after another screen opens, so it opens quickly.

### 3.6 Export panel

A floating glass panel: at the side on desktop, at the bottom on phone.

- **Formats:** CSS variables, Tailwind theme, JSON.
- **Contents on Color:** main colour, scale 50–950, tints, shades, tones.
- **Contents on Contrast:** the text and background colours.
- **Contents on Image:** the picked colour and the palette.
- Each group can be switched off.
- **Token names on Contrast:** `color-foreground` and `color-background`.
- **Token names on Color:** `color-main` (not `color-base`, which breaks Tailwind's `text-base` font size), `color-brand-50` to `-950`, `color-tint-1` to `-7`, `color-shade-1` to `-7`, `color-tone-1` to `-7`.
- **Token names on Image:** `color-main` for the picked colour, and `color-palette-1` to `-6`.
- Shows a code preview with a sample beside each code, and one Copy button, which confirms with "Copied". The samples are not copied.

### 3.7 Visual rules

- The only strong colour on screen is the user's. The interface itself is white, grey and near-black, plus red and green for Fail and Pass, and blue for Auto adjust while it can be pressed.
- Glass is only for things people press: navigation, input over colour, actions and the Export panel. Samples and results are flat on white, so nothing tints the colours being judged.
- Over the main colour, glass text is black or white, whichever is stronger, and always reaches 4.5:1.
- The device's own system font, in the iOS text sizes. Sizes follow the reader's own setting.
- The header has the logo and any field at the left, the tabs in the middle, and coffee and the menu at the right. The tabs never move between screens.
- **Tools** holds Contrast, Image and Gradients. It opens with a press or a tap, and already when a mouse is over it. A press keeps it open. On phones it opens upwards from the bar at the bottom.
- The menu at the end of the header holds Export, "Copy link" and "Show guide". Escape or a press elsewhere closes it.
- Every screen has its own short guide, which opens by itself on the first visit to that screen. Image has a second one, for once an image is open. A guide dims the page except for one part at a time, and explains it in a speech bubble that points at it, with Next, Back and Skip. Finishing or skipping it is remembered on the device for each screen, and nothing is sent. "Show guide" in the menu opens the guide of the screen in view.
- "Buy me a coffee" in the header opens a panel with a DuitNow QR code, and a button that saves the code, because a phone cannot scan its own screen. The picture is part of the app, so nothing loads from a payment service. Below 1280 px only its cup shows. Every screen ends with the copyright line.
- Movement only answers an action. The one exception is Auto adjust, which ripples while it can be pressed.
- Glass turns solid when the device asks for less transparency or more contrast, and movement stops when it asks for less motion. In a Windows contrast theme, buttons and fields get real borders, and the colours being shown stay.
- The mark is an eyedropper: in the header, the favicon (`public/favicon.svg`) and the app icon (drawn in `design/icon.svg`, exported to the PNG files in `public/`).
- Chrome and Edge also bend the page at the edge of the glass. Safari and Firefox cannot do that, so they show the same glass without the bend.

## 4. Colour rules

| Feature | Rule |
|---|---|
| Input | HEX (3 or 6 digits, `#` optional), `rgb()`, `hsl()`, `cmyk()`, or a name from the dictionary. Transparency is not supported in version 1. |
| Copied codes | HSL and CMYK use 1 decimal and OKLCH up to 5, so pasting a code back gives the same HEX |
| Ramps | 8 steps including the main colour, mixed in OKLab |
| Tints | Toward white, stopping at 7/8 of the way |
| Shades | Toward black, stopping at OKLab lightness 0.25, or at 40% of the main colour's lightness if that is lower |
| Tones | Toward a grey of equal lightness, stopping at 7/8 of the way |
| Scale 50–950 | 11 steps. Lightness and strength follow the average of Tailwind's own colours. The main colour stays exact at the step nearest to its lightness, so `#70E6D2` is 300. No step is stronger than the main colour. A step number does not promise a contrast ratio. |
| Color wheel and sliders | Hue, Saturation and Brightness are HSB. Where HEX rounds too much to tell, such as in black, the marker stays where it was. Temperature moves the colour toward orange (65°) or blue in OKLab, by 0.12 at the ends. |
| CMYK | The plain formula: black is 1 minus the strongest RGB channel, and each ink is what is still missing. No ICC profile, so it is an estimate. |
| Related colours | Turns on the same colour wheel: complementary 180°, split 150° and 210°, analogous ±30°, triadic 120° and 240°, square every 90°, tetradic 60°, 180° and 240°. Saturation and brightness stay as they are, so a vivid colour gets vivid partners: yellow gets blue, and `#3366CC` gets `#CC9933`. |
| Gradients | Smooth mixes in OKLab, Classic in sRGB. Conic ends on its first colour, so that no hard line shows. Ready-made ones move the hue a little at a time, because opposites pass through grey, and give each hue the lightness where it is clearest, because dark yellow looks like mud. Dark ones go toward violet. |
| Monochromatic | 5 steps from light to dark in the same hue, with the main colour as one of them |
| Inverse | 255 minus each RGB channel, always labelled separately from complementary. It also turns light into dark, so the two are only the same for colours in between, such as `#3366CC`. |
| Greys | No hue rotation; show "No related hues for a neutral color" |
| Out-of-range colours | Reduce chroma, keep lightness and hue, until the colour fits sRGB |
| Contrast | WCAG 2 ratio. Pass or fail uses the unrounded value. Display cuts to 2 decimals and never rounds up. |
| Auto adjust | Change OKLCH lightness as little as possible, keep hue, reduce chroma only when needed. Check the final HEX, not the value before rounding. When both colours have to change, the darker one moves toward black and the lighter one toward white, by the same share of the way. |
| Nearest name | Smallest OKLab distance. Below 0.02 is "Almost exactly", below 0.045 is "Close to". |
| Picking from an image | Reads one square, about 1/600 of the longer side, which is a single pixel in images under 900 pixels. Takes the colour that fills at least half of the square, or else the average. |
| Image palette | Up to 6 colours that clearly differ, sorted by area. Each covers at least 0.4% of the image, and is really there at the place of its marker. Hue counts for more than shading. Smooth edges between two colours do not count. The same image always gives the same palette. |
| Transparent images | Pixels that are less than half opaque count as empty, so a logo keeps its own colours. |
| Large images | Read at up to 8.4 million pixels, so a 4K screenshot is read as it is. Wide-gamut photos are read as sRGB. SVG drawings are read at 1200 pixels. |
| Name families | Sorted by lightness, chroma and hue in OKLCH. A name that ends in "pink" or "brown" goes to that family. |

### Revised shade ramp

| | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Before | `#70E6D2` | `#5DC0B0` | `#4A9C8E` | `#387A6E` | `#275950` | `#173A34` | `#081D1A` | `#010504` |
| Now | `#70E6D2` | `#60C8B6` | `#51AA9B` | `#428D81` | `#347267` | `#26574F` | `#193E38` | `#0D2722` |

## 5. States and messages

| State | Behaviour |
|---|---|
| First visit | Opens with `#70E6D2` |
| Invalid input | Keeps the last valid colour and shows "Enter a color like #70E6D2, rgb(112, 230, 210), hsl(170, 70%, 67%) or a name like Coral" |
| Invalid link | Opens the default colour and shows "That link has an invalid color" |
| No name found | Shows "No name matches “…”. Try a shorter word, or a code like #70E6D2." |
| Image is opening | Shows "Opening…". An image that is already open stays until the new one is ready. |
| File cannot be opened | Keeps the image that is open, and shows "That file could not be opened. Try a JPEG, PNG or WebP image." |
| Image is fully transparent | Shows "That image is fully transparent, so it has no colors to pick." |
| Press on a transparent part | The loupe says "Transparent", and the colour stays |
| Copy blocked | Selects the text and shows "Press Ctrl+C or ⌘C to copy" |
| Offline | Everything works after the first visit |
| New version | Checked on every start and whenever the app comes back into view. It loads in the background and shows on the next visit. |

## 6. Technology

| Part | Choice |
|---|---|
| Language and interface | TypeScript, React, Vite |
| Styling | Tailwind CSS |
| Colour maths | culori (MIT) |
| Images | The browser's own canvas, in a worker, so the page never stands still while a photo opens |
| Tests | Vitest for colour rules, Playwright for screens |
| Offline | PWA |
| Hosting | GitHub Pages, https://adzimmm.github.io/colorstudio/, published by `.github/workflows/pages.yml` after every push to `main`. `npm run build:pages` makes a page for each screen, so that links open directly. Any other static host works with `npm run build`, when it serves `index.html` for `/contrast`, `/image`, `/gradients` and `/library`. |

```
src/
├── engine/      pure colour functions, no interface code
├── features/    color, contrast, image, gradients, library, export
├── components/  frame, input, ramp, glass, copy, icons
└── state/       link parameters and history
```

The link is the single source of truth for the current colours.

### Safari on iPhone

Found by testing on iOS 26.5. Each has a comment in the code; keep them when changing these parts.

| Safari does this | So the app does this |
|---|---|
| Colours the status bar from the element at the top edge, but looks again only when it is a new element | Adds a new hidden strip there for each colour |
| Paints a solid bar when something touches the bottom edge, and cuts off anything fixed further than about 12 px below the tabs | Keeps the tabs 12 px above the edge, with a short shadow |
| Leaves glass clear after an animated screen change | Makes Safari draw the glass again |
| Does not call an IntersectionObserver when a page gets shorter and moves by itself | Measures the sheet on every scroll and change of size |
| Changes the colours that a worker reads by a few steps in a private window, against tracking | Tests the worker first, and reads the image on the page when they are not exact |
| Measures `clientX` from the visible part after a pinch, where Chrome measures it from the window | Places the loupe with `pageX` |

Read in Apple's and WebKit's notes, not tested: images open in a worker from Safari 16.4. In Safari 17.0 and 17.1, private windows can change colours on the page too. Keep `accept="image/*"`, because adding `image/heic` makes Safari convert other photos to HEIC.

## 7. Acceptance checks

1. `#777777` on white (4.478) fails AA for normal text. `#767676` (4.542) passes.
2. Fixing `#70E6D2` text on white for 4.5 gives a colour that truly passes, currently `#008576`.
3. Tints of `#0000FF` stay within 5° of its OKLCH hue, measured on the final HEX values.
4. Auto adjust reaches its goal for every pair, across 6,000 random pairs, and nothing labelled as clear is below its goal, across 10,000.
5. `?c=70e6d2&utm_source=x` opens the right colour.
6. Back and Forward restore the colours, not only the link.
7. Every action works by keyboard, and the interface itself meets WCAG AA.
8. Every screen works at 320 px wide without sideways scrolling, also with text at 200%.
9. The app opens and works offline after one visit.
10. Every name is unique, and typing it gives its colour. CSS names have the CSS values.
11. The 50–950 scale contains the main colour exactly once and gets darker at every step, across 2,000 random colours.
12. The sliders start at the exact colour, and dragging one adds one history entry.
13. Dragging a slider, or on a photo of 12 megapixels, stays smooth on a processor slowed 6 times: 95% of frames within 34 ms.
14. On iPhone, one drag of the wheel adds one history entry, and the status bar follows the colour.
15. On flat colours the loupe, the code and the link all show the exact colour of the image. A photo that a phone saved sideways is read the way it is shown.
16. No two palette colours are alike, and picking at the place of each one gives that colour, across 60 random images.
17. One finger picks a colour without moving the page. Two fingers zoom and pick nothing.
18. Picking adds no history entry, and the image is still open after a visit to another screen.
19. An image opens offline.
20. The colours being shown stay in a Windows contrast theme.
21. Each palette turns the hue by the angles above, and shows its codes whole at 320 px with text at 200%.
22. A copied CMYK code gives the same HEX back. Dragging one ink leaves the others in place.
23. Going back to the Library returns to the same place, with all of its names.
24. A press on the color wheel gives the colour that is painted there. The complementary colour is on the opposite side, and the Hue slider moves the marker in a circle.
25. The copied CSS is the gradient on screen, and the browser reads every line of it.

`npm test` checks the engine, and `npm run test:e2e` checks the screens in Chrome. Safari was checked by hand in the iPhone 17e simulator, in the browser and from the Home Screen. Firefox, a real phone and a real screen reader are not tested yet.

## 8. Build order

1. Engine and its tests
2. Color screen
3. Contrast screen, later redesigned around Auto adjust
4. Export panel
5. Offline support, phone and accessibility checks
6. Safari on iPhone
7. Library, and the glass interface
8. Sliders, 50–950 scale, eyedropper mark and speed
9. Image screen
10. Colour theory palettes, CMYK and a larger Library
11. Gradients

All eleven are done, and the app is published.

## 9. Sources and limits

- Ideas come from a study of the ArtyClick color tools. No ArtyClick code, names or palettes are used, because its terms forbid copying them.
- The 2,240 names are 141 from CSS, 697 from the [xkcd color survey](https://xkcd.com/color/rgb/), released under CC0, and 1,402 from [color-names](https://github.com/meodai/color-names) by David Aerne, under the MIT licence. That licence asks for its notice in every copy, so `public/licenses.txt` has to stay in the app. Rude names, brands, misspellings and repeats are left out.
- Colour values above were confirmed by the engine, which uses culori.
