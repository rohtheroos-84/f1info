import test from 'node:test';
import assert from 'node:assert/strict';
import {plan,requirements} from './homepage/plan.mjs';
import {matchDriver,confirmedIds} from './homepage/names.mjs';
import {local} from './homepage/data.mjs';

const drivers=[
  ['senna','Ayrton','Senna'],['bruno_senna','Bruno','Senna'],['prost','Alain','Prost'],
  ['hamilton','Lewis','Hamilton'],['duncan_hamilton','Duncan','Hamilton'],
  ['fangio','Juan','Fangio'],['raikkonen','Kimi','Räikkönen']
].map(([driverId,givenName,familyName])=>({driverId,givenName,familyName}));
const match=n=>matchDriver(n,drivers);

test('career wording and order retain both names',()=>{
  for(const q of [
    'Can you tell me who won more Grands Prix, Ayrton Senna or Alain Prost?',
    'Ayrton Senna vs. Alain Prost — career wins',
    'Between Ayrton Senna and Alain Prost, who had more race wins?',
    'Who won more races in their careers: Ayrton Senna or Alain Prost?',
    'Did Ayrton Senna win more Formula One races than Alain Prost?',
    'How many F1 wins did Ayrton Senna and Alain Prost have each?',
    'How many wins did Ayrton Senna have compared to Alain Prost?',
    'Compare the number of wins for Ayrton Senna and Alain Prost',
    'Race victories: Ayrton Senna versus Alain Prost',
    'How do Ayrton Senna and Alain Prost compare in terms of wins?',
    'Who won more races, Ayrton Senna or Alain Prost?',
    'Who’s won more races in F1, Ayrton Senna or Alain Prost?',
  ]) {
    const query=plan(q);
    assert.deepEqual(query,{intent:'career-wins',names:['ayrton senna','alain prost']},q);
    assert.equal(requirements(query).path,'drivers');
    const ids=confirmedIds(query.names.map(match));
    assert.equal(requirements({intent:query.intent,ids}).path,'compare/senna/prost');
  }
});
test('season wording and year placement',()=>{
  for(const q of [
    'In 1988, who won the most races?', 'Most F1 wins 1988','Who has won the most races in Formula One in 1988?',
    '1988: which driver had the highest number of victories?',
    'Who was the winningest driver in 1988?',
    'Which driver won the most World Championship races in 1988?',
    'Who recorded the most Grand Prix wins during the 1988 season?',
    'Who won the most GPs in 1988?', 'Please tell me who had the most wins in 1988?'
  ]) assert.equal(requirements(plan(q)).path,'season-wins/1988',q);
});
test('no unsupported conditions can turn into unrestricted results',()=>{
  for(const q of [
    'Senna vs Prost win rate','Who won more races, Senna or Prost at Monaco?',
    'Compare Senna and Prost by wins in 1988','Most wins in 1988 and 1989',
    'Who won the most races in 1988 excluding retirements?',
    'Which driver had the most wet wins in 1988?', 'Senna vs Prost sprint wins',
    'Who won more races, Ayrton Senna or Alain Prost for McLaren?',
    'Who had the most wins?', 'Who won most races in 88?',
    'Who won the most races in 1988 from pole?', 'Who won the most titles in 1988?',
    'Compare Senna and Prost and Hill by wins','Did Senna win more races than Prost after 1986?',
    'Career wins: Ayrton Senna vs Alain Prost without shared drives'
  ]) assert.throws(()=>plan(q),undefined,q);
});
test('requirements refuse unrecognized fields and incomplete or identical IDs',()=>{
  for(const q of [{intent:'career-wins',ids:['senna']},{intent:'career-wins',ids:['senna','senna']},
    {intent:'career-wins',ids:['../','senna']},{intent:'season-wins',year:1988,circuit:'monaco'},
    {intent:'career-wins',ids:['senna','prost'],year:1988},{intent:'season-wins',year:'1988'}])
    assert.throws(()=>requirements(q));
});
test('accents, initials, partial names and ambiguous family names',()=>{
  assert.equal(match('Kimi Raikkonen').kind,'exact');
  assert.equal(match('Juan Manuel Fangio').matches[0].driverId,'fangio');
  for(const n of ['A. Senna','Ayrton','L Hamilton'])assert.equal(match(n).kind,'abbreviated');
  for(const n of ['Senna','Hamilton'])assert.equal(match(n).kind,'ambiguous');
  assert.equal(match('No Such Driver').kind,'unknown');
  assert.throws(()=>matchDriver('Senna',[]),/incomplete/);
});
test('one suggestion, multiple suggestions and initials cannot silently pick a driver',()=>{
  for(const n of ['Ayrton Sennna','Aryton Senna','Ayrton Sena','Hamiltn']){
    const result=match(n);
    assert.equal(result.kind,'suggestion',n);
    assert.throws(()=>confirmedIds([result,match('Prost')]));
  }
  assert.equal(match('Hamiltn').matches.length,2);
  assert.throws(()=>confirmedIds([match('A. Senna'),match('Prost')]));
  assert.throws(()=>confirmedIds([match('Senna'),match('Prost')]));
});
test('offline, unreachable and incomplete results do not become stories',async()=>{
  const season=plan('Who had most wins in 1988?');
  const duel={intent:'career-wins',ids:['senna','prost']};
  for (const query of [season,duel]) {
    await assert.rejects(local(query,{online:false,get:()=>assert.fail()}),/Offline/);
    await assert.rejects(local(query,{get:async()=>{throw TypeError()}}),/Cannot reach/);
    await assert.rejects(local(query,{get:async()=>Response.json({error:'Jolpica unavailable'},{status:502})}),/unavailable/);
    await assert.rejects(local(query,{get:async()=>Response.json({year:1988,races:[],drivers:[]})}),/Incomplete/);
  }
});
