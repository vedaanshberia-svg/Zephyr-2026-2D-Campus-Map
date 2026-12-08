(() => {
  'use strict';
  // Coordinate source: Map-of-School/src/data/campusGeometry.ts (main).
  // All coordinates use the source 1980 x 900 top-down pixel plane.
  window.ZEPHYR_CAMPUS_MAP_DATA = Object.freeze({
    viewBox:'0 0 1980 900',
    boundary:[[15,145],[1925,145],[1925,835],[375,835],[375,575],[15,575]],
    mainGate:[1925,542],
    buildings:{
      oldAcademic:{x:55,y:175,w:460,h:310,courtyard:{x:135,y:255,w:300,h:150}},
      northAcademic:{x:985,y:195,w:360,h:120},
      blockC:{x:720,y:600,w:475,h:110},
      blockD:{x:1245,y:600,w:190,h:110},
      newAcademic:{x:425,y:605,w:223,h:190},
      yogaPavilion:{x:1316,y:396,w:104,h:112,entry:[1368,518]}
    },
    zones:{
      mainForecourt:{x:1838,y:315,w:84,h:440},
      thriftCourt:{x:596,y:175,w:372,h:160},
      simulationPlaza:{x:596,y:348,w:372,h:176},
      centralGarden:{x:982,y:378,w:260,h:136,bamboo:{x:982,y:378,w:130,h:136},wetland:{x:1112,y:378,w:130,h:136}},
      footballField:{x:1522,y:336,w:274,h:382},
      mimeStage:{center:[1659,527],w:70,h:128,facing:'east'},
      puppetDais:{center:[405,435],w:50,h:32},
      foodStalls:{center:[380,290],booths:[[358,259],[395,259],[358,321],[395,321]]},
      foodTruckCourtyard:{center:[215,290]},
      thriftStore:{center:[834.2,246.3],booths:[[712,217],[759,217],[805,217],[852,217]]},
      liveMusic:{center:[875,456],stageCenter:[875,411.4]},
      simulation:{center:[690,456],pods:[[635,411.4],[690,411.4],[745,411.4]]},
      simulationPathway:{center:[480,542],w:56,h:37},
      artGalleryWalk:{center:[1446,446]},
      artGalleryGarden:{center:[1047,446]},
      registrationDesk:{center:[1368,452],entry:[1368,518]},
      redRegistrationDesk:{center:[560,542]},
      auditoriumStage:{center:[536.5,700]},
      dispersal:{center:[1865,542]}
    },
    nodes:{
      gate:[1925,542],fc:[1865,542],pitchE:[1832,542],pitchNE:[1832,294],pitchN:[1658,294],pitchNW:[1462,294],
      artNE:[1446,294],pitchSW:[1462,760],pitchW:[1462,542],postFieldSouth:[1365,542],yogaRightSouth:[1446,542],
      yogaRightMid:[1446,446],yogaRightNorth:[1446,362],artWalk:[1047,362],artGardenNorth:[1047,378],
      bambooRightNorth:[1274,362],bambooRightMid:[1274,446],gnB:[1005,362],gnBCourt:[1005,344],
      thriftEast:[875,344],thriftEnt:[790,344],courtW:[532,344],simMid:[690,444],cementBridge:[790,444],
      liveMusicMid:[875,444],cementN:[532,444],cementE:[935,444],Dent:[1365,580],gsBC:[1095,542],
      Cent:[935,542],darkRoomEnt:[935,592],newDrop:[674,542],regRed:[560,542],oldRightAve:[532,542],
      simPathway:[480,542],oldFrontAve:[405,542],newCorner:[674,665],Gent:[654,665],southCorner:[674,760],
      s2:[935,760],s1:[1365,760],pitchSE:[1832,760],yogaEntry:[1368,518]
    },
    walkwayEdges:[
      ['gate','fc'],['fc','pitchE'],['pitchE','pitchNE'],['pitchNE','pitchN'],['pitchN','pitchNW'],
      ['pitchNW','artNE'],['artNE','yogaRightNorth'],['pitchNW','pitchW'],['pitchW','yogaRightSouth'],
      ['yogaRightSouth','postFieldSouth'],['postFieldSouth','Dent'],['postFieldSouth','gsBC'],['gsBC','Cent'],
      ['Cent','darkRoomEnt'],['Cent','newDrop'],['newDrop','regRed'],['regRed','oldRightAve'],
      ['oldRightAve','simPathway'],['simPathway','oldFrontAve'],['yogaRightNorth','yogaRightMid'],
      ['yogaRightMid','yogaRightSouth'],['yogaRightNorth','bambooRightNorth'],
      ['bambooRightNorth','bambooRightMid'],['bambooRightNorth','artWalk'],['artWalk','artGardenNorth'],
      ['artWalk','gnB'],['gnB','gnBCourt'],['gnBCourt','thriftEast'],['thriftEast','thriftEnt'],
      ['cementN','oldRightAve'],['cementN','simMid'],['simMid','cementBridge'],['cementBridge','liveMusicMid'],
      ['liveMusicMid','cementE'],['thriftEnt','cementBridge'],['thriftEast','liveMusicMid'],['cementE','Cent'],
      ['newDrop','newCorner'],['newCorner','Gent'],['newCorner','southCorner'],['southCorner','s2'],
      ['s2','s1'],['s1','pitchSW'],['pitchSW','pitchW'],['pitchSW','pitchSE'],['pitchSE','pitchE'],
      ['postFieldSouth','yogaEntry']
    ]
  });
  // A future admin/backend owns point positions. The default basemap has no pins.
  window.ZEPHYR_CAMPUS_MAP_POINTS = [];
})();