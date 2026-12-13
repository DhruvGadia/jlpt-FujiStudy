'use strict';
const $=s=>document.querySelector(s),page=$('#page'),dialog=$('#sheet');
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const nav={dashboard:['Dashboard','home'],planner:['Weekly planner','week'],kana:['Kana practice','kana'],vocabulary:['Vocabulary','book'],grammar:['Grammar','grammar'],anime:['Anime notes','notes'],revision:['Revision','checkList'],tests:['Mock tests','chart']};
let view='dashboard',week=monday(today),selected=today,active=null,kanaSetup={},timer,filter={},revWeek=monday(today);
const prints={
 moon:'Moonlit torii gate and Mount Fuji',
 cranes:'Cranes above a temple courtyard',
 pagoda:'Vermilion pagoda and plum blossoms',
 autumn:'Autumn maples and Mount Fuji'
};
let scene='moon';
try {
 const saved=localStorage.getItem(KEY+'-print');
 if(Object.hasOwn(prints,saved))scene=saved;
}catch{}
function artwork(key,decorative=true){
 const active=!decorative&&key===scene;
 const src='prints/'+key+(decorative?'.png':'-hd.jpg');
 return `<span class="print print-${key}${active?' scene-current':''}"${active?'':' aria-hidden="true"'}><img src="${src}" fetchpriority="${active?'high':'low'}" alt="${decorative?'':prints[key]}"></span>`
}
function changePrint(key){
 if(scene===key||!Object.hasOwn(prints,key))return;
 scene=key;
 const cover=$('.cover'),old=cover.querySelector('.scene-current');
 cover.dataset.scene=scene;
 old.classList.remove('scene-current');
 old.setAttribute('aria-hidden','true');
 const next=cover.querySelector('.print-'+scene);
 next.classList.add('scene-current');
 next.removeAttribute('aria-hidden');
 for(const el of cover.querySelectorAll('[data-do="scene"]'))el.setAttribute('aria-pressed',el.dataset.id===scene);
 try{localStorage.setItem(KEY+'-print',scene)}catch{}
}
function toast(msg){
 clearTimeout(timer);
 const el=$('#toast');el.textContent=msg;el.classList.add('shown');
 timer=setTimeout(()=>el.classList.remove('shown'),3000)
}
const btn=(label,action,id='',style='secondary',i='')=>`<button type="button" class="${style}" data-do="${action}" data-id="${esc(id)}">${i?icon(i,18):''}${esc(label)}</button>`;
const ib=(i,action,title,id='',size=19)=>`<button type="button" class="ib" aria-label="${esc(title)}" title="${esc(title)}" data-do="${action}" data-id="${esc(id)}">${icon(i,size)}</button>`;
function bar(n,total){return `<div class="bar"><i style="width:${total?Math.min(100,100*n/total):0}%"></i></div>`}
const empty=(msg,more='')=>`<div class="empty">${esc(msg)}${more}</div>`;
const options=(values,current)=>values.map(o=>{let [a,b]=Array.isArray(o)?o:[o,o];return `<option value="${esc(a)}" ${String(a)===String(current)?'selected':''}>${esc(b)}</option>`}).join('');
const input=(label,name,value='',type='text',attrs='')=>`<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const select=(label,name,values,current,attrs='')=>`<label class="field">${label}<select name="${name}" ${attrs}>${options(values,current)}</select></label>`;
const textarea=(label,name,value='')=>`<label class="field">${label}<textarea rows="3" maxlength="1400" name="${name}">${esc(value)}</textarea></label>`;
const head=(title,i,extra='')=>`<div class="row between wrap"><h2>${i?icon(i,23):''}${esc(title)}</h2>${extra}</div>`;
const subhead=(copy,buttons='')=>`<div class="sub row between wrap"><p>${esc(copy)}</p><div class="row wrap gap">${buttons}</div></div>`;
const statusSelect=id=>`<select class="status s${states.indexOf(statusOf(id))}" data-status="${esc(id)}" aria-label="Study status">${options(states,statusOf(id))}</select>`;
function modal(title,html,submit,onSubmit,left=''){
 dialog.innerHTML=`<div class="row between"><h2 id="sheet-title">${esc(title)}</h2>${ib('x','close','Close dialog')}</div><form>${html}<p id="error" role="alert"></p>${submit?`<div class="row gap wrap footer">${left}<span class="grow"></span>${btn('Cancel','close')}<button class="primary" type="submit">${esc(submit)}</button></div>`:''}</form>`;
 const form=dialog.querySelector('form');
 form.onsubmit=e=>{e.preventDefault();if(!onSubmit)return;const values=Object.fromEntries(new FormData(form));for(let key in values)values[key]=values[key].trim();onSubmit(values,form)};
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 return form
}
const error=msg=>$('#error').textContent=msg;
function commit(msg){
 if(dialog.open)dialog.close();
 const saved=save();render();
 if(!saved)toast('Storage unavailable. Changes only last until you reload.');else if(msg)toast(msg)
}
function setStatus(id,value){
 data.status[id]=value;
 if(!save())toast('Storage unavailable. Changes only last until you reload.')
}
function go(target,params={}){
 if(dialog.open)dialog.close();
 document.body.classList.remove('nav-open');
 view=Object.hasOwn(nav,target)?target:'dashboard';filter={};active=params.session||null;
 week=params.week||monday(today);selected=params.day||today;revWeek=week;kanaSetup=params;
 if(location.hash!=='#'+view)history.pushState(null,'','#'+view);
 render();window.scrollTo(0,0)
}
window.addEventListener('popstate',()=>go(location.hash.slice(1)||'dashboard'));
function shell(){
 const left=dif(data.goal,today);
 $('#sidebar').innerHTML=`<div class="brandrow"><a class="brand" href="#dashboard" data-do="go" data-id="dashboard"><img src="mount.svg" alt=""><span>Fuji<b>Study</b></span></a>${ib('x','hide-nav','Close menu')}</div>
 <nav>${Object.entries(nav).map(([id,[title,i]])=>`${id==='kana'?'<h3>Study</h3>':id==='revision'?'<h3>Review</h3>':''}<a data-do="go" data-id="${id}" href="#${id}" ${id===view?'aria-current="page"':''}>${icon(i,21)}${title}</a>`).join('')}</nav>
 <div class="sidebar-bottom">
 <button class="exam" data-do="settings" title="Edit exam target">${artwork('cranes')}<span class="exam-label">JLPT N5</span><strong>${left>0?left+' days left':left===0?'Target day':'Target passed'}</strong><span>${fmt(data.goal,{month:'long',year:'numeric'})}</span></button>
 <button class="settings" data-do="settings">${icon('gear',22)} Settings</button></div>`;
 $('#header').innerHTML=`<div class="row gap">${ib('menu','show-nav','Open navigation','',23)}<h1 id="title">${nav[view][0]}</h1></div>
 <div class="head-tools row"><span class="date row gap">${icon('calendar',18)}${longDate(today)}</span><span class="streak row" title="Consecutive days with a completed study task">${streak()} day streak</span><button class="quick-settings" data-do="settings" aria-label="Study settings">${icon('gear',21)}</button></div>`
}
function render(){
 shell();
 document.title=nav[view][0]+' · FujiStudy';
 switch(view){
  case 'dashboard': dashboard();break;
  case 'planner': planner();break;
  case 'kana':
    page.innerHTML='<div id="kana-root"></div>';
    Kana.render($('#kana-root'),{script:kanaSetup.script,row:kanaSetup.row,status:statusOf,setStatus,fromSession:!!active,finish:()=>finish(active)});break;
  case 'vocabulary':case 'grammar':libraryPage();break;
  case 'anime':notesPage();break;
  case 'revision':revision();break;
  case 'tests':tests();break;
 }
}
const kindIcon=k=>`<span class="typeicon ${kinds[k][2]}">${k==='k'?'<span lang="ja">ア</span>':icon(kinds[k][1],21)}</span>`;
const box=(done,action,id,label)=>`<button type="button" role="checkbox" aria-checked="${!!done}" class="box${done?' checked':''}" data-do="${action}" data-id="${id}" aria-label="${esc(label)}">${done?icon('check',15):''}</button>`;
function taskLine(t){
 const academic=t.kind==='class',kana=['h','k'].includes(t.kind);
 const detail=kana?' · '+kanaRows[t.unit]:'';
 return `<div class="task row ${t.done?'done':''}">${academic?'':box(t.done,'toggle',t.id,t.title)}${kindIcon(t.kind)}
 <button class="task-label" data-do="${academic?'edit':'study'}" data-id="${t.id}">${esc(t.title)}<span>${esc(detail)}</span>${t.time?`<small>${esc(t.time)}</small>`:''}</button>
 <span class="duration row">${icon('clock',16)}${t.mins} min</span>${ib('more','task-menu','Options for '+t.title,t.id,20)}</div>`
}
const arrows=type=>`<div class="row week-nav">${ib('prev','prev-'+type,'Previous week')}${ib('next','next-'+type,'Next week')}</div>`;
function dashboard(){
 const entering=!page.querySelector('.cover');
 const tasks=tasksOn(selected),now=tasksOn(today),todos=now.filter(t=>!t.done),completed=tasks.filter(t=>t.done).length;
 const weekly=inWeek(week),minutes=sum(weekly.filter(t=>t.done)),total=sum(weekly);
 const sub=selected===today?'Today’s tasks':fmt(selected,{weekday:'short',month:'short',day:'numeric'})+' tasks';
 const missed=data.tasks.filter(t=>!t.done&&t.kind!=='class'&&t.date<today);
 const name=data.name?', '+esc(data.name):'';
 page.innerHTML=`<section aria-labelledby="welcome" class="cover${entering?' enter':''}" data-scene="${scene}">
  <div class="scenery">${Object.keys(prints).map(key=>artwork(key,false)).join('')}</div>
  <div class="cover-copy"><h2 id="welcome">Konnichiwa${name}!</h2>
   <p>${todos.length?`You have <b>${sum(todos)} minutes</b> of Japanese planned today.`:now.length?'You’ve finished today’s plan. Nice work!':'A free day today. Try a little kana if you like.'}</p>
   <div class="row gap">${btn(todos.length?'Start studying':'Practice kana',todos.length?'study':'go',todos[0]?.id||'kana','primary','play')}${btn('Adjust plan','adjust','','secondary','adjust')}</div>
  </div>
  <div class="print-picker" role="group" aria-label="Dashboard artwork">${Object.entries(prints).map(([id,title])=>`<button data-do="scene" data-id="${id}" aria-label="${title}" title="${title}" aria-pressed="${scene===id}"></button>`).join('')}</div>
  </section>
 <div class="dashgrid">
 <section class="card daily">${head(sub,'checkList',`<span class="pill">${completed} of ${tasks.length} done</span>`)}
 <div class="task-list">${tasks.length?tasks.map(taskLine).join(''):empty('No study tasks scheduled for this day.')}</div>
 <div class="row between">${btn('Add task','new-task',selected,'link','plus')}${selected===today?'':btn('Back to today','reset-week','','link')}</div></section>
 <section class="card weekcard">
 ${head(monday(today)===week?'This week':'Week plan','week',`<div class="row gap"><span class="range">${weekLabel(week)}</span>${arrows('week')}</div>`)}
 <div class="days">${weekDates(week).map((d,i)=>{
   const ts=tasksOn(d),complete=ts.length&&ts.every(t=>t.done);
   return `<button data-do="pick" data-id="${d}" aria-pressed="${d===selected}" title="${longDate(d)} · ${ts.length} tasks" class="day ${d===selected?'selected':''} ${d===today?'today':''}"><span>${days[i]}</span><b>${dt(d).getDate()}</b>${complete?icon('check',14):`<i class="${ts.length?'planned':''}"></i>`}</button>`
 }).join('')}</div>
 <div class="goal"><div class="row between"><b>Weekly study time</b><span><strong>${minutes}</strong> / ${total} min</span></div>${bar(minutes,total)}</div>
 <div class="catch row">${icon('swap',21)}<span>${missed.length?missed.length+' overdue task'+(missed.length===1?'':'s'):'Missed a session?'}</span>${btn('Reschedule','missed','','link')}</div></section></div>
 <section class="progress-section">${head('Study progress','',btn('View details','progress','','link'))}
 <div class="tiles">${Object.keys(groups).sort((a,b)=>'hkvg'.indexOf(a)-'hkvg'.indexOf(b)).map(k=>{
  const all=ids(k),n=all.filter(id=>statusOf(id)==='Revised').length;
  const [name,,color]=kinds[k];
  const print={h:'pagoda',k:'moon',v:'autumn',g:'cranes'}[k];
  return `<button data-do="tile" data-id="${k}" class="tile ${color}">${artwork(print)}<strong>${name}</strong><span class="tile-count">${n} / ${all.length} revised</span>${bar(n,all.length)}</button>`
 }).join('')}</div></section>`
}
function progress(){
 modal('Study progress',`<p>Mark a card as Learning when you first study it, then Revised when you can recall it on your own.</p>
 ${['h','k','v','g'].map(k=>{
 const all=ids(k);
 return `<div class="statline">${head(kinds[k][0],'',btn('Practice','tile',k,'link'))}
 <div class="row between wrap">${states.map(st=>`<span>${all.filter(i=>statusOf(i)===st).length} ${st.toLowerCase()}</span>`).join('')}</div>
 ${bar(all.filter(i=>statusOf(i)==='Revised').length,all.length)}</div>`
 }).join('')}<p class="muted">Each script includes 46 basic characters, 25 voiced and P sounds, and 33 combinations. These are starter materials for N5.</p>`)
}
function planner(){
 const weekly=inWeek(week),light=data.light.includes(week);
 page.innerHTML=`${subhead('Plan around classes and deadlines. Select any task to start studying.',btn('Adjust plan','adjust','','secondary','adjust')+btn('Add task','new-task',week===monday(today)?today:week,'primary','plus'))}
 <section class="card plan"><div class="row between wrap gap"><div class="row gap wrap"><h2>${weekLabel(week)}, ${dt(shift(week,6)).getFullYear()}</h2>${arrows('week')}${week!==monday(today)?btn('Today','reset-week','','link'):''}</div>
 <div class="row gap wrap">${btn('Add class or deadline','academic',week===monday(today)?today:week,'link','school')}${btn('Reschedule','missed','','secondary','swap')}</div></div>
 <div class="row between wrap gap plan-summary"><span>${weekly.filter(t=>t.done).length} of ${weekly.length} tasks done · ${sum(weekly)} min planned</span>${shift(week,6)>=today&&week<data.goal?btn(light?'Restore regular week':'Make this a light week','light',week,'link','clock'):''}</div>
 ${weekDates(week).map((d,i)=>{
 const tasks=tasksOn(d,true),t=tasks.filter(x=>x.kind!=='class');
 return `<article class="plan-day ${d===today?'current':''}"><div class="dayheading"><strong>${days[i]}, ${fmt(d)}</strong><small>${d===today?'Today · ':''}${sum(t)} min</small></div>
 <div class="plan-list">${tasks.length?tasks.map(taskLine).join(''):'<span class="muted">Free day</span>'}</div><div class="row">${t.some(x=>!x.done)?ib('swap','move-day','Move unfinished tasks',d):''}${ib('plus','new-task','Add to '+fmt(d),d)}</div></article>`
 }).join('')}</section>`
}
function adjust(){
 const form=modal('Adjust study plan',`<p>Choose the days that fit around your classes. Your plan runs until ${fmt(data.goal,{month:'long',day:'numeric',year:'numeric'})}.</p>
 <fieldset><legend>Study days</legend><div class="pick-days">${days.map((d,i)=>`<label><input name="days" type="checkbox" value="${i}" ${data.days.includes(i)?'checked':''}><span>${d}</span></label>`).join('')}</div></fieldset>
 ${select('Time per study day','minutes',[15,25,35,45,60].map(n=>[n,n+' minutes']),data.minutes)}
 <p class="tip">This replaces the suggested schedule from today onward. Completed, edited and moved tasks stay in place. Days with classes or deadlines are left free.</p>
 <div class="row gap wrap">${btn('Reschedule a missed session','missed','','link','swap')}${btn('Edit target date','settings','','link','calendar')}</div>`,'Update plan',(v,form)=>{
  const chosen=new FormData(form).getAll('days').map(Number);
  if(!chosen.length)return error('Choose at least one study day.');
  data.days=chosen;data.minutes=+v.minutes;rebuild(data);commit('Study plan updated')
 })
}
function lightWeek(w){
 const light=data.light.includes(w);
 modal(light?'Restore this week?':'Make this a light week?',`<p>${weekLabel(w)} · Set each remaining study day to ${light?data.minutes:15} minutes. Your completed tasks, custom tasks and other weeks stay as they are.</p>`,light?'Restore week':'Lighten week',()=>{
  data.light=light?data.light.filter(d=>d!==w):[...data.light,w];
  rebuild(data,w);commit('Week updated')
 })
}
function taskForm(date,t=null,academic=false){
 const kind=t?.kind||(academic?'class':'h');
 const units=(k)=>groups[k]?select('Lesson','unit',groups[k].map((s,i)=>[i,s]),k===t?.kind?t.unit:0):'';
 const form=modal(t?'Edit task':academic?'Add class or deadline':'Add task',`
 ${select('Type','kind',Object.entries(kinds).map(([k,a])=>[k,a[0]]),kind)}
 <div id="lesson">${units(kind)}</div>
 ${input('Task name','title',t?.title||'','text',`maxlength="85" placeholder="${esc(taskTitle(kind,t?.unit||0))}"`)}
 <div class="fields">${input('Date','date',date,'date','required')}${input('Minutes','mins',t?.mins||(academic?60:15),'number','min="1" max="720" required')}</div>
 ${input('Start time (optional)','time',t?.time,'time')}
 <div id="busy"></div>`,t?'Save changes':'Add to planner',v=>{
  if((v.kind==='class'||v.kind==='custom')&&!v.title)return error('Give this task a name.');
  const newTask={...t,id:t?.id||uid(),date:v.date,mins:+v.mins,kind:v.kind,unit:+v.unit||0,time:v.time,title:v.title||taskTitle(v.kind,+v.unit||0),done:t?.done||false,auto:false};
  if(t)Object.assign(t,newTask);else data.tasks.push(newTask);
  if(v.kind==='class'&&v.move){
    const load=tasksOn(v.date).filter(x=>!x.done);
    const to=nextOpen(v.date);
    if(to)load.forEach(x=>{x.date=to;x.auto=false});
  }
  week=monday(v.date);selected=v.date;
  commit(t?'Changes saved':'Added to '+fmt(v.date))
 },t?btn('Delete','remove-task',t.id,'danger','trash'):'');
 function busy(){
   const d=form.elements.date.value;
   const pending=tasksOn(d).filter(x=>!x.done&&x.id!==t?.id);
   const dest=d&&nextOpen(d);
   $('#busy').innerHTML=form.elements.kind.value==='class'&&pending.length&&d?(dest?`<label class="row gap"><input type="checkbox" name="move" checked>Move ${pending.length} unfinished study tasks to ${fmt(dest)}</label>`:'<p>No free days before your target. Use Reschedule to pick a day manually.</p>'):''
 }
 form.elements.kind.onchange=()=>{
  const k=form.elements.kind.value;
  $('#lesson').innerHTML=units(k);
  form.elements.title.placeholder=taskTitle(k,0);busy()
 };
 form.elements.date.onchange=busy;
 $('#lesson').onchange=()=>{form.elements.title.placeholder=taskTitle(form.elements.kind.value,+form.elements.unit.value)};
 busy()
}
function nextOpen(d){
 const start=d<today?today:shift(d,1);
 for(let x=start;x<data.goal;x=shift(x,1)){
  if(!tasksOn(x,true).length)return x
 }
 return ''
}
function taskMenu(id){
 const t=lookup(id);
 modal('Task options',`<p>${esc(t.title)} · ${fmt(t.date)} · ${t.mins} min</p><div class="menu-stack">
 ${!t.done&&t.kind!=='class'?btn('Start studying','study',id,'primary','play'):''}
 ${btn('Edit task','edit',id,'secondary','grammar')}
 ${btn('Move to another day','move',id,'secondary','swap')}
 ${btn('Delete task','remove-task',id,'danger','trash')}</div>`)
}
function reschedule(id=null,date=null){
 const t=lookup(id);
 const pending=data.tasks.filter(x=>!x.done&&x.kind!=='class').sort((a,b)=>a.date.localeCompare(b.date));
 const choices=[...new Set(pending.map(x=>x.date))];
 if(!t&&!choices.length)return modal('Reschedule a session','<p>All planned sessions are complete.</p>'+btn('Add task','new-task',today,'primary','plus'));
 const source=t?.date||date||choices[0];
 const form=modal('Reschedule a session',`
 ${t?`<p>${esc(t.title)} · ${fmt(source)}</p>`:select('Choose a session','source',choices.map(d=>[d,longDate(d)+(d<today?'  ·  Missed':'')]),source)}
 <div id="move-tasks"></div>
 ${input('Move to','date','','date',`required min="${today}"`)}<div id="load" class="tip"></div>`,'Move tasks',(v,f)=>{
 const chosen=new FormData(f).getAll('move');
 if(!chosen.length)return error('Choose at least one task.');
 if((v.source||source)===v.date)return error('Choose a different day.');
 chosen.forEach(k=>{const task=lookup(k);task.date=v.date;task.auto=false});
 selected=v.date;week=monday(selected);commit('Moved '+chosen.length+' task'+(chosen.length===1?'':'s')+' to '+fmt(selected))
 });
 function showTasks(){
 const d=t?source:form.elements.source.value;
 const tasks=t?[t]:pending.filter(x=>x.date===d);
 $('#move-tasks').innerHTML=tasks.map(x=>`<label class="row gap"><input type="checkbox" name="move" value="${x.id}" checked> ${esc(x.title)} · ${x.mins} min</label>`).join('');
 form.elements.date.value=nextOpen(d);
 showLoad()
 }
 function showLoad(){
 const dest=form.elements.date.value,ts=tasksOn(dest,true);
 const extra=sum(new FormData(form).getAll('move').map(lookup));
 $('#load').textContent=dest?fmt(dest,{weekday:'long',month:'short',day:'numeric'})+' · '+sum(ts.filter(x=>x.kind!=='class'))+' min of study already planned. Moving '+extra+' min.'+(ts.some(x=>x.kind==='class')?' You also have academics scheduled.':'')+(dest>=data.goal?' This is on or after your study target.':''):'Choose a date. There are no free days left before your study target.'
 }
 form.onchange=e=>e.target.name==='source'?showTasks():showLoad();showTasks()
}
function confirmDelete(subtitle,onDelete){
 modal('Delete this item?',`<p>${esc(subtitle)}</p>`,'Delete',()=>{onDelete();commit('Deleted')})
}
function settings(){
 modal('Study settings',`
 ${input('First name (optional)','name',data.name,'text','maxlength="18"')}
 ${input('JLPT N5 study target','goal',data.goal,'date',`required min="${data.goal<today?data.goal:today}" max="${shift(today,730)}"`)}
 <p class="tip">July 4, 2027 is a provisional planning date. Check the <a target="_blank" rel="noopener" href="https://www.jlpt.jp/e/application/overseas_index.html">official JLPT schedule</a> for your test centre.</p>
 <div class="backup"><h3>Your data</h3><p>Saved in this browser on this device. Export a backup to keep your progress or transfer it to another browser.</p>
 <div class="row gap wrap">${btn('Export backup','export')}${btn('Import backup','import')}<input type="file" hidden accept=".json" id="file"></div></div>`,'Save settings',v=>{
 data.name=v.name;
 if(data.goal!==v.goal){data.goal=v.goal;rebuild(data)}
 commit('Settings saved')
 })
}
function exportBackup(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='FujiStudy-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
async function importBackup(file){
 if(!file)return;
 try{
 const d=JSON.parse(await file.text());
 const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&iso(dt(s))===s;
 const validId=x=>typeof x.id==='string'&&/^[a-zA-Z0-9-]+$/.test(x.id);
 if(d.version!==1||!date(d.goal)||dif(d.goal,today)>730||!date(d.start)||typeof d.name!=='string'||!d.days.every(x=>Number.isInteger(x)&&x>=0&&x<7)||!d.light.every(date)||!Number.isInteger(d.minutes)||!d.status||!Object.values(d.status).every(x=>states.includes(x))||
 !d.tasks.every(t=>validId(t)&&date(t.date)&&Object.hasOwn(kinds,t.kind)&&typeof t.title==='string'&&Number.isInteger(t.mins)&&Number.isInteger(t.unit)&&(!t.time||/^\d\d:\d\d$/.test(t.time)))||
 !Object.values(d.checks).every(list=>list.every(x=>validId(x)&&typeof x.title==='string'))||!d.tests.every(t=>validId(t)&&date(t.date)&&Number.isInteger(t.lang)&&Number.isInteger(t.listen))||
 !d.notes.every(n=>validId(n)&&typeof n.jp==='string')||!d.items.every(n=>validId(n)&&['g','v'].includes(n.kind)))throw Error();
 modal('Restore a backup?',`<p>Replace this browser’s data with the selected backup? It contains ${d.tasks.filter(t=>t.done).length} completed tasks, ${d.notes.length} notes and ${d.tests.length} mock tests.</p>`,'Restore',()=>{data=d;save();go('dashboard');toast('Backup restored')})
 }catch{error('Select a valid FujiStudy JSON backup.')}
}
function finish(id){
 const t=lookup(id);if(t){t.done=true;t.completed=today;save()}
 go('dashboard');toast('Session completed')
}
function study(id){
 const t=lookup(id);
 if(t.kind==='class')return taskForm(t.date,t);
 if(t.kind==='custom')return modal(t.title,`<p>${fmt(t.date)} · ${t.mins} min</p>`,'Finish session',()=>finish(id));
 const params={session:t.done?null:t.id,script:kinds[t.kind][0],row:t.unit};
 go(kinds[t.kind][3],params);
 if(['v','g'].includes(t.kind)){
   filter.group=groups[t.kind][t.unit];libraryPage()
 }
}
function finishBtn(){return active?btn('Finish session','finish',active,'primary','check'):''}
function libraryPage(){
 const k=view==='vocabulary'?'v':'g';
 const all=library(k),unit=k==='v'?'word':'pattern';
 const list=[...new Set(all.map(x=>x.group))];
 page.innerHTML=`${subhead(k==='v'?'Choose a word to see it in a sentence.':'Open a pattern to see how to use it.',btn('Add '+unit,'add-item',k,active?'secondary':'primary','plus')+finishBtn())}
 <section class="card"><div class="filters">
 <label class="search">${icon('search',19)}<input type="search" id="search" aria-label="Search ${view}" placeholder="Search Japanese or English" value="${esc(filter.q)}"></label>
 <select aria-label="Lesson" id="group">${options([['','All lessons'],...list],filter.group||'')}</select>
 <select aria-label="Filter by status" id="state">${options([['','All statuses'],...states],filter.state||'')}</select></div>
 <div id="results"></div></section>`;
 function draw(){
 const items=all.filter(x=>(!filter.state||statusOf(x.id)===filter.state)&&(!filter.group||x.group===filter.group)&&(!filter.q||[x.jp,x.en,x.reading,x.group].join(' ').toLowerCase().includes(filter.q.toLowerCase())));
 $('#results').innerHTML=`<div class="row between wrap result-count"><b>${items.length} ${unit}${items.length===1?'':'s'}</b><span>${all.filter(x=>statusOf(x.id)==='Revised').length} of ${all.length} revised</span></div>`+(items.length?items.map(x=>`<article class="lib-item">
 <div class="row gap"><button class="lib-summary" data-do="detail" aria-expanded="false" data-id="${x.id}"><span><strong lang="ja">${esc(x.jp)}</strong><small>${esc(x.reading)}</small></span><span>${esc(x.en)}<small>${esc(x.group)}</small></span>${icon('next',18)}</button>${statusSelect(x.id)}</div>
 <div class="example" hidden id="detail-${x.id}">${x.example?`<strong lang="ja">${esc(x.example)}</strong><p>${esc(x.roman)}</p><p>${esc(x.translation)}</p>`:''}
 ${x.tip?`<p class="tip">${esc(x.tip)}</p>`:''}
 ${x.kind?btn('Edit','edit-item',x.id,'link','grammar'):''}</div></article>`).join(''):empty('No matches. Try another lesson or status.',btn('Clear filters','clear','','link')))
 }
 $('#search').oninput=e=>{filter.q=e.target.value;draw()};
 $('#group').onchange=e=>{filter.group=e.target.value;draw()};
 $('#state').onchange=e=>{filter.state=e.target.value;draw()};
 draw()
}
function itemForm(k,x){
 modal((x?'Edit ':'Add ')+(k==='v'?'word':'grammar pattern'),`
 ${input('Japanese','jp',x?.jp,'text','required maxlength="110"')}
 ${input('Reading','reading',x?.reading,'text','maxlength="150"')}
 ${input('English meaning','en',x?.en,'text','required maxlength="180"')}
 ${input('Lesson','group',x?.group||filter.group||'My lessons','text','required maxlength="55"')}
 ${textarea('Example or study note','tip',x?.tip)}`,'Save',v=>{
 if(!v.jp||!v.en||!v.group)return error('Enter Japanese, meaning and lesson.');
 if(x)Object.assign(x,v);else data.items.unshift({...v,id:uid(),kind:k});
 filter={group:v.group};commit('Saved')
 },x?btn('Delete','delete-item',x.id,'danger','trash'):'')
}
function notesPage(){
 page.innerHTML=`${subhead('Save phrases from shows you watch. The starter scenes are original examples.',btn('Add note','note','',active?'secondary':'primary','plus')+finishBtn())}
 <div class="note-grid">${data.notes.map((x,i)=>`<article class="card note"><div class="row between gap">
 <h2>${icon('notes',22)}${esc(x.source)}</h2>${ib('grammar','note','Edit note',x.id)}</div>
 <p class="muted">${esc(x.scene)}</p><div class="quote ${['purple','mint','gold','pink'][i%4]}"><strong lang="ja">${esc(x.jp)}</strong><small>${esc(x.roman)}</small><p>${esc(x.meaning)}</p></div>
 <p>${esc(x.tip)}</p><div class="row between">${statusSelect(x.id)}${ib('trash','delete-note','Delete note',x.id)}</div></article>`).join('')||empty('Try adding a phrase from a favorite scene.')}</div>`
}
function noteForm(id){
 const x=data.notes.find(x=>x.id===id);
 modal(x?'Edit anime note':'New anime note',`
 ${input('Anime or episode','source',x?.source,'text','maxlength="75" required')}
 ${input('Scene (optional)','scene',x?.scene,'text','maxlength="180"')}
 ${input('Japanese phrase','jp',x?.jp,'text','maxlength="180" required')}
 ${input('Reading (optional)','roman',x?.roman,'text','maxlength="230"')}
 ${input('English meaning','meaning',x?.meaning,'text','maxlength="240" required')}
 ${textarea('What did you notice?','tip',x?.tip)}`,'Save note',v=>{
 if(!v.source||!v.jp||!v.meaning)return error('Enter a show, a phrase and its meaning.');
 if(x)Object.assign(x,v);else data.notes.unshift({...v,id:uid()});
 commit('Note saved')
 })
}
function revision(){
 const checks=revisionItems(revWeek),n=checks.filter(t=>t.done).length;
 const review=Object.keys(data.status).filter(id=>statusOf(id)==='Learning');
 const pending=['h','k','v','g'].map(k=>[k,ids(k).filter(id=>review.includes(id)).length]);
 page.innerHTML=`${subhead('Use a fresh checklist each week. Your previous weeks are saved.',finishBtn())}
 <div class="dashgrid review-grid"><section class="card">
 ${head('Weekly checklist','checkList',`<div class="row gap"><b>${weekLabel(revWeek)}</b>${arrows('rev')}</div>`)}
 <div class="result-count">${n} of ${checks.length} done</div>${bar(n,checks.length)}
 ${checks.map(x=>`<div class="row gap check-row ${x.done?'done':''}">${box(x.done,'check-item',x.id,x.title)}<span class="grow">${esc(x.title)}</span>${ib('trash','delete-check','Remove item',x.id,16)}</div>`).join('')}
 ${btn('Add item','new-check','','link','plus')}</section>
 <section class="card">${head('Still learning','revise')}<p class="muted">Revisit cards marked Learning. Change them to Revised when you’re ready.</p>
 ${pending.map(([k,n])=>`<button class="review-link row" data-do="review" data-id="${k}">${kindIcon(k)}${kinds[k][0]}<span class="grow"></span>${n}${icon('next',17)}</button>`).join('')}</section></div>`
}
const score=t=>t.lang+t.listen;
function tests(){
 const attempts=data.tests.slice().sort((a,b)=>b.date.localeCompare(a.date));
 const latest=attempts[0],best=Math.max(0,...attempts.map(score));
 page.innerHTML=`${subhead('Log scaled N5 practice scores to see how you improve.',btn('Log mock test','test','',active?'secondary':'primary','plus')+finishBtn())}
 <div class="stats">${[['Tests logged',attempts.length],['Latest score',latest?score(latest)+' / 180':'—'],['Best score',latest?best+' / 180':'—']].map(([label,num])=>`<div class="card"><span>${label}</span><strong>${num}</strong></div>`).join('')}</div>
 <section class="card">${head('Test history','chart')}
 ${attempts.map(t=>`<article class="test-item"><div class="row between gap"><div><b>${esc(t.name)}</b><small>${longDate(t.date)}</small></div><div class="row gap"><strong>${score(t)} / 180</strong>${ib('grammar','test','Edit test',t.id)}</div></div>
 ${bar(score(t),180)}
 <div class="row gap wrap"><span>Language & reading <b>${t.lang}/120</b></span><span>Listening <b>${t.listen}/60</b></span><span class="pill">${t.lang>=38&&t.listen>=19&&score(t)>=80?'Meets N5 thresholds':'Below N5 thresholds'}</span></div>
 ${t.note?`<p>${esc(t.note)}</p>`:''}</article>`).join('')||empty('No scores yet. Log your first practice test when you’re ready.')}
 <p class="tip">Use scaled scores from your mock provider. Raw correct answers don’t translate directly to JLPT scores. The <a href="https://www.jlpt.jp/e/guideline/results.html" target="_blank" rel="noopener">N5 score thresholds</a> are 80 overall, 38 for language knowledge and reading, and 19 for listening.</p>
 <a class="link" target="_blank" rel="noopener" href="https://www.jlpt.jp/e/samples/forlearners.html">Official practice questions and audio</a></section>`
}
function testForm(id){
 const t=data.tests.find(x=>x.id===id);
 modal(t?'Edit mock test':'Log mock test',`
 ${input('Test name','name',t?.name||'Mock test '+(data.tests.length+1),'text','required maxlength="75"')}
 ${input('Date taken','date',t?.date||today,'date',`required max="${today}"`)}
 <div class="fields">${input('Language & reading / 120','lang',t?.lang,'number','min="0" max="120" required')}${input('Listening / 60','listen',t?.listen,'number','min="0" max="60" required')}</div>
 ${textarea('What to revise next','note',t?.note)}`,'Save score',v=>{
 if(!v.name)return error('Enter a test name.');
 v.lang=+v.lang;v.listen=+v.listen;
 if(t)Object.assign(t,v);else data.tests.unshift({...v,id:uid()});
 commit('Score saved')
 },t?btn('Delete','delete-test',id,'danger','trash'):'')
}
function showTile(k,learning=false){
 let row=0;
 if(learning&&['h','k'].includes(k)){
  const idx=ids(k).findIndex(id=>statusOf(id)==='Learning');
  row=Math.max(0,[5,10,15,20,25,30,35,38,43,46,51,56,61,66,71,74,77,80,83,86,89,92,95,98,101,104].findIndex(end=>idx<end))
 }
 go(kinds[k][3],{script:kinds[k][0],row});
 if(learning&&['v','g'].includes(k)){filter.state='Learning';libraryPage()}
}
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.dataset.status){
 setStatus(el.dataset.status,el.value);el.className='status s'+states.indexOf(el.value);
 if($('#results')){
  if(filter.state)libraryPage();
  else{const all=library(view==='vocabulary'?'v':'g');$('.result-count span').textContent=all.filter(x=>statusOf(x.id)==='Revised').length+' of '+all.length+' revised'}
 }
 }
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el)return;e.preventDefault();
 const {do:a,id}=el.dataset,t=lookup(id);
 switch(a){
 case 'scene':changePrint(id);break;
 case 'go':go(id);break;
 case 'close':dialog.close();break;
 case 'show-nav':document.body.classList.add('nav-open');$('#sidebar .brandrow button').focus();break;
 case 'hide-nav':document.body.classList.remove('nav-open');$('#header .ib').focus();break;
 case 'settings':settings();break;
 case 'export':exportBackup();break;
 case 'import':$('#file').onchange=ev=>importBackup(ev.target.files[0]);$('#file').click();break;
 case 'adjust':adjust();break;
 case 'progress':progress();break;
 case 'light':lightWeek(id);break;
 case 'tile':case 'review':showTile(id,a==='review');break;
 case 'prev-week':case 'next-week':week=shift(week,a==='prev-week'?-7:7);selected=week===monday(today)?today:week;render();break;
 case 'reset-week':week=monday(today);selected=today;render();break;
 case 'pick':{
  selected=id;render();
  const day=$('.day.selected');
  day.classList.add('just-picked');
  day.focus({preventScroll:true});break
 }
 case 'toggle':{
  t.done=!t.done;t.completed=t.done?today:null;commit(t.done?'Task completed':'Task reopened');
  const checked=$(`[data-do="toggle"][data-id="${id}"]`);
  if(t.done)checked?.classList.add('just-checked');
  checked?.focus({preventScroll:true});break
 }
 case 'new-task':case 'academic':taskForm(id,null,a==='academic');break;
 case 'task-menu':taskMenu(id);break;
 case 'edit':taskForm(t.date,t);break;
 case 'move':reschedule(id);break;
 case 'move-day':reschedule(null,id);break;
 case 'missed':reschedule();break;
 case 'remove-task':confirmDelete(t.title,()=>{if(t.slot)data.deletedSlots.push(t.slot);data.tasks=data.tasks.filter(t=>t.id!==id)});break;
 case 'study':study(id);break;
 case 'finish':finish(id);break;
 case 'clear':filter={};libraryPage();break;
 case 'detail':{const pane=document.getElementById('detail-'+id);pane.hidden=!pane.hidden;el.setAttribute('aria-expanded',!pane.hidden);break}
 case 'add-item':itemForm(id);break;
 case 'edit-item':{const x=data.items.find(i=>i.id===id);itemForm(x.kind,x);break}
 case 'delete-item':confirmDelete('Remove this entry from your library?',()=>{data.items=data.items.filter(x=>x.id!==id);delete data.status[id];filter={}});break;
 case 'note':noteForm(id);break;
 case 'delete-note':confirmDelete('This will remove the note and its study status.',()=>{data.notes=data.notes.filter(x=>x.id!==id);delete data.status[id]});break;
 case 'test':testForm(id);break;
 case 'delete-test':confirmDelete('This score will be removed from your test history.',()=>data.tests=data.tests.filter(x=>x.id!==id));break;
 case 'prev-rev':case 'next-rev':revWeek=shift(revWeek,a==='prev-rev'?-7:7);revision();break;
 case 'check-item':{let x=revisionItems(revWeek).find(i=>i.id===id);x.done=!x.done;commit();break}
 case 'delete-check':confirmDelete('This item will be removed from this week’s checklist.',()=>{data.checks[revWeek]=revisionItems(revWeek).filter(x=>x.id!==id)});break;
 case 'new-check':modal('New checklist item',input('What will you revise?','title','','text','required maxlength="140"'),'Add item',v=>{if(!v.title)return error('Enter an item.');revisionItems(revWeek).push({id:uid(),title:v.title,done:false});commit('Added to checklist')});break;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open)document.body.classList.remove('nav-open')});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&iso(new Date())!==today){today=iso(new Date());if(view==='dashboard'&&!dialog.open){week=monday(today);selected=today;render()}}
});
if(!save())toast('Storage unavailable. Changes only last until you reload.');
if(Object.hasOwn(nav,location.hash.slice(1)))view=location.hash.slice(1);
render();
