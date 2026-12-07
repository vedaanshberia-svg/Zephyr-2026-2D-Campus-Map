(function(){
'use strict';
var routeMode=document.body.dataset.route||'green';
var nodes={
gate:[1925,542],fc:[1865,542],pitchE:[1832,542],pitchNE:[1832,294],pitchN:[1658,294],pitchNW:[1462,294],artNE:[1446,294],pitchSW:[1462,760],pitchW:[1462,542],
postFieldSouth:[1365,542],yogaRightSouth:[1446,542],yogaRightMid:[1446,446],yogaRightNorth:[1446,362],artWalk:[1047,362],artGardenNorth:[1047,378],bambooRightNorth:[1274,362],bambooRightMid:[1274,446],
gnB:[1005,362],gnBCourt:[1005,344],thriftEast:[875,344],thriftEnt:[790,344],courtW:[532,344],simMid:[690,444],cementBridge:[790,444],liveMusicMid:[875,444],cementN:[532,444],cementE:[935,444],
Dent:[1365,580],gsBC:[1095,542],Cent:[935,542],darkRoomEnt:[935,592],newDrop:[674,542],regRed:[560,542],oldRightAve:[532,542],simPathway:[480,542],oldFrontAve:[405,542],
Aent:[532,290],Ain:[405,290],puppetStage:[405,435],Afront:[405,485],Ayard:[215,290],newCorner:[674,665],Gent:[654,665],southCorner:[674,760],s2:[935,760],s1:[1365,760],pitchSE:[1832,760]
};
var edges=[
['gate','fc'],['fc','pitchE'],['pitchE','pitchNE'],['pitchNE','pitchN'],['pitchN','pitchNW'],['pitchNW','artNE'],['artNE','yogaRightNorth'],['pitchNW','pitchW'],
['pitchW','yogaRightSouth'],['yogaRightSouth','postFieldSouth'],['postFieldSouth','Dent'],['postFieldSouth','gsBC'],['gsBC','Cent'],['Cent','darkRoomEnt'],['Cent','newDrop'],['newDrop','regRed'],['regRed','oldRightAve'],['oldRightAve','simPathway'],['simPathway','oldFrontAve'],
['yogaRightNorth','yogaRightMid'],['yogaRightMid','yogaRightSouth'],['yogaRightNorth','bambooRightNorth'],['bambooRightNorth','bambooRightMid'],['bambooRightNorth','artWalk'],['artWalk','artGardenNorth'],['artWalk','gnB'],['gnB','gnBCourt'],['gnBCourt','thriftEast'],['thriftEast','thriftEnt'],['thriftEnt','courtW'],
['courtW','Aent'],['Aent','Ain'],['Ain','Ayard'],['Ain','puppetStage'],['puppetStage','Afront'],['Afront','oldFrontAve'],['Aent','cementN'],['cementN','oldRightAve'],['cementN','simMid'],['simMid','cementBridge'],['cementBridge','liveMusicMid'],['liveMusicMid','cementE'],['thriftEnt','cementBridge'],['thriftEast','liveMusicMid'],['cementE','Cent'],
['newDrop','newCorner'],['newCorner','Gent'],['newCorner','southCorner'],['southCorner','s2'],['s2','s1'],['s1','pitchSW'],['pitchSW','pitchW'],['pitchSW','pitchSE'],['pitchSE','pitchE']
];
var blocked=new Set(['oldFrontAve->Afront','Afront->puppetStage','puppetStage->Ain','Ain->Aent','pitchSW->s1']);
var places={
art:{name:'Art Gallery Walk',icon:'A',x:1446,y:446,node:'yogaRightMid',label:[1472,418]},
thrift:{name:'Thrift Store',icon:'T',x:790,y:255,node:'thriftEnt',label:[814,229]},
live:{name:'Live Music',icon:'♫',x:875,y:444,node:'liveMusicMid',label:[910,418]},
simulation:{name:'Simulation Area',icon:'S',x:690,y:444,node:'simMid',label:[602,416]},
food:{name:'Food Court',icon:'F',x:405,y:290,node:'Ain',label:[247,263]},
mime:{name:'Mime Show',icon:'M',x:1832,y:542,node:'pitchE',label:[1668,514]},
puppet:{name:'Puppet Show',icon:'P',x:405,y:435,node:'puppetStage',label:[430,408]},
stage:{name:'Stage Show',sub:'Auditorium',icon:'S',x:654,y:665,node:'Gent',label:[680,638]},
dispersal:{name:'Dispersal Area',icon:'D',x:935,y:760,node:'s2',label:[960,785]}
};
var groups={
green:{start:'yogaRightMid',reg:{x:1368,y:452,label:[1220,492],name:'Registration Desk',sub:''},sequence:['art','thrift','live','simulation','food','mime','puppet','stage','dispersal']},
red:{start:'regRed',reg:{x:560,y:542,label:[580,576],name:'Registration Desk',sub:'AB 2 Lobby'},sequence:['stage','art','thrift','live','simulation','food','mime','puppet','dispersal']},
blue:{start:'yogaRightMid',reg:{x:1368,y:452,label:[1220,492],name:'Registration Desk',sub:'Child handover'},sequence:['live','simulation','thrift','art','food','mime','puppet','stage','dispersal']}
};
var settings=groups[routeMode]||groups.green;
var graph={};
Object.keys(nodes).forEach(function(id){graph[id]=[];});
edges.forEach(function(edge){var a=edge[0],b=edge[1],w=Math.hypot(nodes[a][0]-nodes[b][0],nodes[a][1]-nodes[b][1]);if(!blocked.has(a+'->'+b))graph[a].push({to:b,w:w});if(!blocked.has(b+'->'+a))graph[b].push({to:a,w:w});});
function shortest(start,end){
if(!graph[start]||!graph[end])return null;
var d={},prev={},done=new Set();Object.keys(nodes).forEach(function(id){d[id]=Infinity;});d[start]=0;
while(true){var cur=null,best=Infinity;Object.keys(nodes).forEach(function(id){if(!done.has(id)&&d[id]<best){cur=id;best=d[id];}});if(cur===null||cur===end)break;done.add(cur);graph[cur].forEach(function(e){if(!done.has(e.to)&&d[cur]+e.w<d[e.to]){d[e.to]=d[cur]+e.w;prev[e.to]=cur;}});}
if(!Number.isFinite(d[end]))return null;var out=[end],p=end;while(p!==start){p=prev[p];if(!p)return null;out.unshift(p);}return out;
}
function addPoint(list,p){var q=list[list.length-1];if(!q||Math.hypot(q[0]-p[0],q[1]-p[1])>.5)list.push([p[0],p[1]]);}
function buildRoute(){
var pts=[],missing=[];addPoint(pts,[settings.reg.x,settings.reg.y]);addPoint(pts,nodes[settings.start]);var current=settings.start;
settings.sequence.forEach(function(id){var place=places[id],leg=shortest(current,place.node);if(!leg){missing.push(current+' → '+place.node);return;}leg.forEach(function(n){addPoint(pts,nodes[n]);});addPoint(pts,[place.x,place.y]);current=place.node;});
return{points:pts,missing:missing};
}
function pathData(pts){return pts.map(function(p,i){return(i?'L ':'M ')+p[0]+' '+p[1];}).join(' ');}
function pin(p,isReg){
var name=isReg?settings.reg.name:p.name,icon=isReg?'R':p.icon,x=isReg?settings.reg.x:p.x,y=isReg?settings.reg.y:p.y,label=isReg?settings.reg.label:p.label,sub=isReg?settings.reg.sub:(p.sub||''),w=Math.max(142,Math.min(330,name.length*13+30)),h=sub?62:42,cls=isReg?'pin-label-bg registration-label-bg':'pin-label-bg';
return '<g class="place-pin'+(isReg?' registration-pin':'')+'" transform="translate('+x+' '+y+')"><circle class="pin-halo" r="27"/><circle class="pin-core" r="18"/><text class="pin-icon" y="1">'+icon+'</text><g transform="translate('+(label[0]-x)+' '+(label[1]-y)+')"><rect class="'+cls+'" x="0" y="-30" width="'+w+'" height="'+h+'" rx="11"/><text class="pin-label" x="13" y="-6">'+name+'</text>'+(sub?'<text class="pin-sub-label" x="13" y="17">'+sub+'</text>':'')+'</g></g>';
}
function vrPin(){
var x=488,y=207,lx=512,ly=184;
return '<g class="place-pin vr-pin" transform="translate('+x+' '+y+')"><circle class="pin-halo" r="28"/><circle class="pin-core" r="19"/><text class="pin-icon" y="1">V</text><g transform="translate('+(lx-x)+' '+(ly-y)+')"><rect class="pin-label-bg" x="0" y="-30" width="142" height="42" rx="11"/><text class="pin-label" x="13" y="0">VR Room</text></g></g>';
}
var result=buildRoute(),routePath=pathData(result.points);
var walkway=edges.map(function(e){var a=nodes[e[0]],b=nodes[e[1]];return '<path class="walkway-outline" d="M '+a[0]+' '+a[1]+' L '+b[0]+' '+b[1]+'"/><path class="walkway" d="M '+a[0]+' '+a[1]+' L '+b[0]+' '+b[1]+'"/>';}).join('');
var pins=Object.keys(places).map(function(id){return pin(places[id]);}).join('')+pin({},true)+vrPin();
var svg='<svg id="campusMap" class="map-canvas" viewBox="0 0 1980 900" role="img" aria-label="Top-down campus map with locations and colour-coded walking path"><defs><filter id="softShadow" x="-30%" y="-30%" width="170%" height="180%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#273b2b" flood-opacity=".14"/></filter><filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="5" flood-color="var(--route)" flood-opacity=".28"/></filter><marker id="routeArrow" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="11" markerHeight="11" orient="auto"><path d="M1 1 L11 6 L1 11z" class="route-arrow"/></marker><pattern id="mapGrid" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M42 0 L0 0 0 42" fill="none" stroke="#e6ece5" stroke-width="1"/></pattern></defs><rect class="map-bg" width="1980" height="900"/><rect width="1980" height="900" fill="url(#mapGrid)" opacity=".8"/><path class="campus-boundary" d="M15 145 H1925 V835 H375 V575 H15 Z"/><rect class="zone zone-court" x="596" y="175" width="372" height="160" rx="22"/><rect class="zone zone-cement" x="596" y="348" width="372" height="176" rx="20"/><rect class="zone zone-garden" x="982" y="378" width="260" height="136" rx="20"/><path d="M1112 378 V514" stroke="#b3cdb6" stroke-width="4" stroke-dasharray="8 8"/><rect class="zone zone-field" x="1522" y="336" width="274" height="382" rx="30"/><rect class="zone zone-forecourt" x="1838" y="315" width="84" height="440" rx="18"/><g class="buildings"><rect class="building building-red" x="55" y="175" width="460" height="310" rx="27"/><rect x="135" y="255" width="300" height="150" rx="16" fill="#dce9d9" stroke="#b9cfb7" stroke-width="4"/><path class="building-detail" d="M135 330 H435 M285 255 V405"/><text class="building-label" x="285" y="224">OLD ACADEMIC BLOCK</text><rect class="building-roof" x="985" y="195" width="360" height="120" rx="20"/><path class="building-detail" d="M1105 195 V315 M1225 195 V315"/><rect class="building-roof" x="720" y="600" width="475" height="110" rx="18"/><path class="building-detail" d="M840 600 V710 M960 600 V710 M1080 600 V710"/><rect class="building-roof" x="1245" y="600" width="190" height="110" rx="18"/><rect class="building" x="425" y="605" width="223" height="190" rx="20"/><path class="building-detail" d="M480 605 V795 M535 605 V795 M590 605 V795"/><text class="building-label" x="536" y="690">STAGE SHOW</text><rect class="building-roof" x="1316" y="396" width="104" height="112" rx="18"/><path class="building-detail" d="M1342 396 V508 M1368 396 V508 M1394 396 V508"/></g><g class="zone-labels"><text class="zone-label" x="782" y="211">THRIFT COURT</text><text class="zone-label" x="1047" y="414">BAMBOO GARDEN</text><text class="zone-label" x="1177" y="414">WET GARDEN</text><text class="map-note" x="782" y="493" text-anchor="middle">CEMENT PLAZA</text><text class="map-note" x="1660" y="735" text-anchor="middle">CAMPUS FIELD</text></g><g class="walkways">'+walkway+'</g><g class="active-route"><path class="route-outline" d="'+routePath+'"/><path class="route-line" d="'+routePath+'" marker-mid="url(#routeArrow)" marker-end="url(#routeArrow)"/></g><g class="places">'+pins+'</g><g transform="translate(92 215)" opacity=".82"><path d="M0 31 V0 M-9 10 L0 0 L9 10" fill="none" stroke="#75877a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text class="north-mark" y="57">N</text></g></svg>';
var mount=document.getElementById('mapMount');if(!mount)return;mount.innerHTML=svg;
window.__ZEPHYR_2D_MAP_CHECK__=Object.freeze({routeMode:routeMode,sequence:settings.sequence.slice(),missingLegs:result.missing,routePointCount:result.points.length,routeColour:getComputedStyle(document.body).getPropertyValue('--route').trim()});
var svgEl=document.getElementById('campusMap'),full={x:0,y:0,w:1980,h:900},view={x:0,y:0,w:1980,h:900},drag=null;
function applyView(){svgEl.setAttribute('viewBox',view.x+' '+view.y+' '+view.w+' '+view.h);}
function zoom(factor,fx,fy){var cx=Number.isFinite(fx)?fx:view.x+view.w/2,cy=Number.isFinite(fy)?fy:view.y+view.h/2,nw=Math.max(680,Math.min(full.w,view.w/factor)),nh=nw*full.h/full.w,rx=(cx-view.x)/view.w,ry=(cy-view.y)/view.h;view={x:Math.max(0,Math.min(full.w-nw,cx-rx*nw)),y:Math.max(0,Math.min(full.h-nh,cy-ry*nh)),w:nw,h:nh};applyView();}
function toView(x,y){var r=svgEl.getBoundingClientRect();return{x:view.x+(x-r.left)/r.width*view.w,y:view.y+(y-r.top)/r.height*view.h};}
document.getElementById('zoomIn').addEventListener('click',function(){zoom(1.24);});
document.getElementById('zoomOut').addEventListener('click',function(){zoom(1/1.24);});
document.getElementById('zoomReset').addEventListener('click',function(){view={x:0,y:0,w:1980,h:900};applyView();});
svgEl.addEventListener('pointerdown',function(e){if(e.target.closest('.place-pin'))return;drag={x:e.clientX,y:e.clientY,view:{x:view.x,y:view.y}};svgEl.classList.add('dragging');svgEl.setPointerCapture(e.pointerId);});
svgEl.addEventListener('pointermove',function(e){if(!drag)return;var r=svgEl.getBoundingClientRect(),dx=(e.clientX-drag.x)*view.w/r.width,dy=(e.clientY-drag.y)*view.h/r.height;view.x=Math.max(0,Math.min(full.w-view.w,drag.view.x-dx));view.y=Math.max(0,Math.min(full.h-view.h,drag.view.y-dy));applyView();});
function stopDrag(){drag=null;svgEl.classList.remove('dragging');}
svgEl.addEventListener('pointerup',stopDrag);svgEl.addEventListener('pointercancel',stopDrag);
svgEl.addEventListener('wheel',function(e){e.preventDefault();var f=toView(e.clientX,e.clientY);zoom(e.deltaY<0?1.12:1/1.12,f.x,f.y);},{passive:false});
})();