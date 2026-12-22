import test from 'node:test';
import assert from 'node:assert/strict';
import data from './homepage/winners.json' with {type:'json'};
import {ageAt,snapshot,progression} from './homepage/progression.mjs';

test('verified progression in chronological order',()=>{
  const records=snapshot(data);
  assert.deepEqual(records.map(r=>[r.id,r.years,r.remainder]),[
    ['nino-farina',43,195],['juan-manuel-fangio',38,331],['johnnie-parsons',31,330],
    ['jose-froilan-gonzalez',28,282],['troy-ruttman',22,80],['fernando-alonso',22,26],
    ['sebastian-vettel',21,73],['max-verstappen',18,228]]);
  assert.equal(records[4].days-records[5].days,55);
  assert.equal(data.races.filter(r=>r[2]==='indianapolis').length,11);
  assert.equal(data.races.filter(r=>r[3].length===2).length,3);
});
test('birthdays, leap days and invalid dates',()=>{
  assert.deepEqual(ageAt('2000-02-29','2001-03-01'),{days:366,years:1,remainder:0});
  assert.equal(ageAt('2000-02-29','2004-02-28').years,3);
  assert.throws(()=>ageAt('2001-02-29','2020-01-01'));
  assert.throws(()=>ageAt('2002-01-01','2001-01-01'));
});
test('shared winners evaluated together, sorted races and equal ages',()=>{
  const drivers={a:['A','1970-01-01'],b:['B','1971-01-01'],c:['C','1971-01-02']};
  const races=[[2,'1990-01-02','b',['c']],[1,'1990-01-01','a',['a','b']]];
  assert.deepEqual(progression({drivers,races}).map(r=>r.id),['b']);
});
test('missing race, winner or birth date blocks publication',()=>{
  for(const change of [d=>d.races.pop(),d=>d.races[10][3].pop(),d=>d.drivers['lewis-hamilton'][1]=null,d=>d.races[20][1]='']){
    const copy=structuredClone(data);
    change(copy);
    assert.throws(()=>snapshot(copy));
  }
});
