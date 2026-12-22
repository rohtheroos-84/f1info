const DAY = 86400000;

export function day(date) {
  const ms = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10) !== date)
    throw Error('Missing or invalid calendar date');
  return ms / DAY;
}

export function ageAt(birth, race) {
  const days = day(race) - day(birth);
  if (days < 0) throw Error('Race before birth');
  let years = Number(race.slice(0,4)) - Number(birth.slice(0,4));
  if (race.slice(5) < birth.slice(5)) years--;
  // A leap-day birthday rolls forward to March 1 in non-leap years.
  const anniversary = Date.UTC(Number(birth.slice(0,4)) + years,
    Number(birth.slice(5,7)) - 1, Number(birth.slice(8))) / DAY;
  return {days, years, remainder: day(race) - anniversary};
}

export function progression({races, drivers}) {
  const history = [];
  const seen = new Set();
  let best = Infinity;
  for (const [raceId,date,event,ids] of [...races].sort((a,b) => day(a[1])-day(b[1]))) {
    if (!Number.isInteger(raceId) || seen.has(raceId) || !event ||
        !Array.isArray(ids) || !ids.length) throw Error('Incomplete race results');
    seen.add(raceId);
    const winners = ids.map(id => {
      const [name,birth] = drivers[id] ?? [];
      if (!name) throw Error('Unknown winner');
      return {raceId,date,event,id,name,birth,...ageAt(birth,date)};
    });
    const youngest = Math.min(...winners.map(w => w.days));
    if (youngest < best) {
      history.push(...winners.filter(w => w.days === youngest));
      best = youngest;
    }
  }
  return history;
}

export const cutoff = '2025-12-07';
export function snapshot(data) {
  const history = progression(data);
  if (data.races.length !== 1149 || data.races.some(([id,date]) =>
      id < 1 || id > 1149 || date > cutoff) ||
      data.races.find(([id]) => id === 1149)?.[1] !== cutoff ||
      data.races.reduce((n,r) => n + r[3].length,0) !== 1152 ||
      history.map(h => h.raceId).join() !== '1,2,3,12,17,710,799,940')
    throw Error('Snapshot coverage mismatch');
  return history;
}
