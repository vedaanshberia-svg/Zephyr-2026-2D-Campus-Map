import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source=readFileSync(new URL('../assets/map.js',import.meta.url),'utf8');
const dataSource=readFileSync(new URL('../assets/map-data.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../assets/map.css',import.meta.url),'utf8');\nconst contentScript=readFileSync(new URL('../assets/map-content.js',import.meta.url),'utf8');\nconst editorScript=readFileSync(new URL('../assets/editor.js',import.meta.url),'utf8');\nconst editorCss=readFileSync(new URL('../assets/editor.css',import.meta.url),'utf8');\nconst editorHtml=readFileSync(new URL('../editor/index.html',import.meta.url),'utf8');\nconst publishedContent=JSON.parse(readFileSync(new URL('../assets/map-content.json',import.meta.url),'utf8'));
const htmlFiles=['../group-a/index.html','../group-b/index.html','../group-c/index.html'];

function render(route){
  const pointLayer={innerHTML:''};
  const mount={innerHTML:'',querySelector:id=>id==='#futureCampusPoints'?pointLayer:null};
  const document={body:{dataset:{route}},getElementById:id=>id==='mapMount'?mount:null};
  const window={};
  runInNewContext(dataSource,{window},{timeout:1000});
  runInNewContext(source,{window,document},{timeout:3000});
  return {svg:mount.innerHTML,check:window.__ZEPHYR_CAMPUS_MAP_CHECK__,points:window.ZEPHYR_CAMPUS_MAP_POINTS,renderPoints:window.renderZephyrCampusPoints,pointLayer};
}

const outputs={};
for(const route of ['green','red','blue']){
  const r=render(route);
  assert.ok(r.check?.mapReady,route+': static map did not mount');
  assert.equal(r.check.markerCount,0);
  assert.deepEqual(Array.from(r.points),[]);
  assert.ok(r.svg.includes('viewBox="0 0 1980 900"'));
  for(const cls of ['old-academic-block','mime-podium','puppet-dais','simulation-path-pad','registration-approach','central-garden','football-field','thrift-court','simulation-plaza','yoga-pavilion']){
    assert.ok(r.svg.includes('class="'+cls+'"'),route+': '+cls+' missing');
  }
  for(const forbidden of ['VR Room','Mime &amp; Puppet Show','CENTRAL MAIN ENTRY','CLOSED','old-block-central-gate','secondary-gate-closed','walkingRoutePath','route-line','route-flow','flow-arrow','moving-route-pointer','<animateMotion']){
    assert.ok(!r.svg.includes(forbidden),route+': wrong or animated content '+forbidden);
  }
  outputs[route]=r.svg;
}
assert.equal(outputs.green,outputs.red,'All three pages must share the same overhead basemap.');
assert.equal(outputs.green,outputs.blue,'All three pages must share the same overhead basemap.');\nassert.deepEqual(publishedContent,{version:1,items:[]},'New shared map content should start empty.');\nassert.ok(editorHtml.includes('data-tool=\"path\"'),'Path drawing tool missing.');\nassert.ok(editorHtml.includes('data-tool=\"marker\"'),'Marker tool missing.');\nassert.ok(editorHtml.includes('data-tool=\"image\"'),'Picture upload tool missing.');\nassert.ok(editorHtml.includes('id=\"exportJson\"'),'Map export button missing.');\nassert.ok(contentScript.includes('window.renderZephyrMapContent'),'Shared content renderer missing.');\nassert.ok(contentScript.includes('map-content-layer'),'Shared content SVG layer missing.');\nassert.ok(editorScript.includes('createSVGPoint'),'Editor must map browser clicks to campus coordinates.');\nassert.ok(editorScript.includes('pointermove'),'Editor must support dragging items.');\nassert.ok(editorScript.includes('data-vertex-index') || editorScript.includes('vertex-index'),'Path point editing support missing.');\nassert.ok(editorScript.includes('localStorage'),'Local draft save missing.');\nassert.ok(editorScript.includes('map-content.json'),'JSON export/import support missing.');\nassert.ok(editorCss.includes('.editor-handle'),'Path and image handles must be visible.');

const markerTest=render('green');
markerTest.renderPoints([{id:'check-point',label:'Test Marker',x:777,y:333,color:'#16a34a'}]);
assert.ok(markerTest.pointLayer.innerHTML.includes('data-point-id="check-point"'));
assert.ok(markerTest.pointLayer.innerHTML.includes('Test Marker'));
assert.ok(markerTest.pointLayer.innerHTML.includes('translate(777 333)'));

for(const [i,path] of htmlFiles.entries()){
  const html=readFileSync(new URL(path,import.meta.url),'utf8');
  const route=['green','red','blue'][i];
  assert.ok(html.includes('data-route="'+route+'"'));
  assert.ok(html.includes('../assets/map-data.js'));
  assert.ok(html.includes('../assets/map.js'));
  assert.ok(html.indexOf('map-data.js')<html.indexOf('map.js'));\n  assert.ok(html.includes('data-content=\"../assets/map-content.json\"'));\n  assert.ok(html.includes('map-content.js'));
  assert.ok(!html.includes('Walking path'));
}

for(const forbidden of ['animateMotion','moving-route-pointer','flow-arrow','route-line','route-flow','navigator.geolocation','watchPosition','google.maps','WebGLRenderer','OrbitControls','pointerdown' ,'pointermove','zoomIn','zoomOut']){
  assert.ok(!source.includes(forbidden),'Removed feature returned: '+forbidden);
}
for(const coordinate of [
  'mimeStage:{center:[1659,527],w:70,h:128,facing:\'east\'}',
  'puppetDais:{center:[405,435],w:50,h:32}',
  'simulationPathway:{center:[480,542],w:56,h:37}',
  'foodStalls:{center:[380,290],booths:[[358,259],[395,259],[358,321],[395,321]]}',
  'thriftStore:{center:[834.2,246.3],booths:[[712,217],[759,217],[805,217],[852,217]]}',
  'liveMusic:{center:[875,456],stageCenter:[875,411.4]}',
  'simulation:{center:[690,456],pods:[[635,411.4],[690,411.4],[745,411.4]]}',
  'registrationDesk:{center:[1368,452],entry:[1368,518]}','artGalleryWalk:{center:[1446,446]}'
])assert.ok(dataSource.includes(coordinate),'Source coordinate missing: '+coordinate);
assert.ok(dataSource.includes('boundary:[[15,145],[1925,145],[1925,835],[375,835],[375,575],[15,575]]'));
for(const style of ['.mime-podium','.puppet-dais','.simulation-path-pad','.registration-approach','.roof-heritage','.field-turf']){
  assert.ok(css.includes(style),'Style missing: '+style);
}
const landing=readFileSync(new URL('../index.html',import.meta.url),'utf8');\nassert.ok(landing.includes('href=\"editor/\"'),'Landing page must link to the visual editor.');\nconsole.log('Passed 3 static map renders plus visual editor checks: source-aligned campus layout, shared editable content layer, path drawing, draggable markers and pictures, local drafts, and JSON import/export.');
