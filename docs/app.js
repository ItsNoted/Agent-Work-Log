'use strict';
const $ = (s) => document.querySelector(s);
const create = (tag, value, css) => { const el=document.createElement(tag); if(value)el.textContent=value; if(css)el.className=css; return el; };
const allKinds={'running':'Running','needs-review':'Needs review','waiting':'Waiting','verified':'Verified','stopped':'Stopped'};
const limits={project:80,title:140,summary:400,evidence:400,next:220};
const time=(at)=>new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(new Date(at));
let data=[],filter='all';
function parse(raw){
  if(!raw || raw.version!==1 || !Array.isArray(raw.events) || raw.events.length>5000) throw Error('Expected a version 1 work log.');
  const ids=new Set();
  for(const e of raw.events){
    if(!e || !['id','task'].every(k=>typeof e[k]==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(e[k]))||ids.has(e.id)||!Object.hasOwn(allKinds,e.kind)||typeof e.at!=='string'||!e.at.endsWith('Z')||!Number.isFinite(Date.parse(e.at))) throw Error('A work-log event is invalid.');
    for(const [k,max] of Object.entries(limits)){if((['project','title','summary'].includes(k)||e[k]!==undefined)&&(typeof e[k]!=='string'||!e[k].trim()||e[k].length>max))throw Error('An event has invalid text.');}
    if((e.kind==='verified'&&!e.evidence)||(e.kind==='needs-review'&&!e.next))throw Error('Verified results and review requests need a supporting note.');
    ids.add(e.id);
  }
  return [...raw.events].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||b.id.localeCompare(a.id));
}
function render(){
  const recent=new Map();for(const e of data)if(!recent.has(e.task))recent.set(e.task,e);
  const top=$('#overview');top.replaceChildren();
  for(const [kind,caption] of [['running','In progress'],['needs-review','Needs your input']]){
    const list=[...recent.values()].filter(e=>e.kind===kind), p=create('section','','panel');
    p.append(create('p',allKinds[kind]+' · '+list.length,'label '+(kind==='running'?'pill-live':'pill-wait')),create('h2',caption));
    if(!list.length)p.append(create('p','Nothing here right now.'));
    for(const e of list.slice(0,5)){const b=create('div','','summary');b.append(create('strong',e.title),create('p',e.summary),create('p','Last reported '+time(e.at),'meta'));p.append(b)}top.append(p);
  }
  const out=$('#entries');out.replaceChildren();
  for(const e of data.filter(e=>filter==='all'||e.kind===filter)){
    const row=create('article','','row'), t=create('time',time(e.at),'time');t.dateTime=e.at;
    const dot=create('span','','dot '+(e.kind==='running'?'live':e.kind==='needs-review'?'wait':'')), body=create('div','','entry'), head=create('div','','entry-head');
    head.append(create('h3',e.title),create('span',allKinds[e.kind]+' · '+e.project,'label'));body.append(head,create('p',e.summary));
    if(e.evidence||e.next){const details=create('details');details.append(create('summary','Evidence & next step'));if(e.evidence)details.append(create('p','Evidence: '+e.evidence));if(e.next)details.append(create('p','Next: '+e.next));body.append(details)}
    row.append(t,dot,body);out.append(row)
  }
  if(!out.children.length)out.append(create('p','No events match this view.','meta'));
}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()}));
function show(raw,label){data=parse(raw);$('#source').textContent=label;$('#notice').textContent='';render()}
$('#local').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>2000000)throw Error('The file is too big.');show(JSON.parse(await file.text()),'Local work log')}catch(error){$('#notice').textContent=error.message}finally{e.target.value=''}});
fetch('./worklog.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('No sample log found.'); return r.json()}).then(v=>show(v,'Sample workspace')).catch(()=>{$('#notice').textContent='Open a local log, or serve the docs folder to see the sample.';render()});

