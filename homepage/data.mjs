import {requirements} from './plan.mjs';

export async function local(query, {online=globalThis.navigator?.onLine, get=fetch}={}) {
  const {path}=requirements(query);
  if (online===false) throw Error('Offline. Reconnect to fetch race wins.');
  let response;
  try {
    response = await get('/api/'+path, {cache:'no-store'});
  } catch {
    throw Error('Cannot reach the local F1 Info server. Restart it with node server.mjs and reload.');
  }
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw Error('Live comparisons require the local F1 Info server. Run node server.mjs and reload.');
  const data = await response.json().catch(()=>null);
  if (!response.ok || !data) throw Error(data?.error || 'Incomplete local response. Reload and retry.');
  if (query.intent==='outside-ten') {
    const {year,races,retrieved}=data;
    if (year!==query.year || !retrieved || !Array.isArray(races) || !races.length ||
        races.some((r,i)=>r?.round!==String(i+1) || !r.winners?.length ||
          (r.outcome==='unknown' ? !r.reason || r.grid!==null :
            !Number.isInteger(r.grid) || r.grid<1 || r.outcome!==(r.grid>10?'match':'inside'))))
      throw Error('Incomplete grid response. No answer shown. Try again later.');
  } else if (query.intent==='season-wins') {
    const {year,races,leaders,retrieved}=data;
    if (year!==query.year || !retrieved || !Array.isArray(leaders) || !leaders.length ||
        !Array.isArray(races) || !races.length || races.some(r=>!r?.winners?.length))
      throw Error('Incomplete season response. No leader shown. Try again later.');
  } else if (query.ids) {
    const {drivers,retrieved}=data;
    if (!Array.isArray(drivers) || drivers.length!==2 || !retrieved ||
        !query.ids.every(id=>drivers.some(d=>d?.driverId===id && Array.isArray(d.wins))))
      throw Error('Incomplete comparison. No totals shown. Try again later.');
  }
  return data;
}

