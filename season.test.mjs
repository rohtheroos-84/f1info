import test from 'node:test';
import assert from 'node:assert/strict';
import archive from './homepage/winners.json' with {type:'json'};
import {plan,seasonPlan} from './homepage/plan.mjs';
import {seasonStory} from './season.mjs';

const now=new Date('2026-12-22T00:00:00Z');
test('bounded routing separates seasons from careers and rejects extra filters',()=>{
  for(const q of ['Which driver won the most World Championship races in 1988?',
    'Who had the most F1 wins in 1988?', 'Who won most races during the 1988 season?'])
    assert.deepEqual(plan(q,now),{intent:'season-wins',year:1988});
  assert.equal(plan('Senna vs Prost wins').intent,'career-wins');
  for(const s of ['1949','88','1988 and 1989','2027','1988 at Monaco','1988 in the wet'])
    assert.throws(()=>plan('Who won the most races in '+s,now));
  assert.throws(()=>plan('Who won the most races?',now));
  assert.throws(()=>seasonPlan('1988',now));
  assert.throws(()=>plan('Who had the most podiums in 1988?',now));
});

function fixture(year,dates,ids){
  const races=dates.map((date,i)=>({season:String(year),round:String(i+1),date,
    raceName:year<=1960 && i===2?'Indianapolis 500':'GP '+i,Circuit:{circuitId:'track'+i}}));
  // One winner credit per row, allowing page boundaries inside shared races.
  const rows=races.flatMap((r,i)=>ids[i].map(id=>({...r,Results:[{position:'1',positionText:'1',
    Driver:{driverId:id,givenName:'Test',familyName:'Driver'}}]})));
  const get=async url=>{
    const results=url.includes('/results/1');
    const offset=Number(new URL(url).searchParams.get('offset'));
    const items=results?rows:races;
    return {MRData:{total:String(items.length),limit:'4',offset:String(offset),
      RaceTable:{season:String(year),position:results?'1':undefined,Races:items.slice(offset,offset+4)}}};
  };
  return {races,rows,get,run:(time=now)=>seasonStory(seasonPlan(year,now),get,time)};
}
const dates=n=>Array.from({length:n},(_,i)=>'2026-01-'+String(i+1).padStart(2,'0'));
test('ties use permanent IDs even when names coincide',async()=>{
  const s=await fixture(2026,dates(5),[['a'],['b'],['b'],['a'],['c']]).run();
  assert.deepEqual(s.leaders.map(d=>[d.driverId,d.wins]),[['a',2],['b',2]]);
  assert.equal(s.runnerUp.wins,1);
});
test('Indianapolis counts and a shared win straddling pages credits both drivers',async()=>{
  const f=fixture(1951,['01-01','02-02','05-30','07-01','08-01','09-01','10-01','11-01'].map(s=>'1951-'+s),
    [['a'],['b'],['a'],['fangio','fagioli'],['fangio'],['fagioli'],['b'],['a']]);
  const s=await f.run();
  assert.equal(s.leaders[0].wins,3);
  assert.deepEqual(s.races[3].winners.map(d=>d.driverId),['fangio','fagioli']);
  f.rows.splice(4,1);
  await assert.rejects(f.run(),/incomplete/i);
});
test('fail closed for absent, duplicate, malformed, wrong-season and unexpected shared data',async()=>{
  for(const mutate of [f=>f.rows.pop(),f=>f.rows.push(f.rows[0]),f=>f.rows[0].season='2024',
    f=>f.rows[0].Results[0].Driver.driverId='',f=>f.races[1].round='4',
    f=>f.rows[0].Results[0].position='2',f=>f.rows[0].date='2026-01-02',
    f=>f.rows[0].Results.push(f.rows[1].Results[0])]){
    const f=fixture(2026,dates(2),[['a'],['b']]);
    mutate(f);
    await assert.rejects(f.run(),/incomplete/i);
  }
});
test('unfinished, unavailable and throttled seasons never yield a leader',async()=>{
  await assert.rejects(fixture(2026,dates(3),[['a'],['b'],['b']]).run(new Date('2026-01-02')),/unfinished/);
  await assert.rejects(fixture(2026,[],[]).run(),/No season calendar/);
  for (const error of ['HTTP 429','Offline']) await assert.rejects(seasonStory(seasonPlan(1988),async()=>{throw Error(error)},now),new RegExp(error));
  await assert.rejects(seasonStory({intent:'other',year:1988},null,now),/Unsupported/);
});
test('calendar lengths match all 76 reference seasons, including 1982',async()=>{
  for (const [year,records] of Object.entries(Object.groupBy(archive.races,r=>r[1].slice(0,4)))) {
    const f=fixture(+year,records.map(r=>r[1]),records.map(r=>r[3].map(id=>({'tony-brooks':'brooks','stirling-moss':'moss','luigi-fagioli':'fagioli','juan-manuel-fangio':'fangio','luigi-musso':'musso'})[id] ?? id)));
    assert.equal((await f.run()).races.length,records.length);
    f.races.pop();
    f.rows.splice(f.races.length);
    await assert.rejects(f.run(),/incomplete/i);
  }
});
