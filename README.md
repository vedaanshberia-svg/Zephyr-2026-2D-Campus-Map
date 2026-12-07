# Zephyr 2026 — Fixed 2D Campus Maps

A standalone, static top-down campus map with separate Green, Red and Blue routes.

## URLs

- Landing page: `/`
- Green map: `/group-a/`
- Red map: `/group-b/`
- Blue map: `/group-c/`

## Old Academic Block access

The secondary east-side Old Academic Block entrance is **closed**: its gate is visibly blocked, its walkway edges and route nodes have been removed, and it cannot be used by the route planner.

The only usable Old Academic Block entrance and exit is the **central main gate** at the bottom-centre opening of the building. Routes to Food Stalls and Puppet Show enter through that gate and leave through the same gate.

The VR Room marker remains at the bottom-right corner inside the Old Academic Block.

## Registration and Art Gallery Walk

- **Green:** Main Gate → right-side campus path → Registration Desk at the Yoga Pavilion → short connector between the desk and garden → right turn → Art Gallery Walk → remainder of the Green route.
- **Red:** Main Gate → right-side campus path → Red Registration Desk → Stage Show → Yoga-side Registration Desk → short garden connector → right turn → Art Gallery Walk → remainder of the Red route.
- The Art Gallery Walk marker uses the original campus-map position on the Yoga Pavilion's right-side path. The connecting path continues upward and left into the Bamboo Garden.

The Red route retains its separate Registration Desk near the Simulation Area; the Yoga-side desk is the later connector used to reach the Art Gallery Walk.

## Other locations and animation

- Food Stalls are in the lower-middle part of the Old Academic Block courtyard.
- Puppet Show is in the upper-middle part of the Old Academic Block.
- Mime Show is on the Football Field.
- A decorative pointer and three small arrows move continuously along each colour route. They are not GPS or live-person tracking.
- The map is fixed, flat 2D, with no drag, pan, zoom, 3D camera or timing logic.
- Routes use green `#16A34A`, red `#DC2626`, and blue `#2563EB`.

## Automated validation

GitHub Actions renders each map 100 times and checks the central-only Old Academic Block entry, blocked secondary gate, registration-to-garden turn, route connectivity, venue coordinates, animation, and removal of GPS and map controls.
