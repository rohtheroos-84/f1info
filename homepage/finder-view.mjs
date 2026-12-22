const date = iso => new Date(iso).toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'});
const names = r => r.winners.map(d=>d.driverId==='fangio'?'Juan Manuel Fangio':d.name).join(' & ');
const start = r => r.reason || 'P'+r.grid;
const two = n => String(n).padStart(2,'0');

export function renderFinder(answer,{year,races,retrieved},node){
  const matches=races.filter(r=>r.outcome==='match');
  const unknown=races.filter(r=>r.outcome==='unknown');
  const deepest=matches.reduce((best,r)=>!best || best.grid<r.grid?r:best,null);
  const article=node(answer,'article','');
  article.className='finder';
  node(article,'p',year+'  /  Winners from outside the top 10').className='kicker';
  const title=deepest ? 'P'+deepest.grid+' to victory.' :
    unknown.length===races.length ? 'No verified starts.' : unknown.length ? 'No confirmed matches.' : 'All wins from the top 10.';
  node(article,'h2',title);
  if(deepest) {
    const lead=node(article,'div','');
    lead.className='finder-lead';
    node(lead,'b',names(deepest));
    lead.append(' · '+deepest.raceName);
  }
  const count=matches.length+' of '+races.length+' races had a confirmed winner from P11 or further back.';
  node(article,'p',count+(unknown.length?' Partial coverage. '+unknown.length+' unresolved '+(unknown.length===1?'round':'rounds')+' listed below.':''));
  for(const race of unknown) node(article,'p',race.raceName+' · '+names(race)+' — '+race.reason).className='unresolved';
  if(matches.length>1) {
    const list=node(article,'ul','');
    for(const race of matches) node(list,'li',race.raceName+' · '+names(race)+' · '+start(race));
  }
  if(unknown.length<races.length) chart(article,races,deepest,node);
  const all=node(article,'details','');
  node(all,'summary','Every winner and starting position · '+races.length+' rounds');
  const index=node(all,'ol','');
  for(const race of races){
    const item=node(index,'li',race.raceName+' · '+names(race)+' · '+start(race));
    if(race.outcome==='match') node(item,'b',' · Outside top 10');
  }
  const info=node(article,'details','');
  node(info,'summary','Jolpica F1 · Retrieved '+retrieved.slice(0,16).replace('T',' ')+' UTC · Sources and method');
  node(info,'p','We check the calendar against all pages of World Championship race results, including Indianapolis from 1950–60. Sprints are excluded. We use the winner’s recorded race grid after penalties. Qualifying rank and positions at the end of lap one are different measures. P10 is inside. P11 and higher numbers qualify.');
  node(info,'p','A zero, absent, invalid or unverified grid is unresolved. A shared car’s slot cannot establish individual starts. Those rounds are listed separately. Each dot shows a starting slot, not an overtaking count. Source corrections can lag.');
  const links=node(info,'p','Jolpica F1 · ');
  for(const [path,label] of [['races','Calendar'],['results','Results (first page)']]){
    node(links,'a',label).href='https://api.jolpi.ca/ergast/f1/'+year+'/'+path+'.json?limit=100';
    links.append(' · ');
  }
  node(links,'a','Grid definition').href='https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/results.md';
  links.append(' · Local adaptation under ');
  node(links,'a','CC BY-NC-SA 4.0').href='https://creativecommons.org/licenses/by-nc-sa/4.0/';
  if(year<=2025){
    const ref=node(info,'p','Round count checked against ');
    node(ref,'a','F1DB v2025.24.0').href='https://github.com/f1db/f1db/releases/tag/v2025.24.0';
    ref.append(' · ');
    node(ref,'a','CC BY 4.0').href='https://creativecommons.org/licenses/by/4.0/';
  }
}

function chart(article,races,deepest,node){
  const figure=node(article,'figure','');
  node(figure,'figcaption','Winning grid slot by round · Diamonds mark P11 and beyond. A question mark means unknown.');
  const plot=node(figure,'div','');
  plot.className='grid-plot';
  plot.setAttribute('aria-hidden','true');
  const max=Math.max(13,...races.map(r=>r.grid));
  const y=grid=>(grid-1)/max*100+'%';
  plot.style.setProperty('--cut',y(10.5));
  for(const pos of [1,5,10,max]){
    const tick=node(plot,'span','P'+pos);
    tick.style.top=y(pos);
  }
  const points=races.map((r,i)=>{
    const point=node(plot,'i',r.grid===null?'?':'');
    point.className=r.outcome;
    point.style.top=y(r.grid??max+1);
    point.style.left=i/(races.length-1)*100+'%';
    return point;
  });
  const slider=node(figure,'input','');
  slider.type='range';
  slider.min=1;
  slider.max=races.length;
  slider.value=deepest?.round || '1';
  slider.setAttribute('aria-label','Explore race winners by round');
  const controls=node(figure,'div','');
  controls.className='finder-controls';
  const prev=node(controls,'button','←');
  const detail=node(controls,'div','');
  const next=node(controls,'button','→');
  prev.setAttribute('aria-label','Previous round');
  next.setAttribute('aria-label','Next round');
  detail.setAttribute('aria-live','polite');
  function select(){
    const i=Number(slider.value)-1;
    const race=races[i];
    points.forEach((point,j)=>point.classList.toggle('selected',i===j));
    plot.style.setProperty('--cursor',points[i].style.left);
    detail.replaceChildren();
    node(detail,'small','Round '+two(race.round)+' · '+date(race.date));
    node(detail,'h3',race.raceName);
    node(detail,'div',names(race)+' · '+start(race));
    slider.setAttribute('aria-valuetext',detail.innerText||race.raceName);
    prev.disabled=i===0;
    next.disabled=i===races.length-1;
  }
  prev.onclick=()=>{slider.stepDown();select()};
  next.onclick=()=>{slider.stepUp();select()};
  slider.oninput=select;
  select();
}
