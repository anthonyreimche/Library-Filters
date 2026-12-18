// A stand-in Safelight API over real React and zustand. The UI store keeps the
// Library filter the way core's does (setFilter merges a patch, clearFilters
// resets to the inert filter), every filter action is recorded, and so is
// every registration. Panel and Rating stand in for core's components with
// the same markup contract: Panel renders its title and children, Rating
// renders five star buttons that toggle the clicked rating. Each kit control
// renders a plain element carrying the props it was given as data-kit
// attributes, so a test can tell which kit control drew what. KeywordInput
// keeps the props it was last given, so a test can call its callbacks as
// core's field would. api.library answers as core's does. The registry holds
// the grid filters other extensions register, and clearFilters runs each
// one's onClear, as core's does. Text comes from `messages`, the locale file
// core would read, else the English key.

import * as React from "react";
import { create, type StoreApi as ZustandStore, type UseBoundStore } from "zustand";
import type {
  ButtonProps,
  CatalogPhoto,
  KeywordInputProps,
  LibraryFilter,
  ListProps,
  ColourSwatchesProps,
  ListRowProps,
  PanelContribution,
  PanelProps,
  RatingOp,
  RegisteredGridFilter,
  RatingProps,
  SafelightAPI,
  SelectProps,
  StylesheetContribution,
  TextProps,
  UITokens,
  UIState,
} from "../../src/safelight";

type StoreApi<T> = UseBoundStore<ZustandStore<T>>;

/** A photo with only the fields the extension reads. */
export type FakePhoto = Pick<CatalogPhoto, "rating" | "colorLabel" | "flag" | "keywords" | "missing">;

export interface CatalogStoreState {
  photos: FakePhoto[];
}

export type UIStoreState = Pick<UIState, "filter" | "setFilter" | "clearFilters" | "activeFolder" | "setActiveFolder">;

/** A grid filter that tests the fake photos, as core's tests the catalogue's. */
export type FakeGridFilter = Omit<RegisteredGridFilter, "test"> & { test(photo: FakePhoto): boolean };

export interface RegistryStoreState {
  gridFilters: Record<string, FakeGridFilter>;
}

type Tokens = Pick<
  UITokens,
  "textPrimary" | "labelRed" | "labelYellow" | "labelGreen" | "labelBlue" | "labelPurple"
>;

export const TOKENS: Tokens = {
  textPrimary: "var(--color-text-primary)",
  labelRed: "var(--color-label-red)",
  labelYellow: "var(--color-label-yellow)",
  labelGreen: "var(--color-label-green)",
  labelBlue: "var(--color-label-blue)",
  labelPurple: "var(--color-label-purple)",
};

export const NO_FILTER: LibraryFilter = {
  rating: 0,
  ratingOp: "gte",
  flag: "any",
  label: "any",
  keywords: [],
  edited: "any",
  missing: false,
  recent: false,
};

export const RATING_OP_SYMBOLS: Readonly<Record<RatingOp, string>> = {
  lt: "<",
  lte: "≤",
  gt: ">",
  gte: "≥",
  eq: "=",
  neq: "≠",
};

export type UIAction =
  | { setFilter: Partial<LibraryFilter> }
  | "clearFilters"
  | { setActiveFolder: string | null };

interface FakeLibrary {
  isFilterActive(filter: LibraryFilter): boolean;
  ratingOpSymbols: Readonly<Record<RatingOp, string>>;
}

export interface Rig {
  api: SafelightAPI;
  ui: StoreApi<UIStoreState>;
  catalog: StoreApi<CatalogStoreState>;
  library: FakeLibrary;
  registry: StoreApi<RegistryStoreState>;
  /** The props KeywordInput was last rendered with; null before it renders. */
  keywordInput: () => KeywordInputProps | null;
  /** Every UI store action called, in order. */
  calls: UIAction[];
  panels: PanelContribution[];
  stylesheets: StylesheetContribution[];
  /** Every key the extension asked api.i18n for, in any language. */
  asked: Set<string>;
}

/** Fills `{name}` placeholders the way core does; plural forms aren't needed here. */
const fill = (text: string, values?: Readonly<Record<string, string | number>>): string =>
  text.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));

