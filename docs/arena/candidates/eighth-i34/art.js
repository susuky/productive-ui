// Each department has a distinct stage mark, also used alongside its number in the sheet.
const lamp = `<defs>
  <linearGradient id="pool" x1=".7" y1="0" x2=".2" y2="1"><stop stop-color="#ffd98a" stop-opacity=".54"/><stop offset="1" stop-color="#f9b350" stop-opacity=".06"/></linearGradient>
  <radialGradient id="floor"><stop stop-color="#ffd783" stop-opacity=".45"/><stop offset="1" stop-color="#ffbe5b" stop-opacity=".10"/></radialGradient>
  <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffd07b" stop-opacity=".36"/><stop offset=".5" stop-color="#ffbd67" stop-opacity=".10"/><stop offset="1" stop-color="#111318" stop-opacity=".6"/></linearGradient>
 </defs>
 <path d="M136 54 12 132a58 7 0 0 0 116 0L158 70Z" fill="url(#pool)"/>
 <path d="M147 58 35 132h36l81-69z" fill="#ffdd8d" opacity=".06"/>
 <ellipse cx="70" cy="132" rx="58" ry="7" fill="url(#floor)"/>
 <ellipse cx="70" cy="132" rx="58" ry="7" fill="none" stroke="currentColor" opacity=".5"/>
 <g fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round">
  <path d="M166 -2v17m-7 0h14m-13 0v26q0 5 7 5h10" opacity=".85"/>
  <g transform="translate(163 46) rotate(-49)">
   <path d="M-20-14h38l4 4v20l-4 4h-38Z" fill="#25272b"/>
   <rect x="-19" y="-14" width="39" height="28" rx="3" fill="url(#steel)"/>
   <path d="M-21-17h-5v34h5Zm-5 4-14-8 3 14 11 3Zm0 26-14 8 3-14 11-3Z" fill="#423b30"/>
   <path d="M-28-6V6" stroke="#ffe7ab" stroke-width="4"/>
   <path d="M12-9V8m4-17V8M-16-10h7m-7 4h6m-6 4h6" opacity=".75"/>
   <circle cx="0" cy="0" r="4" fill="#171a1e"/>
  </g>
 </g>
 <g fill="currentColor" opacity=".6"><circle cx="115" cy="81" r="1"/><circle cx="71" cy="104" r="1"/><circle cx="125" cy="97" r=".8"/><circle cx="94" cy="93" r=".8"/><circle cx="62" cy="121" r="1.3"/><circle cx="98" cy="118" r="1"/></g>`

const wave = `<g stroke="currentColor" fill="none" stroke-linecap="round">
 <path d="M10 78h207" opacity=".42"/>
 ${[4,8,14,9,24,33,17,10,34,48,29,15,39,72,89,58,30,76,103,64,38,42,58,31,25,46,66,49,23,16,33,40,24,12,9,16,8,4].map((h,i) => '<path d="M'+(15+i*5.3)+' '+(78-h/2)+'v'+h+'" opacity="'+(.4+h/180)+'" stroke-width="2.8"/>').join('')}
 </g>`
const fly = `<g stroke="currentColor" fill="none" stroke-linejoin="round" stroke-width="1.5">
 <path d="M29 24h174v6H29ZM50 0v24m48-24v24m44-24v24m41-24v24" opacity=".6"/>
 <path d="M51 30v49m131-49v49M42 79h150v5H42Z"/>
 <path d="M52 84v45q31-9 63 0t66 0V84Z" fill="currentColor" fill-opacity=".1"/>
 <path d="M63 84v42m12-42v40m16-40v42m15-42v42m17-42v47m15-47v48m14-48v50m15-50v48" opacity=".5"/>
 <path d="M116 66V41m-9 9 9-9 9 9" stroke-width="2.5"/>
 </g>`
export const sceneMark = department => '<svg class="stage-art" aria-hidden="true" viewBox="0 0 224 150">'+({LX:lamp,SND:wave,FLY:fly}[department]||'')+'</svg>'
