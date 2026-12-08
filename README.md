# Zephyr 2026 — Fixed 2D Campus Maps

A standalone, static top-down campus map with separate Green, Red and Blue routes.

## URLs

- Landing page: `/`
- Green map: `/group-a/`
- Red map: `/group-b/`
- Blue map: `/group-c/`

## Shared Green and Red route

Green and Red now follow the **exact same ordered walkway and destination sequence**. Only the route colour and animated pointer colour differ: Green uses `#16A34A`; Red uses `#DC2626`.

1. Main Gate → right-side campus path → Yoga Pavilion Registration Desk
2. Through the Yoga Pavilion → right turn → left across the garden connector → Art Gallery Walk
3. Thrift Store → Live Music → Simulation Area
4. Enter the Old Academic Block through its central main gate → Food Court
5. Exit through the same central gate → Mime Show on the Football Field
6. Return through that same central gate → Puppet Show inside the Old Academic Block
7. Exit through the central main gate → New Building Registration
8. Follow the south-side path to the Dispersal Area beside the Main Gate approach

The Mime Show is outside the Old Academic Block and the Puppet Show is inside it. Therefore, the route leaves and re-enters the Old Academic Block using the **central main gate only**. The secondary east-side gate remains visibly closed and is not included in the pedestrian graph.

The New Building Registration and entrance-side Dispersal Area are both displayed as stops on the shared Green/Red route. The separate Red Registration Desk detour and Red-only dispersal location are not used on these maps.

## Other map locations and animation

- The Art Gallery Walk marker remains on the Yoga Pavilion's right-side path, and the route continues left through the garden connector.
- The VR Room marker remains at the bottom-right corner inside the Old Academic Block.
- A decorative pointer and three small arrows move continuously along each route. They are not GPS or live-person tracking.
- The map is fixed, flat 2D, with no drag, pan, zoom, 3D camera or timing logic.
- Blue retains its separate route and registration behaviour.

## Automated validation

GitHub Actions renders each map 100 times and checks the shared Green/Red waypoint sequence, route connectivity, destination order, central-only Old Academic Block access, registration and dispersal stops, venue coordinates, animation, and removal of GPS and map controls.
