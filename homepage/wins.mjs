const base = 'https://api.jolpi.ca/ergast/f1/';
const incomplete = 'Incomplete or inconsistent Jolpica results. No comparison shown.';
const check = valid => { if (!valid) throw Error(incomplete); };
export {parse} from './plan.mjs';
export {resolve} from './names.mjs';

export async function pages(path, unpack, get, label) {
  const rows = [];
  let total;
  do {
    const offset = rows.length;
    let m;
    try {
      m = (await get(base + path + '.json?limit=100&offset=' + offset))?.MRData;
    } catch (error) {
      const stage = label || (path === 'drivers' ? 'Driver directory' : 'Wins for ' + path.split('/')[1]);
      throw Error(stage + ' · page ' + (Math.floor(offset/100)+1) + ' · ' + error.message);
    }
    check(m && /^\d+$/.test(m.total) && String(m.offset) === String(offset) &&
      Number.isInteger(+m.limit) && +m.limit > 0 && +m.limit <= 100);
    total ??= +m.total;
    check(total === +m.total && total <= 2000);
    const page = unpack(m);
    check(Array.isArray(page) && page.length === Math.min(+m.limit,total-offset));
    rows.push(...page);
  } while (rows.length < total);
  return rows;
}

export async function directory(get) {
  const rows = await pages('drivers',m=>m.DriverTable?.Drivers,get);
  check(rows.length && rows.every(d=>d?.givenName && d.familyName && d.driverId && /^[a-zA-Z0-9_-]+$/.test(d.driverId)) &&
    new Set(rows.map(d=>d.driverId)).size === rows.length);
  return rows;
}

// Verified against Jolpica position 1 for 1951/4, 1956/1 and 1957/5.
export const shared = [
  ['1951-07-01',['fangio','fagioli']],
  ['1956-01-22',['fangio','musso']],
  ['1957-07-20',['brooks','moss']]
];
export const source = id => base + 'drivers/' + encodeURIComponent(id) + '/results/1.json?limit=100';
export async function victories(id,get) {
  const path = 'drivers/' + encodeURIComponent(id) + '/results/1';
  const races = await pages(path,m=>{
    const t = m.RaceTable;
    check(t?.driverId === id && t.position === '1' && Array.isArray(t.Races));
    for (const r of t.Races) {
      const result = r?.Results?.[0];
      check(r?.Results?.length === 1 && result?.Driver?.driverId === id &&
        result.position === '1' && result.positionText === '1' && r.raceName &&
        /^[1-9]\d*$/.test(r.round) && /^\d{4}-\d\d-\d\d$/.test(r.date) &&
        r.date.startsWith(r.season+'-') && Number.isFinite(Date.parse(r.date)));
    }
    return t.Races.map(({season,round,date,raceName})=>({season,round,date,raceName}));
  },get);
  check(new Set(races.map(r=>r.season+'/'+r.round)).size === races.length);
  // Guard against historical co-winners disappearing from a filtered response.
  for (const [date, ids] of shared) {
    if (ids.includes(id)) check(races.some(r => r.date === date));
  }
  return races.sort((a,b)=>a.date.localeCompare(b.date));
}

export async function compare(pair,get) {
  if (pair[0].driverId === pair[1].driverId) throw Error('Choose two different drivers.');
  const entries = [];
  for (const driver of pair) entries.push({...driver,wins:await victories(driver.driverId,get)});
  return entries.sort((a,b)=>b.wins.length-a.wins.length);
}
