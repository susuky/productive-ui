const {write}=require('./base.cjs')
const area=(w,h,title,contents)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><g class="layer" id="base"><title>'+title+'</title>'+contents+'</g></svg>\n'
write('lantern.svg',area(240,288,'Lantern',`
 <rect id="mast" class="bar" x="18" y="17" width="57" height="39" rx="3" ry="3" fill="#201980" stroke="#512a55" stroke-width="2"/>
 <rect id="barge" x="94" y="17" width="42" height="51" fill="#855d17"/>
 <path id="kite" d="M 160,59 L 186,10 L 217,59 Z" fill="#129172" stroke="#201980" stroke-width="2"/>
 <g id="duo" fill="#c73664"><rect id="sail" x="14" y="81" width="44" height="30" fill="#872203"/><circle id="moon" cx="84" cy="96" r="19"/></g>
 <text id="word" x="117" y="108" font-family="DejaVu Sans" font-size="21" fill="#18209d">cacao77</text>
 <text id="lines" x="24" y="149" font-family="DejaVu Sans" font-size="22" fill="#105410" stroke="#283943" stroke-width="0.3"><tspan id="north" x="24" y="149" fill="#921014">Lime</tspan><tspan id="south" x="54" y="184" fill="#0050a2">Abba</tspan><tspan id="end">Zoo</tspan></text>
 <text id="drift" x="29" y="215" font-family="DejaVu Sans" font-size="19" fill="#493951"><tspan x="29">Tai</tspan><tspan x="64" dy="23" fill="#124343">wan2</tspan></text>
 <text id="map" x="19 45 69 101 132" y="271 264 268 267 274" font-family="DejaVu Sans" font-size="19" fill="#694592">KAKAO</text>
`))
write('lagoon.svg',area(216,230,'Lagoon','<circle id="reef" cx="70" cy="71" r="39" fill="#c49d23"/><rect x="28" y="137" width="119" height="32" fill="#382155" id="isle"/>'))

