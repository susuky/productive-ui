const bounds=[[0,0],[600,900]];
const map=L.map('map',{crs:L.CRS.Simple,minZoom:-2,maxZoom:4,keyboard:true});
const plan=L.imageOverlay('floor.svg',bounds),zones=L.imageOverlay('zones.svg',bounds);
plan.addTo(map);map.fitBounds(bounds);
L.control.layers({'平面圖':plan,'分區圖':zones},null,{collapsed:false}).addTo(map);
map.attributionControl.addAttribution('Venue plan · Productive UI');
document.getElementById('home').onclick=()=>map.fitBounds(bounds);
map.on('click',e=>{document.getElementById('position').value='X '+e.latlng.lng.toFixed(3)+' · Y '+e.latlng.lat.toFixed(3)});
window.venueMap=map;
