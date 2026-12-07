# Zephyr 2026 — Fixed 2D Campus Maps

A standalone top-down campus map with separate Green, Red and Blue routes.

## URLs

- Landing page: `/`
- Green map: `/group-a/`
- Red map: `/group-b/`
- Blue map: `/group-c/`

## Route behaviour

Every map route starts at the Main Gate, reaches its own Registration Desk, and then follows its colour's explicit ordered campus walkway plan. The path does not automatically reroute through side corridors.

- **Green:** Main Gate → Registration Desk (Yoga Pavilion) → take the right-side path, turn north, then left into Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Stalls → Puppet Show → Mime Show → Stage Show → directly to Main Gate Dispersal.
- **Red:** Main Gate → Registration Desk (AB 2 Lobby) → Stage Show → Yoga Pavilion Registration Desk-side path → Art Gallery Walk → Thrift Store → Live Music → Simulation Area → Food Stalls → Puppet Show → Mime Show → directly to South Driveway Dispersal.
- **Blue:** Main Gate → separate Registration Desk / child handover point on the Stage Show-side path → Live Music → Simulation Area → Thrift Store → Art Gallery Walk → Food Stalls → Puppet Show → Mime Show → Stage Show → directly to Main Gate Dispersal.

Puppet Show and Mime Show remain one combined activity stop in the itinerary, while the route passes their separate physical venues. Puppet Show is in the upper-middle part of the Old Academic Block; Mime Show is on the Football Field.

## Old Academic Block

The route enters and exits the Old Academic Block through its **central gate**, not the side courtyard gate. Food Stalls are in the lower-middle courtyard. The VR Room pin is at the bottom-right corner inside the Old Academic Block.

## Pointer and arrows

- A decorative pointer and three small arrows continuously travel along the highlighted path.
- Animation is paced by route distance and deliberately slowed so the pointer keeps a steady speed through gates and straight corridors.
- There is no GPS or live-person tracking.
- Map remains a fixed, flat 2D view: no 3D, dragging, panning or zooming.

## Automated checks

GitHub Actions renders every route 100 times and validates the ordered path points, Main Gate start, Registration Desk, Yoga-side turns, central Old Block gate, venue coordinates, direct dispersal ending, slow pointer and animation markup.
