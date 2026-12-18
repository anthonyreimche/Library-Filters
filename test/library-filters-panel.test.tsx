// The Filters panel in a DOM, over real zustand UI and catalogue stores: the
// catalogue scopes with their counts and toggles, the rating operator and stars,
// the colour labels, the keyword field, and Clear filters, each writing the UI
// store's Library filter as core's panel did. The scopes are the kit's list
// rows, the keyword field is the kit's KeywordInput, and whether anything
// filters and the comparison signs come from api.library.

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CLASSES, LibraryFiltersPanel, libraryFiltersCss } from "../src/LibraryFiltersPanel";
import { React, initRuntime } from "../src/rt";
import type { LibraryFilter } from "../src/safelight";
import { NO_FILTER, fakeApi, photo, registerGridFilter, type FakePhoto, type Rig } from "./support/fake-api";

afterEach(cleanup);

function mount(
  opts: { photos?: FakePhoto[]; filter?: Partial<LibraryFilter>; activeFolder?: string | null } = {},
  setup: (rig: Rig) => void = () => {},
): Rig {
  const rig = fakeApi(opts);
  setup(rig);
  initRuntime(rig.api);
  render(<LibraryFiltersPanel />);
  return rig;
}

const LIBRARY: FakePhoto[] = [
  photo({ flag: "pick", rating: 3, keywords: ["sky", "Sea"] }),
  photo({ flag: "pick", keywords: ["sky"] }),
  photo({ flag: "reject", rating: 1, keywords: ["sky", "seal"] }),
  photo({ colorLabel: "red", keywords: ["city"] }),
  photo(),
];

const item = (label: string) => {
  const el = screen.getByText(label).closest<HTMLElement>("[data-kit='ListRow']");
  if (!el) throw new Error(`no ${label} row`);
  return el;
};
const isActive = (label: string) => item(label).dataset.selected === "true";
const opButton = () => screen.getByTitle<HTMLButtonElement>("Change comparison (<, >, ≤, ≥, =, ≠)");
const clearButton = () => screen.getByText<HTMLButtonElement>("Clear filters");
const keywordInput = () => screen.getByLabelText<HTMLInputElement>("Filter by keyword");
const filterOf = (rig: Rig) => rig.ui.getState().filter;

