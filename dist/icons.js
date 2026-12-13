const symbols={
 home:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 week:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7.5 14h.1m4.4 0h.1m4.4 0h.1m-9.1 3.5h.1m4.4 0h.1"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 grammar:'<path d="m14 5 5 5M3 21l5-1L21 7q1-1-1-3l-1-1q-2-2-3-1L4 15ZM13 21h8"/>',
 notes:'<rect x="2.5" y="6" width="19" height="15" rx="3"/><path d="m8 2 4 4 4-4m-6 8 5 3.5-5 3.5z"/>',
 checkList:'<rect x="4" y="5" width="16" height="17" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1.5" fill="none"/><path d="m8 14 3 3 5-6"/>',
 revise:'<path d="M3 10A9 9 0 0 1 19 6l2 3m0-5v5h-5m5 5A9 9 0 0 1 5 18l-2-3m0 5v-5h5"/>',
 mock:'<path d="M6 2h8l5 5v13q0 2-2 2H6q-2 0-2-2V4q0-2 2-2ZM13 2v6h6M8 12h7m-7 4h5"/>',
 gear:'<circle cx="12" cy="12" r="3.3"/><path d="m9.5 3 .7-1h3.6l.7 2.4 2 .9 2.3-1.1 2.3 2.5-1.2 2.2.8 2 2 .8v2.7l-2.5.9-.9 1.8.8 2-2.4 2-2.2-1-1.8.6-.6 1.8H10l-.8-2.2-2-.9-2 .8L3 18l.9-2.2-.8-2-1.9-.6V10l2.2-.8.9-2-.8-2L5.8 3l2.3 1.2 1.3-.4Z" transform="translate(1.2 1) scale(.9)"/>',
 adjust:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="2.7"/>',
 more:'<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>',
 next:'<path d="m9 6 6 6-6 6"/>',prev:'<path d="m15 6-6 6 6 6"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 4.3q0-2.3 2.1-1.2L20 10.6q1.9 1.4 0 2.8L8.1 21Q6 22 6 19.7Z"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
 search:'<circle cx="10" cy="10" r="6.6"/><path d="m15 15 6 6"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
 chart:'<path d="M4 20v-6M12 20V4M20 20V9" stroke-width="3.5"/>',
 swap:'<path d="M14 21H5q-2 0-2-2V7q0-2 2-2h13q2 0 2 2v3M7 3v4m9-4v4M3 10h9"/><circle cx="17" cy="16.5" r="5.2" fill="none"/><path d="M17 14v2.6l1.4.9"/>',
 school:'<path d="m2 9 10-5 10 5-10 5ZM6 11v6q6 5 12 0v-6m4-2v7"/>',
};
function icon(name,size=20){
 if(name==='kana')return '<span class="kana-symbol" lang="ja" aria-hidden="true">あ</span>';
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true">${symbols[name]||''}</svg>`
}
