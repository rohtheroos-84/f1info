import test from 'node:test';
import assert from 'node:assert/strict';
import {plan,requirements,finderPlan} from './homepage/plan.mjs';
import {local} from './homepage/data.mjs';
import {gridOutcome,seasonStory} from './season.mjs';

const now=new Date('2026-12-22T00:00:00Z');
const query=finderPlan(2026,now);
test('only one fixed race-grid condition and a four-digit season',()=>{
  for (const q of ['Who won from outside the top 10 in 2024?',
      'Which drivers won races after starting outside the top ten in 2024?',
      'Find race winners who started outside the top 10 in 2024',
      'In 2024, who won a race from outside the top ten?',
      'Who won races in 2024 from outside the top 10?']) {
    assert.equal(requirements(plan(q,now),now).path,'outside-ten/2024');
  }
  for(const q of ['Who won from outside the top 10?', 'Who won from outside the top 5 in 2024?',
    'Who won from outside the top ten in the wet in 2024?',
    'Who won from outside the top 10 in 2024 and 2023?', 'Who won from outside the top 10 in 2029?',
    'Who qualified outside the top 10 and won in 2024?', 'Who won sprints from outside the top 10 in 2024?'])
    assert.throws(()=>plan(q,now),undefined,q);
  assert.throws(()=>requirements({...query,team:'Ferrari'}));
});
test('P10 excluded, P11 included, no guesses for zero, missing or shared starts',()=>{
  const outcome=grid=>gridOutcome([{grid}],20).outcome;
  assert.equal(outcome('10'),'inside');
  assert.equal(outcome('11'),'match');
  for(const grid of ['0',0,null,undefined,'','PL','11.5','-1','99'])assert.equal(outcome(grid),'unknown');
  assert.equal(gridOutcome([{grid:'15'},{grid:'15'}],20).outcome,'unknown');
});
function fixture(grids){
  const calendar=grids.map((_,i)=>({season:'2026',round:String(i+1),date:'2026-03-0'+(i+1),raceName:'GP '+i,Circuit:{circuitId:'id'+i}}));
  const rows=grids.flatMap((grid,i)=>Array.from({length:18},(_,j)=>({
    ...calendar[i], Results:[{position:String(j+1),positionText:String(j+1),grid:j?'1':grid,
      Driver:{driverId:'d'+j,givenName:'Test',familyName:'Driver '+j}}]
  })));
  const get=async url=>{
    const offset=Number(new URL(url).searchParams.get('offset'));
    const data=url.includes('/races.')?calendar:rows;
    return {MRData:{total:String(data.length),offset:String(offset),limit:'13',
      RaceTable:{season:'2026',Races:data.slice(offset,offset+13)}}};
  };
  return {rows,calendar,get,run:()=>seasonStory(query,get,now)};
}
test('classifications split across pages keep every round and distinguish partial from zero',async()=>{
  const {races}=await fixture(['10','14','0',undefined]).run();
  assert.deepEqual(races.map(r=>r.outcome),['inside','match','unknown','unknown']);
  assert.equal(races[1].winners[0].driverId,'d0');
  assert.equal(races[1].grid,14);
  assert.ok((await fixture(['1','10']).run()).races.every(r=>r.outcome==='inside'));
});
test('fail closed on incomplete calendar, duplicate results, missing winners and partial pages',async()=>{
  for(const mutate of [f=>f.calendar.pop(),f=>f.rows.shift(),f=>f.rows.push(f.rows[1]),
    f=>f.rows[0].date='2026-03-03',f=>f.rows[0].Results[0].Driver.driverId='']){
    const f=fixture(['12','10']); mutate(f);
    await assert.rejects(f.run(),/incomplete/i);
  }
  const {get}=fixture(['12','10']);
  await assert.rejects(seasonStory(query,async url=>{
    const page=await get(url);
    if(url.includes('offset=13'))page.MRData.RaceTable.Races.pop();
    return page;
  },now),/incomplete/i);
  await assert.rejects(seasonStory(query,get,new Date('2026-01-01')),/unfinished/);
});
test('network and malformed local responses never render as zero hits',async()=>{
  await assert.rejects(local(query,{online:false}),/Offline/);
  await assert.rejects(local(query,{get:async()=>Response.json({races:[],year:2026})}),/Incomplete/);
  await assert.rejects(seasonStory(query,async()=>{throw Error('HTTP 429')},now),/429/);
});
