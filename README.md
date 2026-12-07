# Zephyr 2026 — Fixed 2D Campus Maps

A standalone top-down campus map with separate Green, Red and Blue routes.

## URLs

- Landing page: `/`
- Green map: `/group-a/`
- Red map: `/group-b/`
- Blue map: `/group-c/`

## Route behaviour

Every map route starts at the Main Gate, reaches its own Registration Desk, and then follows its colour's activity sequence. The route uses an explicit ordered list of campus walkway points so it does not automatically detour through unused side paths.

- **Green:** Main Gate → Registration Desk (Yoga Pavilion) → take the right-side walkway, turn north, then left into Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Stalls → Puppet Show → Mime Show → Stage Show → directly to Main Gate Dispersal.
- **Red:** Main Gate → Registration Desk (AB 2 Lobby) → Stage Show → Registration Desk-side Yoga Pavilion walkway → Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Stalls → Puppet Show → Mime Show → directly to South Driveway Dispersal.
- **Blue:** Main Gate → separate Registration Desk / child handover point at the Stage Show-side path → Live Music → Simulation Area → Thrift Store → Art Gallery Walk → Food Stalls → Puppet Show → Mime Show → Stage Show → directly to Main Gate Dispersal.

Puppet Show and Mime Show remain one combined activity stop in the itinerary, but the route visits their separate physical venues. The Puppet Show pin is in the upper-middle part of the Old Academic Block; Mime Show is on the Football Field.

## Old Academic Block

The highlighted route enters and exits through the **central Old Academic Block gate**, not the east-side courtyard gate. Food Stalls are in the lower-middle courtyard; Puppet Show is in the upper-middle courtyard. The VR Room pin is at the bottom-right corner inside the Old Academic Block.

## Pointer and arrows

- The pointer and three small arrows travel continuously along the route.
- Motion is paced by route distance, with a deliberately slower speed and the same speed through gate sections and straight corridors.
- This is a decorative route pointer, not GPS or live-person tracking.
- The route is continuously highlighted in Green `#16A34A`, Red `#DC2626` or Blue `#2563EB`.
- The map remains a fixed, flat 2D image: no 3D, map dragging, panning, or zooming.

## Automated validation

GitHub Actions runs each route 100 times and checks:
- Main Gate as the first route point.
- Correct Registration Desk and turn sequence.
- Central Old Academic Block entry/exit.
- Exact venue coordinates and route stop order.
- Stage Show to dispersal as the final direct route segment.
- Slow paced pointer and moving arrows.
- No GPS or map manipulation controls.
