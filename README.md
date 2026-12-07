# Zephyr 2026 — Fixed 2D Campus Maps

A standalone, static, top-down campus map based on the original Map-of-School campus geometry and the original app's **Look From Above** layout.

This is the overhead plan only. It does not include the 3D view or camera toggle.

## Map URLs

- Landing page: `/`
- Green route: `/group-a/`
- Red route: `/group-b/`
- Blue route: `/group-c/`

Each map is a separate fixed page. The map itself cannot be dragged, panned, or zoomed.

## Location flow

Timings and durations from the supplied timetable are intentionally excluded.

- **Green:** Registration Desk (Yoga Pavilion) → Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Court → Mime Show → Puppet Show → Stage Show / Auditorium → Dispersal Area (Main Gate).
- **Red:** Registration Desk (AB 2 Lobby) → Stage Show / Auditorium → Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Court → Mime Show → Puppet Show → Dispersal Area (South Driveway).
- **Blue:** Registration Desk (Yoga Pavilion, child handover) → Live Music → Simulation Area → Thrift Store → Art Gallery Walk → Food Court → Mime Show → Puppet Show → Stage Show / Auditorium → Dispersal Area (Main Gate).

The VR Room is a separate purple pin at the **top-right corner inside the Old Academic Block**. It is not an extra stop in the walking sequence.

## Visual and technical behaviour

- Flat SVG top-down view; no perspective or 3D rendering.
- Original campus footprint, building positions, courtyard, walkway graph, Thrift Court, Simulation Plaza, Central Garden, Yoga Pavilion, Stage Show Hall and football field layout.
- Each route is drawn in its assigned colour: green `#16A34A`, red `#DC2626`, blue `#2563EB`.
- Small directional arrows show the direction of travel without oversized arrowheads.
- No GPS, geolocation, moving location pointer, Google Maps, Street View, Three.js, timing logic, event schedules, pan, or zoom controls.
- No build step or runtime dependency. Deploy the repository root as a static site on Netlify.

## Route diagnostics

After opening one of the three map URLs, the browser console exposes `window.__ZEPHYR_2D_MAP_CHECK__`. Check that `allStopsConnected` is `true` and `missingLegs` is empty.
