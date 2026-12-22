const fold = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[’']/g,'').replace(/[-.\s]+/g,' ').trim();

function forms(driver) {
  const family=fold(driver.familyName);
  const given=fold(driver.givenName);
  const first=given.split(' ')[0];
  const full=[family,given+' '+family,first+' '+family];
  if(driver.driverId==='fangio') full.push('juan manuel fangio');
  return {full,short:[first,first[0]+' '+family,first[0]+family]};
}

// Bounded edit distance including adjacent transposition. Never drop a name token.
function distance(a,b) {
  if(a===b) return 0;
  if(Math.abs(a.length-b.length)>2 || Math.min(a.length,b.length)<3) return Infinity;
  const rows=[Array.from({length:b.length+1},(_,j)=>j)];
  for(let i=1;i<=a.length;i++){
    rows[i]=[i];
    for(let j=1;j<=b.length;j++){
      const transpose=i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1];
      rows[i][j]=Math.min(rows[i-1][j]+1,rows[i][j-1]+1,
        rows[i-1][j-1]+Number(a[i-1]!==b[j-1]),transpose ? rows[i-2][j-2]+1 : Infinity);
    }
  }
  return rows[a.length][b.length];
}

export function matchDriver(name,directory) {
  if(!Array.isArray(directory) || !directory.length || directory.some(d=>
    ![d?.driverId,d?.givenName,d?.familyName].every(v=>typeof v==='string' && v.trim())) ||
    new Set(directory.map(d=>d.driverId)).size!==directory.length)
    throw Error('The driver directory is incomplete. Try again later.');
  const input=fold(name);
  const indexed=directory.map(driver=>({driver,...forms(driver)}));
  const exact=indexed.filter(d=>d.full.includes(input));
  const abbreviated=indexed.filter(d=>d.short.includes(input));
  const matches=[...new Set([...exact,...abbreviated].map(d=>d.driver))];
  if(matches.length) {
    const kind=matches.length>1 ? 'ambiguous' : exact.length ? 'exact' : 'abbreviated';
    return {name,kind,matches};
  }
  const tokens=input.split(' ');
  const candidates=[];
  for(const {driver,full} of indexed) {
    let best=Infinity;
    for(const variant of full) {
      const parts=variant.split(' ');
      if(parts.length!==tokens.length) continue;
      const score=parts.reduce((sum,t,i)=>sum+distance(t,tokens[i]),0);
      best=Math.min(best,score);
    }
    if(best<=(input.length>=8 ? 2 : 1)) candidates.push({driver,best});
  }
  const suggestions=candidates.sort((a,b)=>a.best-b.best).map(c=>c.driver);
  return {name,kind:suggestions.length?'suggestion':'unknown',matches:suggestions};
}

export function resolve(name,directory) {
  const result=matchDriver(name,directory);
  return ['exact','ambiguous'].includes(result.kind) ? result.matches : [];
}

export function confirmedIds(options) {
  if(options.length!==2 || options.some(o=>!['exact','confirmed'].includes(o.kind) || o.matches.length!==1))
    throw Error('Confirm both drivers before comparing wins.');
  return options.map(o=>o.matches[0].driverId);
}