export function photo(p: Partial<FakePhoto> = {}): FakePhoto {
  return { rating: 0, colorLabel: "none", flag: "none", keywords: [], ...p };
}

function FakePanel({ title, children }: PanelProps) {
  return React.createElement(
    "section",
    { "aria-label": title },
    React.createElement("h3", null, title),
    children,
  );
}

function FakeRating({ value, onChange }: RatingProps) {
  return React.createElement(
    "div",
    { role: "group", "aria-label": `Rating: ${value} of 5 stars` },
    [1, 2, 3, 4, 5].map((star) =>
      React.createElement(
        "button",
        {
          key: star,
          onClick: () => onChange?.(value === star ? 0 : star),
          "aria-label": `${star} star${star === 1 ? "" : "s"}`,
          "aria-pressed": star <= value,
          disabled: !onChange,
        },
        star <= value ? "★" : "☆",
      ),
    ),
  );
}

/** Core's dropdown as a native select, with the same value contract. */
function FakeSelect({ value, onChange, options = [], ariaLabel, className }: SelectProps) {
  return React.createElement(
    "select",
    {
      value,
      className,
      "aria-label": ariaLabel,
      onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    },
    options.map((o) => React.createElement("option", { key: o.value, value: o.value }, o.label)),
  );
}

function FakeButton({ variant = "secondary", size = "md", active, full, type = "button", ...rest }: ButtonProps) {
  return React.createElement("button", {
    ...rest,
    type,
    "data-kit": "Button",
    "data-variant": variant,
    "data-size": size,
    "data-full": full ? "true" : undefined,
    "data-active": active ? "true" : undefined,
  });
}

function FakeText({ tone = "primary", size = "sm", title, children }: TextProps) {
  return React.createElement("span", { "data-kit": "Text", "data-tone": tone, "data-size": size, title }, children);
}

function FakeList({ children, ariaLabel }: ListProps) {
  return React.createElement("ol", { "data-kit": "List", "aria-label": ariaLabel }, children);
}

function FakeListRow({ label, detail, selected = false, type = "button", ...rest }: ListRowProps) {
  return React.createElement(
    "li",
    { "data-kit": "ListRow", "data-selected": String(selected) },
    React.createElement(
      "button",
      { ...rest, type },
      React.createElement("span", { "data-part": "label" }, label),
      React.createElement("span", { "data-part": "detail" }, detail),
    ),
  );
}

function FakeColourSwatches({ items, value, onChange, ariaLabel }: ColourSwatchesProps) {
  return React.createElement(
    "div",
    { role: "group", "aria-label": ariaLabel, "data-kit": "ColourSwatches" },
    items.map((item) =>
      React.createElement("button", {
        key: item.id,
        type: "button",
        title: item.label,
        "aria-label": item.label,
        "aria-pressed": item.id === value,
        "data-colour": item.colour,
        onClick: () => onChange(item.id),
      }),
    ),
  );
}

function fakeKeywordInput(seen: { props: KeywordInputProps | null }) {
  return function FakeKeywordInput(props: KeywordInputProps) {
    seen.props = props;
    return React.createElement("input", {
      "data-kit": "KeywordInput",
      "data-tone": props.tone,
      "aria-label": props.ariaLabel ?? props.placeholder,
      placeholder: props.placeholder,
      readOnly: true,
    });
  };
}

/** The members of the API the extension touches; the rest stay absent. */
interface FakeMembers {
  version: SafelightAPI["version"];
  extensionId: string;
  react: SafelightAPI["react"];
  registerPanel: SafelightAPI["registerPanel"];
  registerStylesheet: SafelightAPI["registerStylesheet"];
  ui: {
    tokens: Tokens;
    labelNames: SafelightAPI["ui"]["labelNames"];
    Select: typeof FakeSelect;
    Button: typeof FakeButton;
    Text: typeof FakeText;
    List: typeof FakeList;
    ListRow: typeof FakeListRow;
    ColourSwatches: typeof FakeColourSwatches;
    KeywordInput: (props: KeywordInputProps) => React.ReactElement;
  };
  components: { Panel: typeof FakePanel; Rating: typeof FakeRating };
  stores: { useCatalogStore: StoreApi<CatalogStoreState>; useUIStore: StoreApi<UIStoreState> };
  library: FakeLibrary;
  registry: { use<T>(selector: (s: RegistryStoreState) => T): T };
  i18n: SafelightAPI["i18n"];
}

