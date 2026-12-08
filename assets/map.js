(() => {
  'use strict';
  const mount=document.getElementById('mapMount');
  const data=window.ZEPHYR_CAMPUS_MAP_DATA;
  if(!mount||!data)return;
  const rect=(x,y,w,h,cls,extra='')=>'<rect class="'+cls+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" '+extra+'/>';
  const line=(x1,y1,x2,y2,cls,extra='')=>'<path class="'+cls+'" d="M '+x1+' '+y1+' L '+x2+' '+y2+'" '+extra+'/>';
  const circle=(x,y,r,cls)=>'<circle class="'+cls+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const ellipse=(x,y,rx,ry,cls)=>'<ellipse class="'+cls+'" cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"/>';
  const poly=(points,cls)=>'<polygon class="'+cls+'" points="'+points.map(p=>p.join(',')).join(' ')+'"/>';
  const node=id=>data.nodes[id];
  const pathData=points=>points.map((p,i)=>(i?'L ':'M ')+p[0]+' '+p[1]).join(' ');
  function walkwayMarkup(){
    const court=new Set(['gnB','gnBCourt','thriftEast','thriftEnt','courtW']);
    const corridor=new Set(['cementN','oldRightAve','simPathway','oldFrontAve']);
    const field=new Set(['pitchE','pitchNE','pitchN','pitchNW','pitchW','pitchSW','artNE','s1','pitchSE']);
    return data.walkwayEdges.map(([a,b])=>{
      const p=node(a),q=node(b); if(!p||!q)return '';
      const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy); if(len<1)return '';
      const width=court.has(a)&&court.has(b)?20:corridor.has(a)&&corridor.has(b)?31:field.has(a)&&field.has(b)?36:59;
      return line(p[0],p[1],q[0],q[1],'walkway-curb','stroke-width="'+(width+9)+'"')+
        line(p[0],p[1],q[0],q[1],'walkway-pavers','stroke-width="'+width+'"')+
        line(p[0],p[1],q[0],q[1],'walkway-seam','stroke-width="1.5"');
    }).join('');
  }
  function roofWing(x,y,w,h){
    return '<g class="roof-wing">'+rect(x+4,y+5,w,h,'roof-shadow')+
      rect(x,y,w,h,'roof-heritage','rx="2"')+
      '<path class="roof-hip" d="M '+x+' '+y+' L '+(x+w/2)+' '+(y+h/2)+' L '+(x+w)+' '+y+
      ' M '+x+' '+(y+h)+' L '+(x+w/2)+' '+(y+h/2)+' L '+(x+w)+' '+(y+h)+'"/>'+
      '<path class="roof-ridge" d="M '+(x+w*.24)+' '+(y+h/2)+' H '+(x+w*.76)+'"/>'+
      '<path class="roof-texture" d="M '+(x+12)+' '+(y+16)+' H '+(x+w-12)+
      ' M '+(x+12)+' '+(y+29)+' H '+(x+w-12)+' M '+(x+12)+' '+(y+h-29)+' H '+(x+w-12)+' M '+(x+12)+' '+(y+h-16)+' H '+(x+w-12)+'"/>'+
      '</g>';
  }
  function academicRoof(b,id){
    const {x,y,w,h}=b; let extra='';
    if(id==='north')for(let i=0;i<2;i++){
      extra+=rect(x+52+i*132,y+19,110,24,'solar-panel','rx="2"');
      for(let c=1;c<5;c++)extra+=line(x+52+i*132+c*22,y+20,x+52+i*132+c*22,y+42,'solar-cell');
      extra+=line(x+53+i*132,y+31,x+161+i*132,y+31,'solar-cell');
    }
    if(id==='blockC')for(let i=0;i<4;i++)extra+=rect(x+30+i*108,y+24,72,55,'roof-light','rx="3"');
    if(id==='blockD'){extra+=rect(x+38,y+26,42,42,'roof-light','rx="3"')+rect(x+110,y+26,42,42,'roof-light','rx="3"');}
    return '<g class="academic-building '+id+'">'+rect(x-5,y-4,w+10,h+11,'building-apron')+
      rect(x,y,w,h,'building-roof','rx="3"')+
      '<path class="roof-facets" d="M '+x+' '+y+' L '+(x+w/2)+' '+(y+h/2)+' L '+(x+w)+' '+y+
      ' M '+x+' '+(y+h)+' L '+(x+w/2)+' '+(y+h/2)+' L '+(x+w)+' '+(y+h)+'"/>'+
      '<path class="roof-ridge" d="M '+(x+w*.2)+' '+(y+h/2)+' H '+(x+w*.8)+'"/>'+
      '<path class="roof-texture" d="M '+(x+12)+' '+(y+17)+' H '+(x+w-12)+' M '+(x+12)+' '+(y+34)+' H '+(x+w-12)+
      ' M '+(x+12)+' '+(y+h-34)+' H '+(x+w-12)+' M '+(x+12)+' '+(y+h-17)+' H '+(x+w-12)+'"/>'+extra+'</g>';
  }
  function foodTruck(x,y,variant){
    return '<g class="food-truck '+variant+'" transform="translate('+x+' '+y+')">'+rect(-22,-10,44,20,'truck-shadow')+
      rect(-21,-12,42,18,'truck-body','rx="3"')+rect(-10,-10,13,8,'truck-window')+rect(7,-10,10,8,'truck-window')+
      rect(-17,7,34,4,'truck-stripe')+circle(-13,10,4,'truck-wheel')+circle(14,10,4,'truck-wheel')+'</g>';
  }
  function foodStall(x,y,index){
    const roofs=['#c94b42','#e1a83e','#459b66','#3288ba'];
    return '<g class="food-stall" transform="translate('+x+' '+y+')">'+
      rect(-13,-8,26,16,'stall-counter')+
      rect(-14,-10,28,21,'stall-awning','fill="'+roofs[index%roofs.length]+'"')+
      rect(-6,-4,12,8,'stall-customer-window')+'</g>';
  }

  function puppetDais(x,y){
    return '<g class="puppet-dais" transform="translate('+x+' '+y+')">'+
      rect(-25,-16,50,32,'puppet-plinth')+rect(-23,-15,46,27,'puppet-deck')+
      rect(-21,-13,42,4,'puppet-backdrop')+line(-21,-7,21,-7,'puppet-stage-front')+
      '<path class="puppet-stairs" d="M -12 10 H 12 M -9 14 H 9 M -6 18 H 6"/></g>';
  }

  function oldAcademicBlock(){
    const b=data.buildings.oldAcademic,c=b.courtyard; let s='<g class="old-academic-block">';
    s+=rect(b.x-5,b.y-5,b.w+10,b.h+11,'building-apron')+rect(c.x,c.y,c.w,c.h,'old-courtyard-floor');
    // The roof ring is continuous. No invented east-side entry, exit, or gate cutout.
    s+=roofWing(55,175,460,80)+roofWing(55,405,460,80)+roofWing(55,255,80,150)+roofWing(435,255,80,150);
    s+=rect(c.x+3,c.y+3,c.w-6,c.h-6,'courtyard-inner');
    for(let i=0;i<5;i++)s+=ellipse(155+i*25,265,8,5,'courtyard-plant')+ellipse(155+i*25,395,8,5,'courtyard-plant');
    for(let i=0;i<4;i++)s+=line(150+i*90,330,150+i*90,390,'courtyard-joint');
    s+=foodTruck(196,300,'bus-orange')+foodTruck(196,360,'bus-blue');
    [[358,278],[401,278],[358,302],[401,302]].forEach(([x,y],i)=>s+=foodStall(x,y,i));
    s+=puppetDais(405,435)+'</g>'; return s;
  }
  function thriftCourt(){
    let s='<g class="thrift-court">'+rect(596,175,372,160,'court-base')+rect(604,181,356,148,'court-playing-surface')+
      rect(610,187,344,136,'court-boundary')+line(782,187,782,323,'court-line')+circle(782,255,31,'court-line-circle')+
      rect(610,212,64,86,'court-key')+rect(890,212,64,86,'court-key');
    // Four thrift canopies use source 3D booth offsets inside the Basketball Court.
    data.zones.thriftStore.booths.forEach(([x,y])=>{
      s+=rect(x-15,y-9,30,18,'thrift-kiosk')+rect(x-15,y-11,30,17,'thrift-kiosk-roof')+
        line(x-12,y+7,x+12,y+7,'thrift-kiosk-counter');
    });
    return s+'</g>';
  }
  function simulationPlaza(){
    let s='<g class="simulation-plaza">'+rect(596,348,372,176,'cement-plaza');
    for(let x=620;x<968;x+=40)s+=line(x,352,x,520,'cement-joint');
    for(let y=388;y<524;y+=40)s+=line(600,y,964,y,'cement-joint');
    // Three west-plaza Simulation pods align with the original 3D scene.
    data.zones.simulation.pods.forEach(([x,y],i)=>{
      s+=rect(x-18,y-13,36,26,'simulation-booth-shadow')+
        rect(x-16,y-10,32,20,'simulation-booth')+
        rect(x-10,y-7,20,10,'simulation-screen screen-'+i)+
        line(x-12,y+7,x+12,y+7,'simulation-counter');
    });
    // Live Music deck is north of its ground marker in the source 3D layout.
    const lm=data.zones.liveMusic.stageCenter;
    s+=rect(lm[0]-29,lm[1]-20,58,40,'live-music-stage-shadow')+
      rect(lm[0]-28,lm[1]-18,56,36,'live-music-stage')+
      rect(lm[0]-24,lm[1]-14,48,28,'live-music-deck')+
      rect(lm[0]-25,lm[1]+3,7,12,'music-speaker')+
      rect(lm[0]+18,lm[1]+3,7,12,'music-speaker')+
      line(lm[0]-4,lm[1]+12,lm[0]+4,lm[1]+12,'stage-front');
    // Second Simulation Area pad on the Old–New Academic Block pathway.
    s+=rect(448.5,520,63,44,'simulation-path-pad-shadow')+
      rect(452,523.5,56,37,'simulation-path-pad')+
      line(457,532,503,532,'simulation-pad-joint')+
      line(457,545,503,545,'simulation-pad-joint');
    return s+'</g>';
  }
  function garden(){
    let s='<g class="central-garden">'+rect(982,378,260,136,'garden-outline')+
      rect(982,378,130,136,'bamboo-garden')+rect(1112,378,130,136,'wetland-garden')+line(1112,378,1112,514,'garden-divider');
    [[1000,395,9],[1027,410,11],[1081,395,8],[1092,474,10],[1010,484,8],[1068,465,9],[1150,400,7],[1204,486,9],[1185,430,8]].forEach(([x,y,r])=>s+=circle(x,y,r+4,'tree-shadow')+circle(x,y,r,'tree-crown')+circle(x-3,y-3,r*.48,'tree-highlight'));
    for(let i=0;i<5;i++){const x=1131+i*19;s+=line(x,414+(i%2)*14,x+8,399+(i%3)*5,'wetland-reed')+line(x+7,467-(i%3)*8,x+13,450-(i%2)*7,'wetland-reed');}
    [1012,1047,1082].forEach((x,i)=>s+=rect(x-10,432,20,28,'art-panel-shadow')+rect(x-9,431,18,26,'art-panel')+rect(x-6,434,12,20,'artwork art-'+i));
    return s+'</g>';
  }
  function yogaPavilion(){
    let s='<g class="yoga-pavilion">'+rect(1312,392,112,120,'pavilion-shadow')+rect(1316,396,104,112,'pavilion-deck')+
      rect(1324,404,88,96,'pavilion-roof')+line(1368,404,1368,500,'pavilion-roof-detail')+line(1324,452,1412,452,'pavilion-roof-detail');
    [[1324,404],[1412,404],[1324,500],[1412,500],[1368,404],[1368,500]].forEach(([x,y])=>s+=circle(x,y,4,'pavilion-column'));
    s+=line(1368,542,1368,518,'registration-approach')+line(1355,518,1381,518,'registration-threshold');
    return s+'</g>';
  }
  function mimeStage(x,y){
    return '<g class="mime-podium" transform="translate('+x+' '+y+')">'+rect(-39,-69,78,138,'mime-stage-shadow')+
      rect(-35,-64,70,128,'mime-stage-base')+rect(-31,-60,62,120,'mime-stage-deck')+
      rect(-26,-54,52,16,'mime-stage-backdrop')+rect(-25,-32,50,57,'mime-stage-performance-area')+
      line(-24,31,24,31,'mime-stage-front')+rect(-13,38,26,22,'mime-stage-stairs')+
      rect(35,-15,7,30,'mime-stage-wing')+rect(-43,-15,7,30,'mime-stage-wing')+
      circle(-25,-46,3,'stage-light')+circle(25,-46,3,'stage-light')+'</g>';
  }
  function footballField(){
    let s='<g class="football-field">'+rect(1522,336,274,382,'field-apron')+rect(1528,342,262,370,'field-turf');
    for(let i=0;i<10;i++)s+=rect(1528+i*26.2,342,26.2,370,i%2?'field-stripe-light':'field-stripe-dark');
    s+=rect(1540,354,238,346,'field-boundary')+line(1659,354,1659,700,'field-line')+
      circle(1659,527,47,'field-line')+circle(1659,527,3,'field-centre-spot')+
      rect(1540,439,62,176,'field-line-box')+rect(1540,472,24,110,'field-line-box')+
      rect(1716,439,62,176,'field-line-box')+rect(1754,472,24,110,'field-line-box')+
      mimeStage(1659,527)+'</g>';
    return s;
  }
  function southCampus(){
    let s='<g class="south-campus">'+rect(674,730,725,60,'south-drive');
    for(let x=705;x<1390;x+=41)s+=line(x,735,x,785,'parking-divider');
    s+=academicRoof({x:985,y:195,w:360,h:120},'north')+
      academicRoof({x:720,y:600,w:475,h:110},'blockC')+
      academicRoof({x:1245,y:600,w:190,h:110},'blockD')+
      rect(420,600,233,200,'building-apron')+rect(425,605,223,190,'new-building-roof')+
      rect(454,628,165,144,'new-building-roof-inset')+rect(482,651,110,98,'new-building-atrium')+
      line(482,700,592,700,'new-building-roof-line')+line(536,651,536,749,'new-building-roof-line')+'</g>';
    return s;
  }
  function mainGate(){
    return '<g class="main-gate">'+rect(1918,484,14,22,'gate-pillar')+rect(1918,578,14,22,'gate-pillar')+
      rect(1913,480,24,7,'gate-cap')+rect(1913,589,24,7,'gate-cap')+
      '<path class="gate-opening" d="M 1925 495 V 589"/></g>';
  }

  const boundary=pathData(data.boundary)+' Z';
  const svg=[
    '<svg id="campusMap" class="map-canvas" viewBox="'+data.viewBox+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Top-down aerial-style campus base map">',
    '<defs>',
    '<pattern id="paverPattern" width="42" height="42" patternUnits="userSpaceOnUse"><rect width="42" height="42" fill="#182333"/><path d="M42 0H0V42M21 0V42M0 21H42" fill="none" stroke="#27364a" stroke-width="1.1" opacity=".7"/></pattern>',
    '<pattern id="grassPattern" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="#326b3d"/><circle cx="5" cy="8" r="2" fill="#4d8850" opacity=".6"/><circle cx="22" cy="19" r="3" fill="#225a33" opacity=".7"/><path d="M13 27l3-5m8-15 3-3" stroke="#75a65d" stroke-width="1.2" opacity=".45"/></pattern>',
    '<pattern id="roofTiles" width="26" height="16" patternUnits="userSpaceOnUse"><rect width="26" height="16" fill="#963e32"/><path d="M0 1H26M0 8H26M0 15H26" stroke="#ca7158" stroke-width="2"/><path d="M0 4H26M13 8V16" stroke="#672b27" stroke-width="1" opacity=".55"/></pattern>',
    '<pattern id="roofModernTiles" width="24" height="16" patternUnits="userSpaceOnUse"><rect width="24" height="16" fill="#64748b"/><path d="M0 1H24M0 8H24M0 15H24" stroke="#9aa9b8" stroke-width="1.3"/></pattern>',
    '<pattern id="concreteTexture" width="38" height="38" patternUnits="userSpaceOnUse"><rect width="38" height="38" fill="#87929d"/><path d="M0 0H38V38H0Z" fill="none" stroke="#687684" stroke-width="1"/><circle cx="8" cy="9" r="1.3" fill="#d0d5d9" opacity=".55"/><circle cx="27" cy="29" r="1.4" fill="#596774" opacity=".55"/></pattern>',
    '<pattern id="fieldStripes" width="52.4" height="370" patternUnits="userSpaceOnUse"><rect width="26.2" height="370" fill="#2f8f46"/><rect x="26.2" width="26.2" height="370" fill="#3ca153"/></pattern>',
    '<pattern id="courtTexture" width="46" height="32" patternUnits="userSpaceOnUse"><rect width="46" height="32" fill="#a94c38"/><path d="M0 1H46M0 31H46" stroke="#d27b5a" stroke-width="1.2" opacity=".6"/><path d="M23 0V32" stroke="#803b32" stroke-width=".7" opacity=".55"/></pattern>',
    '<pattern id="waterTexture" width="28" height="18" patternUnits="userSpaceOnUse"><rect width="28" height="18" fill="#315e62"/><path d="M2 6Q8 2 14 6T26 6M-2 14Q4 10 10 14T22 14" stroke="#74a9a1" stroke-width="1.2" fill="none" opacity=".6"/></pattern>',
    '<filter id="shadow" x="-30%" y="-30%" width="170%" height="170%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#030712" flood-opacity=".55"/></filter>',
    '</defs>',
    '<rect class="map-outside" width="1980" height="900"/>',
    '<path class="campus-ground" d="'+boundary+'"/>',
    '<path class="campus-ground-texture" d="'+boundary+'" fill="url(#paverPattern)"/>',
    '<g class="campus-zones">'+rect(1838,315,84,440,'forecourt-zone')+rect(596,175,372,160,'court-zone')+
      rect(596,348,372,176,'concrete-zone')+rect(982,378,260,136,'garden-zone')+rect(1522,336,274,382,'field-zone')+
      rect(674,730,725,60,'south-drive-zone')+'</g>',
    '<g class="campus-walkways">'+walkwayMarkup()+'</g>',
    oldAcademicBlock(),thriftCourt(),simulationPlaza(),garden(),yogaPavilion(),footballField(),southCampus(),mainGate(),
    '<g class="perimeter-wall"><path d="M15 145H1925V495 M1925 589V835H375V575H15V145"/></g>',
    '<g class="north-arrow" transform="translate(92 215)"><path d="M0 28V0M-8 10L0 0L8 10"/><text x="0" y="47">N</text></g>',
    '<g id="futureCampusPoints" class="future-campus-points"></g>',
    '</svg>'
  ].join('');
  mount.innerHTML=svg;

  function renderPoints(points){
    const target=mount.querySelector('#futureCampusPoints');
    if(!target)return;
    target.innerHTML=(Array.isArray(points)?points:[]).filter(p=>p&&Number.isFinite(Number(p.x))&&Number.isFinite(Number(p.y))).map(p=>{
      const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
      const x=Number(p.x),y=Number(p.y),color=esc(p.color||'#f8fafc'),label=esc(p.label||''),id=esc(p.id||label||'map-point');
      const labelMarkup=label?'<g class="future-point-label"><rect x="19" y="-16" width="'+Math.max(90,label.length*9+25)+'" height="30" rx="7"/><text x="30" y="4">'+label+'</text></g>':'';
      return '<g class="future-point" data-point-id="'+id+'" transform="translate('+x+' '+y+')" style="--point-color:'+color+'"><circle class="future-point-halo" r="18"/><circle class="future-point-core" r="7"/>'+labelMarkup+'</g>';
    }).join('');
  }
  window.renderZephyrCampusPoints=renderPoints;
  renderPoints(window.ZEPHYR_CAMPUS_MAP_POINTS);
  window.__ZEPHYR_CAMPUS_MAP_CHECK__=Object.freeze({mapReady:true,markerCount:Array.isArray(window.ZEPHYR_CAMPUS_MAP_POINTS)?window.ZEPHYR_CAMPUS_MAP_POINTS.length:0,sourceGeometry:'Map-of-School/src/data/campusGeometry.ts',noNavigationRoutes:true});
})();