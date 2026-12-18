# Library Filters for Safelight

The Library **Filters** panel: narrow the grid by flag, rating, colour label,
edits and keyword. Needs Safelight 3.2.12.

- **Catalogue:** All Photos, Picks, Rejects and Rated, each with its photo
  count, and Missing while any photo's original wasn't found when the folder
  opened. Picks, Rejects, Rated and Missing toggle on and off. All Photos clears every
  filter and the folder scope. The selected row takes the tint picked in
  Preferences ▸ Interface ▸ Selected row.
- **Recent:** the photos you edited last, newest first, from every folder, not
  just the open one. Each thumbnail names its folder, and opening a photo from
  another folder in Develop opens that folder. Choosing a folder leaves it; set
  how many it keeps in Preferences ▸ Library ▸ Photos in Recent. From 1.4.0.
- **Rating:** pick a star threshold and a comparison. The button beside
  "Rating" cycles through <, >, ≤, ≥, = and ≠. Clicking the chosen star again
  clears it.
- **Label:** click a colour to show only photos with that label, and click it
  again to show all.
- **Edits:** All, Edited (only photos you've edited) or Unedited (only those
  you haven't, or whose every edit you undid).
- **Keyword:** type to see matching keywords: an exact match first, then those
  starting with what you typed, then the most used. Enter or a comma adds one,
  and a photo must carry every keyword you add. Backspace in the empty field
  removes the last one. The field shows only once a photo in the project has a
  keyword. Its chips take the look picked in Preferences ▸ Interface ▸ Chip
  style.
- **Clear filters:** reset all of the above, and the search bar.

Until Safelight 3.2.0 this panel was built in. It keeps the built-in panel's
id (`core.filters`), so layouts saved before then keep it where it was.

## Languages

From 1.3.0, on Safelight 3.2.11 or newer, the panel follows Safelight's language: English, French, German, Simplified Chinese and Traditional Chinese. The translations are in `locales/`, keyed by the English text.

## Development

```bash
npm install
npm run typecheck
npm run build    # dist/index.js, the file Safelight loads
npm test         # vitest; the bundle checks read dist/, so build first
npm run check    # all three, in that order
```

Safelight hands the extension its own React through `api.react`, so the
bundle never includes React. `src/safelight.d.ts` is a copy of the app's
extension API types (`extension-types/safelight.d.ts` in the Safelight repo).

## Licence

GPL-3.0-only with an attribution term (GPL v3 §7b), the same licence as Safelight; see LICENSE. Copyright (C) 2026 Anthony Reimche.