/** Register a grid filter as an extension would: same id replaces it. */
export function registerGridFilter(registry: StoreApi<RegistryStoreState>, g: Omit<FakeGridFilter, "extensionId">): void {
  registry.setState((s) => ({ gridFilters: { ...s.gridFilters, [g.id]: { ...g, extensionId: "other.extension" } } }));
}

export function fakeApi({
  photos = [],
  filter = {},
  activeFolder = null,
  language = "en",
  messages = {},
}: {
  photos?: FakePhoto[];
  filter?: Partial<LibraryFilter>;
  activeFolder?: string | null;
  language?: string;
  messages?: Record<string, string>;
} = {}): Rig {
  const asked = new Set<string>();
  const t = (key: string, values?: Readonly<Record<string, string | number>>): string => {
    asked.add(key);
    return fill(messages[key] ?? key, values);
  };
  const calls: UIAction[] = [];
  const panels: PanelContribution[] = [];
  const stylesheets: StylesheetContribution[] = [];
  const keywordSeen: { props: KeywordInputProps | null } = { props: null };
  const catalog = create<CatalogStoreState>()(() => ({ photos }));
  const registry = create<RegistryStoreState>()(() => ({ gridFilters: {} }));
  const ui = create<UIStoreState>()((set) => ({
    filter: { ...NO_FILTER, ...filter },
    setFilter: (patch) => {
      calls.push({ setFilter: patch });
      set((s) => ({ filter: { ...s.filter, ...patch } }));
    },
    clearFilters: () => {
      calls.push("clearFilters");
      set({ filter: NO_FILTER });
      for (const g of Object.values(registry.getState().gridFilters)) g.onClear?.();
    },
    activeFolder,
    setActiveFolder: (path) => {
      calls.push({ setActiveFolder: path });
      set({ activeFolder: path });
    },
  }));
  // As core 3.2.12 answers: the filter, or a grid filter Clear filters resets
  // that hides any photo in the catalogue.
  const library: FakeLibrary = {
    isFilterActive: (f) =>
      f.rating > 0 ||
      f.ratingOp !== "gte" ||
      f.flag !== "any" ||
      f.label !== "any" ||
      f.keywords.length > 0 ||
      f.edited !== "any" ||
      f.missing ||
      f.recent ||
      Object.values(registry.getState().gridFilters).some(
        (g) => g.onClear && catalog.getState().photos.some((p) => !g.test(p)),
      ),
    ratingOpSymbols: RATING_OP_SYMBOLS,
  };
  const members: FakeMembers = {
    version: 1,
    extensionId: "safelight.filters",
    react: React,
    registerPanel: (c) => void panels.push(c),
    registerStylesheet: (c) => void stylesheets.push(c),
    ui: {
      tokens: TOKENS,
      labelNames: { red: "Red", yellow: "Yellow", green: "Green", blue: "Blue", purple: "Purple" },
      Select: FakeSelect,
      Button: FakeButton,
      Text: FakeText,
      List: FakeList,
      ListRow: FakeListRow,
      ColourSwatches: FakeColourSwatches,
      KeywordInput: fakeKeywordInput(keywordSeen),
    },
    components: { Panel: FakePanel, Rating: FakeRating },
    stores: { useCatalogStore: catalog, useUIStore: ui },
    library,
    registry: { use: (selector) => registry(selector) },
    i18n: {
      t,
      useT: () => t,
      language: () => language,
      useLanguage: () => language,
      onChange: () => () => {},
    },
  };
  return {
    api: members as unknown as SafelightAPI,
    ui,
    catalog,
    library,
    registry,
    keywordInput: () => keywordSeen.props,
    calls,
    panels,
    stylesheets,
    asked,
  };
}
