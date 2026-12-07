import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../assets/map.js', import.meta.url), 'utf8');

const expected = {
  green: {
    colour: '#16a34a',
    registrationNode: 'yogaRightMid',
    registrationPoint: [1368, 452],
    sequence: ['art', 'thrift', 'live', 'simulation', 'food', 'mimePuppet', 'stage', 'gateDispersal'],
    requiredPoints: [[1047,446], [782,255], [875,456], [690,456], [285,445], [285,215], [1659,527], [536.5,700]]
  },
  red: {
    colour: '#dc2626',
    registrationNode: 'regRed',
    registrationPoint: [560, 542],
    sequence: ['stage', 'art', 'thrift', 'live', 'simulation', 'food', 'mimePuppet', 'redDispersal'],
    requiredPoints: [[1446,542], [1368,452], [1047,446], [782,255], [875,456], [690,456], [285,445], [285,215], [1659,527], [536.5,700], [1020,760]]
  },
  blue: {
    colour: '#2563eb',
    registrationNode: 'newCorner',
    registrationPoint: [674, 665],
    sequence: ['live', 'simulation', 'thrift', 'art', 'food', 'mimePuppet', 'stage', 'gateDispersal'],
    requiredPoints: [[875,456], [690,456], [782,255], [1047,446], [285,445], [285,215], [1659,527], [536.5,700]]
  }
};

function runMap(route) {
  const mount = { innerHTML: '' };
  const window = {};
  const document = {
    body: { dataset: { route } },
    getElementById(id) { return id === 'mapMount' ? mount : null; }
  };
  runInNewContext(source, { document, window }, { timeout: 2000 });
  return { check: window.__ZEPHYR_2D_MAP_CHECK__, svg: mount.innerHTML };
}

for (let repeat = 0; repeat < 100; repeat += 1) {
  for (const [route, expectation] of Object.entries(expected)) {
    const result = runMap(route);
    const check = result.check;
    const svg = result.svg;

    assert.ok(check, route + ': diagnostics were not created');
    assert.equal(check.routeMode, route);
    assert.equal(check.routeColour, expectation.colour);
    assert.equal(check.entryNode, 'gate');
    assert.deepEqual(Array.from(check.routeStart), [1925, 542], route + ': route must start at Main Gate');
    assert.equal(check.registrationNode, expectation.registrationNode);
    assert.deepEqual(Array.from(check.registrationPoint), expectation.registrationPoint);
    assert.equal(check.allStopsConnected, true, route + ': route has missing path legs');
    assert.deepEqual(Array.from(check.missingLegs), []);
    assert.deepEqual(Array.from(check.sequence), expectation.sequence);
    assert.deepEqual(Array.from(check.visitedStops), expectation.sequence);

    const actualPoints = Array.from(check.routePoints, point => Array.from(point));
    for (const requiredPoint of expectation.requiredPoints) {
      assert.ok(
        actualPoints.some(point => point.length === 2 &&
          Math.abs(point[0] - requiredPoint[0]) < 0.6 &&
          Math.abs(point[1] - requiredPoint[1]) < 0.6),
        route + ': route did not pass through venue / walkway point ' + requiredPoint.join(',')
      );
    }

    assert.ok(svg.includes('MAIN GATE'), route + ': Main Gate label missing');
    assert.ok(svg.includes('Registration Desk'), route + ': Registration Desk label missing');
    assert.ok(svg.includes('Art Gallery Walk'), route + ': Art Gallery Walk marker missing');
    assert.ok(svg.includes('Food Stalls'), route + ': Food Stalls marker missing');
    assert.ok(svg.includes('Puppet Show'), route + ': Puppet Show marker missing');
    assert.ok(svg.includes('Mime Show'), route + ': Mime Show marker missing');
    assert.ok(svg.includes('VR Room'), route + ': VR Room marker missing');
    assert.ok(svg.includes('id="walkingRoutePath"'), route + ': route path missing');
    assert.equal((svg.match(/class="flow-arrow"/g) || []).length, 3, route + ': expected three moving arrows');
    assert.ok(svg.includes('class="moving-route-pointer"'), route + ': moving pointer missing');
    assert.equal((svg.match(/<animateMotion/g) || []).length, 4, route + ': continuous pointer / arrow motion missing');
    assert.ok(svg.includes('class="route-flow"'), route + ': animated route flow missing');
    assert.ok(!svg.includes('truck-orange') && !svg.includes('truck-blue'), route + ': food-bus graphics remain');
  }
}

assert.doesNotMatch(source, /navigator\.geolocation|watchPosition|getCurrentPosition|google\.maps|WebGLRenderer|OrbitControls/);
assert.doesNotMatch(source, /pointerdown|pointermove|wheel|zoomIn|zoomOut|setPointerCapture/);
console.log('Passed 300 complete route renders (100 per colour), venue-coordinate checks, and static-map safety checks.');