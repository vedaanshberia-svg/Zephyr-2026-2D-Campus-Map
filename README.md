# Zephyr 2026 — Overhead Campus Base Map

Three separate pages use the same static top-down campus base:

- Landing page: `/`
- Green view: `/group-a/`
- Red view: `/group-b/`
- Blue view: `/group-c/`

## Geometry source

Building footprints, campus zones, court, football field, Yoga Pavilion, garden and physical walkway positions use the 1980 × 900 coordinate plane from `vedaanshberia-svg/Map-of-School/src/data/campusGeometry.ts`. The podium and venue footprints were cross-checked against `src/scene/buildCampusWorld.ts`.

This is an overhead-style static basemap. It has no group navigation routes, animated pointers, route arrows, GPS, pan, zoom or drag controls. Physical paved campus paths remain visible; no route is highlighted.

## Venue placement

- Puppet Show: its own elevated courtyard dais in the Old Academic Block at `[405, 435]`.
- Mime Show: a separate raised stage on the Football Field at `[1659, 527]`.
- Simulation Area: main gray-plaza site at `[690, 456]`, plus the second pad on the Old–New Academic Block pathway at `[480, 542]`.
- Food Stalls: Old Block courtyard at `[380, 290]`.
- Live Music: gray plaza east side at `[875, 456]`.
- Art Gallery Walk: Yoga Pavilion right-side path at `[1446, 446]`; physical art panels remain in the Bamboo Garden.
- Yoga Pavilion Registration Desk: pavilion centre `[1368, 452]`; approach comes from the middle of its south edge at `[1368, 518]`.

The Old Academic Block is drawn without the incorrect extra east-side entry, artificial exit, or central-gate signage. The main campus gate on the east campus boundary remains.

## Future editable point layer

`assets/map-data.js` starts with an empty `window.ZEPHYR_CAMPUS_MAP_POINTS` array. An admin/backend can populate it using objects like:

```js
{ id: 'unique-id', label: 'Venue name', x: 1047, y: 446, color: '#16a34a' }
```

The renderer exposes `window.renderZephyrCampusPoints(points)` to refresh that layer. No venue pins are hard-coded on the base map.

**VR Room is intentionally not placed yet.** The original 3D geometry and scene files contain no VR Room object or coordinate. Its marker should be added only after its exact position is supplied.

## Netlify publishing

No Netlify deployment is performed by this repository update.

- When Netlify is linked to this GitHub repository and the `main` branch, pushing a commit should trigger the site's configured deploy.
- For manual drag-and-drop publishing, download the GitHub repository ZIP, extract it, and deploy the extracted site folder containing `index.html`, `assets/`, and the three group folders. Do not upload only the `assets` folder.

## Validation

GitHub Actions checks all three pages, exact source positions for key features, distinct Puppet and Mime stages, the second Simulation Area pad, the centre-line Yoga Pavilion approach, the empty backend point layer, and absence of navigation overlays and map controls.
