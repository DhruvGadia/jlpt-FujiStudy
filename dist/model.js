'use strict';
const KEY='fujistudy-jlpt-v1';
const pad=n=>String(n).padStart(2,'0');
const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const dt=s=>new Date(s+'T12:00:00');
const shift=(s,n)=>{let d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const dif=(a,b)=>Math.round((dt(a)-dt(b))/86400000);
const dow=s=>(dt(s).getDay()+6)%7;
const monday=s=>shift(s,-dow(s));
const fmt=(s,options={month:'short',day:'numeric'})=>dt(s).toLocaleDateString('en-US',options);
const longDate=s=>fmt(s,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const weekDates=w=>days.map((_,i)=>shift(w,i));
const weekLabel=w=>fmt(w)+' – '+(dt(w).getMonth()===dt(shift(w,6)).getMonth()?dt(shift(w,6)).getDate():fmt(shift(w,6)));
const uid=()=>crypto.randomUUID();
const sum=tasks=>tasks.reduce((v,t)=>v+t.mins,0);
let today=iso(new Date());
const kinds={
 h:['Hiragana','kana','purple','kana'],k:['Katakana','kana','pink','kana'],v:['Vocabulary','book','mint','vocabulary'],
 g:['Grammar','grammar','gold','grammar'],notes:['Anime notes','notes','pink','anime'],rev:['Revision','revise','blue','revision'],
 mock:['Mock test','mock','purple','tests'],custom:['Other study','checkList','blue','planner'],class:['Academics','school','gray','planner']
};
const kanaRows=['Vowels','K row','S row','T row','N row','H row','M row','Y row','R row','W row & n','G row','Z row','D row','B row','P row','Kya row','Sha row','Cha row','Nya row','Hya row','Mya row','Rya row','Gya row','Ja row','Bya row','Pya row'];
const groups={v:[...new Set(VOCAB.map(x=>x.group))],g:[...new Set(GRAMMAR.map(x=>x.group))],h:kanaRows,k:kanaRows};
const states=['Not started','Learning','Revised'];
const initialNotes=[
 {id:'n1',source:'School anime',scene:'A new classmate introduces herself',jp:'はじめまして。ミナです。',roman:'Hajimemashite. Mina desu.',meaning:'Nice to meet you. I’m Mina.',tip:'The name comes before です (desu). Try replacing ミナ with your name.'},
 {id:'n2',source:'Sports anime',scene:'The team gets ready for practice',jp:'いっしょに れんしゅうしましょう。',roman:'Issho ni renshū shimashō.',meaning:'Let’s practice together.',tip:'いっしょに means together. Use ましょう to invite someone to do something with you.'},
 {id:'n3',source:'Slice of life',scene:'After school at the station',jp:'バスは どこですか。',roman:'Basu wa doko desu ka.',meaning:'Where is the bus?',tip:'どこ asks where. は marks the topic and sounds like “wa”. Try えき (station) in place of バス.'}
];
function initialState(){
 const s={version:1,start:today,goal:'2027-07-04',minutes:35,days:[0,1,3,5,6],tasks:[],deletedSlots:[],plannedDates:[],status:{},notes:initialNotes,checks:{},tests:[],items:[],light:[],name:''};
 rebuild(s);
 return s
}
function taskTitle(kind,unit){
 const name=kinds[kind][0];
 if(kind==='h'||kind==='k')return name+' practice';
 if(kind==='v'||kind==='g')return name+' · '+groups[kind][unit];
 return name
}
function dayLimit(s,date){
 return s.light.includes(monday(date))?Math.min(15,s.minutes):s.minutes
}
function generateDay(s,date,seq){
 const remaining=dif(s.goal,date),limit=dayLimit(s,date);
 const group=Math.floor(seq/4)%12;
 const list=[];
 // Slot identity stays the same when a task changes type, title or date.
 const auto=(kind,unit,mins,title='')=>({id:uid(),date,plannedDate:date,kind,unit,mins,title:title||taskTitle(kind,unit),done:false,seq,slot:seq+':'+list.length,auto:true});
 const first=limit<=15?5:Math.ceil((limit*.4)/5)*5;
 const second=Math.max(5,Math.floor((limit*.30)/5)*5),third=limit-first-second;
 // Scheduled mock days replace kana practice. Keep the kana rotation continuous.
 const practice=seq-Math.max(0,Math.floor(seq/10)-4);
 const row=practice<20?practice%10:practice<52?10+(practice-20)%16:Math.floor((practice-52)/2)%26;
 const script=practice<10||practice>=20&&practice<36||practice>=52&&practice%2===0?'h':'k';
 if(remaining<=2&&seq>1) return [auto('rev',0,Math.min(15,limit),'Light review before the exam')];
 const lateMock=s.days.length===1&&seq>2&&remaining>=8&&remaining<=14;
 if(lateMock||(remaining<=45||seq>=45)&&seq%10===9) return [auto('mock',0,limit,'Mock test · Practice and log results')];
 list.push(auto(script,row,first));
 list.push(seq%5===4?auto('rev',0,second,'Weekly revision'):seq%5===3?auto('notes',0,second,'Listen for a phrase in an anime scene'):auto('v',group,second));
 if(third>0)list.push(seq%5===4?auto('rev',0,third,'Read a short passage aloud'):auto('g',group,third));
 return list
}
function prepareSchedule(s){
 if(!Array.isArray(s.deletedSlots))s.deletedSlots=[];
 if(Array.isArray(s.plannedDates))return s;
 // Upgrade earlier browser saves and backups without discarding manual changes.
 s.plannedDates=[];
 for(const t of s.tasks){
  if(!Number.isInteger(t.seq)||t.seq<0||t.seq>10000)continue;
  t.plannedDate??=t.date;
  const secondary=t.kind==='v'||t.kind==='notes'||t.title==='Weekly revision';
  const third=t.kind==='g'||t.title==='Read a short passage aloud';
  t.slot??=t.seq+':'+(secondary?1:third?2:0);
  if(!s.plannedDates[t.seq]||t.auto)s.plannedDates[t.seq]=t.plannedDate;
 }
 return s
}
function rebuild(s,onlyWeek=null){
 prepareSchedule(s);
 const inScope=d=>d>=today&&(!onlyWeek||monday(d)===onlyWeek);
 const keep=s.tasks.filter(t=>!inScope(t.date)||!t.auto||t.done);
 const fixed=new Set([...s.deletedSlots,...keep.map(t=>t.slot).filter(Boolean)]);
 const blocked=new Set(keep.filter(t=>t.kind==='class').map(t=>t.date));
 const used=new Map();
 for(const t of keep)if(t.kind!=='class')used.set(t.date,(used.get(t.date)||0)+t.mins);
 // Scheduling history is independent of moving or deleting any individual task.
 // A light week reuses its own date assignments, leaving all other weeks intact.
 if(!onlyWeek){
  let history=0;
  s.plannedDates.forEach((d,i)=>{if(d&&d<today)history=i+1});
  s.plannedDates.length=history;
  for(let date=today;date<s.goal;date=shift(date,1)){
   if(s.days.includes(dow(date))&&!blocked.has(date))s.plannedDates.push(date);
  }
 }
 s.tasks=keep;
 s.plannedDates.forEach((date,seq)=>{
  if(!date||!inScope(date)||date>=s.goal||blocked.has(date))return;
  const batch=generateDay(s,date,seq).filter(t=>!fixed.has(t.slot));
  // Preserve user-entered durations. Fit suggestions into the time left.
  let room=dayLimit(s,date)-(used.get(date)||0);
  const count=Math.min(batch.length,Math.floor(room/5));
  for(let i=0;i<count;i++){
   const task=batch[i];
   task.mins=Math.min(task.mins,room-5*(count-i-1));
   room-=task.mins;
   s.tasks.push(task);
  }
 });
}
function restore(){
 try {const s=JSON.parse(localStorage.getItem(KEY));if(s?.version===1)return prepareSchedule(s)}catch{}
 return initialState()
}
let data=restore();
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(prepareSchedule(data)));return true}catch{return false}
}
function statusOf(id){return data.status[id]||states[0]}
function tasksOn(d,all=false){return data.tasks.filter(t=>t.date===d&&(all||t.kind!=='class')).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'))}
function inWeek(w){return weekDates(w).flatMap(d=>tasksOn(d))}
function lookup(id){return data.tasks.find(t=>t.id===id)}
function library(k){return [...(k==='v'?VOCAB:GRAMMAR),...data.items.filter(x=>x.kind===k)]}
function ids(k){return k==='v'||k==='g'?library(k).map(x=>x.id):Array.from({length:104},(_,i)=>k+i)}
function streak(){
 const dates=new Set(data.tasks.filter(t=>t.done&&t.kind!=='class').map(t=>t.completed||t.date));
 let d=dates.has(today)?today:shift(today,-1),n=0;
 while(dates.has(d)){n++;d=shift(d,-1)}
 return n
}
function revisionItems(week){
 return data.checks[week]??=(['Read this week’s hiragana and katakana without romaji','Recall five words from their English meanings','Make two sentences with a new grammar pattern','Listen to a short scene twice and write down one phrase','Read a short Japanese passage and check unfamiliar words','Review any mock-test mistakes'].map(title=>({title,id:uid(),done:false})))
}