describe("LibraryFiltersPanel: catalogue scopes", () => {
  it("renders the Catalogue and Filters sections through core's Panel", () => {
    mount();
    expect(screen.getByRole("region", { name: "Catalogue" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Filters" })).toBeTruthy();
  });

  it("counts all photos, picks, rejects and rated photos", () => {
    mount({ photos: LIBRARY });
    const count = (label: string) => item(label).querySelector("[data-part='detail']")?.textContent;
    expect(count("All Photos")).toBe("5");
    expect(count("Picks")).toBe("2");
    expect(count("Rejects")).toBe("1");
    expect(count("Rated")).toBe("2");
  });

  it("lists photos whose original is missing, with their count, only while there are some", () => {
    mount({ photos: LIBRARY });
    expect(screen.queryByText("Missing")).toBeNull();
    cleanup();
    mount({ photos: [...LIBRARY, photo({ missing: true }), photo({ missing: true })] });
    expect(item("Missing").querySelector("[data-part='detail']")?.textContent).toBe("2");
    expect(item("Missing").querySelector("button")?.title).toMatch(/original/);
  });

  it("Recent shows the photos edited lately in every folder, and toggles off again", () => {
    const rig = mount({ photos: LIBRARY });
    expect(item("Recent").querySelector("button")?.title).toMatch(/every folder/);
    fireEvent.click(screen.getByText("Recent"));
    expect(filterOf(rig).recent).toBe(true);
    expect(isActive("Recent")).toBe(true);
    expect(isActive("All Photos")).toBe(false);
    fireEvent.click(screen.getByText("Recent"));
    expect(filterOf(rig).recent).toBe(false);
  });

  it("All Photos leaves Recent", () => {
    const rig = mount({ photos: LIBRARY, filter: { recent: true } });
    fireEvent.click(screen.getByText("All Photos"));
    expect(filterOf(rig).recent).toBe(false);
    expect(isActive("Recent")).toBe(false);
  });

  it("Missing shows only those photos, and toggles off again", () => {
    const rig = mount({ photos: [...LIBRARY, photo({ missing: true })] });
    fireEvent.click(screen.getByText("Missing"));
    expect(filterOf(rig).missing).toBe(true);
    expect(isActive("Missing")).toBe(true);
    expect(isActive("All Photos")).toBe(false);
    fireEvent.click(screen.getByText("Missing"));
    expect(filterOf(rig).missing).toBe(false);
  });

  it("keeps the Missing row while its filter is on, so it can be turned off", () => {
    mount({ photos: LIBRARY, filter: { missing: true } });
    expect(isActive("Missing")).toBe(true);
  });

  it("marks All Photos active only with no filter and no folder", () => {
    mount();
    expect(isActive("All Photos")).toBe(true);
    cleanup();
    mount({ activeFolder: "" });
    expect(isActive("All Photos")).toBe(false);
    cleanup();
    mount({ filter: { ratingOp: "eq" } });
    expect(isActive("All Photos")).toBe(false);
  });

  it("All Photos clears the filters and the folder scope", () => {
    const rig = mount({ filter: { flag: "pick" }, activeFolder: "2024" });
    fireEvent.click(screen.getByText("All Photos"));
    expect(rig.calls).toEqual(["clearFilters", { setActiveFolder: null }]);
    expect(filterOf(rig)).toEqual(NO_FILTER);
    expect(isActive("All Photos")).toBe(true);
  });

  it("toggles the pick and reject flag filters", () => {
    const rig = mount();
    fireEvent.click(screen.getByText("Picks"));
    expect(filterOf(rig).flag).toBe("pick");
    expect(isActive("Picks")).toBe(true);
    fireEvent.click(screen.getByText("Rejects"));
    expect(filterOf(rig).flag).toBe("reject");
    expect(isActive("Picks")).toBe(false);
    expect(isActive("Rejects")).toBe(true);
    fireEvent.click(screen.getByText("Rejects"));
    expect(filterOf(rig).flag).toBe("any");
  });

  it("Rated sets '≥ 1 star' and clears it back to 0", () => {
    const rig = mount({ filter: { ratingOp: "lt" } });
    fireEvent.click(screen.getByText("Rated"));
    expect(rig.calls).toEqual([{ setFilter: { rating: 1, ratingOp: "gte" } }]);
    expect(isActive("Rated")).toBe(true);
    fireEvent.click(screen.getByText("Rated"));
    expect(filterOf(rig)).toMatchObject({ rating: 0, ratingOp: "gte" });
    expect(isActive("Rated")).toBe(false);
  });

  it("marks Rated only when the rating filter shows exactly the rated photos its count names", () => {
    mount({ filter: { rating: 1, ratingOp: "gte" } });
    expect(isActive("Rated")).toBe(true);
    cleanup();
    mount({ filter: { rating: 0, ratingOp: "gt" } });
    expect(isActive("Rated")).toBe(true);
    cleanup();
    mount({ filter: { rating: 3, ratingOp: "gte" } });
    expect(isActive("Rated")).toBe(false);
  });

  it("Rated widens a higher '≥' threshold to '≥ 1 star' rather than clearing it", () => {
    const rig = mount({ photos: LIBRARY, filter: { rating: 3, ratingOp: "gte" } });
    fireEvent.click(screen.getByText("Rated"));
    expect(filterOf(rig)).toMatchObject({ rating: 1, ratingOp: "gte" });
    expect(isActive("Rated")).toBe(true);
  });

  it("lists the scopes as the kit's list rows", () => {
    mount();
    const list = screen.getByRole("list", { name: "Catalogue" });
    expect(list.dataset.kit).toBe("List");
    const rows = [...list.querySelectorAll<HTMLElement>("[data-kit='ListRow']")];
    expect(rows.map((r) => r.querySelector("[data-part='label']")?.textContent)).toEqual([
      "All Photos",
      "Recent",
      "Picks",
      "Rejects",
      "Rated",
    ]);
  });

  it("does not mark Rated active for a positive rating under another operator", () => {
    mount({ filter: { rating: 2, ratingOp: "eq" } });
    expect(isActive("Rated")).toBe(false);
  });
});

describe("LibraryFiltersPanel: rating", () => {
  it("cycles the comparison <, >, ≤, ≥, =, ≠ and wraps", () => {
    const rig = mount();
    const seen = [opButton().textContent];
    for (let i = 0; i < 6; i++) {
      fireEvent.click(opButton());
      seen.push(opButton().textContent);
    }
    expect(seen).toEqual(["≥", "=", "≠", "<", ">", "≤", "≥"]);
    expect(filterOf(rig).ratingOp).toBe("gte");
  });

  it("shows the comparison in core's signs", () => {
    mount({ filter: { ratingOp: "lte" } }, (rig) => {
      rig.library.ratingOpSymbols = { ...rig.library.ratingOpSymbols, lte: "at most" };
    });
    expect(opButton().textContent).toBe("at most");
  });

  it("labels each filter in the kit's small secondary text", () => {
    mount({ photos: LIBRARY });
    for (const label of ["Rating", "Label", "Edits", "Keyword"]) {
      expect(screen.getByText(label).dataset).toMatchObject({ kit: "Text", tone: "secondary", size: "sm" });
    }
  });

  it("is the kit's small secondary button", () => {
    mount();
    expect(opButton().dataset).toMatchObject({ kit: "Button", variant: "secondary", size: "sm" });
  });

  it("sets the threshold from the stars and clears it on the same star", () => {
    const rig = mount();
    const stars = within(screen.getByRole("group", { name: "Rating: 0 of 5 stars" }));
    fireEvent.click(stars.getByLabelText("3 stars"));
    expect(filterOf(rig).rating).toBe(3);
    fireEvent.click(screen.getByLabelText("3 stars"));
    expect(filterOf(rig).rating).toBe(0);
  });
});

describe("LibraryFiltersPanel: colour labels", () => {
  it("shows the five label swatches in core's order, in the theme's label colours", () => {
    mount();
    const group = screen.getByRole("group", { name: "Colour label" });
    expect(group.dataset.kit).toBe("ColourSwatches");
    const swatches = [...group.querySelectorAll("button")];
    expect(swatches.map((b) => b.getAttribute("aria-label"))).toEqual(["Red", "Yellow", "Green", "Blue", "Purple"]);
    expect(swatches.map((b) => b.dataset.colour)).toEqual([
      "var(--color-label-red)",
      "var(--color-label-yellow)",
      "var(--color-label-green)",
      "var(--color-label-blue)",
      "var(--color-label-purple)",
    ]);
  });

  it("selects a label, swaps to another, and clears on a second click", () => {
    const rig = mount();
    fireEvent.click(screen.getByLabelText("Green"));
    expect(filterOf(rig).label).toBe("green");
    expect(screen.getByLabelText("Green").getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByLabelText("Blue"));
    expect(filterOf(rig).label).toBe("blue");
    expect(screen.getByLabelText("Green").getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(screen.getByLabelText("Blue"));
    expect(filterOf(rig).label).toBe("any");
    expect(screen.getByLabelText("Blue").getAttribute("aria-pressed")).toBe("false");
  });

  it("keeps a gap between a row's label and its control, so a long translated label doesn't touch the first swatch", () => {
    const row = libraryFiltersCss().split("\n").find((line) => line.startsWith(`:where(.${CLASSES.row})`)) ?? "";
    expect(row).toMatch(/gap: 0\.5rem;/);
  });
});

describe("LibraryFiltersPanel: Clear filters", () => {
  it("is the kit's full-width secondary button", () => {
    mount();
    expect(clearButton().dataset).toMatchObject({ kit: "Button", variant: "secondary", size: "md", full: "true" });
  });

  it("is disabled while nothing filters", () => {
    mount();
    expect(clearButton().disabled).toBe(true);
  });

  it("asks core whether anything filters", () => {
    mount({}, (rig) => {
      rig.library.isFilterActive = () => true;
    });
    expect(clearButton().disabled).toBe(false);
    expect(isActive("All Photos")).toBe(false);
  });

  it("clears an active filter and disables itself", () => {
    const rig = mount({ filter: { label: "red", rating: 2 } });
    expect(clearButton().disabled).toBe(false);
    fireEvent.click(clearButton());
    expect(rig.calls).toEqual(["clearFilters"]);
    expect(clearButton().disabled).toBe(true);
  });

  it("is enabled while another extension's clearable grid filter, such as the search bar, hides photos", () => {
    const rig = mount({ photos: LIBRARY }, (r) =>
      registerGridFilter(r.registry, {
        id: "search",
        test: (p) => p.keywords.includes("city"),
        onClear: () => registerGridFilter(r.registry, { id: "search", test: () => true, onClear: () => {} }),
      }),
    );
    expect(clearButton().disabled).toBe(false);
    expect(isActive("All Photos")).toBe(false);
    fireEvent.click(clearButton());
    expect(rig.calls).toEqual(["clearFilters"]);
    expect(clearButton().disabled).toBe(true);
    expect(isActive("All Photos")).toBe(true);
  });

  it("follows a grid filter registered after the panel drew", () => {
    const rig = mount({ photos: LIBRARY });
    expect(clearButton().disabled).toBe(true);
    act(() => registerGridFilter(rig.registry, { id: "search", test: (p) => p.rating > 0, onClear: () => {} }));
    expect(clearButton().disabled).toBe(false);
  });

  it("ignores a clearable grid filter that hides no photo", () => {
    mount({ photos: LIBRARY }, (r) => registerGridFilter(r.registry, { id: "search", test: () => true, onClear: () => {} }));
    expect(clearButton().disabled).toBe(true);
    expect(isActive("All Photos")).toBe(true);
  });

  it("takes the grid filters' part from core too, without a check of its own", () => {
    mount({ photos: LIBRARY }, (r) => {
      r.library.isFilterActive = () => false;
      registerGridFilter(r.registry, { id: "search", test: (p) => p.rating > 0, onClear: () => {} });
    });
    expect(clearButton().disabled).toBe(true);
    expect(isActive("All Photos")).toBe(true);
  });

  it("ignores a grid filter Clear filters can't reset", () => {
    mount({ photos: LIBRARY }, (r) => registerGridFilter(r.registry, { id: "session", test: (p) => p.flag !== "reject" }));
    expect(clearButton().disabled).toBe(true);
    expect(isActive("All Photos")).toBe(true);
  });

  it("follows filter changes made outside the panel", () => {
    const rig = mount();
    act(() => rig.ui.getState().setFilter({ flag: "reject" }));
    expect(clearButton().disabled).toBe(false);
    expect(isActive("Rejects")).toBe(true);
    expect(isActive("All Photos")).toBe(false);
  });
});

describe("LibraryFiltersPanel: edits filter", () => {
  const editsSelect = () => screen.getByLabelText<HTMLSelectElement>("Filter by edits");

  it("sizes the dropdown to its choice rather than the row", () => {
    mount();
    expect(editsSelect().className).toBe(CLASSES.edits);
  });

  it("offers all photos, only edited ones, or only unedited ones", () => {
    mount();
    const options = [...editsSelect().options].map((o) => [o.value, o.textContent]);
    expect(options).toEqual([
      ["any", "All"],
      ["edited", "Edited"],
      ["unedited", "Unedited"],
    ]);
    expect(editsSelect().value).toBe("any");
  });

  it("writes the choice to the Library filter, which Clear filters resets", () => {
    const rig = mount();
    fireEvent.change(editsSelect(), { target: { value: "unedited" } });
    expect(rig.calls).toEqual([{ setFilter: { edited: "unedited" } }]);
    expect(editsSelect().value).toBe("unedited");
    expect(clearButton().disabled).toBe(false);
    fireEvent.click(clearButton());
    expect(editsSelect().value).toBe("any");
  });
});

describe("LibraryFiltersPanel: keyword filter", () => {
  const props = (rig: Rig) => {
    const p = rig.keywordInput();
    if (!p) throw new Error("KeywordInput not rendered");
    return p;
  };

  it("is hidden while no photo has a keyword, and appears when one does", () => {
    const rig = mount({ photos: [photo()] });
    expect(screen.queryByLabelText("Filter by keyword")).toBeNull();
    act(() => rig.catalog.setState({ photos: [photo({ keywords: ["sky"] })] }));
    expect(keywordInput()).toBeTruthy();
  });

  it("is the kit's keyword field, its chips in the accent tone", () => {
    const rig = mount({ photos: LIBRARY });
    expect(keywordInput().dataset).toMatchObject({ kit: "KeywordInput", tone: "accent" });
    expect(props(rig)).toMatchObject({ placeholder: "Filter by keyword…", ariaLabel: "Filter by keyword" });
  });

  it("suggests every keyword in the catalogue with how many photos carry it", () => {
    const rig = mount({ photos: LIBRARY });
    const suggestions = props(rig).suggestions ?? [];
    expect(suggestions).toHaveLength(4);
    expect(suggestions).toEqual(
      expect.arrayContaining([
        { value: "sky", count: 3 },
        { value: "Sea", count: 1 },
        { value: "seal", count: 1 },
        { value: "city", count: 1 },
      ]),
    );
  });

  it("shows the filter's keywords and adds the ones the field hands it", () => {
    const rig = mount({ photos: LIBRARY, filter: { keywords: ["sky"] } });
    expect(props(rig).values).toEqual(["sky"]);
    act(() => props(rig).onAdd("dusk"));
    expect(filterOf(rig).keywords).toEqual(["sky", "dusk"]);
    expect(props(rig).values).toEqual(["sky", "dusk"]);
  });

  it("keeps every keyword the field adds in one go, as a comma-separated entry does", () => {
    const rig = mount({ photos: LIBRARY });
    act(() => {
      const { onAdd } = props(rig);
      onAdd("dusk");
      onAdd("dawn");
    });
    expect(filterOf(rig).keywords).toEqual(["dusk", "dawn"]);
  });

  it("removes a keyword the field asks to, naming each chip's ✕ for the filter", () => {
    const rig = mount({ photos: LIBRARY, filter: { keywords: ["sky", "city"] } });
    expect(props(rig).removeLabel?.("sky")).toBe("Remove sky from keyword filter");
    act(() => props(rig).onRemove("sky"));
    expect(filterOf(rig).keywords).toEqual(["city"]);
  });
});
