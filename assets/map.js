(() => {
  'use strict';

  const routeMode = document.body.dataset.route || 'green';
  const routeColours = { green: '#16a34a', red: '#dc2626', blue: '#2563eb' };
  const routeColour = routeColours[routeMode] || routeColours.green;
  const nodes = {
    gate:[1925,542],fc:[1865,542],pitchE:[1832,542],pitchNE:[1832,294],pitchN:[1658,294],pitchNW:[1462,294],artNE:[1446,294],pitchSW:[1462,760],pitchW:[1462,542],
    postFieldSouth:[1365,542],yogaRightSouth:[1446,542],yogaRightMid:[1446,446],regGardenConnector:[1408,446],yogaRegistration:[1368,452],yogaRightNorth:[1446,362],
    artWalk:[1047,362],artGardenNorth:[1047,378],bambooRightNorth:[1274,362],bambooRightMid:[1274,446],
    gnB:[1005,362],gnBCourt:[1005,344],thriftEast:[875,344],thriftEnt:[790,344],thriftVenue:[782,255],
    simMid:[690,444],simulationVenue:[690,456],cementBridge:[790,444],liveMusicMid:[875,444],liveMusicVenue:[875,456],cementN:[532,444],cementE:[935,444],
    Dent:[1365,580],gsBC:[1095,542],Cent:[935,542],darkRoomEnt:[935,592],newDrop:[674,542],regRed:[560,542],oldRightAve:[532,542],simPathway:[480,542],mimeVenue:[1659,527],
    oldYardCenter:[285,330],oldBlockCentralGate:[405,485],oldBlockCentralWalkway:[405,542],oldBlockInteriorWalkway:[405,445],oldBlockCourtyardSouth:[345,405],
    puppetAccess:[285,255],puppetVenue:[285,215],foodAccess:[285,405],foodStalls:[285,445],
    newCorner:[674,665],Gent:[654,665],stageVenue:[536.5,700],southCorner:[674,760],s2:[935,760],redDispersalVenue:[1020,760],s1:[1365,760],pitchSE:[1832,760]
  };

  // The same campus walkway graph and one-way pedestrian restrictions as the original map.
  const edges = [
    ['gate','fc'],['fc','pitchE'],['pitchE','pitchNE'],['pitchNE','pitchN'],['pitchN','pitchNW'],['pitchNW','artNE'],
    ['artNE','yogaRightNorth'],['pitchNW','pitchW'],['pitchW','yogaRightSouth'],
    ['yogaRightNorth','yogaRightMid'],['yogaRightMid','regGardenConnector'],['regGardenConnector','yogaRegistration'],
    ['yogaRightMid','yogaRightSouth'],['yogaRightSouth','postFieldSouth'],['postFieldSouth','Dent'],['postFieldSouth','gsBC'],
    ['yogaRightNorth','bambooRightNorth'],['bambooRightNorth','bambooRightMid'],['bambooRightNorth','artWalk'],['artWalk','artGardenNorth'],['artWalk','gnB'],
    ['gnB','gnBCourt'],['gnBCourt','thriftEast'],['thriftEast','thriftEnt'],['thriftEnt','thriftVenue'],
    ['thriftEnt','cementBridge'],['thriftEast','liveMusicMid'],
    ['gsBC','Cent'],['Cent','darkRoomEnt'],['Cent','newDrop'],['newDrop','regRed'],['regRed','oldRightAve'],['oldRightAve','simPathway'],
    ['oldRightAve','oldBlockCentralWalkway'],['oldBlockCentralWalkway','oldBlockCentralGate'],['oldBlockCentralGate','oldBlockInteriorWalkway'],
    ['oldBlockInteriorWalkway','oldBlockCourtyardSouth'],['oldBlockCourtyardSouth','foodAccess'],['foodAccess','foodStalls'],
    ['oldBlockCourtyardSouth','oldYardCenter'],['oldYardCenter','puppetAccess'],['puppetAccess','puppetVenue'],
    ['cementN','oldRightAve'],['cementN','simMid'],['simMid','simulationVenue'],['simMid','cementBridge'],
    ['simulationVenue','cementBridge'],['cementBridge','liveMusicMid'],['liveMusicMid','liveMusicVenue'],['liveMusicMid','cementE'],['cementE','Cent'],
    ['newDrop','newCorner'],['newCorner','Gent'],['Gent','stageVenue'],['newCorner','southCorner'],['southCorner','s2'],
    ['s2','redDispersalVenue'],['s2','pitchSE'],['pitchSW','pitchW'],['pitchSW','pitchSE'],['pitchSE','pitchE'],['pitchE','mimeVenue']
  ];
  // A closed secondary entrance is not part of the pedestrian graph.
  const blocked = new Set(['pitchSW->s1']);
  const graph = Object.fromEntries(Object.keys(nodes).map(id => [id, []]));
  edges.forEach(([a,b]) => {
    const weight = Math.hypot(nodes[a][0]-nodes[b][0], nodes[a][1]-nodes[b][1]);
    if (!blocked.has(a+'->'+b)) graph[a].push({to:b,weight});
    if (!blocked.has(b+'->'+a)) graph[b].push({to:a,weight});
  });

  const places = {
    art:{name:'Art Gallery Walk',node:'yogaRightMid',pin:[1446,446],label:[1472,418]},
    thrift:{name:'Thrift Store',node:'thriftVenue',pin:[782,255],label:[806,229]},
    live:{name:'Live Music',node:'liveMusicVenue',pin:[875,456],label:[900,430]},
    simulation:{name:'Simulation Area',node:'simulationVenue',pin:[690,456],label:[602,430]},
    food:{name:'Food Stalls',node:'foodStalls',pin:[285,445],label:[307,470]},
    mime:{name:'Mime & Puppet Show',sub:'Mime Show',node:'mimeVenue',pin:[1659,527],label:[1682,500]},
    puppet:{name:'Mime & Puppet Show',sub:'Puppet Show',node:'puppetVenue',pin:[285,215],label:[308,205]},
    mimePuppet:{stops:['puppet','mime']},
    stage:{name:'Stage Show',sub:'Auditorium',node:'stageVenue',pin:[536.5,700],label:[558,666]},
    gateDispersal:{name:'Dispersal Area',node:'fc',pin:[1865,542],label:[1680,584]},
    redDispersal:{name:'Dispersal Area',node:'redDispersalVenue',pin:[1020,760],label:[1044,784]}
  };

  const groups = {
    green:{
      entryNode:'gate',
      registration:{node:'yogaRegistration',pin:[1368,452],label:[1190,510],name:'Registration Desk',sub:''},
      sequence:['art','thrift','live','simulation','food','mimePuppet','stage','gateDispersal'],
      routePlan:[
        'gate','fc','pitchE','pitchNE','pitchN','pitchNW','artNE','yogaRightNorth','yogaRightMid','regGardenConnector','yogaRegistration',
        'regGardenConnector','yogaRightMid','yogaRightNorth','bambooRightNorth','artWalk','artGardenNorth',
        'artGardenNorth','artWalk','gnB','gnBCourt','thriftEast','thriftEnt','thriftVenue',
        'thriftVenue','thriftEnt','thriftEast','liveMusicMid','liveMusicVenue',
        'liveMusicVenue','liveMusicMid','cementBridge','simMid','simulationVenue',
        'simulationVenue','simMid','cementN','oldRightAve','oldBlockCentralWalkway','oldBlockCentralGate','oldBlockInteriorWalkway','oldBlockCourtyardSouth','foodAccess','foodStalls',
        'foodStalls','foodAccess','oldBlockCourtyardSouth','oldYardCenter','puppetAccess','puppetVenue',
        'puppetVenue','puppetAccess','oldYardCenter','oldBlockCourtyardSouth','oldBlockInteriorWalkway','oldBlockCentralGate','oldBlockCentralWalkway','oldRightAve',
        'newDrop','Cent','gsBC','postFieldSouth','yogaRightSouth','pitchW','pitchNW','pitchN','pitchNE','pitchE','mimeVenue',
        'mimeVenue','pitchE','pitchSE','pitchSW','pitchW','yogaRightSouth','postFieldSouth','gsBC','Cent','newDrop','newCorner','Gent','stageVenue',
        'stageVenue','Gent','newCorner','southCorner','s2','pitchSE','pitchE','fc'
      ]
    },
    red:{
      entryNode:'gate',
      registration:{node:'regRed',pin:[560,542],label:[582,574],name:'Registration Desk',sub:'AB 2 Lobby'},
      sequence:['stage','art','thrift','live','simulation','food','mimePuppet','redDispersal'],
      routePlan:[
        'gate','fc','pitchE','pitchNE','pitchN','pitchNW','artNE','yogaRightNorth','yogaRightMid','yogaRightSouth','postFieldSouth','gsBC','Cent','newDrop','regRed',
        'regRed','newDrop','newCorner','Gent','stageVenue',
        'stageVenue','Gent','newCorner','newDrop','Cent','gsBC','postFieldSouth','yogaRightSouth','yogaRightMid','regGardenConnector','yogaRegistration',
        'regGardenConnector','yogaRightMid','yogaRightNorth','bambooRightNorth','artWalk','artGardenNorth',
        'artGardenNorth','artWalk','gnB','gnBCourt','thriftEast','thriftEnt','thriftVenue',
        'thriftVenue','thriftEnt','thriftEast','liveMusicMid','liveMusicVenue',
        'liveMusicVenue','liveMusicMid','cementBridge','simMid','simulationVenue',
        'simulationVenue','simMid','cementN','oldRightAve','oldBlockCentralWalkway','oldBlockCentralGate','oldBlockInteriorWalkway','oldBlockCourtyardSouth','foodAccess','foodStalls',
        'foodStalls','foodAccess','oldBlockCourtyardSouth','oldYardCenter','puppetAccess','puppetVenue',
        'puppetVenue','puppetAccess','oldYardCenter','oldBlockCourtyardSouth','oldBlockInteriorWalkway','oldBlockCentralGate','oldBlockCentralWalkway','oldRightAve',
        'newDrop','Cent','gsBC','postFieldSouth','yogaRightSouth','pitchW','pitchNW','pitchN','pitchNE','pitchE','mimeVenue',
        'mimeVenue','pitchE','pitchSE','s2','redDispersalVenue'
      ]
    },
    blue:{
      entryNode:'gate',
      registration:{node:'newCorner',pin:[674,665],label:[698,640],name:'Registration Desk',sub:'Child handover'},
      sequence:['live','simulation','thrift','art','food','mimePuppet','stage','gateDispersal'],
      routePlan:[
        'gate','fc','pitchE','pitchSE','pitchSW','pitchW','yogaRightSouth','postFieldSouth','gsBC','Cent','newDrop','newCorner',
        'newDrop','Cent','cementE','liveMusicMid','liveMusicVenue',
        'liveMusicVenue','liveMusicMid','cementBridge','simMid','simulationVenue',
        'simulationVenue','simMid','cementBridge','thriftEnt','thriftVenue',
        'thriftVenue','thriftEnt','thriftEast','gnBCourt','gnB','artWalk','artGardenNorth','bambooRightNorth','yogaRightNorth','yogaRightMid','regGardenConnector','yogaRegistration',
        'yogaRegistration','regGardenConnector','yogaRightMid','yogaRightNorth','bambooRightNorth','artWalk',
        'artWalk','gnB','gnBCourt','thriftEast',
        'thriftEnt','cementBridge','simulationVenue',
        'simulationVenue','simMid','cementN','oldRightAve','oldBlockCentralWalkway','oldBlockCentralGate','oldBlockInteriorWalkway','oldBlockCourtyardSouth','foodAccess','foodStalls',
        'foodStalls','foodAccess','oldBlockCourtyardSouth','oldYardCenter','puppetAccess','puppetVenue',
        'puppetVenue','puppetAccess','oldYardCenter','oldBlockCourtyardSouth','oldBlockInteriorWalkway','oldBlockCentralGate','oldBlockCentralWalkway','oldRightAve',
        'newDrop','Cent','gsBC','postFieldSouth','yogaRightSouth','pitchW','pitchNW','pitchN','pitchNE','pitchE','mimeVenue',
        'mimeVenue','pitchE','pitchSE','pitchSW','pitchW','yogaRightSouth','postFieldSouth','gsBC','Cent','newDrop','newCorner','Gent','stageVenue',
        'stageVenue','Gent','newCorner','southCorner','s2','pitchSE','pitchE','fc'
      ]
    }
  };
  const settings = groups[routeMode] || groups.green;

  function shortestPath(start,end) {
    if (!graph[start] || !graph[end]) return null;
    const distance = Object.fromEntries(Object.keys(nodes).map(id => [id,Infinity]));
    const previous = {};
    const visited = new Set();
    distance[start] = 0;
    while (true) {
      let current = null;
      let best = Infinity;
      Object.keys(nodes).forEach(id => {
        if (!visited.has(id) && distance[id] < best) { current = id; best = distance[id]; }
      });
      if (current === null || current === end) break;
      visited.add(current);
      graph[current].forEach(edge => {
        const candidate = distance[current] + edge.weight;
        if (!visited.has(edge.to) && candidate < distance[edge.to]) {
          distance[edge.to] = candidate;
          previous[edge.to] = current;
        }
      });
    }
    if (!Number.isFinite(distance[end])) return null;
    const path = [end];
    let cursor = end;
    while (cursor !== start) {
      cursor = previous[cursor];
      if (!cursor) return null;
      path.unshift(cursor);
    }
    return path;
  }

  function buildRoute() {
    const routeNodeIds = settings.routePlan.slice();
    const points = [];
    const missingLegs = [];
    const visitedStops = settings.sequence.slice();

    routeNodeIds.forEach((nodeId,index) => {
      const point = nodes[nodeId];
      if (!point) {
        missingLegs.push('Missing route node: '+nodeId+' at position '+index);
        return;
      }
      if (index > 0) {
        const previousNodeId = routeNodeIds[index-1];
        const connected = (graph[previousNodeId] || []).some(edge => edge.to === nodeId);
        if (!connected) missingLegs.push(previousNodeId+' → '+nodeId);
      }
      const previous = points[points.length-1];
      if (!previous || Math.hypot(previous[0]-point[0],previous[1]-point[1]) > 0.5) {
        points.push(point.slice());
      }
    });

    return {points,missingLegs,visitedStops,routeNodeIds};
  }

  function pathData(points) {
    return points.map((point,index) => (index ? 'L ' : 'M ')+point[0]+' '+point[1]).join(' ');
  }

  const route=buildRoute();
  const routeString=pathData(route.points);
  const routeLength = route.points.reduce((total,point,index) => {
    if (!index) return total;
    const previous = route.points[index-1];
    return total + Math.hypot(point[0]-previous[0],point[1]-previous[1]);
  },0);
  // Keep the pointer at a steady, deliberately slow speed on long and short path sections alike.
  const animationDurationSeconds = Math.max(120,Math.round(routeLength/42));
  function movingRouteGuides() {
    const third = Math.round(animationDurationSeconds/3);
    const movingArrow = (begin) =>
      '<g class="flow-arrow"><path d="M -9 -6 L 9 0 L -9 6 Z"/><animateMotion dur="'+animationDurationSeconds+'s" calcMode="paced" begin="'+begin+'" repeatCount="indefinite" rotate="auto"><mpath href="#walkingRoutePath" xlink:href="#walkingRoutePath"/></animateMotion></g>';
    return '<g class="moving-route-arrows">'+movingArrow('0s')+movingArrow(third+'s')+movingArrow((third*2)+'s')+'</g>'+
      '<g class="moving-route-pointer"><circle class="pointer-halo" r="30"/><circle class="pointer-core" r="18"/><path class="pointer-arrow" d="M -8 -12 L 17 0 L -8 12 L -3 0 Z"/><animateMotion dur="'+animationDurationSeconds+'s" calcMode="paced" begin="0s" repeatCount="indefinite" rotate="auto"><mpath href="#walkingRoutePath" xlink:href="#walkingRoutePath"/></animateMotion></g>';
  }

  function pinMarkup(name,x,y,labelPoint,sub,isRegistration,isVr) {
    const width=Math.max(112,Math.min(238,name.length*12.5+27));
    const labelHeight=sub?54:36;
    const labelClass=isRegistration?'pin-label-bg registration-label-bg':'pin-label-bg';
    const pinClass=isVr?'place-pin vr-pin':'place-pin';
    const icon=isVr?'V':isRegistration?'R':name==='Main Gate'?'G':name==='Thrift Store'?'T':name==='Live Music'?'♫':name==='Simulation Area'?'S':name==='Food Stalls'?'F':name==='Mime & Puppet Show'?'M':name==='Mime Show'?'M':name==='Puppet Show'?'P':name==='Stage Show'?'S':name==='Art Gallery Walk'?'A':'D';
    return '<g class="'+pinClass+'" transform="translate('+x+' '+y+')">'+
      '<circle class="pin-halo" r="28"/><circle class="pin-core" r="19"/><text class="pin-icon" y="1">'+icon+'</text>'+
      '<g transform="translate('+(labelPoint[0]-x)+' '+(labelPoint[1]-y)+')">'+
      '<rect class="'+labelClass+'" x="0" y="-26" width="'+width+'" height="'+labelHeight+'" rx="10"/>'+
      '<text class="pin-label" x="11" y="-3">'+name+'</text>'+
      (sub?'<text class="pin-sub-label" x="11" y="17">'+sub+'</text>':'')+
      '</g></g>';
  }

  // Walkway widths follow the original campus graph: 3.4m court lanes,
  // 5.4m Old Block east corridor, 6.2m football-field edge, 10.2m main paths.
  const rightCorridor = new Set(['cementN','oldRightAve','oldBlockCentralWalkway']);
  const courtEdge = new Set(['gnB','gnBCourt','thriftEast','thriftEnt']);
  const pitchEdge = new Set(['pitchE','pitchNE','pitchN','pitchNW','pitchW','pitchSW','artNE','s1']);
  const walkwayMarkup = edges.map(([a,b]) => {
    const p=nodes[a],q=nodes[b],len=Math.hypot(q[0]-p[0],q[1]-p[1]);
    if(len<1)return '';
    const isCourt=courtEdge.has(a)&&courtEdge.has(b);
    const isRight=rightCorridor.has(a)&&rightCorridor.has(b);
    const isPitch=pitchEdge.has(a)&&pitchEdge.has(b);
    const width=isCourt?20:isRight?31:isPitch?36:59;
    return '<path class="walkway-curb" stroke-width="'+(width+8)+'" d="M '+p[0]+' '+p[1]+' L '+q[0]+' '+q[1]+'"/>'+
      '<path class="walkway" stroke-width="'+width+'" d="M '+p[0]+' '+p[1]+' L '+q[0]+' '+q[1]+'"/>';
  }).join('');

  const registrationPin=pinMarkup(settings.registration.name,settings.registration.pin[0],settings.registration.pin[1],settings.registration.label,settings.registration.sub,true,false);
  const gatePin='<g class="main-gate-origin"><circle class="gate-origin-halo" cx="1925" cy="542" r="26"/><circle class="gate-origin-core" cx="1925" cy="542" r="14"/><text x="1870" y="615" class="gate-origin-label">MAIN GATE</text></g>';
  const venuePins=Object.keys(places).filter(id=>route.visitedStops.includes(id) && id!=='mimePuppet').map(id=>{
    const p=places[id];return pinMarkup(p.name,p.pin[0],p.pin[1],p.label,p.sub||'',false,false);
  }).join('');
  const mimePuppetPins=route.visitedStops.includes('mimePuppet')
    ? pinMarkup(places.mime.name,places.mime.pin[0],places.mime.pin[1],places.mime.label,places.mime.sub,false,false)
      + pinMarkup(places.puppet.name,places.puppet.pin[0],places.puppet.pin[1],places.puppet.label,places.puppet.sub,false,false)
    : '';
  const yogaRegistrationPassPin=routeMode==='red'
    ? pinMarkup('Registration Desk',1368,452,[1190,510],'',false,false)
    : '';
  // VR Room is at the bottom-right corner inside the Old Academic Block.
  const vrPin=pinMarkup('VR Room',480,460,[310,478],'',false,true);
  const oldBlockCentralGateMarkup='<g class="old-block-central-gate"><path d="M378 485V461H432V485" class="old-block-gate-frame"/><path d="M389 485V467M421 485V467" class="old-block-gate-leaf"/><text x="337" y="512" class="old-block-gate-label">CENTRAL MAIN ENTRY</text></g>';

  const svg = [
  '<svg id="campusMap" class="map-canvas" viewBox="0 0 1980 900" preserveAspectRatio="xMidYMid meet" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-label="Fixed top-down 2D campus map with animated route arrows and pointer">',
  '<defs>',
    '<pattern id="paverPattern" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" fill="none" stroke="#334155" stroke-width="1.3" opacity=".36"/></pattern>',
    '<pattern id="roofPattern" width="23" height="13" patternUnits="userSpaceOnUse"><path d="M0 0H23M0 7H23" stroke="#f2b7a0" stroke-width="1.1" opacity=".24"/></pattern>',
    '<pattern id="grassPattern" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M5 26l4-7m13 9 3-6m-7-13 3-5" stroke="#b4d5a9" stroke-width="1.5" opacity=".26"/></pattern>',
    '<pattern id="solarPattern" width="22" height="14" patternUnits="userSpaceOnUse"><rect width="22" height="14" fill="#123c60"/><path d="M11 0V14M0 7H22" stroke="#7bb7d4" stroke-width="1"/></pattern>',
    '<filter id="softShadow" x="-30%" y="-30%" width="170%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#020617" flood-opacity=".28"/></filter>',
  '</defs>',
  '<rect class="map-bg" width="1980" height="900"/>',
  '<path class="campus-ground" d="M15 145 H1925 V835 H375 V575 H15 Z"/>',
  '<path class="campus-pavers" d="M15 145 H1925 V835 H375 V575 H15 Z" fill="url(#paverPattern)"/>',

  // Grounds and zones from the original overhead scene.
  '<g class="zones">',
    '<rect class="forecourt" x="1838" y="315" width="84" height="440" rx="5"/>',
    '<rect class="thrift-court" x="596" y="175" width="372" height="160" rx="5"/>',
    '<path class="court-markings" d="M610 190H954V320H610Z M782 190V320 M610 255H954 M782 255m-39 0a39 39 0 1 0 78 0a39 39 0 1 0 -78 0"/>',
    '<rect class="cement-plaza" x="596" y="348" width="372" height="176" rx="3"/>',
    '<path class="plaza-grid" d="M620 348V524M660 348V524M700 348V524M740 348V524M780 348V524M820 348V524M860 348V524M900 348V524M940 348V524M596 388H968M596 428H968M596 468H968M596 508H968"/>',
    '<rect class="garden-outer" x="982" y="378" width="260" height="136" rx="7"/>',
    '<rect class="garden-inner" x="995" y="390" width="234" height="112" rx="5"/>',
    '<rect class="bamboo-garden" x="1000" y="395" width="106" height="102" rx="3"/>',
    '<rect class="wet-garden" x="1117" y="395" width="106" height="102" rx="3"/>',
    '<path d="M1112 378V514" stroke="#72896f" stroke-width="4" stroke-dasharray="7 7"/>',
    '<path class="field-turf" d="M1540 344H1778Q1788 344 1788 356V698Q1788 710 1778 710H1540Q1528 710 1528 698V356Q1528 344 1540 344Z"/>',
    '<path class="field-lines" d="M1540 354H1776V700H1540Z M1540 527H1776 M1658 354V700 M1658 527m-54 0a54 54 0 1 0 108 0a54 54 0 1 0 -108 0"/>',
    '<rect class="south-drive" x="674" y="730" width="725" height="60" rx="4"/>',
    '<path class="parking-lines" d="M705 735V785M746 735V785M787 735V785M828 735V785M869 735V785M910 735V785M951 735V785M992 735V785M1033 735V785M1074 735V785M1115 735V785M1156 735V785M1197 735V785M1238 735V785M1279 735V785M1320 735V785M1361 735V785"/>',
  '</g>',

  // Wide orthogonal walkways are drawn before buildings, just like the original scene.
  '<g class="walkways">'+walkwayMarkup+'</g>',

  // Old Academic Block: six separate roof wings around the open courtyard.
  '<g class="buildings old-block">',
    '<rect class="building-apron" x="47" y="167" width="476" height="326" rx="3"/>',
    '<rect class="terracotta-roof" x="55" y="175" width="460" height="80"/>',
    '<path class="roof-ridge" d="M70 215H500 M70 182H500 M70 248H500"/>',
    '<path class="roof-facets" d="M55 175L285 215L515 175 M55 255L285 215L515 255"/>',
    '<rect class="terracotta-roof" x="55" y="255" width="80" height="150"/>',
    '<path class="roof-ridge" d="M95 263V397"/>',
    '<rect class="terracotta-roof" x="435" y="255" width="80" height="8"/>',
    '<rect class="terracotta-roof" x="435" y="317" width="80" height="88"/>',
    '<path class="roof-ridge" d="M475 322V400"/>',
    '<rect class="terracotta-roof" x="55" y="405" width="323" height="80"/>',
    '<rect class="terracotta-roof" x="432" y="405" width="83" height="80"/>',
    '<path class="roof-ridge" d="M65 445H368 M442 445H505"/>',
    '<path class="roof-facets" d="M55 405L216 445L378 405 M432 405L474 445L515 405"/>',
    '<rect class="courtyard-floor" x="135" y="255" width="300" height="150" rx="1"/>',
    '<rect class="courtyard-walk" x="148" y="267" width="274" height="126" rx="2"/>',
    '<path class="courtyard-lines" d="M148 330H422 M285 267V393"/>',
    '<g class="courtyard-columns"><circle cx="138" cy="258" r="5"/><circle cx="285" cy="258" r="5"/><circle cx="432" cy="258" r="5"/><circle cx="138" cy="402" r="5"/><circle cx="285" cy="402" r="5"/><circle cx="432" cy="402" r="5"/></g>',
    '<g class="food-stall-kiosks"><g class="food-stall" transform="translate(225 447)"><path class="stall-awning" d="M-17 -12H17L13 -2H-13Z"/><path class="stall-counter" d="M-14 -2H14V13H-14Z"/><path class="stall-front" d="M-8 2V12M0 2V12M8 2V12"/></g><g class="food-stall" transform="translate(285 447)"><path class="stall-awning" d="M-17 -12H17L13 -2H-13Z"/><path class="stall-counter" d="M-14 -2H14V13H-14Z"/><path class="stall-front" d="M-8 2V12M0 2V12M8 2V12"/></g><g class="food-stall" transform="translate(345 447)"><path class="stall-awning" d="M-17 -12H17L13 -2H-13Z"/><path class="stall-counter" d="M-14 -2H14V13H-14Z"/><path class="stall-front" d="M-8 2V12M0 2V12M8 2V12"/></g></g>',
    '<rect class="puppet-platform" x="258" y="198" width="54" height="30" rx="3"/><path class="puppet-stage-line" d="M264 207H306M264 221H306"/>',
    '<g class="secondary-gate-closed"><path class="secondary-gate-wall" d="M515 307V353"/><path class="secondary-gate-cross" d="M507 313L523 347M523 313L507 347"/><text class="secondary-gate-label" x="531" y="338">CLOSED</text></g>',
  '</g>',

  // Academic wings and stage-show hall.
  '<g class="buildings">',
    '<g class="terracotta-building"><rect x="985" y="195" width="360" height="120" rx="2"/><path class="roof-facets" d="M985 195L1165 255L1345 195 M985 315L1165 255L1345 315"/><path class="roof-ridge" d="M1045 255H1285"/><rect class="roof-dormer" x="1154" y="276" width="22" height="15" rx="2"/><rect class="solar-panel" x="1035" y="213" width="116" height="23" rx="2"/><rect class="solar-panel" x="1180" y="213" width="116" height="23" rx="2"/></g>',
    '<g class="terracotta-building"><rect x="720" y="600" width="475" height="110" rx="2"/><path class="roof-facets" d="M720 600L957 655L1195 600 M720 710L957 655L1195 710"/><path class="roof-ridge" d="M790 655H1125"/><rect class="roof-dormer" x="945" y="674" width="24" height="14" rx="2"/></g>',
    '<g class="terracotta-building"><rect x="1245" y="600" width="190" height="110" rx="2"/><path class="roof-facets" d="M1245 600L1340 655L1435 600 M1245 710L1340 655L1435 710"/><path class="roof-ridge" d="M1285 655H1395"/></g>',
    '<g class="stage-hall"><rect class="stage-hall-roof" x="425" y="605" width="223" height="190" rx="4"/><rect class="stage-hall-lawn" x="454" y="628" width="165" height="144" rx="3"/><rect class="stage-hall-atrium" x="482" y="651" width="110" height="98" rx="3"/><path class="stage-hall-lines" d="M482 700H592M536 651V749"/></g>',
    '<g class="yoga-pavilion"><rect class="yoga-deck" x="1316" y="396" width="104" height="112" rx="3"/><rect class="yoga-roof" x="1324" y="404" width="88" height="96" rx="2"/><path class="yoga-roof-line" d="M1368 404V500M1324 452H1412"/><g class="yoga-columns"><circle cx="1324" cy="404" r="4"/><circle cx="1412" cy="404" r="4"/><circle cx="1324" cy="500" r="4"/><circle cx="1412" cy="500" r="4"/><circle cx="1368" cy="404" r="4"/><circle cx="1368" cy="500" r="4"/></g></g>',
  '</g>',

  // Small overhead details from the source world: booths, trees, bamboo and wetland.
  '<g class="venue-details">',
    '<g class="thrift-booths"><rect x="635" y="199" width="52" height="24" rx="3"/><rect x="711" y="199" width="52" height="24" rx="3"/><rect x="787" y="199" width="52" height="24" rx="3"/><rect x="863" y="199" width="52" height="24" rx="3"/></g>',
    '<g class="sim-booths"><rect x="625" y="392" width="44" height="42" rx="5"/><rect x="680" y="392" width="44" height="42" rx="5"/><rect x="735" y="392" width="44" height="42" rx="5"/></g>',
    '<g class="music-stage"><rect x="844" y="425" width="62" height="42" rx="4"/><circle cx="860" cy="446" r="5"/><circle cx="882" cy="446" r="5"/></g>',
    '<g class="garden-trees"><circle cx="1021" cy="416" r="10"/><circle cx="1052" cy="437" r="10"/><circle cx="1081" cy="476" r="9"/><circle cx="1025" cy="479" r="8"/><circle cx="1068" cy="414" r="7"/></g>',
    '<g class="wetland-reeds"><path d="M1130 414l9-12m-9 12 1-16m19 39 11-13m-11 13 1-18m-17 35 10-12m-10 12 1-17m35-25 11-14m-11 14 2-17m-6 51 9-12m-9 12 1-17" /></g>',
  '</g>',

  // Campus perimeter with the main gate opening on the east side.
  '<g class="perimeter"><path d="M15 145H1925V495 M1925 589V835H375V575H15V145" class="perimeter-wall"/><path d="M1925 495V589" class="gate-opening"/><path d="M1912 505V579M1938 505V579" class="gate-pillars"/></g>',

  // One single route in the selected colour. The small arrows show direction without dominating the map.
  '<g class="active-route"><path class="route-halo" d="'+routeString+'"/><path class="route-line" d="'+routeString+'" id="walkingRoutePath"/><path class="route-flow" d="'+routeString+'"/>'+movingRouteGuides()+'</g>',

  // Venue pins remain at their original venue locations; registration and dispersal change by route.
  '<g class="venue-pins">'+venuePins+mimePuppetPins+'</g>',
  '<g class="registration-pin">'+registrationPin+yogaRegistrationPassPin+'</g>',
  '<g class="vr-location">'+vrPin+'</g>',
  '<g class="gate-origin">'+gatePin+'</g>',
  oldBlockCentralGateMarkup,
  '<g class="north-mark" transform="translate(94 212)"><path d="M0 28V0M-8 9L0 0L8 9"/><text x="0" y="48">N</text></g>',
  '</svg>'
  ].join('');

  const mount=document.getElementById('mapMount');
  if(!mount)return;
  mount.innerHTML=svg;
  window.__ZEPHYR_2D_MAP_CHECK__=Object.freeze({
    routeMode:routeMode,
    routeColour:routeColour,
    entryNode:settings.entryNode||'gate',
    registrationNode:settings.registration.node,
    registrationPoint:settings.registration.pin.slice(),
    routeStart:route.points[0].slice(),
    routePoints:route.points.map(point=>point.slice()),
    sequence:settings.sequence.slice(),
    visitedStops:route.visitedStops.slice(),
    missingLegs:route.missingLegs.slice(),
    routePointCount:route.points.length,
    routeNodeIds:route.routeNodeIds.slice(),
    animationDurationSeconds:animationDurationSeconds,
    routeLength:routeLength,
    allStopsConnected:route.missingLegs.length===0
  });
})();