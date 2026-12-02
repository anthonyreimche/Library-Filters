//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/LibraryFiltersPanel.tsx
var r = "safelight-filters", i = {
	root: r,
	fields: `${r}-fields`,
	row: `${r}-row`,
	ratingLabel: `${r}-rating-label`,
	swatches: `${r}-swatches`,
	swatch: `${r}-swatch`,
	swatchActive: `${r}-swatch-active`,
	edits: `${r}-edits`,
	keyword: `${r}-keyword`
}, a = [
	"red",
	"yellow",
	"green",
	"blue",
	"purple"
], o = (e) => `${i.swatch}-${e}`, s = [
	"lt",
	"gt",
	"lte",
	"gte",
	"eq",
	"neq"
], c = [
	{
		value: "any",
		label: "All"
	},
	{
		value: "edited",
		label: "Edited"
	},
	{
		value: "unedited",
		label: "Unedited"
	}
];
function l(e) {
	return e.ratingOp === "gte" && e.rating === 1 || e.ratingOp === "gt" && e.rating === 0;
}
function u(e, t) {
	return Object.values(e).some((e) => e.onClear && t.some((t) => !e.test(t)));
}
function d(e) {
	let t = i, n = {
		red: e.labelRed,
		yellow: e.labelYellow,
		green: e.labelGreen,
		blue: e.labelBlue,
		purple: e.labelPurple
	}, r = a.map((e) => `:where(.${o(e)}) { background-color: ${n[e]}; }`).join("\n");
	return `
:where(.${t.root}) { display: flex; flex-direction: column; }
:where(.${t.fields} > :not(:last-child)) { margin-block-start: 0; margin-block-end: 0.75rem; }
:where(.${t.row}) { display: flex; align-items: center; justify-content: space-between; }
:where(.${t.ratingLabel}) { display: flex; align-items: center; gap: 0.375rem; }
:where(.${t.swatches}) { display: flex; gap: 0.375rem; }
:where(.${t.swatch}) { height: 0.875rem; width: 0.875rem; border-radius: 9999px; opacity: 0.6; }
${r}
:where(.${t.swatchActive}) { opacity: 1; box-shadow: 0 0 0 2px ${e.textPrimary}; }
@media (hover: hover) { :where(.${t.swatch}:hover) { opacity: 1; } }
:where(.${t.edits}) { width: auto; }
:where(.${t.keyword}) { display: flex; flex-direction: column; gap: 0.375rem; }
`;
}
function f() {
	let { Panel: n, Rating: r } = t.components, { Select: d, Button: f, Text: m, List: h, ListRow: g } = t.ui, { useCatalogStore: _, useUIStore: v } = t.stores, y = _((e) => e.photos), b = v((e) => e.filter), x = v((e) => e.setFilter), S = v((e) => e.clearFilters), C = v((e) => e.activeFolder), w = v((e) => e.setActiveFolder), T = y.filter((e) => e.flag === "pick").length, E = y.filter((e) => e.flag === "reject").length, D = y.filter((e) => e.rating > 0).length, O = t.registry.use((e) => e.gridFilters), k = e.useMemo(() => u(O, y), [O, y]), A = t.library.isFilterActive(b) || k, j = l(b);
	return /* @__PURE__ */ e.createElement("div", { className: i.root }, /* @__PURE__ */ e.createElement(n, { title: "Catalogue" }, /* @__PURE__ */ e.createElement(h, { ariaLabel: "Catalogue" }, /* @__PURE__ */ e.createElement(g, {
		label: "All Photos",
		detail: y.length,
		selected: !A && C === null,
		onClick: () => {
			S(), w(null);
		}
	}), /* @__PURE__ */ e.createElement(g, {
		label: "Picks",
		detail: T,
		selected: b.flag === "pick",
		onClick: () => x({ flag: b.flag === "pick" ? "any" : "pick" })
	}), /* @__PURE__ */ e.createElement(g, {
		label: "Rejects",
		detail: E,
		selected: b.flag === "reject",
		onClick: () => x({ flag: b.flag === "reject" ? "any" : "reject" })
	}), /* @__PURE__ */ e.createElement(g, {
		label: "Rated",
		detail: D,
		selected: j,
		onClick: () => x({
			rating: +!j,
			ratingOp: "gte"
		})
	}))), /* @__PURE__ */ e.createElement(n, { title: "Filters" }, /* @__PURE__ */ e.createElement("div", { className: i.fields }, /* @__PURE__ */ e.createElement("div", { className: i.row }, /* @__PURE__ */ e.createElement("div", { className: i.ratingLabel }, /* @__PURE__ */ e.createElement(m, { tone: "secondary" }, "Rating"), /* @__PURE__ */ e.createElement(f, {
		variant: "secondary",
		size: "sm",
		onClick: () => {
			let e = s.indexOf(b.ratingOp);
			x({ ratingOp: s[(e + 1) % s.length] });
		},
		title: "Change comparison (<, >, ≤, ≥, =, ≠)"
	}, t.library.ratingOpSymbols[b.ratingOp])), /* @__PURE__ */ e.createElement(r, {
		value: b.rating,
		onChange: (e) => x({ rating: e }),
		size: "md"
	})), /* @__PURE__ */ e.createElement("div", { className: i.row }, /* @__PURE__ */ e.createElement(m, { tone: "secondary" }, "Label"), /* @__PURE__ */ e.createElement("div", { className: i.swatches }, a.map((t) => /* @__PURE__ */ e.createElement("button", {
		key: t,
		onClick: () => x({ label: b.label === t ? "any" : t }),
		className: `${i.swatch} ${o(t)}${b.label === t ? ` ${i.swatchActive}` : ""}`,
		"aria-label": t
	})))), /* @__PURE__ */ e.createElement("div", { className: i.row }, /* @__PURE__ */ e.createElement(m, { tone: "secondary" }, "Edits"), /* @__PURE__ */ e.createElement(d, {
		value: b.edited,
		onChange: (e) => x({ edited: e }),
		ariaLabel: "Filter by edits",
		className: i.edits,
		options: c
	})), /* @__PURE__ */ e.createElement(p, null), /* @__PURE__ */ e.createElement(f, {
		variant: "secondary",
		full: !0,
		disabled: !A,
		onClick: S
	}, "Clear filters"))));
}
function p() {
	let { Text: n, KeywordInput: r } = t.ui, { useCatalogStore: a, useUIStore: o } = t.stores, s = a((e) => e.photos), c = o((e) => e.filter.keywords), l = o((e) => e.setFilter), u = () => o.getState().filter.keywords, d = e.useMemo(() => {
		let e = /* @__PURE__ */ new Map();
		for (let t of s) for (let n of t.keywords) e.set(n, (e.get(n) ?? 0) + 1);
		return [...e].map(([e, t]) => ({
			value: e,
			count: t
		}));
	}, [s]);
	return d.length === 0 ? null : /* @__PURE__ */ e.createElement("div", { className: i.keyword }, /* @__PURE__ */ e.createElement(n, { tone: "secondary" }, "Keyword"), /* @__PURE__ */ e.createElement(r, {
		values: c,
		onAdd: (e) => l({ keywords: [...u(), e] }),
		onRemove: (e) => l({ keywords: u().filter((t) => t !== e) }),
		suggestions: d,
		tone: "accent",
		placeholder: "Filter by keyword…",
		ariaLabel: "Filter by keyword",
		removeLabel: (e) => `Remove ${e} from keyword filter`
	}));
}
//#endregion
//#region src/index.tsx
var m = "core.filters", h = "safelight.filters.styles";
function g(e) {
	n(e), e.registerStylesheet({
		id: h,
		css: d(e.ui.tokens)
	}), e.registerPanel({
		id: m,
		title: "Filters",
		component: f,
		defaultDock: {
			module: "library",
			direction: "left",
			order: 1,
			width: 240
		}
	});
}
//#endregion
export { m as PANEL_ID, h as STYLESHEET_ID, g as activate };

//# sourceMappingURL=index.js.map