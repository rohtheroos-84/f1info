import test from 'node:test';
import assert from 'node:assert/strict';
import { winShare } from './homepage/metric.mjs';

test('percentage and display rounding', () => {
  assert.equal(winShare(1, 4), 25);
  assert.equal(winShare(2, 3).toFixed(2), '66.67');
});
test('no starts is undefined, distinct from no wins', () => {
  assert.equal(winShare(0, 0), null);
  assert.equal(winShare(0, 10), 0);
  assert.equal(winShare(10, 10), 100);
});
test('reject impossible or malformed counts', () => {
  for (const pair of [[1,0], [5,4], [-1,2], [0,-1], [1.5,3], [1,2.5], [NaN,3], [0,Infinity], ['1',3]]) {
    assert.throws(() => winShare(...pair), RangeError);
  }
});

import { drivers } from './homepage/duel-data.mjs';
for (const [id, wins, starts, expected, shared] of [
  ['juan-manuel-fangio',24,51,'47.06',[11,49]],
  ['lewis-hamilton',105,380,'27.63',[]]
]) {
  test(id + ' matches the 2025 cutoff and race marks', () => {
    const d = drivers[id];
    const races = Object.values(d.seasons).flat();
    assert.deepEqual([d.wins,d.starts], [wins,starts]);
    assert.equal(winShare(d.wins,d.starts).toFixed(2), expected);
    assert.equal(races.length, starts);
    assert.equal(new Set(races).size, starts);
    assert.equal(new Set(d.winIds).size, wins);
    assert.equal(d.winIds.length, wins);
    assert.ok(d.winIds.every(r => races.includes(r)));
    assert.deepEqual(d.sharedIds, shared);
    assert.ok(shared.every(r => d.winIds.includes(r)));
  });
}
