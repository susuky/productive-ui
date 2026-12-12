// Small plan views sit inside the unchanged rectangular footprints.
const painted = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs>
<radialGradient id="clay" cx=".39" cy=".3" r=".7">
<stop stop-color="#ebaa74"/><stop offset=".66" stop-color="#c87149"/><stop offset=".94" stop-color="#914528"/><stop offset="1" stop-color="#7d492f"/></radialGradient>
<radialGradient id="inside" cx=".61" cy=".74" r=".7">
<stop stop-color="#e59966"/><stop offset=".7" stop-color="#c07048"/><stop offset=".94" stop-color="#9d4d2b"/><stop offset="1" stop-color="#814027"/></radialGradient>
<radialGradient id="porcelain" cx=".6" cy=".62" r=".6">
<stop stop-color="#fffbef"/><stop offset=".68" stop-color="#efe8d9"/><stop offset=".77" stop-color="#ded9cc"/><stop offset=".91" stop-color="#faf7e9"/><stop offset="1" stop-color="#eadfca"/></radialGradient>
<radialGradient id="celadon" cx=".29" cy=".24" r=".79">
<stop stop-color="#b7c6b2"/><stop offset=".54" stop-color="#7a9a89"/><stop offset=".92" stop-color="#44665e"/><stop offset="1" stop-color="#335951"/></radialGradient>
<radialGradient id="honey" cx=".7" cy=".7" r=".8">
<stop stop-color="#f8dc98"/><stop offset=".76" stop-color="#d29644"/><stop offset="1" stop-color="#965319"/></radialGradient>
<pattern id="grain" patternUnits="userSpaceOnUse" width="14" height="17" fill="#4a301b" opacity=".36">
<circle cx="3" cy="7" r=".49"/><circle cx="10" cy="3" r=".35"/><circle cx="7" cy="14" r=".26"/><circle cx="5" cy="2" r=".33"/><circle cx="12" cy="12" r=".55"/>
</pattern>
<g id="bowl">
<circle cx="50" cy="50" r="48" fill="url(#clay)" stroke="#8b472b"/>
<circle cx="50" cy="50" r="45" fill="url(#inside)" stroke="#f3c499" stroke-width="2.3"/>
<circle cx="50" cy="50" r="35.5" fill="none" stroke="#f2ad77" stroke-width=".7"/>
<circle cx="50" cy="50" r="32" fill="none" stroke="#ffd4aa" stroke-width="1.3"/>
${Array.from({length:36},(_,i)=>'<path transform="rotate('+10*i+' 50 50)" d="M50 12q-3-4 0-5 3 1 0 5" fill="#ffe4b8"/>').join('')}
<circle cx="50" cy="50" r="44" fill="url(#grain)"/></g>
<g id="plate">
<circle cx="50" cy="50" r="48" fill="url(#porcelain)" stroke="#94816d" stroke-width=".6"/>
<g stroke="#365475" fill="none">
<circle cx="50" cy="50" r="46.6" stroke-width="1.2"/><circle cx="50" cy="50" r="45.1" stroke-width=".55"/>
<circle cx="50" cy="50" r="35.4" stroke-width="1"/>
<circle cx="50" cy="50" r="33.9" stroke-width=".45"/></g>
${Array.from({length:30},(_,i)=>'<g transform="rotate('+12*i+' 50 50)" fill="#345477"><path d="M50 13C44 7 49 7 50 6 53 8 55 8 50 13M50 12Q45 10 46 8Q44 14 50 12" opacity=".9"/><circle cx="50" cy="9" r=".97" fill="#ede8d9"/><circle cx="46.2" cy="13.5" r=".76"/></g>').join('')}
<circle cx="50" cy="50" r="43" fill="url(#grain)" opacity=".23"/></g>
<g id="vase">
<circle cx="50" cy="50" r="47" fill="url(#celadon)" stroke="#36574d"/>
${Array.from({length:24},(_,i)=>'<path transform="rotate('+15*i+' 50 50)" d="M47 5q-4 14 4 26q-5-13-4-26" fill="#f4f2d0" opacity=".46"/>').join('')}
<circle cx="50" cy="50" r="45" fill="url(#grain)"/>
<circle cx="51" cy="52" r="24" fill="#233f38" opacity=".42"/><circle cx="50" cy="50" r="22" fill="#284a40" stroke="#e7e4be" stroke-width="5"/>
<circle cx="50" cy="50" r="16" fill="#283e34"/></g>
<g id="cup">
<path d="M73 35C102 23 104 78 75 65" fill="none" stroke="#96551c" stroke-width="10"/>
<path d="M73 35C102 23 104 78 75 65" fill="none" stroke="#eab963" stroke-width="7"/>
<circle cx="42" cy="50" r="39" fill="#d3983a" stroke="#8c5319"/>
<circle cx="42" cy="50" r="35" fill="url(#honey)" stroke="#fff0b9" stroke-width="3"/>
<circle cx="42" cy="50" r="36" fill="url(#grain)"/></g>
</defs></svg>`;
document.body.insertAdjacentHTML('beforeend',painted);
function ceramic(p){
  const shape = ['bowl','plate','vase','cup'].find(type=>p.name.toLowerCase().includes(type));
  if(!shape) return '';
  return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#'+shape+'"/></svg>';
}
