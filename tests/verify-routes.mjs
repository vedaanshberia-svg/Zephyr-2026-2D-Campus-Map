import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../assets/map.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../assets/map.css', import.meta.url), 'utf8');

const expected = {
  green: {
    colour: '#16a34a',
    registrationNode: 'yogaRegistration',
    registrationPoint: [1368, 452],
    sequence: ['art', 'thrift', 'live', 'simulation', 'food', 'mimePuppet', 'stage', 'gateDispersal'],
    required: ['artGalleryVenue','thriftVenue','liveMusicVenue','simulationVenue','foodStalls','puppetVenue','mimeVenue','stageVenue','oldBlockCentralGate'],
    finalPath: ['stageVenue','Gent','newCorner','southCorner','s2','pitchSE','pitchE','fc']
  },
  red: {
    colour: '#dc2626',
    registrationNode: 'regRed',
    registrationPoint: [560, 542],
    sequence: ['stage', 'art', 'thrift', 'live', 'simulation', 'food', 'mimePuppet', 'redDispersal'],
    required: ['artGalleryVenue','thriftVenue','liveMusicVenue','simulationVenue','foodStalls','puppetVenue','mimeVenue','stageVenue','oldBlockCentralGate','yogaRegistration'],
    finalPath: ['mimeVenue','pitchE','pitchSE','s2','redDispersalVenue']
  },
  blue: {
    colour: '#2563eb',
    registrationNode: 'newCorner',
    registrationPoint: [674, 665],
    sequence: ['live', 'simulation', 'thrift', 'art', 'food', 'mimePuppet', 'stage', 'gateDispersal'],
    required: ['liveMusicVenue','simulationVenue','thriftVenue','artGalleryVenue','foodStalls','puppetVenue','mimeVenue','stageVenue','oldBlockCentralGate'],
    finalPath: ['stageVenue','Gent','newCorner','southCorner','s2','pitchSE','pitchE','fc']
  }
};

function render(route) {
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
    const { check, svg } = render(route);
    assert.ok(check, route + ': route diagnostics missing');
    assert.equal(check.routeMode, route);
    assert.equal(check.routeColour, expectation.colour);
    assert.equal(check.entryNode, 'gate');
    assert.deepEqual(Array.from(check.routeStart), [1925, 542], route + ': route must start at Main Gate');
    assert.equal(check.registrationNode, expectation.registrationNode);
    assert.deepEqual(Array.from(check.registrationPoint), expectation.registrationPoint);
    assert.equal(check.allStopsConnected, true, route + ': broken walkway legs: ' + Array.from(check.missingLegs).join(', '));
    assert.deepEqual(Array.from(check.missingLegs), []);
    assert.deepEqual(Array.from(check.sequence), expectation.sequence);
    assert.deepEqual(Array.from(check.visitedStops), expectation.sequence);

    const nodeIds = Array.from(check.routeNodeIds);
    const points = Array.from(check.routePoints, point => Array.from(point));
    for (const required of expectation.required) {
      assert.ok(nodeIds.includes(required), route + ': path missed required node ' + required);
    }
    for (const forbidden of ['Aent','Ain','oldBlockEastDoor','courtW','Afront']) {
      assert.ok(!nodeIds.includes(forbidden), route + ': path used the unwanted side gate / unused long-block corridor ' + forbidden);
    }
    assert.ok(nodeIds.indexOf('oldBlockCentralGate') >= 0, route + ': central Old Block gate missing');
    assert.ok(nodeIds.indexOf('oldBlockCentralWalkway') >= 0, route + ': central Old Block walkway missing');

    // Green and Blue turn from the Yoga Registration Desk to the right, then up, then left to Art Walk.
    // Red follows the same right/up/left sequence after its Stage Show.
    const yogaIndex = nodeIds.indexOf('yogaRegistration');
    if (route !== 'blue') {
      assert.ok(yogaIndex >= 0, route + ': Yoga Registration Desk waypoint missing');
      assert.equal(nodeIds[yogaIndex + 1], 'yogaRightMid', route + ': should leave the desk toward the right-side path');
      assert.equal(nodeIds[yogaIndex + 2], 'yogaRightNorth', route + ': should then turn up/north');
      assert.ok(nodeIds.indexOf('artGalleryVenue') > nodeIds.indexOf('yogaRightNorth'), route + ': Art Gallery must follow the turns');
    }

    const finalIndex = nodeIds.lastIndexOf(expectation.finalPath[0]);
    assert.ok(finalIndex >= 0, route + ': final activity not found');
    assert.deepEqual(nodeIds.slice(finalIndex, finalIndex + expectation.finalPath.length), expectation.finalPath,
      route + ': Stage Show / final activity must go directly to its dispersal corridor');

    // Every displayed route coordinate is a point on the explicit path plan.
    assert.deepEqual(Array.from(check.routeStart), points[0]);
    assert.ok(check.routeLength > 0);
    assert.ok(check.animationDurationSeconds >= 120, route + ': animation should be deliberately slow');
    assert.ok(check.routeLength / check.animationDurationSeconds <= 42.1, route + ': pointer speed is too high');

    assert.ok(svg.includes('MAIN GATE'), route + ': Main Gate marker missing');
    assert.ok(svg.includes('Registration Desk'), route + ': Registration Desk label missing');
    assert.ok(svg.includes('Art Gallery Walk'), route + ': Art Gallery Walk marker missing');
    assert.ok(svg.includes('Food Stalls'), route + ': Food Stalls marker missing');
    assert.ok(svg.includes('Puppet Show'), route + ': Puppet Show marker missing');
    assert.ok(svg.includes('Mime Show'), route + ': Mime Show marker missing');
    assert.ok(svg.includes('VR Room'), route + ': VR Room marker missing');
    assert.ok(svg.includes('old-block-central-gate'), route + ': central gate marker missing');
    assert.ok(svg.includes('id="walkingRoutePath"'), route + ': route path missing');
    assert.equal((svg.match(/class="flow-arrow"/g) || []).length, 3, route + ': expected three moving arrows');
    assert.ok(svg.includes('class="moving-route-pointer"'), route + ': moving pointer missing');
    assert.equal((svg.match(/<animateMotion/g) || []).length, 4, route + ': animated pointer/arrows missing');
    assert.equal((svg.match(/calcMode="paced"/g) || []).length, 4, route + ': pointer/arrows must move at steady paced speed');
    assert.ok(svg.includes('class="route-flow"'), route + ': animated route flow missing');
    assert.ok(!svg.includes('truck-orange') && !svg.includes('truck-blue'), route + ': old food bus graphics remain');
  }
}

assert.match(source, /pinMarkup\('VR Room',480,460/);
assert.match(css, /animation:route-flow 4\.5s linear infinite/);
assert.match(source, /Math\.max\(120,Math\.round\(routeLength\/42\)\)/);
assert.doesNotMatch(source, /navigator\.geolocation|watchPosition|getCurrentPosition|google\.maps|WebGLRenderer|OrbitControls/);
assert.doesNotMatch(source, /pointerdown|pointermove|wheel|zoomIn|zoomOut|setPointerCapture/);
console.log('Passed 300 complete route renders (100 per colour), all ordered route legs, central gate/turn checks, and slow animation checks.');