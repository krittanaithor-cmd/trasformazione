// Genera cal/kri.ics e cal/lei.ics dalla scheda in index.html. Esegui dalla cartella del repository: node strumenti/cal_gen.js
const fs=require('fs');const m=fs.readFileSync('index.html','utf8');
const cut=n=>{const x=new RegExp('(const|let|var) '+n+'\\s*=').exec(m);const i=m.indexOf('{',x.index);let d=0,q=null;for(let k=i;k<m.length;k++){const c=m[k];if(q){if(c==='\\')k++;else if(c===q)q=null;continue}if("'\"`".includes(c)){q=c;continue}if(c==='{')d++;if(c==='}'&&--d===0)return m.slice(i,k+1)}};
const LIB=eval('('+cut('LIB')+')'),PR=eval('('+cut('PROFILES')+')');
const esc=t=>t.replace(/\\/g,'\\\\').replace(/([,;])/g,'\\$1').replace(/\n/g,'\\n');
const fold=l=>{const o=[];let c='';for(const ch of l){if(Buffer.byteLength(c+ch)>73){o.push(c);c=' '}c+=ch}o.push(c);return o.join('\r\n')};
const short=n=>n.replace(/\s*\(.*?\)/g,'').replace(/\s*(Panatta|Technogym)/g,'').replace('Pure Strength ','').replace(/Multi Hip · /,'');
const T={kri:{a:'041000',b:'052000',al:['-PT25M','-PT7H40M']},lei:{a:'180000',b:'190000',al:['-PT30M','-PT9H']}};
const BD=['SU','MO','TU','WE','TH','FR','SA'];
const TZ=['BEGIN:VTIMEZONE','TZID:Europe/Rome','BEGIN:DAYLIGHT','TZOFFSETFROM:+0100','TZOFFSETTO:+0200','TZNAME:CEST','DTSTART:19700329T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU','END:DAYLIGHT','BEGIN:STANDARD','TZOFFSETFROM:+0200','TZOFFSETTO:+0100','TZNAME:CET','DTSTART:19701025T030000','RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU','END:STANDARD','END:VTIMEZONE'];
for(const [pr,t] of Object.entries(T)){const p=PR[pr];
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Trasformazione//IT','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Allenamenti '+p.name,'X-WR-TIMEZONE:Europe/Rome','REFRESH-INTERVAL;VALUE=DURATION:PT12H','X-PUBLISHED-TTL:PT12H',...TZ];
 for(const d of p.plan){const day=new Date(Date.UTC(2026,11,27+d.d)).toISOString().slice(0,10).replace(/-/g,'');const names=[...new Set(d.ex.map(e=>short(LIB[e.id].n)))];
  const flex=pr==='lei';// sceglie lei il giorno nell'app
  const sum=flex?'Ti alleni oggi? Apri l\'app e scegli il giorno':`${d.name}: ${names.slice(0,3).join(', ')} e altri ${names.length-3}`;
  const desc=flex?'L\'app ti dice a quale allenamento sei arrivata. A fine seduta dai un voto e premi "Salva allenamento".':`Oggi ti aspettano:\n${d.ex.map((e,i)=>`${i+1}. ${short(LIB[e.id].n)} · ${e.r}`).join('\n')}\n\nLe serie della settimana e i pesi dell'ultima volta sono nell'app. A fine seduta premi "Salva allenamento".`;
  L.push('BEGIN:VEVENT',`UID:${pr}-${d.d}@trasformazione`,'DTSTAMP:20261227T160000Z','SEQUENCE:1',`DTSTART;TZID=Europe/Rome:${day}T${t.a}`,`DTEND;TZID=Europe/Rome:${day}T${t.b}`,`RRULE:FREQ=WEEKLY;BYDAY=${BD[d.d]}`,'SUMMARY:'+esc(sum),'DESCRIPTION:'+esc(desc),'TRANSP:TRANSPARENT');
  for(const a of t.al)L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(sum),'TRIGGER:'+a,'END:VALARM');
  L.push('END:VEVENT')}
 L.push('END:VCALENDAR');fs.writeFileSync('cal/'+pr+'.ics',L.map(fold).join('\r\n')+'\r\n')}
