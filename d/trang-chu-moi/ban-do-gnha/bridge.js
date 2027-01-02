(function(){
"use strict";
var G=window.GNHA, map=G.map, q=new URLSearchParams(location.search);
var palette=null, lookup={}, samples=[], markers=[], markerLayer=L.layerGroup().addTo(map);
var base=null, province="", overlay="", overlayLayer=null, selected=L.layerGroup().addTo(map);
var regions={
 lvs:{ma:"79",c:[10.7888398,106.676097]},
 kb:{ma:"96",c:[9.1618183,105.0775312]},
 hv:{ma:"96",c:[8.7735,105.0412]},
 ln:{ma:"95",c:[9.5379895,105.4551839]},
 dl:{ma:"68",c:[11.929564,108.365005]}
};
function norm(s){return String(s||"").toLowerCase();}
function color(p){
 if(!palette)return "#E5E7EB";
 var k=norm(p.ma_tt16), n=norm((p.loai_dat||"")+" "+(p.nhom_dat_tt16||""));
 var rules=[
 ["quốc phòng","DAT_Quocphong"],["an ninh","DAT_Anninh"],["giao thông","DAT_HTKT_DuongGT"],
 ["thủy sản","DAT_NN_Thuysan"],["sông","DAT_KHAC_Songsuoi"],["mặt nước","DAT_KHAC_Honuoc"],
 ["đất ở","DAT_O_Langxom"],["công nghiệp","DAT_SX_Congnghiep"],["y tế","DAT_HTXH_Yte"],
 ["công cộng","DAT_Coquan"],["tôn giáo","DAT_Ditich_tongiao"],["di tích","DAT_Ditich_tongiao"],
 ["nghĩa trang","DAT_HTKT_Nghiatrang"],["cây xanh","DAT_CayxanhCC"],["lúa","DAT_NN_Nongnghiep"],
 ["trồng","DAT_NN_Nongnghiep"],["hạ tầng","DAT_HTKT_Hatangkhac"],["chất thải","DAT_HTKT_Hatangkhac"],
 ["giáo dục","DAT_HTXH_Truonghoc"],["đậu","DAT_HTKT_Baidoxe"]
 ];
 for(var i=0;i<rules.length;i++)if(n.indexOf(rules[i][0])>=0)return palette.ky_hieu[rules[i][1]].sang;
 return lookup[norm(p.mau_hex_tt16)]||"#E5E7EB";
}
function send(type,data){parent.postMessage(Object.assign({gnhaMap:true,type:type},data||{}),location.origin);}
window.GNHA_BRIDGE={
 color:color,
 select:function(id,fid){
   var s=samples.find(function(x){return x.xa===id&&x.fid===fid;});
   send("parcel",{id:s?s.id:id+":"+fid});
 },
 selectQh:function(id,fid){
   if(id==="ln"&&fid===1377){send("parcel",{id:"ln"});return;}
   send("area",{id:id,fid:fid});
 }
};
var bp=map.createPane("gnhaBase");bp.style.zIndex=200;
var op=map.createPane("optionalBase");op.style.zIndex=300;
map.getPane("tilePane").style.zIndex=210;
G.baseGiao.options.pane="optionalBase";G.baseVeTinh.options.pane="optionalBase";

function setBase(key){
 var r=regions[key]||regions.lvs;
 if(province!==r.ma){
  if(base)map.removeLayer(base);
  province=r.ma;
  base=L.tileLayer("https://tiles.gnha.vn/services/cover/tiles/"+province+"/{z}/{x}/{y}.png",{
   pane:"gnhaBase",maxZoom:21,maxNativeZoom:19,minZoom:1,opacity:1,
   errorTileUrl:"data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALKGh",
   attribution:"Bản đồ nền Gnhà"
  }).addTo(map);

 }
}
function setOverlay(v){
 if(overlayLayer){map.removeLayer(overlayLayer);overlayLayer=null;}
 overlay=v||"";
 if(overlay==="google")overlayLayer=G.baseGiao;
 if(overlay==="satellite")overlayLayer=G.baseVeTinh;
 if(overlayLayer){overlayLayer.setOpacity(.85);overlayLayer.addTo(map);}
}
function centerOf(f){return f.getBounds().getCenter();}
function drawMarkers(){
 markerLayer.clearLayers();
 if(!G._markersReady)return;
 var list=[];
 samples.forEach(function(s){
   var pt=map.latLngToContainerPoint([s.center[1],s.center[0]]);
   list.push({latlng:L.latLng(s.center[1],s.center[0]),pt:pt,label:s.id==="lvs"?"Trường Sa":s.id==="kb"?"Khánh Bình":s.id==="ln"?"Lộc Ninh":"Đà Lạt",id:s.id});
 });
 var D=G.DATA[G.S.xa], area=current;
 if(false){
   var bounds=map.getBounds(), count=0;
   var ids=Object.keys(D.thuaByFid);
   for(var i=0;i<ids.length&&count<80;i+=Math.max(1,Math.floor(ids.length/500))){
     var f=D.thuaByFid[ids[i]],c=centerOf(f);
     if(!bounds.contains(c))continue;
     var key=area+":"+ids[i];
     if(list.some(function(x){return x.id===key||x.id===area&&G.S.xa===area&&samples.find(function(s){return s.id===area}).fid===+ids[i];}))continue;
     list.push({latlng:c,pt:map.latLngToContainerPoint(c),label:"Thửa",id:key});count++;
   }
 }
 var groups=[];
 list=list.filter(function(m){var z=map.getSize();return m.pt.x>=0&&m.pt.y>=0&&m.pt.x<=z.x&&m.pt.y<=z.y});
 list.forEach(function(m){
   var g=groups.find(function(g){return Math.abs(g.x-m.pt.x)<125&&Math.abs(g.y-m.pt.y)<49;});
   if(g){g.items.push(m);}else groups.push({x:m.pt.x,y:m.pt.y,items:[m],latlng:m.latlng});
 });
 // Merge transitively overlapping groups, preserving separated visual positions.
 for(var changed=true;changed;){
   changed=false;
   for(var a=0;a<groups.length&&!changed;a++)for(var b=a+1;b<groups.length;b++){
    if(Math.abs(groups[a].x-groups[b].x)<125&&Math.abs(groups[a].y-groups[b].y)<49){
      groups[a].items=groups[a].items.concat(groups[b].items);groups.splice(b,1);changed=true;break;
    }
   }
 }
 groups=groups.filter(function(g){var z=map.getSize();return g.x>=0&&g.y>=0&&g.x<=z.x&&g.y<=z.y});
 groups.forEach(function(g){
   var z=map.getSize(),cx=Math.max(62,Math.min(z.x-62,g.x)),cy=Math.max(23,Math.min(z.y-23,g.y));
   g.latlng=map.containerPointToLatLng([cx,cy]);
   var multi=g.items.length>1, label=multi?g.items.length+" vị trí":g.items[0].label;
   var icon=L.divIcon({className:"gm-pin"+(multi?" cluster":""),html:"<span>"+label+"</span>",iconSize:[116,38],iconAnchor:[58,19]});
   var mk=L.marker(g.latlng,{icon:icon,title:multi?"Xem "+g.items.length+" vị trí":label,keyboard:true});
   mk.on("click",function(){
    if(multi)send("group",{items:g.items.map(function(x){return x.id;})});
    else send("parcel",{id:g.items[0].id});
   });
   mk.addTo(markerLayer);
 });
}
var current="lvs", seq=0;
function show(key){
 key=regions[key]?key:"lvs";current=key;
 var my=++seq;setBase(key);selected.clearLayers();
 map.setView(regions[key].c,key==="lvs"?18:17,{animate:false});
 send("loading",{loading:true});
 var s=samples.find(function(x){return x.id===key;});
 function apply(){
   if(my!==seq)return;
   map.invalidateSize();
   G.S.qh=planning;G.refresh();
   map.setView(regions[key].c,key==="lvs"?18:17,{animate:false});
   if(s&&s.rings.length)L.polygon(s.rings.map(function(r){return r.map(function(p){return [p[1],p[0]];});}),{pane:"sel",color:"#1b2a4a",weight:3,fill:false}).on("click",function(){send("parcel",{id:s.id});}).addTo(selected);
   drawMarkers();
   send("loading",{loading:false});
 }
 if(key==="kb"||key==="hv"||key==="ln"){
   return G.goXa(key,3,true).then(apply).catch(function(e){console.error(e);apply();});
 }
 Object.keys(G.DATA).forEach(function(id){var d=G.DATA[id];if(d.qhLayer)map.removeLayer(d.qhLayer);if(d.thuaLayer)map.removeLayer(d.thuaLayer);});
 G.clear();apply();return Promise.resolve();
}
var planning=true;
window.addEventListener("message",function(e){
 if(e.origin!==location.origin||e.source!==parent||!e.data||!e.data.toGnhaMap)return;
 var d=e.data;
 if(!ready){queue.push(d);return;}
 handle(d);
});
function handle(d){
 if(d.type==="show")show(d.key);
 if(d.type==="overlay")setOverlay(d.value);
 if(d.type==="planning"){
   planning=!!d.value;
   if(["kb","hv","ln"].includes(current)){G.S.qh=planning;G.refresh();}
   else if(current==="lvs")drawHcm();
 }
 if(d.type==="opacity"){G.S.op=Math.max(.7,Math.min(.8,d.value));if(["kb","hv","ln"].includes(current))G.refresh();}
 if(d.type==="zoom")map.setZoom(map.getZoom()+d.value);
 if(d.type==="resize"){map.invalidateSize();drawMarkers();}
 if(d.type==="locate"){
   if(!navigator.geolocation){send("message",{text:"Thiết bị không hỗ trợ định vị."});return;}
   navigator.geolocation.getCurrentPosition(function(p){
     var ll=[p.coords.latitude,p.coords.longitude];
     map.setView(ll,17);
     L.circleMarker(ll,{radius:8,color:"#fff",weight:2,fillColor:"#1b2a4a",fillOpacity:1}).addTo(map);
   },function(){send("message",{text:"Chưa lấy được vị trí. Anh/chị có thể chọn khu vực trong danh sách."});},{timeout:8000});
 }
}
function drawHcm(){
 // The HCMC Gnhà base tiles already contain the public planning overview.
}
map.on("moveend zoomend",drawMarkers);
window.addEventListener("resize",function(){map.invalidateSize();drawMarkers();});
var ready=false,queue=[];
Promise.all([fetch("../data/bang_mau_tt16_sang.json").then(function(r){return r.json();}),fetch("../data/mau.json").then(function(r){return r.json();})]).then(function(r){
 palette=r[0];samples=r[1];
 Object.keys(palette.ky_hieu).forEach(function(k){var p=palette.ky_hieu[k];lookup[p.tt16.toLowerCase()]=p.sang;});
 G._markersReady=true;ready=true;
 var initial=q.get("khu")||"lvs";
 show(initial);
 queue.splice(0).forEach(handle);
 send("ready");
});
})();
