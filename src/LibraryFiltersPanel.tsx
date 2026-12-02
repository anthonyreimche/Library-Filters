// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The Library "Filters" panel: quick catalogue scopes (All Photos, Picks,
// Rejects, Rated) and the rating, label, edits and keyword filters over the grid.

import { React, api } from "./rt";
import type {
  CatalogPhoto,
  ColorLabel,
  EditedFilter,
  KeywordSuggestion,
  LibraryFilter,
  RatingOp,
  RegisteredGridFilter,
  SelectOption,
  UITokens,
} from "./safelight";

const P = "safelight-filters";

export const CLASSES = {
  root: P,
  fields: `${P}-fields`,
  row: `${P}-row`,
  ratingLabel: `${P}-rating-label`,
  swatches: `${P}-swatches`,
  swatch: `${P}-swatch`,
  swatchActive: `${P}-swatch-active`,
  edits: `${P}-edits`,
  keyword: `${P}-keyword`,
} as const;

type Swatch = Exclude<ColorLabel, "none">;

const LABEL_SWATCHES: readonly Swatch[] = ["red", "yellow", "green", "blue", "purple"];

const swatchClass = (label: Swatch) => `${CLASSES.swatch}-${label}`;

export const RATING_OPS: readonly RatingOp[] = ["lt", "gt", "lte", "gte", "eq", "neq"];

const EDITED_OPTIONS: SelectOption[] = [
  { value: "any", label: "All" },
  { value: "edited", label: "Edited" },
  { value: "unedited", label: "Unedited" },
];

/** The rating filters that show exactly the photos with any rating, the set
 *  the Rated row counts. */
export function isRatedFilter(f: LibraryFilter): boolean {
  return (f.ratingOp === "gte" && f.rating === 1) || (f.ratingOp === "gt" && f.rating === 0);
}

/** Whether a grid filter that Clear filters resets (it has onClear), such as
 *  another extension's search bar, hides any photo. One without onClear, such
 *  as a session scope, is not ours to clear, so it neither enables Clear
 *  filters nor unselects All Photos. */
export function clearableGridFilterHides(
  gridFilters: Record<string, RegisteredGridFilter>,
  photos: readonly CatalogPhoto[],
): boolean {
  return Object.values(gridFilters).some((g) => g.onClear && photos.some((p) => !g.test(p)));
}

/** The panel's layout and the label swatches, as plain CSS (the app's Tailwind
 *  build never scans an extension). `:where()` drops the rules to zero
 *  specificity, so any stylesheet that restyles buttons wins over them as it
 *  wins over core's layered utilities. */
export function libraryFiltersCss(t: UITokens): string {
  const c = CLASSES;
  const labelColor: Record<Swatch, string> = {
    red: t.labelRed,
    yellow: t.labelYellow,
    green: t.labelGreen,
    blue: t.labelBlue,
    purple: t.labelPurple,
  };
  const swatchColors = LABEL_SWATCHES.map(
    (l) => `:where(.${swatchClass(l)}) { background-color: ${labelColor[l]}; }`,
  ).join("\n");
  return `
:where(.${c.root}) { display: flex; flex-direction: column; }
:where(.${c.fields} > :not(:last-child)) { margin-block-start: 0; margin-block-end: 0.75rem; }
:where(.${c.row}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${c.ratingLabel}) { display: flex; align-items: center; gap: 0.375rem; }
:where(.${c.swatches}) { display: flex; gap: 0.375rem; }
:where(.${c.swatch}) { height: 0.875rem; width: 0.875rem; border-radius: 9999px; opacity: 0.6; }
${swatchColors}
:where(.${c.swatchActive}) { opacity: 1; box-shadow: 0 0 0 2px ${t.textPrimary}; }
@media (hover: hover) { :where(.${c.swatch}:hover) { opacity: 1; } }
:where(.${c.edits}) { width: auto; }
:where(.${c.keyword}) { display: flex; flex-direction: column; gap: 0.375rem; }
`;
}

