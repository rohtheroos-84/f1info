const join = names => new Intl.ListFormat('en').format(names);
const two = n => String(n).padStart(2,'0');
const date = iso => new Date(iso).toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'});

export function renderSeason(answer,{year,races,leaders,runnerUp,retrieved},node) {
  const story=node(answer,'article','');
  story.className='season';
  const tied=leaders.length>1;
  const wins=leaders[0].wins;
  const ids=new Set(leaders.map(d=>d.driverId));
  const display=d=>d.driverId==='fangio'?'Juan Manuel Fangio':d.name;
  const names=r=>join(r.winners.map(display));
  const highlighted=r=>r.winners.some(d=>ids.has(d.driverId));
  node(story,'p',year+'  /  World Championship race wins').className='kicker';
  const headline=node(story,'h2',join(leaders.map(display)));
  if(leaders.length>2) headline.className='many';
  const summary=node(story,'div','');
  summary.className='summary';
  node(summary,'strong',wins+' '+(wins===1?'win':'wins')+(tied?' each':''));
  const running=new Map();
  const checkpoints=races.map(r=>{
    for(const d of r.winners){
      running.set(d.driverId,{...d,count:(running.get(d.driverId)?.count||0)+1});
    }
    return [...running.values()].sort((a,b)=>b.count-a.count);
  });
  const rivals=checkpoints.at(-1).filter(d=>d.count===runnerUp?.wins);
  node(summary,'span',tied ? leaders.length+' drivers tied across '+races.length+' rounds' :
    'in '+races.length+' rounds'+(runnerUp?' · '+(wins-runnerUp.wins)+' ahead of '+join(rivals.map(display)):''));

  // Start at the decisive round: the last tie or deficit ends here.
  const first=tied ? races.findLastIndex(highlighted) :
    1+checkpoints.findLastIndex(([a,b])=>a.driverId!==leaders[0].driverId || a.count===b?.count);
  const keyRace=races[first];
  node(story,'p',tied ?
    'The final tie took shape at the '+keyRace.raceName+', where '+names(keyRace)+' joined the leaders.' :
    display(leaders[0])+' took the outright lead in wins at the '+keyRace.raceName+' and held it through the finish.');
  const track=node(story,'div','');
  track.className='rounds';
  track.setAttribute('role','group');
  track.setAttribute('aria-label','Race winners in calendar order');
  track.style.setProperty('--rounds',races.length);
  const detail=node(story,'div','');
  detail.className='race-detail';
  detail.setAttribute('aria-live','polite');
  function select(index){
    const race=races[index];
    for(const [i,btn] of [...track.children].entries()) btn.setAttribute('aria-pressed',i===index);
    detail.replaceChildren();
    node(detail,'small','Round '+two(race.round)+'  /  '+date(race.date));
    node(detail,'h3',race.raceName);
    node(detail,'div',(race.winners.length>1?'Shared win · ':'Winner · ')+names(race));
    const top=checkpoints[index][0].count;
    const leading=checkpoints[index].filter(d=>d.count===top);
    node(detail,'p','Most wins after this round · '+join(leading.map(display))+
      ' ('+top+(leading.length>1?' each':'')+')');
  }
  races.forEach((race,i)=>{
    const btn=node(track,'button','');
    if(highlighted(race)) btn.className='highlight';
    const initials=race.winners.map(d=>race.winners.length>1 ?
      d.name.split(' ').map(part=>part[0]).join('').toUpperCase() :
      d.name.split(' ').at(-1).slice(0,3).toUpperCase());
    node(btn,'span',two(race.round));
    node(btn,'b',initials.join(' + '));
    btn.setAttribute('aria-label','Round '+race.round+', '+race.raceName+', '+names(race));
    btn.onclick=()=>select(i);
    btn.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const j=(i+(e.key==='ArrowRight'?1:-1)+races.length)%races.length;
      track.children[j].focus();
      select(j);
    };
  });
  select(first);
  node(story,'p','Red marks wins by the season’s '+(tied?'joint leaders':'top winner')+'. Select a round to follow the lead as it changed.').className='legend';
  const list=node(story,'details','');
  node(list,'summary','All '+races.length+' races in order');
  const calendar=node(list,'ol','');
  for(const r of races) node(calendar,'li',r.raceName+' — '+names(r)+(r.winners.length>1?' (shared)':''));
  const info=node(story,'details','');
  node(info,'summary','Jolpica F1 · Retrieved '+retrieved.slice(0,16).replace('T',' ')+' UTC · Sources and method');
  node(info,'p','World Championship races only, including the Indianapolis 500 from 1950–60. No sprints. We count one win per first-place driver ID per round. Shared winners each receive full credit, so credits can exceed races. Equal totals stay tied. This ranks race wins, not championship points.');
  const links=node(info,'p','Jolpica F1 · ');
  for(const [path,label] of [['races','Calendar'],['results/1','First places']]){
    node(links,'a',label).href='https://api.jolpi.ca/ergast/f1/'+year+'/'+path+'.json?limit=100';
    links.append(' · ');
  }
  node(links,'a','CC BY-NC-SA 4.0').href='https://creativecommons.org/licenses/by-nc-sa/4.0/';
  node(info,'p','Local noncommercial adaptation. We check each result against the published calendar. Corrections may lag. A season requires a winner for every listed round and no future round.');
  if(year<=2025){
    const ref=node(info,'p','Calendar length also checked against ');
    node(ref,'a','F1DB v2025.24.0').href='https://github.com/f1db/f1db/releases/tag/v2025.24.0';
    ref.append(' · ');
    node(ref,'a','CC BY 4.0').href='https://creativecommons.org/licenses/by/4.0/';
  }
}
