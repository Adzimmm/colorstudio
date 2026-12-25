# ColorStudio blueprint

Version 1 · Built · Updated 25 December 2026

## 1. Product

**Promise:** enter one colour, as a code or a name, and get everything you need, with correct results.

**For:** web designers and front-end developers (assumed, not yet tested with users).

**Form:** a web app that installs, works offline, and needs no account or server.

**Interface language:** English.

### Version 1 scope

| In | Later | Not planned |
|---|---|---|
| Colour input and conversion | Palette generator | Button generator |
| Tints, shades, tones | Colour names in Malay | Accounts |
| Related colours | Saved palettes on the device | Ads and session recording |
| Contrast check and auto-fix | Colour-blindness simulation | "Exact" CMYK without an ICC profile |
| Colour name dictionary in English | Dark interface | |
| Copy, export, share links | Palette from image, gradients, quizzes | |

## 2. Structure

```
ColorStudio
├── Color      /?c=70e6d2
├── Contrast   /contrast?t=70e6d2&b=ffffff
├── Names      /names?q=sea&f=blue
└── Export     panel, opens over Color and Contrast
```

**Main flow:** enter a colour → explore ramps → check contrast → fix it → export.

- "Check contrast" on Color opens Contrast with that colour as the text and white as the background.
- "Open" above either colour on Contrast opens it in Color.
- A colour on Names opens in Color. Back returns to the same search and the same place on the page.
- Names has no colour of its own, so the other tabs return to the last colour used.
- Links never contain `#`. Unknown parameters such as `utm_source` are ignored.
- Choosing a new colour adds one browser history entry. One use of the picker adds one entry, however long the drag. A search adds none, because it updates the current entry.

## 3. Screens

Every screen has the same frame. Color and Contrast fill the top with the colour itself, and a white sheet with the results slides over it. Navigation, input and actions float above as glass.

### 3.1 Color

```
Desktop
┌──────────────────────────────────────────────────────────────────┐
│ (ColorStudio Color Contrast Names)   (● #70E6D2)  (Share Export) │
│                                                                  │
│  #70E6D2                               the colour, edge to edge  │
│  Close to (● Light teal)                                         │
├──────────────────────────────────────────────────────────────────┤
│ HEX RGB HSL OKLCH           │ Tints   ■■■■■■■■                   │
│                             │ Shades  ■■■■■■■■                   │
│ Contrast as text            │ Tones   ■■■■■■■■                   │
│ Aa on white   Aa on black   │                                    │
├─────────────────────────────┴────────────────────────────────────┤
│ Related colors   ■ ■ ■ ■ ■ ■                                     │
└──────────────────────────────────────────────────────────────────┘

Phone: one column in the same order. Input, Share and Export stay
at the top. Color, Contrast and Names stay at the bottom.
```

- The input reads codes and names, and suggests names while typing. A suggested name applies at once; typed text waits for Enter or for leaving the field.
- The nearest name shows under the code, and opens that colour. The wording says how near it is: the name alone when exact, then "Almost exactly", "Close to" or "Nearest name:".
- Click a code to copy it. Click a swatch to make it the main colour.
- Phone keeps all three ramps. Tapping a swatch shows its HEX with Copy and Use actions.

### 3.2 Contrast

```
Desktop
┌──────────────────────────────────────────────────────────────────┐
│ (ColorStudio Color Contrast Names)                (Share Export) │
│                                                                  │
│  Large heading                                  the pair in use  │
│  Body text sample                                                │
│  [Filled button]  [Button]  ☆                                    │
├─────────────────────────────┬────────────────────────────────────┤
│ Text        ⇄  Background   │ Fix contrast                       │
│ (● #70E6D2)    (○ #FFFFFF)  │ Target [3 | 4.5 | 7]               │
│                             │ Change [Text | Background]         │
│ 1.50:1                      │                                    │
│ Large text and UI   ✕ Fail  │ Before          Darker             │
│ Normal text, AA     ✕ Fail  │ #70E6D2 1.50    #008576 4.54       │
│ Normal text, AAA    ✕ Fail  │                 [Apply]            │
└─────────────────────────────┴────────────────────────────────────┘

Phone: preview → colours → ratio → fix, in one column.
```