export function LibraryFiltersPanel() {
  const { Panel, Rating } = api.components;
  const { Select, Button, Text, List, ListRow } = api.ui;
  const { useCatalogStore, useUIStore } = api.stores;
  const photos = useCatalogStore((s) => s.photos);
  const filter = useUIStore((s) => s.filter);
  const setFilter = useUIStore((s) => s.setFilter);
  const clearFilters = useUIStore((s) => s.clearFilters);
  const activeFolder = useUIStore((s) => s.activeFolder);
  const setActiveFolder = useUIStore((s) => s.setActiveFolder);

  const picks = photos.filter((p) => p.flag === "pick").length;
  const rejects = photos.filter((p) => p.flag === "reject").length;
  const rated = photos.filter((p) => p.rating > 0).length;
  const gridFilters = api.registry.use((s) => s.gridFilters);
  const gridFiltered = React.useMemo(() => clearableGridFilterHides(gridFilters, photos), [gridFilters, photos]);
  const active = api.library.isFilterActive(filter) || gridFiltered;
  const ratedSelected = isRatedFilter(filter);

  const cycleRatingOp = () => {
    const i = RATING_OPS.indexOf(filter.ratingOp);
    setFilter({ ratingOp: RATING_OPS[(i + 1) % RATING_OPS.length] });
  };

  return (
    <div className={CLASSES.root}>
      <Panel title="Catalogue">
        <List ariaLabel="Catalogue">
          <ListRow
            label="All Photos"
            detail={photos.length}
            selected={!active && activeFolder === null}
            onClick={() => {
              clearFilters();
              setActiveFolder(null);
            }}
          />
          <ListRow
            label="Picks"
            detail={picks}
            selected={filter.flag === "pick"}
            onClick={() => setFilter({ flag: filter.flag === "pick" ? "any" : "pick" })}
          />
          <ListRow
            label="Rejects"
            detail={rejects}
            selected={filter.flag === "reject"}
            onClick={() => setFilter({ flag: filter.flag === "reject" ? "any" : "reject" })}
          />
          <ListRow
            label="Rated"
            detail={rated}
            selected={ratedSelected}
            onClick={() => setFilter({ rating: ratedSelected ? 0 : 1, ratingOp: "gte" })}
          />
        </List>
      </Panel>

      <Panel title="Filters">
        <div className={CLASSES.fields}>
          <div className={CLASSES.row}>
            <div className={CLASSES.ratingLabel}>
              <Text tone="secondary">Rating</Text>
              <Button variant="secondary" size="sm" onClick={cycleRatingOp} title="Change comparison (<, >, ≤, ≥, =, ≠)">
                {api.library.ratingOpSymbols[filter.ratingOp]}
              </Button>
            </div>
            <Rating value={filter.rating} onChange={(rating) => setFilter({ rating })} size="md" />
          </div>

          <div className={CLASSES.row}>
            <Text tone="secondary">Label</Text>
            <div className={CLASSES.swatches}>
              {LABEL_SWATCHES.map((label) => (
                <button
                  key={label}
                  onClick={() => setFilter({ label: filter.label === label ? "any" : label })}
                  className={`${CLASSES.swatch} ${swatchClass(label)}${
                    filter.label === label ? ` ${CLASSES.swatchActive}` : ""
                  }`}
                  aria-label={label}
                />
              ))}
            </div>
          </div>

          <div className={CLASSES.row}>
            <Text tone="secondary">Edits</Text>
            <Select
              value={filter.edited}
              onChange={(edited) => setFilter({ edited: edited as EditedFilter })}
              ariaLabel="Filter by edits"
              className={CLASSES.edits}
              options={EDITED_OPTIONS}
            />
          </div>

          <KeywordFilterField />

          <Button variant="secondary" full disabled={!active} onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      </Panel>
    </div>
  );
}

function KeywordFilterField() {
  const { Text, KeywordInput } = api.ui;
  const { useCatalogStore, useUIStore } = api.stores;
  const photos = useCatalogStore((s) => s.photos);
  const keywords = useUIStore((s) => s.filter.keywords);
  const setFilter = useUIStore((s) => s.setFilter);
  // KeywordInput adds each part of a comma-separated entry with its own onAdd
  // in one event, before a re-render, so each must read the store, not `keywords`.
  const current = () => useUIStore.getState().filter.keywords;

  const suggestions = React.useMemo<KeywordSuggestion[]>(() => {
    const counts = new Map<string, number>();
    for (const p of photos) {
      for (const k of p.keywords) counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return [...counts].map(([value, count]) => ({ value, count }));
  }, [photos]);

  if (suggestions.length === 0) return null;

  return (
    <div className={CLASSES.keyword}>
      <Text tone="secondary">Keyword</Text>
      <KeywordInput
        values={keywords}
        onAdd={(k) => setFilter({ keywords: [...current(), k] })}
        onRemove={(k) => setFilter({ keywords: current().filter((x) => x !== k) })}
        suggestions={suggestions}
        tone="accent"
        placeholder="Filter by keyword…"
        ariaLabel="Filter by keyword"
        removeLabel={(k) => `Remove ${k} from keyword filter`}
      />
    </div>
  );
}
