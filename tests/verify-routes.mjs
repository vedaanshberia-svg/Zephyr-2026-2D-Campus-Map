import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../assets/map.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../assets/map.css', import.meta.url), 'utf8');

const expected = {
  green: {
    colour: '#16a34a',
    registrationNode: 'yogaRegistration',
    registrationPoint: [1368,452],
    sequence: ['art','thrift','live','simulation','food','mimePuppet','stage','gateDispersal'],
    required: ['yogaRightMid','regGardenConnector','yogaRightNorth','bambooRightNorth','artWalk','thriftVenue','liveMusicVenue','simulationVenue','foodStalls','puppetVenue','mimeVenue','stageVenue','oldBlockCentralGate','oldBlockInteriorWalkway'],
    entryPrefix: ['gate','fc','pitchE','pitchNE','pitchN','pitchNW','artNE','yogaRightNorth','yogaRightMid','regGardenConnector','yogaRegistration'],
    gardenTurn: ['yogaRegistration','regGardenConnector','yogaRightMid','yogaRightNorth','bambooRightNorth','artWalk'],
    finalPath: ['stageVenue','Gent','newCorner','southCorner','s2','pitchSE','pitchE','fc']
  },
  red: {
    colour: '#dc2626',
    registrationNode: 'regRed',
    registrationPoint: [560,542],
    sequence: ['stage','art','thrift','live','simulation','food','mimePuppet','redDispersal'],
    required: ['regRed','stageVenue','yogaRegistration','regGardenConnector','yogaRightMid','yogaRightNorth','bambooRightNorth','artWalk','thriftVenue','liveMusicVenue','simulationVenue','foodStalls','puppetVenue','mimeVenue','oldBlockCentralGate','oldBlockInteriorWalkway'],
    entryPrefix: ['gate','fc','pitchE','pitchNE','pitchN','pitchNW','artNE','yogaRightNorth','yogaRightMid','yogaRightSouth','postFieldSouth','gsBC','Cent','newDrop','regRed'],
    gardenTurn: ['yogaRegistration','regGardenConnector','yogaRightMid','yogaRightNorth','bambooRightNorth','artWalk'],
    finalPath: ['mimeVenue','pitchE','pitchSE','s2','redDispersalVenue']
  },
  blue: {
    colour: '#2563eb',
    registrationNode: 'newCorner',
    registrationPoint: [674,665],
    sequence: ['live','simulation','thrift','art','food','mimePuppet','stage','gateDispersal'],
    required: ['liveMusicVenue','simulationVenue','thriftVenue','yogaRightMid','regGardenConnector','artWalk','foodStalls','puppetVenue','mimeVenue','stageVenue','oldBlockCentralGate','oldBlockInteriorWalkway'],
    entryPrefix: ['gate','fc','pitchE','pitchSE','pitchSW','pitchW','yogaRightSouth','postFieldSouth','gsBC','Cent','newDrop','newCorner'],
    gardenTurn: ['artWalk','artGardenNorth','artWalk','bambooRightNorth','yogaRightNorth','yogaRightMid','regGardenConnector','yogaRegistration'],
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

function indexOfSequence(routeNodes, sequence, route) {
  const start = routeNodes.findIndex((node,index) =>
    sequence.every((value,offset) => routeNodes[index+offset] === value)
  );
  assert.ok(start >= 0, route + ': required ordered sequence missing: ' + sequence.join(' → '));
  return start;
}

for (let repeat = 0; repeat < 100; repeat += 1) {
  for (const [route, expectation] of Object.entries(expected)) {
    const { check, svg } = render(route);
    assert.ok(check, route + ': route diagnostics missing');
    assert.equal(check.routeMode, route);
    assert.equal(check.routeColour, expectation.colour);
    assert.equal(check.entryNode, 'gate');
    assert.deepEqual(Array.from(check.routeStart), [1925,542], route + ': route must start at Main Gate');
    assert.equal(check.registrationNode, expectation.registrationNode);
    assert.deepEqual(Array.from(check.registrationPoint), expectation.registrationPoint);
    assert.equal(check.allStopsConnected, true, route + ': broken walkway legs: ' + Array.from(check.missingLegs).join(', '));
    assert.deepEqual(Array.from(check.missingLegs), []);
    assert.deepEqual(Array.from(check.sequence), expectation.sequence);
    assert.deepEqual(Array.from(check.visitedStops), expectation.sequence);

    const nodeIds = Array.from(check.routeNodeIds);
    for (const required of expectation.required) {
      assert.ok(nodeIds.includes(required), route + ': missing required path node ' + required);
    }
    indexOfSequence(nodeIds,expectation.entryPrefix,route);
    indexOfSequence(nodeIds,expectation.gardenTurn,route);

    const oldBlockEntries = nodeIds.reduce((out,node,index) => node === 'oldBlockCentralGate' ? [...out,index] : out,[]);
    assert.equal(oldBlockEntries.length,2,route + ': Old Block route must enter and exit through the central gate exactly once each');
    assert.ok(oldBlockEntries[0] < nodeIds.indexOf('foodStalls'),route + ': central entry must precede Food Stalls');
    assert.ok(oldBlockEntries[0] < nodeIds.indexOf('puppetVenue'),route + ': central entry must precede Puppet Show');
    assert.ok(oldBlockEntries[1] > nodeIds.indexOf('puppetVenue'),route + ': the route must exit through the central gate after Puppet Show');

    for (const forbidden of ['Aent','Ain','Ayard','Afront','oldBlockEastDoor','courtW','oldFrontAve']) {
      assert.ok(!nodeIds.includes(forbidden),route+': route used blocked secondary entrance node '+forbidden);
    }

    const finalIndex = nodeIds.lastIndexOf(expectation.finalPath[0]);
    assert.ok(finalIndex >= 0,route+': final activity missing');
    assert.deepEqual(nodeIds.slice(finalIndex,finalIndex+expectation.finalPath.length),expectation.finalPath,
      route+': final activity should follow its direct dispersal path');

    assert.ok(check.routeLength>0);
    assert.ok(check.animationDurationSeconds>=120);
    assert.ok(check.routeLength/check.animationDurationSeconds<=42.1);

    assert.ok(svg.includes('MAIN GATE'),route+': Main Gate marker missing');
    assert.ok(svg.includes('Registration Desk'),route+': Registration Desk label missing');
    assert.ok(svg.includes('Art Gallery Walk'),route+': Art Gallery Walk marker missing');
    assert.ok(svg.includes('Food Stalls'),route+': Food Stalls marker missing');
    assert.ok(svg.includes('Puppet Show'),route+': Puppet Show marker missing');
    assert.ok(svg.includes('Mime Show'),route+': Mime Show marker missing');
    assert.ok(svg.includes('VR Room'),route+': VR Room marker missing');
    assert.ok(svg.includes('old-block-central-gate'),route+': central gate marker missing');
    assert.ok(svg.includes('CENTRAL MAIN ENTRY'),route+': central gate label missing');
    assert.ok(svg.includes('secondary-gate-closed'),route+': secondary gate should be visibly blocked');
    assert.ok(svg.includes('secondary-gate-cross'),route+': secondary gate closure barrier missing');
    assert.ok(svg.includes('id="walkingRoutePath"'));
    assert.equal((svg.match(/class="flow-arrow"/g)||[]).length,3);
    assert.ok(svg.includes('class="moving-route-pointer"'));
    assert.equal((svg.match(/<animateMotion/g)||[]).length,4);
    assert.equal((svg.match(/calcMode="paced"/g)||[]).length,4);
    assert.ok(svg.includes('class="route-flow"'));
    assert.ok(!svg.includes('side-portico'));
    assert.ok(!svg.includes('truck-orange')&&!svg.includes('truck-blue'));
  }
}

assert.ok(source.includes("oldBlockCentralGate:[405,485]"));
assert.ok(source.includes("pinMarkup('VR Room',480,460"));
assert.ok(source.includes("art:{name:'Art Gallery Walk',node:'yogaRightMid',pin:[1446,446]"));
assert.ok(source.includes("oldBlockCentralGateMarkup"));
assert.ok(!source.includes("oldBlockEastDoor"));
assert.ok(!source.includes("'Aent'"));
assert.ok(!source.includes("'Ain'"));
assert.ok(!source.includes("'Ayard'"));
assert.ok(!source.includes("side-portico"));
assert.ok(css.includes(".secondary-gate-closed .secondary-gate-cross"));
assert.ok(css.includes("animation:route-flow 4.5s linear infinite"));
for (const forbidden of [
  "navigator.geolocation","watchPosition","getCurrentPosition","google.maps",
  "WebGLRenderer","OrbitControls","pointerdown","pointermove","wheel",
  "zoomIn","zoomOut","setPointerCapture"
]) assert.ok(!source.includes(forbidden),"Forbidden map feature found: "+forbidden);
console.log('Passed 300 route renders: one central Old Block entry/exit, blocked side gate, Red/Green garden turn, exact route order, and 2D static-map checks.');
