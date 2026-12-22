import { snapshot, day, cutoff } from './progression.mjs';

const line = document.querySelector('#line');
const status = document.querySelector('#status');
const format = new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'});
const events = {'great-britain':'British GP',monaco:'Monaco GP',indianapolis:'Indianapolis 500',
  hungary:'Hungarian GP',italy:'Italian GP',spain:'Spanish GP'};
const notes = {
  1:'The inaugural round at Silverstone gives the record its starting point.',
  3:'The championship crossed the Atlantic. Parsons became its youngest winner just nine days after Fangio.',
  17:'Ruttman won at Indianapolis. No one younger would win another championship round until 2003.',
  710:'Alonso broke the record in Hungary by 55 days of age. The birthday remainders differ by 54 days because Ruttman lived through one more leap day before turning 22.',
  940:'The first teenager to win a championship round. Verstappen still held the record at the 2025 cutoff.'
};

function draw(records) {
  const width = line.clientWidth;
  const start = day(records[0].date);
  const x = date => 28 + (width - 51) * (day(date)-start)/(day(cutoff)-start);
  const y = age => 24 + (45-age)*9;
  const points = records.map(r => [x(r.date),y(r.days/365.2425)]);
  const path = points.map(([a,b],i) => i ? `H${a}V${b}` : `M${a} ${b}`).join('') + 'H'+x(cutoff);
  const middle = (points[4][0]+points[5][0])/2;
  const years = width < 600 ? [1950,1975,2000,2025] : [1950,1960,1970,1980,1990,2000,2010,2025];
  line.innerHTML = `<svg width="${width}" height="322">
    <defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#ff2713" stop-opacity=".3"/><stop offset="1" stop-color="#ff2713" stop-opacity=".01"/></linearGradient></defs>
    ${[40,35,30,25,20].map(n=>`<text x="0" y="${y(n)+4}">${n}</text><path stroke="#333" d="M25 ${y(n)}H${width}"/>`).join('')}
    ${years.map(n=>`<text text-anchor="middle" x="${x(n+'-07-01')}" y="312">${n}</text>`).join('')}
    <path fill="url(#shade)" d="${path}V290H28Z"/>
    <path stroke="#ff2713" stroke-width="4" stroke-linejoin="round" fill="none" d="${path}"/>
    ${points.map(([a,b])=>`<circle cx="${a}" cy="${b}" r="4.5" fill="white" stroke="#121212" stroke-width="2"/>`).join('')}
    <text x="${middle}" y="141" text-anchor="middle" class="duration">51 years</text>
    <text x="${middle}" y="166" text-anchor="middle" class="caption">RUTTMAN TO ALONSO</text>
    <text x="${points[7][0]-10}" y="278" text-anchor="end" class="end">Verstappen · 18y 228d</text>
  </svg>`;
}

try {
  const response = await fetch('winners.json');
  if (!response.ok) throw Error('Missing results');
  const records = snapshot(await response.json());
  const list = document.querySelector('ol');
  for (const r of records) {
    const item = document.createElement('li');
    item.innerHTML = `<time datetime="${r.date}">${format.format(new Date(r.date))}</time>
      <div><h3></h3><span>${events[r.event]}</span></div>
      <strong aria-label="${r.years} years and ${r.remainder} days">${r.years}<small>y</small> ${r.remainder}<small>d</small></strong>
      ${notes[r.raceId] ? '<p>'+notes[r.raceId]+'</p>' : ''}`;
    item.querySelector('h3').textContent = r.name;
    list.append(item);
  }
  document.querySelector('article').hidden = false;
  draw(records);
  new ResizeObserver(() => draw(records)).observe(line);
  status.hidden = true;
} catch (error) {
  document.querySelector("article").hidden = true;
  status.textContent = 'Record unavailable. The race, winner and birth-date data could not be loaded or verified. No partial progression is shown.';
  console.error(error);
}
