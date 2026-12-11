# Mozilla-inspired UI first iteration

## Goal

Adopt Mozilla Bugzilla's most useful presentation patterns—global quick search, a dense data-first bug list, and structured bug details/comments—without changing Typezilla's backend contracts or accessibility baseline.

## Scope

In:

- Header quick search using the existing `/bugs?q=` route.
- Open/closed/all filtering using the existing `chart` API contract.
- Sortable supported column headers using URL state, retaining the existing Votes behavior.
- Compact list styling and a prominent existing result count.
- Grouped Status, People, Tracking, and Attributes bug metadata using existing data.
- Comment author, timestamp, permalink, and reply headers with stable anchors.
- English/Norwegian strings, responsive behavior, and regression coverage.

Out:

- Backend/API changes, authentication changes, dependencies, or a CSS framework.
- Combining quick-search text with status filtering: All retains `q`; Open/Closed use `chart` and remove `q`.
- New default columns, saved-search/mass-change redesign, or comment editing/tagging changes.
- A wholesale redesign or replacement of the current uncommitted global styling.

## Design

Keep behavior in server components and URL state. Add pure helpers for canonical status clauses and sort URLs. Reset `offset` on filter/sort changes and propagate non-default state through pagination and feed links. Pass precomputed URLs into the client table. Group existing `<dt>/<dd>` fields without adding data fetching. Preserve comment sanitization, body markup, reply behavior, and all existing accessible names.

## Test strategy

- Vitest for status chart generation, sort URLs, and comment structure.
- Playwright for header search, filtering/sorting, compact list presentation, metadata groups, comment headers, keyboard focus, and 375px layout.
- Preserve all existing test selectors and styling assertions.
- Targeted tests use `corepack pnpm exec vitest run <paths>` and `corepack pnpm --filter @typezilla/web exec playwright test <specs>`.
- Final gates: `corepack pnpm test`, `corepack pnpm typecheck`, `corepack pnpm lint`, `corepack pnpm format:check`, and the complete Playwright suite.

Playwright requires stopping `typezilla-demo-web.service` and `typezilla-demo-api.service`; restart both immediately afterward.

## Tasks

1. Test: Header quick search finds a bug and keeps the narrow navigation usable → Implement: accessible translated GET form in the root layout and scoped nav CSS.
2. Test: Open/Closed/All select the correct bugs and preserve state across links → Implement: canonical status chart helper, status control, and URL propagation.
3. Test: Supported headers sort ascending/toggle direction and reset offset, with Votes unchanged → Implement: pure sort URL helper and precomputed header links.
4. Test: The result count and compact table remain legible and keyboard accessible → Implement: stable summary/table classes and additive compact CSS.
5. Test: Bug metadata exposes Status, People, Tracking, and Attributes groups without losing fields → Implement: labelled sections around the existing definition lists and controls.
6. Test: Comments expose author, semantic timestamp, stable permalink, reply, and unchanged sanitized body → Implement: structured comment header props/markup and scoped CSS.

## Risks

- URL-state regressions: test status propagation and offset reset.
- Existing styling work: merge additively and retain `styling.spec.ts` unchanged.
- Mock blind spots: keep request composition in `bugs/page.tsx` and pure helpers.
- Accessibility: retain labels, exact link names, `<dt>/<dd>` pairs, comment `<pre>` bodies, visible focus, and mobile targets.
- i18n: add every new key in both English and Norwegian.
- Deployment: rebuild Next, restart only the web service, then verify production search/filter/sort/detail/comment flows and mobile overflow.
