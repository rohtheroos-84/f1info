import {request} from './jolpica.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parse, resolve, directory, victories, compare} from './homepage/wins.mjs';

const driver = (driverId,givenName,familyName) => ({driverId,givenName,familyName});
const a=driver('senna','Ayrton','Senna'), b=driver('bruno_senna','Bruno','Senna');
const page=(id,dates,total=dates.length,offset=0,limit=100)=>({MRData:{
  total:String(total),offset:String(offset),limit:String(limit),
  RaceTable:{driverId:id,position:'1',Races:dates.map(date=>({
    season:date.slice(0,4),round:'1',date,raceName:'Grand Prix',
    Results:[{position:'1',positionText:'1',Driver:{driverId:id}}]
  }))}
}});
test('win questions with multiple phrasings, unsupported metrics and filters',()=>{
  for(const q of ['Who has more wins, Senna or Prost?', 'Compare Senna and Prost by race wins',
    'Senna vs. Prost F1 wins','Who won more races: Senna or Prost?', 'Compare wins between Senna and Prost'])
    assert.deepEqual(parse(q),['senna','prost']);
  for(const q of ['Senna vs Prost','Senna vs Prost sprint wins in 1991','Who won in Monaco?',
    'Compare Senna and Prost podiums','Wins for Senna and Prost and Hill','Senna vs Prost win rate'])
    assert.equal(parse(q),null);
});
test('resolve stable IDs across pages and preserve ambiguity',async()=>{
  const people=await directory(async url=>{
    const offset=new URL(url).searchParams.get('offset');
    return {MRData:{offset,total:'2',limit:'1',DriverTable:{Drivers:[offset==='0'?a:b]}}};
  });
  assert.deepEqual(resolve('Senna',people),[a,b]);
  assert.deepEqual(resolve('Ayrton Senna',people),[a]);
  assert.deepEqual(resolve('Senna at Monaco',people),[]);
  assert.equal(resolve('Raikkonen',[driver('raikkonen','Kimi','Räikkönen')]).length,1);
});
test('fetch every page and distinguish complete zero from missing data',async()=>{
  const calls=[];
  const rows=await compare([b,a],async url=>{
    calls.push(url);
    if(url.includes('bruno_senna'))return page(b.driverId,[]);
    const offset=Number(new URL(url).searchParams.get('offset'));
    return page('senna',[offset?'1986-01-01':'1985-01-01'],2,offset,1);
  });
  assert.equal(calls.length,3);
  assert.deepEqual(rows.map(d=>d.wins.length),[2,0]);
  await assert.rejects(compare([a,a]),/different/);
});
test('both shared drivers receive a full win and missing co-credit is rejected',async()=>{
  const rows=await compare([{driverId:'fagioli'},{driverId:'fangio'}],async url=>
    url.includes('fagioli')?page('fagioli',['1951-07-01']):page('fangio',['1951-07-01','1956-01-22']));
  assert.deepEqual(rows.map(d=>d.wins.length),[2,1]);
  await assert.rejects(victories('fagioli',async()=>page('fagioli',[])),/Incomplete/);
});
test('reject missing, duplicate, wrong-driver, truncated and shifting pages',async()=>{
  for (const response of [{},page('senna',['1990-01-01','1990-01-01']),page('other',['1990-01-01']),
    page('senna',[],1),page('senna',['1990-01-01'],1,2)])
    await assert.rejects(victories('senna',async()=>response),/Incomplete/);
  await assert.rejects(victories('senna',async url=>url.endsWith('0')?
    page('senna',['1990-01-01'],2,0,1):page('senna',['1991-01-01'],3,1,1)),/Incomplete/);
});
test('identifies the app and refuses redirects', async t=>{
  const mock=t.mock.method(globalThis,'fetch',async()=>new Response('{}'));
  await request('https://example.invalid');
  const options=mock.mock.calls[0].arguments[1];
  assert.match(options.headers['User-Agent'],/^F1InfoLocal\/0\.1\.0 Node\//);
  assert.equal(options.redirect,'manual');
});

test('unavailable, offline, invalid JSON and throttled requests',async t=>{
  for(const [mock,message] of [
    [async()=>new Response('',{status:403}),/Access denied/],
    [async()=>new Response('',{status:403,headers:{'cf-mitigated':'challenge'}}),/verification required/],
    [async()=>new Response('<html>',{headers:{'Content-Type':'text/html'}}),/web page/],
    [async()=>new Response('',{status:503}),/503/],
    [async()=>new Response('',{status:530}),/530/],
    [async()=>{throw new TypeError('fetch failed',{cause:{code:'ENOTFOUND'}})},/DNS/],
    [async()=>{throw TypeError()},/No response/],
    [async()=>new Response('invalid'),/Incomplete/],
    [async()=>new Response('',{status:429,headers:{'Retry-After':'10'}}),/rate limit/]
  ]) {
    t.mock.method(globalThis,'fetch',mock);
    await assert.rejects(request('https://example.invalid'),message);
    t.mock.restoreAll();
  }
  // Cooldown applies across tabs. No second upstream request.
  const fetch = t.mock.method(globalThis,'fetch',async()=>new Response('unexpected'));
  await assert.rejects(request('https://example.invalid'),/rate limit/);
  assert.equal(fetch.mock.callCount(),0);
});
