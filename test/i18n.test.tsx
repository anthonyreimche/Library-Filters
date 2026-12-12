// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Library Filters in the interface's language (Safelight 3.2.11, #326). Its
// text is keyed by the English: the panel reads it through api.i18n, and what it
// registers (the panel's title) Safelight translates under the same key. Every
// locale file translates every key the extension shows.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activate } from "../src/index";
import { LibraryFiltersPanel } from "../src/LibraryFiltersPanel";
import { React } from "../src/rt";
import { fakeApi, photo } from "./support/fake-api";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LOCALES = join(ROOT, "locales");
const manifest = JSON.parse(readFileSync(join(ROOT, "safelight.json"), "utf8")) as {
  name: string;
  minAppVersion: string;
  languages: { available: string[] };
};
const locale = (code: string): Record<string, string> => JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

const PHOTOS = [photo({ flag: "pick", rating: 2, keywords: ["sky"] }), photo({ missing: true })];

afterEach(cleanup);

/** Every key Library Filters shows: what it registers, and what its panel asks
 *  for in every state it has. */
function shownKeys(): Set<string> {
  const keys = new Set<string>([manifest.name]);
  const empty = fakeApi();
  activate(empty.api);
  for (const p of empty.panels) keys.add(p.title);
  render(<LibraryFiltersPanel />);
  cleanup();
  const rig = fakeApi({ photos: PHOTOS });
  activate(rig.api);
  render(<LibraryFiltersPanel />);
  rig.keywordInput()?.removeLabel?.("sky");
  for (const set of [empty.asked, rig.asked]) for (const k of set) keys.add(k);
  return keys;
}

describe("Library Filters in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels the scopes, filters and colour labels in the language in use", () => {
    const fr = locale("fr");
    const rig = fakeApi({ photos: PHOTOS, language: "fr", messages: fr });
    activate(rig.api);
    render(<LibraryFiltersPanel />);
    expect(screen.getByRole("region", { name: "Catalogue" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Filtres" })).toBeTruthy();
    expect(screen.getByText("Toutes les photos")).toBeTruthy();
    expect(screen.getByText("Manquantes")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Rouge" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "Retouchées" })).toBeTruthy();
    expect(rig.keywordInput()?.removeLabel?.("sky")).toBe("Retirer sky du filtre par mot-clé");
  });
});