- Show the nearest passing darker option and lighter option. If a direction cannot pass, say why, for example "No lighter text color can pass on this background".
- If neither can pass, say so and suggest changing the other colour, or a lower target.
- Apply can be undone with the browser Back button.
- Status always uses an icon and a word, never colour alone.

### 3.3 Names

```
Desktop
┌──────────────────────────────────────────────────────────────────┐
│ (ColorStudio Color Contrast Names)     (⌕ Name or code)  (Share) │
│                                                                  │
│  Names                                                           │
│  838 names                                                       │
│  ◉ All  ● Red  ● Orange  ● Yellow  …  ● Brown  ● Neutral         │
│                                                                  │
│  Red 67                                                          │
│■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│
│■■ tiles, edge to edge, each with its name and HEX ■■■■■■■■■■■■■■■│
└──────────────────────────────────────────────────────────────────┘

Phone: two or three tiles per row. The families scroll sideways.
```

- Ten families, each sorted light to dark: red, orange, yellow, green, teal, blue, purple, pink, brown, neutral.
- Search runs while typing. Words can be in any order, and "grey" and "gray" are the same. Exact names come first, then names that start with the text.
- A colour code in the search shows the 24 nearest names.
- The page names its sources and links to the survey.

### 3.4 Export panel

A floating glass panel: at the side on desktop, at the bottom on phone.

