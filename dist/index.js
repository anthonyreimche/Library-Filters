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
	edits: `${r}-edits`,
	keyword: `${r}-keyword`
}, a = [
	"red",
	"yellow",
	"green",
	"blue",
	"purple"
], o = {
	red: "labelRed",
	yellow: "labelYellow",
	green: "labelGreen",
	blue: "labelBlue",
	purple: "labelPurple"
}, s = [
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
function u() {
	let e = i;
	return `
:where(.${e.root}) { display: flex; flex-direction: column; }
:where(.${e.fields} > :not(:last-child)) { margin-block-start: 0; margin-block-end: 0.75rem; }
:where(.${e.row}) { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
:where(.${e.ratingLabel}) { display: flex; align-items: center; gap: 0.375rem; }
:where(.${e.swatches}) { min-width: 0; max-width: 11rem; flex: 1; }
:where(.${e.edits}) { width: auto; }
:where(.${e.keyword}) { display: flex; flex-direction: column; gap: 0.375rem; }
`;
}
function d() {
	let { Panel: n, Rating: r } = t.components, { Select: u, Button: d, Text: p, List: m, ListRow: h, ColourSwatches: g } = t.ui, { useCatalogStore: _, useUIStore: v } = t.stores, y = _((e) => e.photos), b = v((e) => e.filter), x = v((e) => e.setFilter), S = v((e) => e.clearFilters), C = v((e) => e.activeFolder), w = v((e) => e.setActiveFolder), T = y.filter((e) => e.flag === "pick").length, E = y.filter((e) => e.flag === "reject").length, D = y.filter((e) => e.rating > 0).length, O = y.filter((e) => e.missing).length;
	t.registry.use((e) => e.gridFilters);
	let k = t.library.isFilterActive(b), A = l(b), j = t.i18n.useT();
	return /* @__PURE__ */ e.createElement("div", { className: i.root }, /* @__PURE__ */ e.createElement(n, {
		id: "Catalogue",
		title: j("Catalogue")
	}, /* @__PURE__ */ e.createElement(m, { ariaLabel: j("Catalogue") }, /* @__PURE__ */ e.createElement(h, {
		label: j("All Photos"),
		detail: y.length,
		selected: !k && C === null,
		onClick: () => {
			S(), w(null);
		}
	}), /* @__PURE__ */ e.createElement(h, {
		label: j("Recent"),
		title: j("The photos you edited last, from every folder, newest first. Opening one from another folder opens that folder."),
		selected: b.recent,
		onClick: () => x({ recent: !b.recent })
	}), /* @__PURE__ */ e.createElement(h, {
		label: j("Picks"),
		detail: T,
		selected: b.flag === "pick",
		onClick: () => x({ flag: b.flag === "pick" ? "any" : "pick" })
	}), /* @__PURE__ */ e.createElement(h, {
		label: j("Rejects"),
		detail: E,
		selected: b.flag === "reject",
		onClick: () => x({ flag: b.flag === "reject" ? "any" : "reject" })
	}), /* @__PURE__ */ e.createElement(h, {
		label: j("Rated"),
		detail: D,
		selected: A,
		onClick: () => x({
			rating: +!A,
			ratingOp: "gte"
		})
	}), (O > 0 || b.missing) && /* @__PURE__ */ e.createElement(h, {
		label: j("Missing"),
		detail: O,
		title: j("Photos whose original wasn't found when the folder opened"),
		selected: b.missing,
		onClick: () => x({ missing: !b.missing })
	}))), /* @__PURE__ */ e.createElement(n, {
		id: "Filters",
		title: j("Filters")
	}, /* @__PURE__ */ e.createElement("div", { className: i.fields }, /* @__PURE__ */ e.createElement("div", { className: i.row }, /* @__PURE__ */ e.createElement("div", { className: i.ratingLabel }, /* @__PURE__ */ e.createElement(p, { tone: "secondary" }, j("Rating")), /* @__PURE__ */ e.createElement(d, {
		variant: "secondary",
		size: "sm",
		onClick: () => {
			let e = s.indexOf(b.ratingOp);
			x({ ratingOp: s[(e + 1) % s.length] });
		},
		title: j("Change comparison (<, >, ≤, ≥, =, ≠)")
	}, t.library.ratingOpSymbols[b.ratingOp])), /* @__PURE__ */ e.createElement(r, {
		value: b.rating,
		onChange: (e) => x({ rating: e }),
		size: "md"
	})), /* @__PURE__ */ e.createElement("div", { className: i.row }, /* @__PURE__ */ e.createElement(p, { tone: "secondary" }, j("Label")), /* @__PURE__ */ e.createElement("div", { className: i.swatches }, /* @__PURE__ */ e.createElement(g, {
		ariaLabel: j("Colour label"),
		items: a.map((e) => ({
			id: e,
			label: j(t.ui.labelNames[e]),
			colour: t.ui.tokens[o[e]]
		})),
		value: b.label,
		onChange: (e) => x({ label: b.label === e ? "any" : e })
	}))), /* @__PURE__ */ e.createElement("div", { className: i.row }, /* @__PURE__ */ e.createElement(p, { tone: "secondary" }, j("Edits")), /* @__PURE__ */ e.createElement(u, {
		value: b.edited,
		onChange: (e) => x({ edited: e }),
		ariaLabel: j("Filter by edits"),
		className: i.edits,
		options: c.map((e) => ({
			...e,
			label: j(e.label)
		}))
	})), /* @__PURE__ */ e.createElement(f, null), /* @__PURE__ */ e.createElement(d, {
		variant: "secondary",
		full: !0,
		disabled: !k,
		onClick: S
	}, j("Clear filters")))));
}
function f() {
	let { Text: n, KeywordInput: r } = t.ui, { useCatalogStore: a, useUIStore: o } = t.stores, s = a((e) => e.photos), c = o((e) => e.filter.keywords), l = o((e) => e.setFilter), u = t.i18n.useT(), d = () => o.getState().filter.keywords, f = e.useMemo(() => {
		let e = /* @__PURE__ */ new Map();
		for (let t of s) for (let n of t.keywords) e.set(n, (e.get(n) ?? 0) + 1);
		return [...e].map(([e, t]) => ({
			value: e,
			count: t
		}));
	}, [s]);
	return f.length === 0 ? null : /* @__PURE__ */ e.createElement("div", { className: i.keyword }, /* @__PURE__ */ e.createElement(n, { tone: "secondary" }, u("Keyword")), /* @__PURE__ */ e.createElement(r, {
		values: c,
		onAdd: (e) => l({ keywords: [...d(), e] }),
		onRemove: (e) => l({ keywords: d().filter((t) => t !== e) }),
		suggestions: f,
		tone: "accent",
		placeholder: u("Filter by keyword…"),
		ariaLabel: u("Filter by keyword"),
		removeLabel: (e) => u("Remove {keyword} from keyword filter", { keyword: e })
	}));
}
//#endregion
//#region src/index.tsx
var p = "core.filters", m = "safelight.filters.styles";
function h(e) {
	n(e), e.registerStylesheet({
		id: m,
		css: u()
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