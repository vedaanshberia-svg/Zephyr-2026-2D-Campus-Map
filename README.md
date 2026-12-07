# Zephyr 2026 — Fixed 2D Campus Maps

A standalone static **top-down version of the original campus layout**, intended to be the whole map website. It is not a new 3D scene or a camera-mode toggle.

## URLs

- Landing page: `/`
- Green map: `/group-a/`
- Red map: `/group-b/`
- Blue map: `/group-c/`

## Corrected locations and flows

Timings and durations are deliberately omitted.

- **Green:** Registration Desk at the former Yoga Pavilion location → Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Court → Mime & Puppet Show (one combined route stop, with pins at both actual venues) → Stage Show / Auditorium → Main Gate Dispersal.
- **Red:** Registration Desk at AB 2 Lobby → Stage Show / Auditorium → pass the Registration Desk beside the former Yoga Pavilion → Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Court → Mime & Puppet Show (one combined route stop, with pins at both actual venues) → South Driveway Dispersal.
- **Blue:** separate Registration Desk / child-handover point on the Stage Show-side access path → Live Music → Simulation Area → Thrift Store → Art Gallery Walk → Food Court → Mime & Puppet Show (one combined route stop, with pins at both actual venues) → Stage Show / Auditorium → Main Gate Dispersal.

The combined Mime & Puppet Show is represented at two physical locations because the source campus layout places Mime Show at the Football Field and Puppet Show at the Old Academic Block front dais. The route visits both under one combined activity in the flow.

The VR Room pin is in the **top-left corner inside the Old Academic Block**.

## Visual behaviour

- Fixed flat top-down 2D campus map.
- Original campus footprint and source-map geometry, building positions, courtyard, walkways, sports court, simulation plaza, garden, Registration Desk, Stage Show Hall and field.
- Green route: `#16A34A`.
- Red route: `#DC2626`.
- Blue route: `#2563EB`.
- Small directional arrows, not oversized arrowheads.
- No GPS, geolocation, moving pointer, Google Maps, Street View, 3D engine, schedules, timing logic, map dragging, panning or zooming.
- Static files only. Deploy the repository root as the Netlify publish directory.

## Route diagnostics

After opening any map, inspect `window.__ZEPHYR_2D_MAP_CHECK__` in the browser console. It reports the selected route, visited stops and any missing path legs.
