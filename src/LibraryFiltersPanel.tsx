// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The Library "Filters" panel: quick catalogue scopes (All Photos, Recent,
// Picks, Rejects, Rated, and Missing while any photo's original is) and the rating,
// label, edits and keyword filters over the grid.

import { React, api } from "./rt";
import type {
  ColorLabel,
  EditedFilter,
  KeywordSuggestion,
  LibraryFilter,
  RatingOp,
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
  edits: `${P}-edits`,
  keyword: `${P}-keyword`,
} as const;

type Swatch = Exclude<ColorLabel, "none">;

const LABEL_SWATCHES: readonly Swatch[] = ["red", "yellow", "green", "blue", "purple"];

const LABEL_TOKEN = {
  red: "labelRed",
  yellow: "labelYellow",
  green: "labelGreen",
  blue: "labelBlue",
  purple: "labelPurple",
} as const satisfies Record<Swatch, keyof UITokens>;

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

/** The panel's layout, as plain CSS (the app's Tailwind
 *  build never scans an extension). `:where()` drops the rules to zero
 *  specificity, so any stylesheet that restyles buttons wins over them as it
 *  wins over core's layered utilities. */
export function libraryFiltersCss(): string {
  const c = CLASSES;
  return `
:where(.${c.root}) { display: flex; flex-direction: column; }
:where(.${c.fields} > :not(:last-child)) { margin-block-start: 0; margin-block-end: 0.75rem; }
:where(.${c.row}) { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
:where(.${c.ratingLabel}) { display: flex; align-items: center; gap: 0.375rem; }
:where(.${c.swatches}) { min-width: 0; max-width: 11rem; flex: 1; }
:where(.${c.edits}) { width: auto; }
:where(.${c.keyword}) { display: flex; flex-direction: column; gap: 0.375rem; }
`;
}

export function LibraryFiltersPanel() {
  const { Panel, Rating } = api.components;
  const { Select, Button, Text, List, ListRow, ColourSwatches } = api.ui;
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
  const missing = photos.filter((p) => p.missing).length;
  // isFilterActive counts the grid filters Clear filters resets, such as
  // another extension's search bar, but isn't reactive: these subscriptions
  // redraw the panel when one is registered or the photos it hides change.
  api.registry.use((s) => s.gridFilters);
  const active = api.library.isFilterActive(filter);
  const ratedSelected = isRatedFilter(filter);
  const t = api.i18n.useT();

  const cycleRatingOp = () => {
    const i = RATING_OPS.indexOf(filter.ratingOp);
    setFilter({ ratingOp: RATING_OPS[(i + 1) % RATING_OPS.length] });
  };

  return (
    <div className={CLASSES.root}>
      <Panel id="Catalogue" title={t("Catalogue")}>
        <List ariaLabel={t("Catalogue")}>
          <ListRow
            label={t("All Photos")}
            detail={photos.length}
            selected={!active && activeFolder === null}
            onClick={() => {
              clearFilters();
              setActiveFolder(null);
            }}
          />
          <ListRow
            label={t("Recent")}
            title={t("The photos you edited last, from every folder, newest first. Opening one from another folder opens that folder.")}
            selected={filter.recent}
            onClick={() => setFilter({ recent: !filter.recent })}
          />
          <ListRow
            label={t("Picks")}
            detail={picks}
            selected={filter.flag === "pick"}
            onClick={() => setFilter({ flag: filter.flag === "pick" ? "any" : "pick" })}
          />
          <ListRow
            label={t("Rejects")}
            detail={rejects}
            selected={filter.flag === "reject"}
            onClick={() => setFilter({ flag: filter.flag === "reject" ? "any" : "reject" })}
          />
          <ListRow
            label={t("Rated")}
            detail={rated}
            selected={ratedSelected}
            onClick={() => setFilter({ rating: ratedSelected ? 0 : 1, ratingOp: "gte" })}
          />
          {(missing > 0 || filter.missing) && (
            <ListRow
              label={t("Missing")}
              detail={missing}
              title={t("Photos whose original wasn't found when the folder opened")}
              selected={filter.missing}
              onClick={() => setFilter({ missing: !filter.missing })}
            />
          )}
        </List>
      </Panel>

      <Panel id="Filters" title={t("Filters")}>
        <div className={CLASSES.fields}>
          <div className={CLASSES.row}>
            <div className={CLASSES.ratingLabel}>
              <Text tone="secondary">{t("Rating")}</Text>
              <Button variant="secondary" size="sm" onClick={cycleRatingOp} title={t("Change comparison (<, >, ≤, ≥, =, ≠)")}>
                {api.library.ratingOpSymbols[filter.ratingOp]}
              </Button>
            </div>
            <Rating value={filter.rating} onChange={(rating) => setFilter({ rating })} size="md" />
          </div>

          <div className={CLASSES.row}>
            <Text tone="secondary">{t("Label")}</Text>
            <div className={CLASSES.swatches}>
              <ColourSwatches
                ariaLabel={t("Colour label")}
                items={LABEL_SWATCHES.map((label) => ({ id: label, label: t(api.ui.labelNames[label]), colour: api.ui.tokens[LABEL_TOKEN[label]] }))}
                value={filter.label}
                onChange={(label) => setFilter({ label: filter.label === label ? "any" : (label as Swatch) })}
              />
            </div>
          </div>

          <div className={CLASSES.row}>
            <Text tone="secondary">{t("Edits")}</Text>
            <Select
              value={filter.edited}
              onChange={(edited) => setFilter({ edited: edited as EditedFilter })}
              ariaLabel={t("Filter by edits")}
              className={CLASSES.edits}
              options={EDITED_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))}
            />
          </div>

          <KeywordFilterField />

          <Button variant="secondary" full disabled={!active} onClick={clearFilters}>
            {t("Clear filters")}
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
  const t = api.i18n.useT();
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
      <Text tone="secondary">{t("Keyword")}</Text>
      <KeywordInput
        values={keywords}
        onAdd={(k) => setFilter({ keywords: [...current(), k] })}
        onRemove={(k) => setFilter({ keywords: current().filter((x) => x !== k) })}
        suggestions={suggestions}
        tone="accent"
        placeholder={t("Filter by keyword…")}
        ariaLabel={t("Filter by keyword")}
        removeLabel={(k) => t("Remove {keyword} from keyword filter", { keyword: k })}
      />
    </div>
  );
}