- **Formats:** CSS variables, Tailwind theme, JSON.
- **Contents on Color:** main colour, tints, shades, tones.
- **Contents on Contrast:** the text and background colours.
- Each group can be switched off.
- **Token names on Contrast:** `color-foreground` and `color-background`.
- **Token names on Color:** `color-main` (not `color-base`, which breaks Tailwind's `text-base` font size), `color-tint-1` to `-7`, `color-shade-1` to `-7`, `color-tone-1` to `-7`.
- Shows a code preview and one Copy button, which confirms with "Copied".

### 3.5 Visual rules

- The only strong colour on screen is the user's. The interface itself is white, grey and near-black, plus red and green for Fail and Pass.
- Glass is only for things people press: navigation, input over colour, actions and the Export panel. Samples and results are flat on white, so nothing tints the colours being judged.
- Over the main colour, glass text is black or white, whichever is stronger, and always reaches 4.5:1.
- The device's own system font, in the iOS text sizes. Sizes follow the reader's own setting.
- Movement only answers an action. A pressed colour grows into the top of the Color screen.
- Glass turns solid when the device asks for less transparency or more contrast, and movement stops when it asks for less motion.
- Chrome and Edge also bend the page at the edge of the glass. Safari and Firefox cannot do that, so they show the same glass without the bend.

## 4. Colour rules

| Feature | Rule |
|---|---|
| Input | HEX (3 or 6 digits, `#` optional), `rgb()`, `hsl()`, or a name from the dictionary. Transparency is not supported in version 1. |
| Copied codes | HSL uses 1 decimal and OKLCH up to 5, so pasting a code back gives the same HEX |
| Ramps | 8 steps including the main colour, mixed in OKLab |
| Tints | Toward white, stopping at 7/8 of the way |
| Shades | Toward black, stopping at OKLab lightness 0.25, or at 40% of the main colour's lightness if that is lower |
| Tones | Toward a grey of equal lightness, stopping at 7/8 of the way |
| Related colours | Hue rotation in OKLCH: complementary 180°, analogous ±30°, triadic 120° and 240° |
| Inverse | 255 minus each RGB channel, always labelled separately from complementary |
| Greys | No hue rotation; show "No related hues for a neutral color" |
| Out-of-range colours | Reduce chroma, keep lightness and hue, until the colour fits sRGB |
| Contrast | WCAG 2 ratio. Pass or fail uses the unrounded value. Display cuts to 2 decimals and never rounds up. |
| Auto-fix | Change OKLCH lightness, keep hue, reduce chroma only when needed. Check the final HEX, not the value before rounding. |
| Nearest name | Smallest OKLab distance. Below 0.02 is "Almost exactly", below 0.045 is "Close to". |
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
| Copy blocked | Selects the text and shows "Press Ctrl+C or ⌘C to copy" |
| Offline | Everything works after the first visit |
| New version | Checked on every start and whenever the app comes back into view. It loads in the background and shows on the next visit. |

## 6. Technology

| Part | Choice |
|---|---|
| Language and interface | TypeScript, React, Vite |
| Styling | Tailwind CSS |
| Colour maths | culori (MIT) |
| Tests | Vitest for colour rules, Playwright for screens |
| Offline | PWA |
| Hosting | Any static host with HTTPS, to be chosen. It must serve `index.html` for `/contrast` and `/names`, at the root of a domain. |

```
src/
├── engine/      pure colour functions, no interface code
├── features/    color, contrast, names, export
├── components/  frame, input, ramp, glass, copy, icons
└── state/       link parameters and history
```

The link is the single source of truth for the current colours.

### Safari on iPhone

Found by testing on iOS 26.5. Each has a comment in the code; keep them when changing these parts.

| Safari does this | So the app does this |
|---|---|
| Sends a picker change for every step of a drag, and Back skips entries added long after the last tap | Adds the history entry when the picker opens, then updates that one |
| Does not submit a form on Enter while name suggestions show | Handles the Enter key itself |
| Colours the status bar from the element at the top edge, but looks again only when it is a new element | Adds a new hidden strip there for each colour |
| Paints a solid bar when something touches the bottom edge, and cuts off anything fixed further than about 12 px below the tabs | Keeps the tabs 12 px above the edge, with a short shadow |
| Leaves glass clear after an animated screen change | Makes Safari draw the glass again |

## 7. Acceptance checks

1. `#777777` on white (4.478) fails AA for normal text. `#767676` (4.542) passes.
2. Fixing `#70E6D2` text on white for 4.5 gives a colour that truly passes, currently `#008576`.
3. Tints of `#0000FF` stay within 5° of its OKLCH hue, measured on the final HEX values.
4. No auto-fix result labelled as passing is below its target, across 10,000 random pairs.
5. `?c=70e6d2&utm_source=x` opens the right colour.
6. Back and Forward restore the colours, not only the link.
7. Every action works by keyboard, and the interface itself meets WCAG AA.
8. Every screen works at 320 px wide without sideways scrolling, also with text at 200%.
9. The app opens and works offline after one visit.
10. Every name is unique, and typing it gives its colour. CSS names have the CSS values.
11. On iPhone, one use of the picker adds one history entry, and the status bar follows the colour.

`npm test` checks the engine, and `npm run test:e2e` checks the screens in Chrome. Safari was checked by hand in the iPhone 17e simulator, in the browser and from the Home Screen. Firefox, a real phone and a real screen reader are not tested yet.

## 8. Build order

1. Engine and its tests
2. Color screen
3. Contrast screen
4. Export panel
5. Offline support, phone and accessibility checks
6. Safari on iPhone
7. Names, and the glass interface

All seven are done. Next is choosing a host.

## 9. Sources and limits

- Ideas come from a study of the ArtyClick color tools. No ArtyClick code, names or palettes are used, because its terms forbid copying them.
- The 838 names are 141 from CSS and 697 from the [xkcd color survey](https://xkcd.com/color/rgb/), which is released under CC0. Rude names, brands, misspellings and repeats are left out.
- Colour values above were confirmed by the engine, which uses culori.
