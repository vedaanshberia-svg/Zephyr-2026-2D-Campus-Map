# Zephyr 2026 — Fixed 2D Campus Maps

A standalone static top-down campus map for the three Zephyr 2026 route colours.

## URLs

- Landing page: `/`
- Green map: `/group-a/`
- Red map: `/group-b/`
- Blue map: `/group-c/`

## Route sequence

Every route starts at the Main Gate, visibly reaches that map's Registration Desk, and only then continues through the programme. Timings and durations are intentionally omitted.

- **Green:** Main Gate → Registration Desk (Yoga Pavilion location) → Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Stalls → Mime & Puppet Show → Stage Show / Auditorium → Main Gate Dispersal.
- **Red:** Main Gate → Registration Desk (AB 2 Lobby) → Stage Show / Auditorium → Registration Desk (Yoga Pavilion-side right path) → Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Stalls → Mime & Puppet Show → South Driveway Dispersal.
- **Blue:** Main Gate → separate Registration Desk / child handover point on the Stage Show-side access path → Live Music → Simulation Area → Thrift Store → Art Gallery Walk → Food Stalls → Mime & Puppet Show → Stage Show / Auditorium → Main Gate Dispersal.

The combined Mime & Puppet Show route stop visits both physical locations: Puppet Show in the upper-middle part of the Old Academic Block and Mime Show on the Football Field.

## Map behaviour

- Fixed, flat top-down 2D view with no camera mode, drag, pan or zoom.
- The route is displayed from the Main Gate through Registration and the full group-specific flow.
- Small directional arrows and a visible moving pointer travel continuously along the fixed route. They are decorative route indicators only; there is no GPS, geolocation or live position tracking.
- Food Stalls are shown as stalls in the lower-middle part of the Old Academic Block, not food buses.
- VR Room is marked at the top-left corner inside the Old Academic Block.
- Routes use green `#16A34A`, red `#DC2626` and blue `#2563EB`.
- No Google Maps, Street View, 3D engine, schedule or event timing logic.
- Static files only; deploy the repository root as the Netlify publish directory.

## Route diagnostics

The browser console exposes `window.__ZEPHYR_2D_MAP_CHECK__` on each map page. It reports the route colour, stop sequence, connected path status and any missing route legs.
