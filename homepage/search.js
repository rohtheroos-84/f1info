import {matchDriver,confirmedIds} from './names.mjs';
import {plan} from './plan.mjs';
import {renderFinder} from './finder-view.mjs';
import {renderSeason} from './season-view.mjs';
import {local} from './data.mjs';
import {source} from './wins.mjs';

const form = document.querySelector('form');
const question = form.querySelector('input');
const notice = document.querySelector('#notice');
const answer = document.querySelector('#answer');
const hint = notice.textContent;
const name = d => d.driverId === 'fangio' ? 'Juan Manuel Fangio' : d.givenName + ' ' + d.familyName;

function node(parent,tag,text) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}

function reset() {
  answer.replaceChildren();
  answer.hidden = true;
  notice.textContent = hint;
}
question.addEventListener('input',reset);
document.querySelectorAll('button.example').forEach(button => {
  button.onclick = () => {
    question.value = button.querySelector('span').textContent;
    question.focus();
    form.requestSubmit();
  };
});

function busy(active) {
  question.readOnly = active;
  document.querySelectorAll('button.example,form button').forEach(b=>b.disabled=active);
}

form.onsubmit = async event => {
  event.preventDefault();
  reset();
  busy(true);
  try {
    const query = plan(question.value);
    const finder=query.intent==='outside-ten';
    if (finder || query.intent==='season-wins') {
      notice.textContent = 'Checking the '+query.year+' calendar and every race winner…';
      const data = await local(query);
      reset();
      if (finder) renderFinder(answer,data,node);
      else renderSeason(answer,data,node);
      answer.hidden = false;
      answer.focus();
      return;
    }
    notice.textContent = 'Checking the Jolpica driver directory… The first lookup can take a moment.';
    const roster = await local(query);
    await choose(query.names.map(n=>matchDriver(n,roster)));
  } catch (error) {
    notice.textContent = error.message; notice.scrollIntoView({block:'center'});
  } finally { busy(false); }
};

async function choose(options) {
  const missing = options.find(o=>o.kind==='unknown');
  if (missing) throw Error('No driver match for “'+missing.name+'”. Check the full name. Season, circuit and team filters aren’t supported for duels.');
  const index = options.findIndex(o=>!['exact','confirmed'].includes(o.kind));
  if (index !== -1) {
    const {kind,matches,name:input} = options[index];
    const label = input.replace(/(^|[ .-])\p{L}/gu,part=>part.toUpperCase());
    const prompt = kind==='suggestion' ? 'Check the spelling' : kind==='abbreviated' ? 'Confirm the name' : 'Choose a driver';
    notice.textContent = 'Choose a driver below or edit the question. No wins have been fetched.';
    answer.hidden = false;
    node(answer,'h2',prompt);
    node(answer,'p',kind==='suggestion' ? 'No exact match for “'+label+'”. Did you mean one of these drivers?' : 'Who did you mean by “'+label+'”?');
    for (const driver of matches) {
      const button = node(answer,'button',name(driver)+' · '+(driver.dateOfBirth || driver.driverId));
      button.onclick = async () => {
        options[index] = {kind:'confirmed',matches:[driver]};
        reset();
        busy(true);
        try { await choose(options); }
        catch (error) { notice.textContent = error.message; notice.scrollIntoView({block:'center'}); question.focus(); }
        finally { busy(false); }
      };
    }
    node(answer,'button','Edit question').onclick=()=>{ reset(); question.focus(); };
    answer.querySelector('button').focus();
    return;
  }
  notice.textContent = 'Fetching all first-place results from Jolpica…';
  const ids = confirmedIds(options);
  const {drivers, retrieved} = await local({intent:'career-wins',ids});
  reset();
  story(drivers,retrieved);
  answer.hidden = false;
  answer.focus();
}

function story([a,b],retrieved) {
  const gap = a.wins.length-b.wins.length;
  const leader = a.familyName === b.familyName ? name(a) : a.familyName;
  node(answer,'p','World Championship · Career race wins').className='kicker';
  node(answer,'h2',gap ? leader+' leads by '+gap+(gap===1?' win.':' wins.') : 'Level on wins.');
  const peak = driver => {
    const counts = new Map();
    for (const {season} of driver.wins) counts.set(season,(counts.get(season) || 0)+1);
    return [...counts].sort((x,y)=>y[1]-x[1])[0];
  };
  const best = peak(a);
  if (best && b.wins.length && gap && best[1] > 1) {
    node(answer,'p',name(a)+' won '+best[1]+' races in '+best[0]+', '+(best[1]>b.wins.length ?
      'more than '+name(b)+' won in total.' : 'a personal season high.'));
  }
  const lanes = node(answer,'div','');
  lanes.className='lanes';
  for (const d of [a,b]) {
    const lane = node(lanes,'div','');
    node(lane,'h3',name(d));
    node(lane,'strong',d.wins.length);
    const seasons = new Map();
    for (const race of d.wins) {
      if (!seasons.has(race.season)) seasons.set(race.season,[]);
      seasons.get(race.season).push(race);
    }
    node(lane,'p',seasons.size ? 'Winning seasons · '+seasons.size : 'No wins recorded');
    for (const [year,races] of seasons) {
      const detail = node(lane,'details','');
      const row = node(detail,'summary','');
      node(row,'time',year);
      const marks = node(row,'span','');
      marks.setAttribute('aria-hidden','true');
      for (const race of races) node(marks,'i','');
      node(row,'b',races.length);
      const list = node(detail,'ul','');
      for (const race of races) node(list,'li',race.date+' · '+race.raceName);
    }
  }
  node(answer,'p','One stripe per victory. Open a winning season for the races. Columns follow each driver’s own timeline.');
  const credit = node(answer,'p','Jolpica F1 · Retrieved '+retrieved.slice(0,16).replace('T',' ')+' UTC · ');
  node(credit,'a','CC BY-NC-SA 4.0').href='https://creativecommons.org/licenses/by-nc-sa/4.0/';
  answer.insertBefore(credit,lanes);
  const details = node(answer,'details','');
  node(details,'summary','Scope and sources');
  node(details,'p','All championship race results available from Jolpica since 1950, including championship Indianapolis 500s. Sprints excluded. Each credited winner gets one full win, even when sharing a car. Totals are unadjusted for era or number of starts. Recent results may lag or be cached.');
  node(details,'p','Local noncommercial use. First-place results grouped by season under the same licence.');
  for (const d of [a,b]) node(details,'a',name(d)+' · Jolpica results').href=source(d.driverId);
  answer.insertBefore(details,lanes);
  node(details,'a','Jolpica terms').href='https://github.com/jolpica/jolpica-f1/blob/main/TERMS.md';
}
