(() => {
'use strict';
const NS='http://www.w3.org/2000/svg',XLINK='http://www.w3.org/1999/xlink';
const mount=document.getElementById('mapMount'),svg=document.getElementById('campusMap');
if(!mount||!svg)return;
let layer=svg.querySelector('#mapContentLayer');
if(!layer){layer=document.createElementNS(NS,'g');layer.setAttribute('id','mapContentLayer');layer.setAttribute('class','map-content-layer');svg.appendChild(layer);}
const empty={version:1,items:[]};
const el=(tag,attrs={},text=null)=>{const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>{if(v!==undefined&&v!==null)n.setAttribute(k,String(v));});if(text!==null)n.textContent=String(text);return n;};
const num=(v,d,min=-10000,max=10000)=>{const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):d;};
const color=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):'#16a34a';
function render(content){
 layer.replaceChildren();
 (Array.isArray(content?.items)?content.items:[]).forEach((item,i)=>{
  if(!item||!['path','marker','image'].includes(item.type))return;
  const g=el('g',{'data-object-id':String(item.id||'item-'+i),'data-object-type':item.type});
  const name=String(item.name||'').slice(0,100),c=color(item.color);
  if(item.type==='path'){
   const pts=(Array.isArray(item.points)?item.points:[]).filter(p=>Array.isArray(p)&&p.length>=2).map(p=>[num(p[0],0),num(p[1],0)]);
   if(pts.length<2)return;
   g.appendChild(el('polyline',{class:'map-content-path',points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:c,'stroke-width':num(item.width,9,1,80),'stroke-linecap':'round','stroke-linejoin':'round'}));
   if(item.showLabel!==false&&name){const p=pts[Math.floor((pts.length-1)/2)];g.appendChild(el('text',{class:'map-content-path-label',x:p[0]+10,y:p[1]-12},name));}
  } else if(item.type==='marker'){
   const x=num(item.x,0),y=num(item.y,0),r=num(item.size,18,5,60);
   g.setAttribute('transform','translate('+x+' '+y+')');
   g.appendChild(el('circle',{class:'map-content-marker-halo',r:r+9,fill:c}));
   g.appendChild(el('circle',{class:'map-content-marker-core',r,fill:c}));
   if(item.icon)g.appendChild(el('text',{class:'map-content-marker-icon',y:5},String(item.icon).slice(0,4)));
   if(item.showLabel!==false&&name){const w=Math.max(86,Math.min(240,name.length*9.2+24));g.appendChild(el('rect',{class:'map-content-label-bg',x:r+10,y:-18,width:w,height:32,rx:8}));g.appendChild(el('text',{class:'map-content-label',x:r+20,y:4},name));}
  } else if(item.type==='image'){
   if(!/^data:image\/(png|jpeg|webp);base64,/i.test(String(item.src||'')))return;
   const x=num(item.x,0),y=num(item.y,0),w=num(item.width,140,12,1200),h=num(item.height,100,12,1200),rot=num(item.rotation,0,-360,360);
   g.setAttribute('transform','translate('+x+' '+y+') rotate('+rot+')');
   const image=el('image',{class:'map-content-image',x:-w/2,y:-h/2,width:w,height:h,preserveAspectRatio:'xMidYMid meet'});
   image.setAttribute('href',item.src);image.setAttributeNS(XLINK,'xlink:href',item.src);g.appendChild(image);
   if(item.showLabel!==false&&name)g.appendChild(el('text',{class:'map-content-image-label',x:0,y:h/2+22},name));
  }
  layer.appendChild(g);
 });
}
window.renderZephyrMapContent=render;
window.ZEPHYR_MAP_CONTENT=empty;
function ready(content){window.ZEPHYR_MAP_CONTENT=content&&Array.isArray(content.items)?content:empty;render(window.ZEPHYR_MAP_CONTENT);window.__ZEPHYR_MAP_CONTENT_READY__=true;if(typeof window.dispatchEvent==='function'&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('zephyr-map-content-ready'));}
const url=mount.getAttribute('data-content');
if(url&&typeof fetch==='function')fetch(url,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error();return r.json();}).then(ready).catch(()=>ready(empty));else ready(empty);
})();