# Charts

The charts page at `/charts` assembles a chart from saved series.
It renders one line chart (SVG polyline) plus a matching data table,
and lets you toggle a per-user subscription on the first selected series.

## Add series to a chart

1. Open `/charts`.
2. Tick a series checkbox (only series you can see are listed).
3. Submit with "Add to chart".

The form processes the first selected series only: ticking more than one series
does not add the others to the chart.

The page loads the chart data for the selected series and renders with the label
taken from the `label` query parameter or the first selected series' name
("Chart" when neither exists).

## Read the chart

The chart shows one SVG line whose values are summed across the selected series,
one value per date, in chronological order.
A date with no point for any selected series contributes zero.
Below the chart is a table with the label, the date, and the open value for each date.

## Subscribe to a series

After a chart renders, a "Subscribe" or "Unsubscribe" button appears for the first
selected series.
Clicking it toggles your per-user subscription and preserves the selected series in the URL.

## What the chart shows

The page renders only line charts built from saved series.
It does not render other chart types, and it does not expose date-range filters:
the chart data endpoint accepts `dateFrom` and `dateTo`,
but the page has no controls for them.

Other chart parsing exists in the server for buglist and report boolean conditions
(`parseChart` in `apps/server/src/routes`); that boolean-condition format
is not part of the charts page.
