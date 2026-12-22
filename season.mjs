import {pages,shared} from './homepage/wins.mjs';
import {seasonPlan} from './homepage/plan.mjs';

// Calendar-length cross-check only. Counts grouped by year from F1DB v2025.24.0
// f1db-races.csv (CC BY 4.0). Never supply a result from this reference.
const counts = [7,8,8,9,9,7,8,8,11,9,10,8,9,10,10,10,9,11,12,11,13,11,12,15,15,14,16,17,16,15,14,15,16,15,16,16,16,16,16,16,16,16,16,16,16,17,16,17,16,16,17,17,17,16,18,19,18,17,18,17,19,19,20,19,19,19,21,20,21,21,17,22,22,22,24,24];
const requireData = valid => {
  if (!valid) throw Error('Season data is incomplete or inconsistent. No answer shown. Try again later.');
};

export async function seasonStory(plan,get,now=new Date()) {
  const finder=plan?.intent==='outside-ten';
  if (!finder && plan?.intent!=='season-wins') throw Error('Unsupported season plan.');
  const {year}=seasonPlan(plan.year,now);
  const read = (path,results) => pages(year+'/'+path,m=>{
    const table=m.RaceTable;
    requireData(table?.season===String(year) && Array.isArray(table.Races));
    if (!results) return table.Races;
    requireData(finder ? table.position===undefined : table.position==='1');
    // The results endpoint paginates individual classifications, not race groups.
    return table.Races.flatMap(r=>{
      requireData(Array.isArray(r?.Results) && r.Results.length);
      return r.Results.map(result=>({r,result}));
    });
  },get,results?(finder?'Race results':'Race winners'):'Season calendar');

  const calendar=await read('races',false);
  if (!calendar.length) throw Error('No season calendar available. Try a different completed season.');
  requireData(!counts[year-1950] || calendar.length===counts[year-1950]);
  const races=calendar.map((r,i)=>{
    requireData(r?.season===String(year) && r.round===String(i+1) &&
      typeof r.raceName==='string' && r.raceName.trim() && r.Circuit?.circuitId &&
      /^\d{4}-\d\d-\d\d$/.test(r.date) && r.date.startsWith(year+'-') &&
      Number.isFinite(Date.parse(r.date)) && new Date(r.date).toISOString().startsWith(r.date) &&
      (!i || r.date>calendar[i-1].date));
    return {round:r.round,date:r.date,raceName:r.raceName,winners:[]};
  });
  if (year<=1960) requireData(races.filter(r=>/indianapolis/i.test(r.raceName)).length===1);
  if (races.at(-1).date>now.toISOString().slice(0,10))
    throw Error('This season is unfinished. Choose an earlier season or wait for the final race.');
  const credits=await read(finder?'results':'results/1',true);
  const fields=new Map();
  const totals=new Map();
  for (const {r,result} of credits) {
    const race=races[Number(r.round)-1];
    requireData(race && race.round===r.round && r.season===String(year) && r.date===race.date &&
      r.raceName===race.raceName && r.Circuit?.circuitId===calendar[r.round-1].Circuit.circuitId &&
      typeof result?.position==='string' && /^[1-9]\d*$/.test(result.position) &&
      result.Driver?.driverId && result.positionText);
    if (finder) {
      if (!fields.has(r.round)) fields.set(r.round,new Set());
      const entries=fields.get(r.round);
      const key=JSON.stringify([result.Driver.driverId,result.position,result.number]);
      requireData(!entries.has(key));
      entries.add(key);
      if (result.position!=='1') {
        requireData(result.positionText!=='1');
        continue;
      }
    }
    requireData(result.position==='1' && result.positionText==='1');
    const {driverId,givenName,familyName}=result.Driver || {};
    requireData([driverId,givenName,familyName].every(v=>typeof v==='string' && v.trim()) &&
      !race.winners.some(w=>w.driverId===driverId));
    const name=givenName+' '+familyName;
    const driver=totals.get(driverId) || {driverId,name,wins:0};
    requireData(driver.name===name);
    driver.wins++;
    totals.set(driverId,driver);
    race.winners.push(finder ? {driverId,name,grid:result.grid} : {driverId,name});
  }
  for (const race of races) {
    const expected=shared.find(([date])=>date===race.date)?.[1];
    requireData(expected ? race.winners.length===expected.length &&
      expected.every(id=>race.winners.some(w=>w.driverId===id)) : race.winners.length===1);
  }
  if (finder) {
    for(const race of races) {
      const size=fields.get(race.round)?.size;
      requireData(size>race.winners.length);
      Object.assign(race,gridOutcome(race.winners,size));
    }
    return {year,races};
  }
  const standings=[...totals.values()].sort((a,b)=>b.wins-a.wins);
  const leaders=standings.filter(d=>d.wins===standings[0].wins);
  return {year,races,leaders,runnerUp:standings[leaders.length] ?? null};
}

// A shared car's grid slot does not establish both drivers' personal starts.
export function gridOutcome(winners,fieldSize) {
  const unknown=reason=>({outcome:'unknown',reason,grid:null});
  if(winners.length>1) return unknown('Shared drive · individual starts unresolved');
  const grid=winners[0].grid;
  if(grid==='0' || grid===0) return unknown('Grid 0 · no numbered start confirmed');
  if(typeof grid!=='string' || !/^[1-9]\d*$/.test(grid) || Number(grid)>fieldSize)
    return unknown('Starting grid missing or unverified');
  return {outcome:Number(grid)>10?'match':'inside',grid:Number(grid)};
}
