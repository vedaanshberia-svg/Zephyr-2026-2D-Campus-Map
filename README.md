# Zephyr 2026 — Standalone 2D Campus Map

A small, static, top-down 2D campus diagram for Netlify or any static hosting provider.

## Local URLs / deployment routes

- Landing page: `/`
- Green map: `/group-a/`
- Red map: `/group-b/`
- Blue map: `/group-c/`

## Location flow used by each coloured path

All timings and durations from the timetable are intentionally omitted.

- Green: Registration Desk (Yoga Pavilion) → Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Court → Mime Show → Puppet Show → Auditorium / Stage Show → Dispersal Area.
- Red: Registration Desk (AB 2 Lobby) → Auditorium / Stage Show → Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Court → Mime Show → Puppet Show → Dispersal Area.
- Blue: Registration Desk (Yoga Pavilion, with child handover) → Live Music → Simulation Area → Thrift Store → Art Gallery Walk → Food Court → Mime Show → Puppet Show → Auditorium / Stage Show → Dispersal Area.

The VR Room is a separately marked location at the top-right corner inside the Old Academic Block. It is a map marker, not a stop in the timetable's exploration flow.

## Features

- Fixed, top-down 2D campus diagram only.
- Separate colour-coded walking route for each page: green `#16A34A`, red `#DC2626`, blue `#2563EB`.
- Full location pins, including the corrected VR Room marker.
- Mouse, touch and wheel zoom/pan controls.
- No GPS, browser geolocation, personal location pointer, Google Maps, Street View, 3D engine, API keys, schedules, clock times, or countdowns.
- No app build system or runtime dependencies. It can be deployed as a static folder.

## Netlify

Deploy the contents of this repository as the site publish directory. The root `index.html` is the landing page; the three nested folders each contain their own `index.html` for direct links.

## Route verification

Open each of the three map pages and check `window.__ZEPHYR_2D_MAP_CHECK__` in the browser console. `missingLegs` should be an empty array, the sequence lists the stops in that page's order, and `routeColour` should match the URL's colour.
