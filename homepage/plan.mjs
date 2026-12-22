// Bounded grammar. Patterns consume the whole input, including scope.
const unsupported = 'Try career wins for two drivers, the top winner in one season, or wins from outside the top 10 in one season. Other filters aren’t supported.';
const invalid = 'Choose one four-digit World Championship season from 1950 onward.';
const metric = '(?:(?:f1|formula 1|world championship|grand prix|gp|race) )?(?:wins|victories)';
const races = '(?:(?:f1|formula 1|world championship) )?(?:races|grands prix|grand prix|gps)';
const who = '(?:who|which (?:f1 |formula 1 )?driver)';
const career = '(?:career |total |all-time )?';
const scope = '(?: in total| overall| across their careers| in their (?:f1 )?careers?)?';
const more = who+' (?:won more '+races+'|(?:has|had|scored|took|has scored) more '+career+metric+')'+scope;
const most = '(?:the )?(?:most|highest number of|greatest number of)';
const leader = new RegExp('^(?:'+who+' (?:won '+most+' '+races+'|(?:had|has|scored|took|recorded|earned|got|racked up|finished with) '+most+' '+metric+')|(?:driver with |who was the (?:f1 )?driver with )?'+most+' '+metric+')$');
const pairPatterns = [
  '^how (?:do|did) (.+?) compare (?:in|on|by|in terms of) '+career+metric+'$',
  '^'+more+'[, :]+(?:between )?(.+)$',
  '^(?:between |out of )?(.+?)[, :]+(?:'+more+')$',
  '^(?:compare |show me )?(?:the )?(?:number of )?'+career+metric+' (?:of|for|between) (.+)$',
  '^(?:compare )?(.+?)[,:]? (?:in |on |by |for |in terms of )?(?:number of )?'+career+metric+'$',
  '^how many '+career+metric+' (?:did|do|have) (.+?) (?:each )?(?:have|had|get|score|scored|earned|achieved|recorded)(?: each)?$',
  '^how many '+races+' (?:did|have) (.+?) (?:each )?(?:win|won)(?: each)?$',
  '^'+career+metric+'[:,] (.+)$',
].map(pattern=>new RegExp(pattern));
const versus = new RegExp('^how many '+career+metric+' (?:did|does) (.+?) have compared (?:with|to) (.+)$');
const than = new RegExp('^(?:did (.+?) win more '+races+'|(?:does|did) (.+?) have more '+career+metric+') than (.+)$');
const namePattern = /^[\p{L}][\p{L} .’'-]*$/u;
const constraint = /\b(?:at|from|in|on|for|during|as|with|without|since|before|after|until|only|including|excluding|except|outside|under|over|against|wet|dry|sprints?|poles?|podiums?|qualifying|points|titles?|championships?|starts?|seasons?|wins?|races?|most|more|career|total|and|or|vs|than|rates?|percent|per|share|ratio|teams?|constructors?)\b/;

function clean(text) {
  if(typeof text!=='string' || text.length>200) return '';
  return text.normalize('NFC').toLowerCase().trim().replace(/[?.!]+$/,'').replace(/\s+/g,' ')
    .replace(/^(?:please (?:tell me )?|(?:can|could|would) you (?:please )?(?:tell me )?|tell me )/,'')
    .replace(/,? please$/,'').replace(/\bformula one\b/g,'formula 1')
    .replace(/^who['’]s /,'who has ').replace(/^who has won /,'who won ')
    .replace(/\b(races|wins|victories) in (?:f1|formula 1)(?=[,: ]|$)/g,'$1')
    .replace(/\s+[–—-]\s+/g,': ').replace(/\bf1 (race |grand prix |gp )(?=wins|victories)/g,'$1')
    .replace(/\bworld championship race (?=wins|victories)/g,'race ')
    .replace(/\bgrand prix race wins\b/g,'grand prix wins');
}

export function parse(text) {
  const q=clean(text).replace(/ (?:in total|overall|across their careers|in their careers?|over their careers|in their f1 careers?)$/,'');
  const comparison=than.exec(q);
  const relative=versus.exec(q);
  const names=relative ? relative.slice(1) : comparison ? [comparison[1] ?? comparison[2],comparison[3]] :
    pairPatterns.map(pattern=>pattern.exec(q)?.[1]).find(Boolean)?.split(/\s+(?:and|or|vs\.?|versus|v\.?|with|to|against|&)\s+/);
  return names?.length===2 && names.every(n=>n.length<=64 && namePattern.test(n) && !constraint.test(n)) ? names : null;
}

export function seasonPlan(year, now=new Date()) {
  if (!Number.isInteger(year) || year<1950) throw Error(invalid);
  if (year>now.getUTCFullYear()) throw Error('That season is in the future. Choose a completed season.');
  return {intent:'season-wins',year};
}

const finder = /^(?:(?:who|which drivers?) won(?: (?:a |any )?(?:f1 )?(?:races?|grands? prix|gps?))?|(?:find |show me |list )?(?:race )?win(?:s|ners?)) (?:from |(?:after )?starting |(?:who|that) started )(?:from )?outside (?:the )?top (?:10|ten)(?: on the grid)?$/;
export function finderPlan(year,now=new Date()){
  return {intent:'outside-ten',year:seasonPlan(year,now).year};
}

export function plan(text,now=new Date()) {
  const q=clean(text);
  const year='(?:(?:in|during|for|of) )?(?:the )?(?:f1 )?(\\d{4})(?: (?:f1 |formula 1 )?season)?';
  const prefix=new RegExp('^'+year+'[, :]+(.+)$').exec(q);
  const suffix=new RegExp('^(.+?)[, :]+'+year+'$').exec(q);
  if(prefix && finder.test(prefix[2])) return finderPlan(Number(prefix[1]),now);
  if(suffix && finder.test(suffix[1])) return finderPlan(Number(suffix[2]),now);
  const middle=q.match(/^(.+?) in (\d{4}) (from |after starting |starting |who started )(.+)$/);
  if(middle && finder.test(middle[1]+' '+middle[3]+middle[4])) return finderPlan(Number(middle[2]),now);
  if(finder.test(q)) throw Error(invalid);
  if(q.includes('outside') && (q.match(/\b\d{4}\b/g)||[]).length>1) throw Error('Choose one completed season.');
  const direct=q.match(/^who was (?:the )?(?:winningest driver|most successful driver by (?:race )?wins) in (\d{4})$/);
  if(direct) return seasonPlan(Number(direct[1]),now);
  if(prefix && leader.test(prefix[2])) return seasonPlan(Number(prefix[1]),now);
  if(suffix && leader.test(suffix[1])) return seasonPlan(Number(suffix[2]),now);
  if(leader.test(q)) throw Error(invalid);
  if (/most|highest number|greatest number/.test(q) && (q.match(/\b\d{2,4}\b/g)||[]).length>1)
    throw Error('Which single season do you mean? Enter one four-digit year.');
  const names=parse(text);
  if (names) return {intent:'career-wins',names};
  throw Error(unsupported);
}

// Only an exact intent shape can become a fetch. No raw question enters an API URL.
export function requirements(query,now=new Date()) {
  if (!query || Object.keys(query).length!==2) throw Error(unsupported);
  if (query.intent==='outside-ten') {
    const {year}=finderPlan(query.year,now);
    return {path:'outside-ten/'+year,needs:['calendar','all race results','winner starting grids']};
  }
  if (query.intent==='season-wins') {
    const {year}=seasonPlan(query.year,now);
    return {path:'season-wins/'+year, needs:['calendar','first-place results']};
  }
  if (query.intent==='career-wins' && Array.isArray(query.names) && query.names.length===2 &&
      query.names.every(n=>typeof n==='string' && namePattern.test(n) && !constraint.test(n.toLowerCase())))
    return {path:'drivers',needs:['driver directory']};
  if (query.intent==='career-wins' && Array.isArray(query.ids) && query.ids.length===2 &&
      query.ids.every(id=>typeof id==='string' && /^[\w-]+$/.test(id))) {
    if(query.ids[0]===query.ids[1]) throw Error('Choose two different drivers.');
    return {path:'compare/'+query.ids.join('/'),needs:['first-place results for both drivers']};
  }
  throw Error(unsupported);
}
