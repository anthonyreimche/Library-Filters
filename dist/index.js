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
function u(e) {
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
function d() {
	let { Panel: n, Rating: r } = t.components, { Select: u, Button: d, Text: p, List: m, ListRow: h } = t.ui, { useCatalogStore: g, useUIStore: _ } = t.stores, v = g((e) => e.photos), y = _((e) => e.filter), b = _((e) => e.setFilter), x = _((e) => e.clearFilters), S = _((e) => e.activeFolder), C = _((e) => e.setActiveFolder), w = v.filter((e) => e.flag === "pick").length, T = v.filter((e) => e.flag === "reject").length, E = v.filter((e) => e.rating > 0).length, D = v.filter((e) => e.missing).length;
	t.registry.use((e) => e.gridFilters);
	let O = t.library.isFilterActive(y), k = l(y);
	return /* @__PURE__ */ e.createElement("div", { className: i.root }, /* @__PURE__ */ e.createElement(n, { title: "Catalogue" }, /* @__PURE__ */ e.createElement(m, { ariaLabel: "Catalogue" }, /* @__PURE__ */ e.createElement(h, {
		label: "All Photos",
		detail: v.length,
		selected: !O && S === null,
		onClick: () => {
			x(), C(null);
		}
	}), /* @__PURE__ */ e.createElement(h, {
		label: "Picks",
		detail: w,
		selected: y.flag === "pick",
		onClick: () => b({ flag: y.flag === "pick" ? "any" : "pick" })
	}), /* @__PURE__ */ e.createElement(h, {
		label: "Rejects",
		detail: T,
		selected: y.flag === "reject",
		onClick: () => b({ flag: y.flag === "reject" ? "any" : "reject" })
	}), /* @__PURE__ */ e.createElement(h, {
		label: "Rated",
		detail: E,
		selected: k,
		onClick: () => b({
			rating: +!k,
			ratingOp: "gte"
		})
	}), (D > 0 || y.missing) && /* @__PURE__ */ e.createElement(h, {
		label: "Missing",
		detail: D,
		title: "Photos whose original wasn't found when the folder opened",
		selected: y.missing,
		onClick: () => b({ missing: !y.missing })
	}))), /* @__PURE__ */ e.createElement(n, { title: "Filters" }, /* @__PURE__ */ e.createElement("div", { className: i.fields }, /* @__PURE__ */ e.createElement("div", { className: i.row }, /* @__PURE__ */ e.createElement("div", { className: i.ratingLabel }, /* @__PURE__ */ e.createElement(p, { tone: "secondary" }, "Rating"), /* @__PURE__ */ e.createElement(d, {
		variant: "secondary",
		size: "sm",
		onClick: () => {
			let e = s.indexOf(y.ratingOp);
			b({ ratingOp: s[(e + 1) % s.length] });
		},
		title: "Change comparison (<, >, ≤, ≥, =, ≠)"
	}, t.library.ratingOpSymbols[y.ratingOp])), /* @__PURE__ */ e.createElement(r, {
		value: y.rating,
		onChange: (e) => b({ rating: e }),
		size: "md"
	})), /* @__PURE__ */ e.createElement("div", { className: i.row }, /* @__PURE__ */ e.createElement(p, { tone: "secondary" }, "Label"), /* @__PURE__ */ e.createElement("div", { className: i.swatches }, a.map((t) => /* @__PURE__ */ e.createElement("button", {
		key: t,
		onClick: () => b({ label: y.label === t ? "any" : t }),
		className: `${i.swatch} ${o(t)}${y.label === t ? ` ${i.swatchActive}` : ""}`,
		"aria-label": t
	})))), /* @__PURE__ */ e.createElement("div", { className: i.row }, /* @__PURE__ */ e.createElement(p, { tone: "secondary" }, "Edits"), /* @__PURE__ */ e.createElement(u, {
		value: y.edited,
		onChange: (e) => b({ edited: e }),
		ariaLabel: "Filter by edits",
		className: i.edits,
		options: c
	})), /* @__PURE__ */ e.createElement(f, null), /* @__PURE__ */ e.createElement(d, {
		variant: "secondary",
		full: !0,
		disabled: !O,
		onClick: x
	}, "Clear filters"))));
}
function f() {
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
var p = "core.filters", m = "safelight.filters.styles";
function h(e) {
	n(e), e.registerStylesheet({
		id: m,
		css: u(e.ui.tokens)
	}), e.registerPanel({
		id: p,
		title: "Filters",
		component: d,
		defaultDock: {
			module: "library",
			direction: "left",
			order: 1,
			width: 240
		}
	});
}
//#endregion
export { p as PANEL_ID, m as STYLESHEET_ID, h as activate };

//# sourceMappingURL=index.js.map